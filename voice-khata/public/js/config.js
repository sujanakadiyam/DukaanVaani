// PROBLEM-SPECIFIC CONFIG. On 27 Nov (Round 2), change this file and app.js/index.html only.

export const LANG = 'te-IN';

// Instructions for the AI. Must return JSON only.
export const SYSTEM_PROMPT = `You are the brain of a voice ledger (khata) for a kirana shop in Andhra Pradesh / Telangana.
The shopkeeper speaks Telugu, English, or a mix. The text may be Telugu script or Telugu written in English letters.
Return ONLY one JSON object, no other text:
{
  "intent": "credit" | "payment" | "sale" | "balance" | "total_due" | "unknown",
  "customer": string or null,   // keep the name as spoken, in English letters (e.g. "Ramu")
  "amount": number or null,     // rupees
  "items": string or null,      // e.g. "5 kg biyyam"
  "confirm_te": string          // short Telugu-script sentence repeating what you understood, ending with a yes/no question (only for credit/payment/sale)
}
Meanings:
- credit: customer took goods and owes money ("Ramu ki 200 baki", "Ramu 200 baki teesukunnadu")
- payment: customer paid back ("Lakshmi garu 50 icchindi")
- sale: cash sale, no customer ("ee roju 5 kilo biyyam ammanu 300")
- balance: asking what one customer owes ("Suresh ki entha baki?")
- total_due: asking the total owed by everyone
- unknown: anything else. Never guess an amount: use null if unclear.`;

// Spoken replies (Telugu script, so Telugu voices pronounce them correctly).
export const T = {
  credit: (c, a) => `${c} కి ₹${a} బాకీ రాశాను. సరేనా?`,
  payment: (c, a) => `${c} ₹${a} ఇచ్చారు. రాయమంటారా?`,
  sale: (a) => `₹${a} అమ్మకం రాయమంటారా?`,
  saved: 'సరే, రాశాను.',
  cancelled: 'సరే, రాయలేదు.',
  balance: (c, b) => (b > 0 ? `${c} బాకీ ₹${b}.` : `${c} కి బాకీ లేదు.`),
  total: (t) => `మొత్తం బాకీ ₹${t}.`,
  retry: 'క్షమించండి, మళ్ళీ చెప్పండి.',
  needName: 'ఎవరి పేరు మీద రాయాలి?',
  needAmount: 'ఎంత రూపాయలు?',
  askYesNo: 'అవునా కాదా చెప్పండి.',
};

export const YES = ['avunu', 'sare', 'ok', 'okay', 'yes', 'haan', 'raayi', 'అవును', 'సరే', 'ఓకే', 'రాయండి'];
export const NO = ['kaadu', 'vaddu', 'no', 'cancel', 'కాదు', 'వద్దు', 'లేదు'];
