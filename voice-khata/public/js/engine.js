// VOICE ENGINE: generic, problem-independent. Reuse as-is for Round 2.
//   engine.listen()        -> Promise<string>   speech-to-text (one utterance)
//   engine.speak(text)     -> Promise<void>     text-to-speech
//   engine.understand(text, systemPrompt) -> Promise<object|null>  LLM call via /api/understand
// Swap the STT/TTS internals for Sarvam/Bhashini later without touching the app.

export class VoiceEngine {
  constructor({ lang = 'te-IN' } = {}) {
    this.lang = lang;
    this.SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.supported = !!this.SR;
    this.rec = null;
  }

  listen() {
    return new Promise((resolve, reject) => {
      if (!this.SR) return reject(new Error('unsupported'));
      this.stopListening();
      const rec = new this.SR();
      this.rec = rec;
      rec.lang = this.lang;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      let got = '';
      rec.onresult = (e) => { got = e.results[0][0].transcript; };
      rec.onerror = (e) => reject(new Error(e.error));
      rec.onend = () => resolve(got.trim());
      rec.start();
    });
  }

  stopListening() {
    try { this.rec && this.rec.abort(); } catch {}
    this.rec = null;
  }

  speak(text) {
    return new Promise((resolve) => {
      if (!('speechSynthesis' in window) || !text) return resolve();
      speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = this.lang;
      const v = speechSynthesis.getVoices().find((x) => x.lang.replace('_', '-') === this.lang);
      if (v) u.voice = v;
      u.onend = u.onerror = () => resolve();
      speechSynthesis.speak(u);
    });
  }

  hasVoice() {
    return speechSynthesis.getVoices().some((x) => x.lang.replace('_', '-') === this.lang);
  }

  async understand(text, system) {
    try {
      const r = await fetch('/api/understand', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, system }),
      });
      if (!r.ok) return null; // no key or LLM error: caller falls back
      return await r.json();
    } catch {
      return null;
    }
  }
}
