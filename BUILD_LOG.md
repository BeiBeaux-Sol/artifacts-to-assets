# Build Log

This log records the substantive product decisions and founder-directed iterations completed in Codex for OpenAI Build Week. It is intentionally concise and does not claim work that was not performed.

## 1. Scope the demonstrable product

The starting concept was a broader Beibeaux Sol system for turning organizational knowledge into reusable value. Jennifer and Codex reduced that concept to one testable workflow: paste a transcript or detailed notes, select a source type, and receive a six-part Asset Conversion Brief.

Founder decisions:

- Support meetings, trainings, sermons, and interviews.
- Go beyond summary into action, curriculum, and responsible reuse.
- Preserve the line between what the source says and what the system suggests.
- Keep the workflow approachable for nontechnical organizations.

Codex implementation:

- Built the responsive full-stack interface.
- Defined the six-section structured output contract.
- Added Markdown copy and download.
- Connected the live route to the OpenAI Responses API using GPT-5.6 Terra.

## 2. Make the AI behavior testable and bounded

Codex created a strict JSON schema and grounding instructions for GPT-5.6. The live analysis must:

- infer an accurate source context without overstating the event;
- keep decisions, actions, commitments, questions, risks, and missing assignments distinct;
- use “not specified” when the source does not provide an owner or timing;
- state the source basis for derived resources and suggested opportunities;
- preserve uncertainty and privacy constraints; and
- avoid inventing names, dates, commitments, customers, products, or revenue.

## 3. Founder test of the first working version

Jennifer tested the deployed workflow in real time. Her review identified that the first sample was only 241 words, used artificial speaker labels, and produced cards that felt too shallow to command attention. She also challenged the title “Community Readiness Workshop” because the source was only a planning conversation. Most importantly, she asked whether the signals were genuinely derived from the source and whether the visible bullets were the entire output.

That review changed the product, not just the copy.

## 4. Implement the review

Codex revised the prototype to include:

- public judge access without identity verification;
- a fictional approximately 1,800-word messy founder-style transcript with no speaker labels;
- an explicit 100-word minimum and 12,000-word maximum, designed for a typical 30- to 60-minute conversation;
- a more accurate “planning conversation” title;
- expandable sections with evidence, significance, ownership, timing, audience, and next steps;
- visible **Grounded**, **Derived**, and **Suggested** analysis boundaries;
- a clear disclosure that the guided sample is pre-authored rather than a fresh model run; and
- enforcement that custom transcripts require a live GPT-5.6 connection instead of receiving the fixed sample output.

## 5. Simplify the experience after a second founder test

Jennifer's next review found that the deeper analysis was technically correct but still required too much interpretation. The cards looked like a report rather than usable work, and the six outputs were not named consistently with the product promise.

Codex revised the interaction again:

- the hero now names all six outputs;
- each card begins with a plain statement of what it is for;
- two short preview items appear before any click;
- details build progressively only when the user opens an asset;
- actions are formatted as a tracker and follow-ups as a meeting agenda;
- evidence is available as optional context instead of dominating the result; and
- every asset can be copied separately, while all six can still be exported together.

## 6. Validation

- Confirmed the production build succeeds.
- Confirmed the generated hosting artifact is valid.
- Exercised the built sample-to-brief route and confirmed the richer brief title and all structured sections return successfully.
- Confirmed that custom text without a live GPT-5.6 connection is rejected rather than receiving the fixed sample output, and that sources above 12,000 words are rejected with a clear limit message.
- Preserved an editable Markdown export so judges can inspect the full brief outside the interface.

## 7. Replace the founder-specific demonstration

Jennifer identified that the readiness-pilot example was too close to her own work and that a one-person planning monologue was incorrectly presented as a meeting. Codex replaced it with a neutral multi-person bookstore team meeting about a fall author series and rebuilt all six sample outputs from that source. The new example includes different speakers, ordinary operational constraints, decisions, assignments, unresolved questions, resource needs, and responsible expansion ideas.

## Current prototype boundary

The deployed prototype does not store transcripts, results, or user-supplied API keys. The included guided sample demonstrates the interaction without credentials. A custom transcript requires a live GPT-5.6 request through a configured hosted key or a key supplied for that one run.
