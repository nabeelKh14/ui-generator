import { describe, it, expect } from 'vitest';
import { parseScriptVisuals } from '../ScriptVisuals';
import { processFullScript, generateRemotionCode } from '../ScriptParser';

describe('parseScriptVisuals', () => {
  it('should return empty array for empty string', () => {
    expect(parseScriptVisuals('')).toEqual([]);
  });

  it('should return empty array for null/undefined', () => {
    expect(parseScriptVisuals(null as unknown as string)).toEqual([]);
    expect(parseScriptVisuals(undefined as unknown as string)).toEqual([]);
  });

  it('should return empty array for whitespace only', () => {
    expect(parseScriptVisuals('   \n\n   ')).toEqual([]);
  });

  it('should parse single directive', () => {
    const result = parseScriptVisuals('Here is some text **(TITLE CARD: Hello)** and more');
    expect(result).toHaveLength(1);
    expect(result[0].type).toBe('titleCard');
    expect(result[0].content.text).toBe('Hello');
  });

  it('should parse multiple directives', () => {
    const result = parseScriptVisuals(`
**(TITLE CARD: Intro)**
Some narration here
**(MONTAGE)**
More text
**(FINAL SCREEN: Thanks)**
`);
    expect(result).toHaveLength(3);
    expect(result[0].type).toBe('titleCard');
    expect(result[1].type).toBe('montage');
    expect(result[2].type).toBe('finalScreen');
  });

  it('should handle special characters in content', () => {
    const result = parseScriptVisuals('**(TITLE CARD: "Quotes" & <angles>)**');
    expect(result).toHaveLength(1);
    expect(result[0].content.text).toBe('"Quotes" & <angles>');
  });
});

describe('processFullScript', () => {
  it('should return empty result for empty string', () => {
    const result = processFullScript('');
    expect(result.visuals).toEqual([]);
    expect(result.totalEstimatedDuration).toBe(0);
  });

  it('should calculate timing correctly', () => {
    const result = processFullScript('**(TITLE CARD: Test)**');
    expect(result.visuals).toHaveLength(1);
    expect(result.totalEstimatedDuration).toBeGreaterThan(0);
  });

  it('should assign correct durations by type', () => {
    const montage = processFullScript('**(MONTAGE)**');
    const titleCard = processFullScript('**(TITLE CARD: Test)**');
    
    expect(montage.visuals[0].estimatedDuration).toBe(8);
    expect(titleCard.visuals[0].estimatedDuration).toBe(6);
  });
});

describe('generateRemotionCode', () => {
  it('should escape special characters', () => {
    const code = generateRemotionCode('**(TITLE CARD: "Test" & more)**');
    expect(code).not.toContain('"Test" & more');
    expect(code).toContain('&quot;Test&quot; &amp; more');
  });

  it('should handle empty script', () => {
    const code = generateRemotionCode('');
    expect(code).toContain('GeneratedVideo');
    expect(code).not.toContain('undefined');
  });
});