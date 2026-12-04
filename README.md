# VisionVoice — Education Beyond Vision

A responsive, accessibility-focused educational web app starter built with React, TypeScript, Vite, Express, browser speech APIs, PDF.js and Tesseract.js.

## Features included

- Responsive dashboard and navigation
- Voice command recognition (browser support required)
- Text-to-speech with language and speed settings
- PDF text extraction and read-aloud
- OCR scanning for uploaded images
- AI image description endpoint (requires server API key)
- AI study assistant endpoint (requires server API key)
- Sample voice quiz with spoken questions and feedback
- Local notes saved in browser storage
- Accessibility settings: dark mode, larger text, high contrast, speech speed and language

## Requirements

- Node.js 20 or newer
- npm
- Modern browser (Chrome or Edge recommended for speech recognition)

## Run locally

1. Extract the ZIP.
2. Open the `VisionVoice` folder in VS Code.
3. Open the terminal in that folder.
4. Install dependencies:

```bash
npm install
```

5. Create the server environment file:

```bash
cp .env.example server/.env
```

On Windows PowerShell, use:

```powershell
Copy-Item .env.example server/.env
```

6. Start both frontend and backend:

```bash
npm run dev
```

7. Open `http://localhost:5173`.

## Enable AI features

Add your API key to `server/.env`:

```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
OPENAI_API_KEY=your_key_here
OPENAI_MODEL=gpt-4.1-mini
```

Restart the server after changing environment variables. Never put secret keys in `client/` or commit `.env` to GitHub.

The AI image description and study assistant features return a clear configuration message until a valid key is configured. AI requests send the content you submit to your configured provider; do not upload sensitive personal information.

## Important limitations and next steps

- This is a runnable project foundation, not a production-certified assistive product.
- Browser speech recognition availability differs by browser and operating system. Text input is provided as a fallback.
- Text-to-speech uses voices installed in the user's browser/device.
- PDF extraction reads selectable text. Image-only/scanned PDFs need OCR page rendering, which is not yet included in this starter.
- OCR currently supports English. Additional trained language data can be added.
- Notes are stored in local browser storage, not synced to an account.
- Firebase Authentication, Firestore and Storage are not wired in this starter. Add Firebase configuration and security rules before multi-user deployment.
- The AI backend includes chat, image description, summarization and quiz-generation endpoints. Production deployment should add authentication, stronger upload validation, monitoring, and provider-specific data/privacy review.
- Test with NVDA, VoiceOver or TalkBack and real users with visual impairments before relying on it for learning.

## Build

```bash
npm run build
```

Frontend production output is in `client/dist`; backend output is in `server/dist`.
