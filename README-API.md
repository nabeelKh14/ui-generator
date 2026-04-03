# Remotion Video Generator API Setup

This setup allows you to use the **Google Gemini API** to generate stunning Remotion videos using natural language. The system forces the LLM to strictly adhere to the `AiryDesignSystem` (soft white background, blue typography, floating cards, restrained 3D motion).

## Files Included

1. **`system-prompt.md`**: This is the brain. It's the system instruction prompt you feed to Gemini. It contains all the component APIs, the design constraints, and the motion rules.
2. **`generate-video.js`**: A ready-to-use Node.js script that connects to the official `@google/genai` SDK and generates `.tsx` video compositions straight into your `src/compositions/` folder.

## Setup Instructions

1. Install the official Google Gen AI SDK:
   ```bash
   npm install @google/genai
   ```

2. Set your API Key in your terminal:
   - On Mac/Linux:
     ```bash
     export GEMINI_API_KEY="your-api-key-here"
     ```
   - On Windows (PowerShell):
     ```powershell
     $env:GEMINI_API_KEY="your-api-key-here"
     ```

## Usage

Run the script by passing your natural language description as the first argument, and the desired component name as the second:

```bash
node generate-video.js "A scene showing 3 floating cards representing a 'Fast', 'Secure', and 'Reliable' payment gateway. Add a subtle slow float." "PaymentFeaturesScene"
```

The script will read `system-prompt.md`, send the request to `gemini-2.5-pro` (or flash), strip markdown, and save a perfect React file at `src/compositions/PaymentFeaturesScene.tsx`.

## How it works (If you're building your own backend)

If you're building this into your own server instead of using the script:
- Read `system-prompt.md`.
- Set it as the `systemInstruction` in the Gemini API configuration.
- Set `temperature` to around `0.2` for code stability.
- Pass the user's prompt as the `contents`.
- Take the output, replace the component name if needed, and write it to a `.tsx` file inside `src/`.
