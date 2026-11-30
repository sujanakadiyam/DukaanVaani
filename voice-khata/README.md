# Voice Khata: voice engine starter

A voice-first ledger for kirana shops, built for the **India Runs on Voice** hackathon (Scaler × Wispr Flow). A shopkeeper speaks in Telugu, English, or a mix; the app records the entry, confirms it by voice, and answers balance questions.

> "Ramu ki 200 baki" → *"Ramu కి ₹200 బాకీ రాశాను. సరేనా?"* → "avunu" → saved.

The code is split so the **voice engine is reusable**: for Round 2 (problem revealed 27 Nov) only the config and screens change.

## Quick start

Requires **Node 18+** and **Chrome or Edge** (the browser's speech recognition is used).

```bash
cd voice-khata
cp .env.example .env        # then paste your own Anthropic API key into .env
npm start
```

Open http://localhost:3000, tap the mic, and speak.

- **No API key?** It still runs using a very basic offline parser (handles simple phrases like "Ramu ki 200 baki"). Add a key for real understanding of mixed Telugu/English.
- **No mic or wrong browser?** Use the text box to test the same flow.
- Each person must use **their own API key**. Don't share or commit `.env`.

## How it works

```
mic → Web Speech API (te-IN) → text → /api/understand (Claude) → JSON intent
    → app logic (ledger, math) → Telugu reply → browser speech synthesis
```

| File | Role | Change for Round 2? |
|---|---|---|
| `public/js/engine.js` | Generic voice engine: `listen()`, `speak()`, `understand()` | No |
| `public/js/config.js` | AI instructions (system prompt), Telugu reply templates, yes/no words, language | **Yes** |
| `public/js/app.js` | Khata logic: ledger, confirm-by-voice flow, UI wiring | **Yes** |
| `public/index.html`, `style.css` | Screen | **Yes** |
| `server.js` | Serves the app; proxies the LLM call so the key stays on the server | No |

Design choices:
- **The LLM only extracts meaning** (intent, customer, amount). Amounts and balances are computed in code, never by the AI, so totals are always correct.
- **Every entry is confirmed by voice** ("సరేనా?") before it is saved, since speech recognition sometimes mishears numbers.
- Data is stored in the browser (`localStorage`) on that device only. No database yet.

## Supported phrases (examples)

| Say | Meaning |
|---|---|
| "Ramu ki 200 baki" | Credit: Ramu owes ₹200 |
| "Lakshmi garu 50 icchindi" | Payment received |
| "Ee roju 5 kilo biyyam ammanu 300" | Cash sale |
| "Suresh ki entha baki?" | Balance for one customer |
| "Motham entha baki?" | Total due |

Confirm with: *avunu / sare / ok*. Cancel with: *kaadu / vaddu / no*.

## Known limitations

- **Telugu voice for replies:** many laptops have no Telugu text-to-speech voice. Android Chrome has one. If missing, the app shows a notice and the reply text still appears on screen.
- **Microphone needs a secure origin:** works on `localhost`. To test on a phone, use an HTTPS tunnel (e.g. `ngrok http 3000` or `cloudflared tunnel`) or deploy. Anyone with the tunnel link can use your API key budget, so close it when done.
- Browser speech recognition accuracy on Telugu numbers and names is uneven. Next step is to test with real shopkeepers and, if needed, swap `listen()` in `engine.js` for **Sarvam AI / Bhashini** (the rest of the app is unaffected).
- Entries can't be edited or deleted individually yet; there are no customer reminders or multi-device sync.

## Adapting it for a new problem (Round 2 checklist)

1. Rewrite `SYSTEM_PROMPT` in `config.js` for the new problem's intents and JSON fields.
2. Replace the Telugu reply templates in `T`.
3. Replace the logic in `handle()` in `app.js` and the screen in `index.html`.
4. Leave `engine.js` and `server.js` alone.

## Sharing this code

Zip the `voice-khata` folder **without** `.env` (it holds your key; `.gitignore` already excludes it), e.g.:

```bash
zip -r voice-khata.zip voice-khata -x "voice-khata/.env"
```

Your friend runs the Quick start above with their own key.
