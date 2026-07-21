# Artifacts to Assets

Artifacts to Assets is an operational intelligence prototype from **Beibeaux Sol**. It converts a meeting, training, sermon, or interview transcript into six working assets:

1. One-page brief
2. Key takeaways
3. Action tracker
4. Next-meeting agenda
5. Resource build list
6. Offer and reuse map

The guiding idea is simple: most AI note tools summarize what was said; Artifacts to Assets identifies what the source can responsibly become while keeping evidence, inference, and opportunity clearly separated.

## Built for OpenAI Build Week

- **Track:** Work and Productivity
- **Core tools:** Codex and GPT-5.6 Terra
- **Build period:** July 21, 2026
- **Creator:** Jennifer Jackson Penick, Beibeaux Sol LLC

## How GPT-5.6 is used

The `/api/analyze` route sends the selected source type and transcript to the OpenAI Responses API using `gpt-5.6-terra`. A strict nested JSON schema keeps the six output sections predictable while the system instructions require evidence-grounded extraction, explicit separation of decisions from opportunities, and responsible reuse recommendations.

The analysis is designed for imperfect real-world input. Speaker labels are optional, punctuation can be rough, and ideas can repeat. The current prototype accepts 100–12,000 words, a range intended to support a typical 30- to 60-minute conversation. The UI displays the word limit before analysis.

The underlying analysis preserves three important boundaries:

- **Grounded in source:** executive context, repeated themes, decisions, commitments, actions, open questions, risks, and missing assignments.
- **Derived from source:** practical assets with a stated source basis and next production step.
- **Suggested opportunity:** responsible reuse or revenue possibilities to validate, never claims that a product, customer, commitment, or revenue already exists.

When no server API key is configured, only the included sample transcript can run in a clearly labeled **Guided preview analysis**. Its pre-authored result is explicitly disclosed as a demonstration rather than a fresh model run. Custom text never receives the fixed sample result; it requires a live GPT-5.6 connection. A user can supply an API key for one request, and the key is not stored by the app.

## How Codex accelerated the build

Codex was the primary implementation partner for the project. In one build thread it helped:

- reduce a broad consulting-system concept to one demonstrable workflow;
- scaffold the full-stack application and responsive interface;
- translate the product methodology into a strict GPT-5.6 output schema;
- implement the Responses API integration and a transparent sample-only preview;
- turn dense analysis cards into six plain-language, progressively disclosed working assets;
- add per-asset copy controls and a complete editable export;
- create editable Markdown export functionality;
- test the primary user path and prepare deployment-ready source; and
- document product, engineering, and design decisions for judging.

Jennifer made the central product decisions: preserve the distinction between summary and asset conversion, support four source types, create six practical outputs, make opportunities responsible rather than exploitative, and keep the experience usable for nontechnical organizations.

## Founder-directed iteration

The final prototype reflects a hands-on review cycle in Codex rather than a one-prompt handoff. Jennifer tested the first working version and identified five material problems:

1. The deployed artifact required identity verification instead of being open to judges.
2. The original 241-word sample was too clean, short, and speaker-labeled to represent the unstructured founder transcripts the product is meant to understand.
3. The first preview title overstated a planning conversation as a workshop.
4. Short bullet lists did not show enough depth or explain what evidence supported the themes.
5. The prototype could return a fixed preview for arbitrary custom text, which risked implying a live analysis had occurred.

Codex then implemented the founder's corrections: public access, an approximately 1,800-word messy planning sample with no speaker labels, a documented 12,000-word limit, evidence-rich expandable sections, accurate source naming, visible analysis boundaries, and sample-only preview enforcement. This review-and-revision loop is documented in [`BUILD_LOG.md`](./BUILD_LOG.md).

In a second founder review, Jennifer identified a deeper UX problem: the result still looked like a report someone had to interpret instead of work they could immediately use. Codex then reframed the full result around six named outputs, added a plain “Use it to” statement and two-item preview to every card, moved evidence into optional deeper disclosure, formatted actions as a tracker and follow-ups as an agenda, and added a copy button to every individual asset.

## Run locally

### Requirements

- Node.js 22.13 or newer
- npm
- An OpenAI API key for live GPT-5.6 analysis (optional for the guided sample)

### Setup

```bash
npm ci
cp .env.example .env
# Add OPENAI_API_KEY to .env for live analysis, or leave it blank for preview mode.
npm run dev
```

Open the local URL shown in the terminal.

## Test the primary flow

1. Select **Use the built-in example**.
2. Keep **Meeting** selected.
3. Choose **Create my six assets**.
4. Review the two-item previews, then open each working asset.
5. Test the individual copy controls and **Download all six**.

For a live run, configure `OPENAI_API_KEY` or expand **Live GPT-5.6 connection** and supply a key for that request.

## Sample data

The application includes an original fictional, approximately 1,800-word transcript from a multi-person bookstore team planning a four-event fall author series. It includes realistic operational constraints, disagreements, assignments, deadlines, open questions, and future ideas. The neutral scenario lets judges evaluate the conversion without needing knowledge of Beibeaux Sol or the founder's own programs.

## Technical notes

- Full-stack Vinext / React / TypeScript application
- OpenAI Responses API
- Structured Outputs using a strict JSON schema
- Responsive, accessible single-page workflow
- Markdown brief export
- No database, authentication, or persistent user-data storage

## Privacy

Transcripts are processed only for the active request. This prototype does not save transcripts, analysis results, or user-supplied API keys.

## License

MIT License. See [LICENSE](./LICENSE).
