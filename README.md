# Remotion Script & Asset Generator UI

This is a web app to generate audio (via ElevenLabs) and timestamped transcripts (via Google Gemini) for the Remotion project.

## Setup

1. Copy `.env.example` to `.env.local`:
   ```bash
   cp .env.example .env.local
   ```
2. Add your API keys to `.env.local`:
   - `ELEVENLABS_API_KEY`: Your ElevenLabs API key
   - `GEMINI_API_KEY`: Your Google Gemini API key

## Usage

1. Start the UI:
   ```bash
   npm run dev
   ```
2. Open [http://localhost:3000](http://localhost:3000)
3. Enter your script and click Generate.
4. The generated `audio-*.mp3` and `transcript-*.json` files will be automatically saved to the `public/` directory of the main Remotion project.

## How it works

- **Audio Generation:** The app sends the script to ElevenLabs to generate a realistic text-to-speech audio file (`.mp3`).
- **Transcription with Timestamps:** The generated audio file is then sent to the Gemini 1.5 Pro model to get a word/phrase-level timestamped transcript.
- **Remotion Integration:** The files are saved directly into the `../public/` folder, allowing your Remotion compositions to dynamically read and use them to sync animations to the spoken words.