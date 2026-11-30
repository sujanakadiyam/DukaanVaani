// APP LOGIC for the voice khata: ledger storage, confirm-by-voice flow, UI.
import { VoiceEngine } from './engine.js';
import { LANG, SYSTEM_PROMPT, T, YES, NO } from './config.js';

const engine = new VoiceEngine({ lang: LANG });
const $ = (id) => document.getElementById(id);
const mic = $('mic'), status = $('status'), heard = $('heard'), list = $('ledger'), banner = $('banner');

// ---------- ledger (localStorage) ----------
let entries = [];
try { entries = JSON.parse(localStorage.getItem('khata') || '[]'); } catch {}
const save = () => localStorage.setItem('khata', JSON.stringify(entries));
const norm = (s) => (s || '').trim().toLowerCase();

function balances() {
  const b = {};
  for (const e of entries) {
    if (!e.customer) continue;
    const k = norm(e.customer);
    b[k] = b[k] || { name: e.customer, due: 0 };
    b[k].due += e.type === 'credit' ? e.amount : e.type === 'payment' ? -e.amount : 0;
  }
  return b;
}

function render() {
  const b = Object.values(balances()).filter((x) => x.due !== 0).sort((x, y) => y.due - x.due);
  list.innerHTML = '';
  for (const x of b) {
    const li = document.createElement('li');
    li.innerHTML = '<span></span><strong></strong>';
    li.children[0].textContent = x.name;
    li.children[1].textContent = '₹' + x.due;
    list.appendChild(li);
  }
  $('empty').hidden = b.length > 0;
  $('total').textContent = '₹' + b.reduce((s, x) => s + Math.max(x.due, 0), 0);
}

// ---------- offline fallback parser (used when no API key / LLM down) ----------
function fallbackParse(text) {
  const t = text.toLowerCase();
  const num = (t.match(/(\d[\d,]*)/) || [])[1];
  const amount = num ? Number(num.replace(/,/g, '')) : null;
  const name = (text.match(/^\s*([^\d\s]+(?:\s+garu)?)\s/i) || [])[1] || null;
  if (/total|motham|మొత్తం/.test(t)) return { intent: 'total_due' };
  if (/entha|ఎంత/.test(t) && name) return { intent: 'balance', customer: name };
  if (/icchindi|icchadu|icharu|paid|ఇచ్చ/.test(t)) return { intent: 'payment', customer: name, amount };
  if (/baki|bakee|బాకీ|credit/.test(t)) return { intent: 'credit', customer: name, amount };
  if (/ammanu|sale|అమ్మ/.test(t) && amount) return { intent: 'sale', amount };
  return { intent: 'unknown' };
}

// ---------- voice flow ----------
let busy = false;
const setStatus = (s) => (status.textContent = s);

async function say(text) { setStatus('🔊 ' + text); await engine.speak(text); }

async function askYesNo() {
  if (!engine.supported) return confirm(status.textContent.replace('🔊 ', ''));
  for (let i = 0; i < 2; i++) {
    setStatus('🎙️ Listening for yes / no…');
    let ans = '';
    try { ans = (await engine.listen()).toLowerCase(); } catch {}
    if (NO.some((w) => ans.includes(w))) return false;
    if (YES.some((w) => ans.includes(w))) return true;
    await say(T.askYesNo);
  }
  return false;
}

async function handle(text) {
  heard.textContent = '“' + text + '”';
  setStatus('🤔 Understanding…');
  const r = (await engine.understand(text, SYSTEM_PROMPT)) || fallbackParse(text);
  const amount = Number(r.amount) > 0 ? Number(r.amount) : null;

  if (r.intent === 'total_due') {
    return say(T.total(Object.values(balances()).reduce((s, x) => s + Math.max(x.due, 0), 0)));
  }
  if (r.intent === 'balance') {
    if (!r.customer) return say(T.needName);
    const b = balances()[norm(r.customer)];
    return say(T.balance(r.customer, b ? b.due : 0));
  }
  if (['credit', 'payment', 'sale'].includes(r.intent)) {
    if (r.intent !== 'sale' && !r.customer) return say(T.needName);
    if (!amount) return say(T.needAmount);
    const msg = r.confirm_te || (r.intent === 'sale' ? T.sale(amount) : T[r.intent](r.customer, amount));
    await say(msg);
    if (await askYesNo()) {
      entries.push({ ts: Date.now(), type: r.intent, customer: r.customer || null, amount, items: r.items || null });
      save(); render();
      return say(T.saved);
    }
    return say(T.cancelled);
  }
  return say(T.retry);
}

mic.addEventListener('click', async () => {
  if (busy) { engine.stopListening(); return; }
  busy = true; mic.classList.add('on');
  try {
    setStatus('🎙️ Listening… speak now');
    const text = await engine.listen();
    if (text) await handle(text); else setStatus('Did not hear anything. Tap and try again.');
  } catch (e) {
    setStatus(e.message === 'not-allowed' ? 'Microphone blocked. Allow mic access.' : 'Voice error: ' + e.message);
  } finally { busy = false; mic.classList.remove('on'); }
});

// Typed fallback for testing without a mic.
$('typed').addEventListener('submit', async (e) => {
  e.preventDefault();
  const v = $('typedText').value.trim(); if (!v || busy) return;
  $('typedText').value = '';
  busy = true;
  try { await handle(v); } finally { busy = false; }
});

$('reset').addEventListener('click', () => {
  if (confirm('Delete all khata entries on this device?')) { entries = []; save(); render(); }
});

if (!engine.supported) {
  banner.hidden = false;
  banner.textContent = 'Voice input needs Chrome or Edge. You can still test by typing below.';
} else {
  speechSynthesis.onvoiceschanged = () => {};
  setTimeout(() => {
    if (!engine.hasVoice()) {
      banner.hidden = false;
      banner.textContent = 'No Telugu voice on this device, so spoken replies may be silent or in another voice. Text still shows. Android Chrome has Telugu voices.';
    }
  }, 800);
}
render();
