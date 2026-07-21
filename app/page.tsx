"use client";

import { useMemo, useState } from "react";
import { SAMPLE_ID, sampleTranscript } from "./sample-transcript";

type SourceType = "meeting" | "training" | "sermon" | "interview";
type SectionKey = "executive_summary" | "themes" | "decisions_and_actions" | "questions_and_followups" | "content_and_curriculum" | "revenue_and_reuse";

type Brief = {
  title: string;
  source_type: string;
  one_line_value: string;
  executive_summary: string[];
  themes: { signal: string; evidence: string; why_it_matters: string }[];
  decisions_and_actions: { type: "Decision" | "Action" | "Commitment"; item: string; owner: string; timing: string; evidence: string }[];
  questions_and_followups: { type: "Open question" | "Follow-up" | "Risk" | "Missing information"; item: string; why_it_matters: string; evidence: string }[];
  content_and_curriculum: { asset: string; format: string; audience: string; source_basis: string; next_step: string }[];
  revenue_and_reuse: { opportunity: string; audience: string; value: string; source_basis: string; next_step: string }[];
};

type AnalysisResponse = { brief: Brief; model: string; mode: "live" | "preview" };

const sourceTypes: { value: SourceType; label: string; note: string }[] = [
  { value: "meeting", label: "Meeting", note: "Plans and follow-through" },
  { value: "training", label: "Training", note: "Resources and learning" },
  { value: "sermon", label: "Sermon", note: "Teaching and engagement" },
  { value: "interview", label: "Interview", note: "Insights and opportunities" },
];

const resultSections: { key: SectionKey; number: string; title: string; status: string; useFor: string }[] = [
  { key: "executive_summary", number: "01", title: "One-page brief", status: "Ready to copy", useFor: "Explain the idea clearly to a partner, funder, or team member." },
  { key: "themes", number: "02", title: "Key takeaways", status: "Ready to use", useFor: "See the most important ideas underneath the messy conversation." },
  { key: "decisions_and_actions", number: "03", title: "Action tracker", status: "Ready to work", useFor: "See what is decided, who owns it, and when it should happen." },
  { key: "questions_and_followups", number: "04", title: "Next-meeting agenda", status: "Ready to lead", useFor: "Walk into the next conversation knowing exactly what must be resolved." },
  { key: "content_and_curriculum", number: "05", title: "Resource build list", status: "Ready to build", useFor: "Turn ideas from the conversation into practical tools and materials." },
  { key: "revenue_and_reuse", number: "06", title: "Offer & reuse map", status: "Ready to test", useFor: "Identify responsible ways the work could create more value later." },
];

const MIN_WORDS = 100;
const MAX_WORDS = 12000;

function sectionMarkdown(brief: Brief, key: SectionKey) {
  const section = resultSections.find((item) => item.key === key)!;
  const lines = [`## ${section.title}`, ""];
  if (key === "executive_summary") brief.executive_summary.forEach((item) => lines.push(`- ${item}`));
  if (key === "themes") brief.themes.forEach((item) => lines.push(`### ${item.signal}`, item.why_it_matters, ""));
  if (key === "decisions_and_actions") brief.decisions_and_actions.forEach((item) => lines.push(`- **${item.type}:** ${item.item} — **Owner:** ${item.owner}; **When:** ${item.timing}`));
  if (key === "questions_and_followups") brief.questions_and_followups.forEach((item) => lines.push(`- [ ] **${item.type}:** ${item.item}\n  - ${item.why_it_matters}`));
  if (key === "content_and_curriculum") brief.content_and_curriculum.forEach((item) => lines.push(`### ${item.asset}`, `- **Format:** ${item.format}`, `- **For:** ${item.audience}`, `- **First build step:** ${item.next_step}`, ""));
  if (key === "revenue_and_reuse") brief.revenue_and_reuse.forEach((item) => lines.push(`### ${item.opportunity}`, `- **For:** ${item.audience}`, `- **Value:** ${item.value}`, `- **Test next:** ${item.next_step}`, ""));
  return lines.join("\n");
}

function toMarkdown(brief: Brief) {
  return [
    `# ${brief.title}`,
    "",
    `**Source:** ${brief.source_type}`,
    "",
    `> ${brief.one_line_value}`,
    "",
    ...resultSections.map((section) => sectionMarkdown(brief, section.key)),
    "",
    "---",
    "Generated with Artifacts → Assets by Beibeaux Sol.",
  ].join("\n");
}

export default function Home() {
  const [sourceType, setSourceType] = useState<SourceType>("meeting");
  const [transcript, setTranscript] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState("");
  const [isSample, setIsSample] = useState(false);

  const wordCount = useMemo(() => transcript.trim().split(/\s+/).filter(Boolean).length, [transcript]);
  const canAnalyze = wordCount >= MIN_WORDS && wordCount <= MAX_WORDS && !loading;

  async function analyze() {
    if (!canAnalyze) return;
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ transcript, sourceType, apiKey: apiKey.trim() || undefined, sampleId: isSample ? SAMPLE_ID : undefined }),
      });
      const data = (await response.json()) as AnalysisResponse & { error?: string };
      if (!response.ok) throw new Error(data.error || "The conversion could not be completed.");
      setResult(data);
      setTimeout(() => document.getElementById("results")?.scrollIntoView({ behavior: "smooth" }), 80);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  function loadSample() {
    setSourceType("meeting");
    setTranscript(sampleTranscript);
    setIsSample(true);
    setResult(null);
    setError("");
  }

  async function copyText(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const field = document.createElement("textarea");
      field.value = text;
      field.style.position = "fixed";
      field.style.opacity = "0";
      document.body.appendChild(field);
      field.select();
      document.execCommand("copy");
      document.body.removeChild(field);
    }
    setCopied(label);
    setTimeout(() => setCopied(""), 1600);
  }

  function downloadBrief() {
    if (!result) return;
    const blob = new Blob([toMarkdown(result.brief)], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "six-working-assets.md";
    link.click();
    URL.revokeObjectURL(url);
  }

  function previewItems(key: SectionKey, brief: Brief) {
    if (key === "executive_summary") return brief.executive_summary.slice(0, 2);
    if (key === "themes") return brief.themes.slice(0, 2).map((item) => item.signal);
    if (key === "decisions_and_actions") return brief.decisions_and_actions.slice(0, 2).map((item) => item.item);
    if (key === "questions_and_followups") return brief.questions_and_followups.slice(0, 2).map((item) => item.item);
    if (key === "content_and_curriculum") return brief.content_and_curriculum.slice(0, 2).map((item) => item.asset);
    return brief.revenue_and_reuse.slice(0, 2).map((item) => item.opportunity);
  }

  function itemCount(key: SectionKey, brief: Brief) { return brief[key].length; }

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Artifacts to Assets home"><span className="brand-mark">A→A</span><span>Artifacts to Assets</span></a>
        <div className="built-with">Built with Codex <span>•</span> GPT-5.6</div>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="kicker">A Beibeaux Sol operational intelligence tool</p>
          <h1>Turn one conversation into work you can use.</h1>
          <p className="lede">Paste a meeting, training, sermon, or interview. Get six clear working assets—not another pile of notes.</p>
          <div className="output-list" aria-label="Six outputs">
            {resultSections.map((section) => <span key={section.key}>{section.number} {section.title}</span>)}
          </div>
        </div>
        <aside className="hero-note"><span className="note-index">THE DIFFERENCE</span><p>Most tools tell you what was said.</p><strong>This one gives you the next usable work.</strong></aside>
      </section>

      <section className="workspace" aria-label="Asset conversion workspace">
        <div className="workspace-heading">
          <div><p className="section-label">01 / Add the source</p><h2>Paste the conversation.</h2></div>
          <button className="text-button" type="button" onClick={loadSample}>Use the built-in example</button>
        </div>

        <div className="source-grid" role="radiogroup" aria-label="Source type">
          {sourceTypes.map((option) => (
            <button key={option.value} type="button" className={`source-card ${sourceType === option.value ? "active" : ""}`} onClick={() => { setSourceType(option.value); setIsSample(false); setResult(null); }} role="radio" aria-checked={sourceType === option.value}>
              <span>{option.label}</span><small>{option.note}</small>
            </button>
          ))}
        </div>

        <label className="transcript-field">
          <span className="field-label">Transcript or detailed notes</span>
          <textarea value={transcript} onChange={(event) => { setTranscript(event.target.value); setIsSample(false); setResult(null); }} placeholder="Paste at least 100 words. Rough, repeated, run-on, and unlabeled text is okay." rows={10} />
          <span className={`word-count ${canAnalyze ? "ready" : wordCount > MAX_WORDS ? "over" : ""}`}>
            {wordCount.toLocaleString()} / {MAX_WORDS.toLocaleString()} words
            {wordCount < MIN_WORDS ? ` • ${MIN_WORDS - wordCount} more needed` : wordCount > MAX_WORDS ? ` • remove ${(wordCount - MAX_WORDS).toLocaleString()} words` : " • ready"}
          </span>
        </label>

        <details className="key-panel" open={showKey} onToggle={(event) => setShowKey(event.currentTarget.open)}>
          <summary>Use your own transcript <span>{apiKey ? "connection added" : "requires a live GPT-5.6 connection"}</span></summary>
          <div className="key-body"><label><span>OpenAI API key</span><input type="password" value={apiKey} onChange={(event) => setApiKey(event.target.value)} placeholder="sk-…" autoComplete="off" /></label><p>The key is used only for this conversion and is not saved. The built-in example works without one.</p></div>
        </details>

        {error && <p className="error-message" role="alert">{error}</p>}
        <button className="analyze-button" type="button" disabled={!canAnalyze} onClick={analyze}><span>{loading ? "Creating six working assets…" : "Create my six assets"}</span><b aria-hidden="true">↗</b></button>
      </section>

      {result && (
        <section className="results" id="results">
          <div className="results-header">
            <div><p className="section-label">02 / Your converted work</p><h2>Here’s what this conversation became.</h2><p className="source-title">{result.brief.title}</p></div>
            <span className={`mode-badge ${result.mode}`}><i /> {result.mode === "live" ? "Created from your transcript" : "Built-in example"}</span>
          </div>

          <div className="conversion-summary">
            <span>Source</span><strong>{result.brief.source_type}</strong><span>Main result</span><strong>{result.brief.one_line_value}</strong>
          </div>

          {result.mode === "preview" && <p className="demo-note"><strong>Demo note:</strong> This built-in example shows the six outputs. A live GPT-5.6 connection creates the same outputs from your own transcript.</p>}

          <div className="result-grid">
            {resultSections.map((section) => (
              <details className="result-card" key={section.key}>
                <summary>
                  <div className="card-topline"><span>{section.number}</span><small>{section.status}</small></div>
                  <h3>{section.title}</h3>
                  <p className="use-for"><strong>Use it to:</strong> {section.useFor}</p>
                  <ul className="asset-preview">{previewItems(section.key, result.brief).map((item, index) => <li key={index}>{item}</li>)}</ul>
                  <span className="open-analysis">Open this asset <b>＋</b></span>
                </summary>
                <div className="detail-content">
                  <div className="asset-toolbar"><span>{itemCount(section.key, result.brief)} items</span><button type="button" onClick={() => copyText(sectionMarkdown(result.brief, section.key), section.key)}>{copied === section.key ? "Copied" : "Copy this asset"}</button></div>

                  {section.key === "executive_summary" && <div className="brief-sheet"><p className="brief-purpose">{result.brief.one_line_value}</p><ul>{result.brief.executive_summary.map((item, index) => <li key={index}>{item}</li>)}</ul></div>}

                  {section.key === "themes" && result.brief.themes.map((item, index) => (
                    <article className="plain-item" key={index}><span className="item-number">{String(index + 1).padStart(2, "0")}</span><div><h4>{item.signal}</h4><p>{item.why_it_matters}</p><details className="source-note"><summary>See why this appeared</summary><p>{item.evidence}</p></details></div></article>
                  ))}

                  {section.key === "decisions_and_actions" && <div className="table-wrap"><table><thead><tr><th>What needs to happen</th><th>Owner</th><th>When</th></tr></thead><tbody>{result.brief.decisions_and_actions.map((item, index) => <tr key={index}><td><span className="item-type">{item.type}</span>{item.item}</td><td>{item.owner}</td><td>{item.timing}</td></tr>)}</tbody></table></div>}

                  {section.key === "questions_and_followups" && <div className="agenda-list">{result.brief.questions_and_followups.map((item, index) => <article key={index}><span className="check-box" /><div><small>{item.type}</small><h4>{item.item}</h4><p>{item.why_it_matters}</p></div></article>)}</div>}

                  {section.key === "content_and_curriculum" && <div className="build-list">{result.brief.content_and_curriculum.map((item, index) => <article key={index}><div className="build-title"><span>{String(index + 1).padStart(2, "0")}</span><h4>{item.asset}</h4></div><div className="metadata"><span><strong>Format</strong>{item.format}</span><span><strong>Who uses it</strong>{item.audience}</span></div><p><strong>Start here:</strong> {item.next_step}</p></article>)}</div>}

                  {section.key === "revenue_and_reuse" && <div className="opportunity-list">{result.brief.revenue_and_reuse.map((item, index) => <article key={index}><h4>{item.opportunity}</h4><p className="for-line">For {item.audience}</p><p>{item.value}</p><div><strong>Test this next</strong>{item.next_step}</div></article>)}</div>}
                </div>
              </details>
            ))}
          </div>

          <div className="export-bar"><div><span className="export-title">Take all six with you</span><small>Copy everything or download an editable Markdown file.</small></div><div className="export-actions"><button type="button" onClick={() => copyText(toMarkdown(result.brief), "all")}>{copied === "all" ? "Copied" : "Copy all six"}</button><button className="primary" type="button" onClick={downloadBrief}>Download all six ↓</button></div></div>
        </section>
      )}

      <footer><div><span className="footer-brand">Beibeaux Sol</span><p>Better In, Better Out.</p></div><p>Designed to turn organizational knowledge into work people can actually use.</p></footer>
    </main>
  );
}
