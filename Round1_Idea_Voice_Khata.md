# Round 1 Idea: Voice Khata

**Track:** 04 · Small business
**Team:** [Team name] · [Member 1, Member 2, Member 3] · Ramachandra College of Engineering (Autonomous), Eluru
**Language:** Telugu, English, and the mix of both

## One-line pitch
A kirana shopkeeper speaks a sale or credit entry in Telugu, and the app records it in the khata and reads it back, with no typing and no forms.

## The problem
Kirana shopkeepers across Andhra Pradesh keep credit accounts (baki) in paper notebooks or in their heads. Entries get lost, totals are miscalculated, and customers dispute amounts. Existing bookkeeping apps need typing, English menus and form-filling, so shopkeepers with limited schooling, or busy hands behind a counter, don't use them. They talk all day, but no tool listens to them.

## The solution
One big mic button. The shopkeeper says it the way they say it:

- "Ramu ki 200 baki"
- "Lakshmi garu 50 icchindi"
- "Ee roju 5 kilo biyyam, 3 kilo pappu ammanu"
- "Suresh ki entha baki undi?"

The app:
1. **Listens** (speech-to-text in Telugu, English or a mix).
2. **Understands** (an LLM extracts the customer, item, amount, and whether it is credit, payment or a sale).
3. **Confirms by voice** in Telugu ("Ramu ki 200 rupayalu baki rasanu, sarena?") so mistakes are caught before saving.
4. **Updates the khata** and shows a simple running ledger.
5. **Answers questions** by voice: balances, today's sales, who owes the most.

## Why voice
Voice is the natural way these users already work. It removes the literacy and typing barrier, keeps hands free for serving customers, and handles code-mixed speech the way people really talk.

## Who benefits
- Kirana and small shop owners, with no digital skills needed.
- Their regular customers, who get fewer disputes over what they owe.
- Later extensions: daily summaries, WhatsApp reminders to customers with pending dues, and other regional languages.

## What we will build in Round 1
- A mobile-friendly web app with a single mic button.
- A reusable voice engine: speech-to-text, LLM understanding, Telugu voice reply.
- Voice confirmation before every entry is saved.
- A simple ledger view and voice balance queries.
- A working demo tested with 5–10 real shopkeepers near campus and in Eluru.

## Tech approach
Browser Web Speech API (te-IN) to start, with an upgrade path to Sarvam AI or Bhashini for better Telugu numbers and names; an LLM API for structured extraction; browser speech synthesis, upgrading to natural Telugu voices; a simple HTML/JS or React web app that can be installed on a phone.

## How we will measure impact
- Shopkeepers who complete an entry by voice without help.
- Entry accuracy after voice confirmation.
- Time per entry compared with writing in a notebook.
- Direct feedback from 5–10 real shopkeepers.

## Why this fits India Runs on Voice
The tool is voice-first and Telugu-first, it is built for people the usual apps leave out, and the voice engine behind it is reusable for the Round 2 problem.
