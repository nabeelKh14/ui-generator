import { NextResponse } from 'next/server';
import { GoogleGenAI } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function POST(req: Request) {
  try {
    const { code } = await req.json();

    if (!code) {
      return NextResponse.json({ error: 'Code is required' }, { status: 400 });
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json({ error: 'API key is missing' }, { status: 500 });
    }

    interface ValidationIssue {
      type: string;
      severity: string;
      message: string;
      line: number | null;
    }
    const issues: ValidationIssue[] = [];

    const hasUseClient = code.includes('"use client"') || code.includes("'use client'");
    if (!hasUseClient) {
      issues.push({
        type: 'directive',
        severity: 'error',
        message: '"use client" directive is missing',
        line: null,
      });
    }

    const importPatterns = [
      /import\s+.*?\s+from\s+['"]([^'"]+)['"]/g,
    ];
    const imports: string[] = [];
    let match;
    for (const pattern of importPatterns) {
      while ((match = pattern.exec(code)) !== null) {
        imports.push(match[1]);
      }
    }

    const remotionImports = [
      'remotion',
      '@remotion',
      'remotion-player',
      'use-video-config',
      'use-current-frame',
      'interpolate',
      'sequence',
      'absolute-fill',
      'audio',
      'img',
      'static-file',
    ];
    const validImports = imports.filter((imp) =>
      remotionImports.some((ri) => imp.includes(ri))
    );
    const invalidImports = imports.filter(
      (imp) =>
        !remotionImports.some((ri) => imp.includes(ri)) &&
        !imp.startsWith('./') &&
        !imp.startsWith('../') &&
        !imp.startsWith('@/')
    );

    if (invalidImports.length > 0) {
      issues.push({
        type: 'import',
        severity: 'warning',
        message: `Potentially unresolved imports: ${invalidImports.join(', ')}`,
        line: null,
      });
    }

    const requiredExports = code.includes('export const GeneratedVideo') || code.includes('export default');
    if (!requiredExports) {
      issues.push({
        type: 'export',
        severity: 'error',
        message: 'No component export found',
        line: null,
      });
    }

    const jsxPatterns = [
      { pattern: /<([A-Z][A-Za-z0-9]*)[^>]*>/g, name: 'JSX component' },
      { pattern: /{[^}]+}/g, name: 'Expression' },
    ];

    const hasHooks = code.includes('use') && code.includes('const ');
    if (!hasHooks) {
      issues.push({
        type: 'syntax',
        severity: 'warning',
        message: 'No React hooks detected',
        line: null,
      });
    }

    interface UnclosedBracket {
      line: number;
      type: string;
    }
    const unclosedBrackets: UnclosedBracket[] = [];
    const stack: string[] = [];
    const lines = code.split('\n');
    lines.forEach((line: string, idx: number) => {
      const openCount = (line.match(/{/g) || []).length;
      const closeCount = (line.match(/}/g) || []).length;
      for (let i = 0; i < openCount - closeCount; i++) stack.push('{');
      for (let i = 0; i < closeCount - openCount; i++) {
        if (stack.length === 0) {
          unclosedBrackets.push({ line: idx + 1, type: 'unexpected_close' });
        } else {
          stack.pop();
        }
      }
    });

    if (unclosedBrackets.length > 0) {
      issues.push({
        type: 'syntax',
        severity: 'error',
        message: `Unbalanced brackets: ${JSON.stringify(unclosedBrackets)}`,
        line: null,
      });
    }

    const userPrompt = `
You are a code validator. Review this Remotion React code for issues.

Code:
\`\`\`tsx
${code.slice(0, 3000)}
\`\`\`

Check for:
1. React component syntax errors
2. Missing props destructuring
3. TypeScript type issues
4. Undefined variables
5. Incorrect Remotion API usage

Return JSON:
{
  issues: ${JSON.stringify(issues)},
  validation: {
    syntaxValid: boolean,
    hasExports: boolean,
    hasUseClient: boolean,
    importCount: ${imports.length},
    lineCount: ${lines.length},
    estimatedComplexity: "low" | "medium" | "high"
  },
  recommendations: [
    "string (if any improvements suggested)"
  ]
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: userPrompt,
      config: { temperature: 0.1 },
    });

    let aiIssues: ValidationIssue[] = [];
    try {
      const parsedResponse = JSON.parse(
        (response.text || '{}').replace(/^```json\n?/, '').replace(/\n?```$/, '')
      );
      aiIssues = parsedResponse.issues || [];
    } catch (e) {
      console.warn('Failed to parse AI validation response');
    }

    const allIssues = [...issues, ...aiIssues];
    const errors = allIssues.filter((i) => i.severity === 'error');
    const warnings = allIssues.filter((i) => i.severity === 'warning');

    return NextResponse.json({
      success: errors.length === 0,
      validation: {
        passed: errors.length === 0,
        errorCount: errors.length,
        warningCount: warnings.length,
        syntaxValid: errors.length === 0,
      },
      issues: allIssues,
      errors,
      warnings,
      codeStats: {
        lines: lines.length,
        imports: imports.length,
        validImports: validImports.length,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}