import { NextResponse } from "next/server";

export const runtime = "edge";

type SourceType = "meeting" | "training" | "sermon" | "interview";

const SAMPLE_ID = "bookstore-author-series-meeting-v3";
const MIN_WORDS = 100;
const MAX_WORDS = 12000;

const schema = {
  type: "object",
  additionalProperties: false,
  properties: {
    title: { type: "string" },
    source_type: { type: "string" },
    one_line_value: { type: "string" },
    executive_summary: { type: "array", items: { type: "string" }, minItems: 5, maxItems: 7 },
    themes: {
      type: "array", minItems: 4, maxItems: 7,
      items: {
        type: "object", additionalProperties: false,
        properties: { signal: { type: "string" }, evidence: { type: "string" }, why_it_matters: { type: "string" } },
        required: ["signal", "evidence", "why_it_matters"],
      },
    },
    decisions_and_actions: {
      type: "array", minItems: 4, maxItems: 9,
      items: {
        type: "object", additionalProperties: false,
        properties: {
          type: { type: "string", enum: ["Decision", "Action", "Commitment"] },
          item: { type: "string" }, owner: { type: "string" }, timing: { type: "string" }, evidence: { type: "string" },
        },
        required: ["type", "item", "owner", "timing", "evidence"],
      },
    },
    questions_and_followups: {
      type: "array", minItems: 4, maxItems: 8,
      items: {
        type: "object", additionalProperties: false,
        properties: {
          type: { type: "string", enum: ["Open question", "Follow-up", "Risk", "Missing information"] },
          item: { type: "string" }, why_it_matters: { type: "string" }, evidence: { type: "string" },
        },
        required: ["type", "item", "why_it_matters", "evidence"],
      },
    },
    content_and_curriculum: {
      type: "array", minItems: 4, maxItems: 8,
      items: {
        type: "object", additionalProperties: false,
        properties: {
          asset: { type: "string" }, format: { type: "string" }, audience: { type: "string" }, source_basis: { type: "string" }, next_step: { type: "string" },
        },
        required: ["asset", "format", "audience", "source_basis", "next_step"],
      },
    },
    revenue_and_reuse: {
      type: "array", minItems: 4, maxItems: 7,
      items: {
        type: "object", additionalProperties: false,
        properties: {
          opportunity: { type: "string" }, audience: { type: "string" }, value: { type: "string" }, source_basis: { type: "string" }, next_step: { type: "string" },
        },
        required: ["opportunity", "audience", "value", "source_basis", "next_step"],
      },
    },
  },
  required: [
    "title",
    "source_type",
    "one_line_value",
    "executive_summary",
    "themes",
    "decisions_and_actions",
    "questions_and_followups",
    "content_and_curriculum",
    "revenue_and_reuse",
  ],
};

function previewBrief() {
  return {
    title: "Fall Author Series Planning Meeting — Six Working Assets",
    source_type: "Multi-person team meeting transcript",
    one_line_value: "The bookstore can test a repeatable four-event author series while protecting daily operations, clarifying ownership, and learning what is worth expanding.",
    executive_summary: [
      "The bookstore will pilot four author events on the first and third Thursdays of September and October rather than commit to a permanent program.",
      "Each event will use free reservations, a sixty-person limit, one repeatable floor plan, one landing page, and a consistent visual identity.",
      "The series is meant to connect readers with regional writers, increase useful weeknight traffic, and create a format the staff can run without disrupting normal store operations.",
      "Immediate work is assigned across budget, author selection, inventory, invitations, event layout, equipment, RSVP setup, marketing, and permissions.",
      "Budget and author compensation, host assignments, staffing coverage, equipment needs, the final author list, and permission language still require decisions.",
      "Sponsorship, signed-book bundles, member benefits, recorded clips, and a reusable event guide are future tests—not commitments for the pilot.",
    ],
    themes: [
      { signal: "Repeatability matters more than one successful night", evidence: "The team repeatedly asks for one floor plan, one visual identity, one landing page, and a standard run-of-show across four events.", why_it_matters: "The pilot should produce a reliable event system, not depend on last-minute staff improvisation." },
      { signal: "The event must work alongside normal store operations", evidence: "Staff describe prior display disruption, Friday reset work, customer browsing needs, register coverage, and inventory limits.", why_it_matters: "Attendance alone is not success if the event creates excessive labor or interferes with ordinary customers and sales." },
      { signal: "Free access and purchase opportunities should coexist", evidence: "The group decides on free reservations while discussing optional store credit, featured-title sales, and signed-book bundles.", why_it_matters: "The pilot can remain welcoming while still testing whether events support bookstore revenue." },
      { signal: "Clear author communication protects trust", evidence: "The team raises past confusion about promised dates and requires approved compensation language, title availability, and a consistent invitation packet.", why_it_matters: "Transparent selection, payment, and event expectations reduce misunderstandings with local writers." },
      { signal: "Permissions and accessibility belong in event design", evidence: "Recording consent, child-photo safeguards, no-photo options, clear paths, reserved seating, microphone reliability, and ingredient labels are all discussed.", why_it_matters: "These are operating requirements that affect safety and participation, not details to add on event day." },
      { signal: "Expansion should follow documented learning", evidence: "The group proposes future sponsorship, bundles, playlists, member benefits, and a guide, but repeatedly returns to measuring the four-event pilot first.", why_it_matters: "A structured debrief will show which future opportunities are supported by actual audience and sales behavior." },
    ],
    decisions_and_actions: [
      { type: "Decision", item: "Run four pilot events on the first and third Thursdays of September and October.", owner: "Lena and event team", timing: "Fall pilot", evidence: "The four-event calendar is proposed early and confirmed in Lena’s closing recap." },
      { type: "Decision", item: "Use free reservations and cap each event at sixty people.", owner: "Omar", timing: "Before reservations open", evidence: "Lena explicitly decides free reservations, rejects custom technology, and confirms the sixty-person limit." },
      { type: "Decision", item: "Use one landing page, one visual system, and a repeatable event format.", owner: "Omar and Jae", timing: "For all four pilot events", evidence: "The team agrees not to build four separate campaigns or improvise each event." },
      { type: "Commitment", item: "Draft the series budget and approve author compensation language.", owner: "Lena", timing: "Tuesday afternoon", evidence: "Lena assigns this to herself and sets a total budget ceiling of one thousand dollars." },
      { type: "Commitment", item: "Check title availability and recommend inventory quantities for six possible authors.", owner: "Priya", timing: "Tuesday", evidence: "Priya says invitations should wait until distribution, cost, and quantity are confirmed." },
      { type: "Commitment", item: "Draft the floor plan and equipment checklist.", owner: "Priya", timing: "Tuesday", evidence: "Lena assigns both items to Priya in the meeting recap." },
      { type: "Commitment", item: "Prepare the author invitation email and information sheet.", owner: "Jae", timing: "Wednesday", evidence: "Jae accepts the assignment, with outreach waiting for approved compensation language." },
      { type: "Commitment", item: "Build the landing page and RSVP form draft.", owner: "Omar", timing: "Friday", evidence: "Omar commits to a reusable series page and permission language for review." },
      { type: "Commitment", item: "Run the first post-event debrief and capture agreed measures.", owner: "Lena", timing: "Morning after event one", evidence: "Lena takes ownership after the team notices the debrief had no owner." },
    ],
    questions_and_followups: [
      { type: "Open question", item: "Which four authors and genres should be included in the pilot?", why_it_matters: "The mix should test different audiences while remaining workable for inventory and distribution.", evidence: "Jae names six possible authors, while Priya requires title checks before anyone is announced." },
      { type: "Open question", item: "What compensation can the bookstore offer each author?", why_it_matters: "Invitations cannot be clear or fair until honoraria, travel, and book-sales terms are decided.", evidence: "Jae refuses to send invitations without clarity, and Lena schedules the compensation decision for Tuesday." },
      { type: "Open question", item: "Who will host each of the four conversations?", why_it_matters: "Moderators need preparation time and a clear responsibility for keeping the event useful and on schedule.", evidence: "Several possible hosts are discussed, but Lena moves final assignments to next Monday." },
      { type: "Follow-up", item: "Confirm staffing coverage and the permissible volunteer role.", why_it_matters: "The store must serve event guests and regular customers without allowing volunteers to handle sales or inventory.", evidence: "Priya says two staff members are insufficient for sixty attendees and asks what volunteers may do." },
      { type: "Follow-up", item: "Test the microphone and decide whether equipment must be rented.", why_it_matters: "An unreliable sound system would undermine accessibility and the audience experience.", evidence: "Priya identifies the old speaker as unreliable and requires a check one week before each event." },
      { type: "Risk", item: "Review photo, recording, and child-image permission language.", why_it_matters: "Content capture cannot come at the expense of author or attendee consent.", evidence: "The team limits clips, discusses a no-photo option, and raises special safeguards for children’s night." },
      { type: "Open question", item: "Should the optional five-dollar store-credit reservation be tested?", why_it_matters: "It could improve attendance accuracy and book purchases, but only if the existing website supports it simply.", evidence: "Lena moves the idea to the test-later list and rules out custom technology for the pilot." },
    ],
    content_and_curriculum: [
      { asset: "Author invitation packet", format: "Email template plus one-page information sheet", audience: "Invited regional authors", source_basis: "The meeting identifies past confusion about dates, compensation, book supply, promotion, and event expectations.", next_step: "Jae drafts the invitation and information sheet after Lena approves compensation language." },
      { asset: "Standard event run-of-show", format: "One-page host guide", audience: "Rotating event moderators", source_basis: "The team outlines a welcome, series purpose, twenty-minute conversation, audience questions, close, and signing directions.", next_step: "Build the first version after the first author is confirmed, then time each section during rehearsal." },
      { asset: "Reusable RSVP and reminder sequence", format: "Landing page, confirmation email, and reminder", audience: "Event guests", source_basis: "The pilot needs a sixty-person limit, accessibility requests, a reminder permission, and no custom technology.", next_step: "Omar creates the series page and RSVP draft with the five required fields by Friday." },
      { asset: "Event floor plan and setup checklist", format: "Diagram plus task checklist", audience: "Store staff and approved volunteers", source_basis: "The prior event caused excessive display movement and reset time, and the next layout must preserve browsing and accessibility.", next_step: "Priya marks fixed displays, movable items, seating, signing line, accessible path, register flow, and equipment." },
      { asset: "Author media mini-kit", format: "Shared promotion folder", audience: "Featured authors", source_basis: "The team wants every author to share the same link, time, visuals, and approved copy.", next_step: "Create one square graphic, one story graphic, a short caption, event link, and posting timeline." },
      { asset: "Photo and recording permission guide", format: "RSVP language plus staff instructions", audience: "Guests, authors, and event staff", source_basis: "The meeting limits recording, requires consent, and raises no-photo and child-image safeguards.", next_step: "Draft plain permission language and route it for review before the RSVP form is published." },
      { asset: "Post-event learning dashboard", format: "One-page debrief form", audience: "Owner and event team", source_basis: "The team agrees to track reservations, attendance, sales, staff time, opt-ins, author experience, and operating problems.", next_step: "Create a ten-minute morning-after form and assign where sales and attendance numbers will be pulled." },
    ],
    revenue_and_reuse: [
      { opportunity: "Single presenting sponsor for a future season", audience: "Local banks, coffee companies, and downtown businesses", value: "A sponsor could underwrite author honoraria or refreshments while keeping events free.", source_basis: "The meeting discusses limited sponsor recognition and explicitly keeps sponsorship outside the first-event critical path.", next_step: "Ask the business association what cultural-event sponsors expect, then draft a modest benefits package after the pilot budget is known." },
      { opportunity: "Signed-book bundles after each event", audience: "Readers who cannot attend or want gifts", value: "Curated bundles extend featured-title sales beyond the event night.", source_basis: "Omar proposes online signed bundles as a possible extension if the series works.", next_step: "During the pilot, track signing demand, remaining inventory, shipping effort, and author permission." },
      { opportunity: "Member early-reservation benefit", audience: "Bookstore members and frequent customers", value: "Early access or reserved seating could strengthen membership without charging general admission.", source_basis: "The group raises membership benefits as a later option rather than a pilot requirement.", next_step: "Compare member attendance and wait-list behavior across the four events before designing the benefit." },
      { opportunity: "Regional writers video or audio playlist", audience: "Readers discovering local authors online", value: "Permission-based short clips can continue introducing authors after the live event.", source_basis: "The team agrees that short excerpts are more realistic than full-event recording.", next_step: "Test one two-minute clip with written author consent and measure viewing, clicks, and event interest." },
      { opportunity: "Reusable small-bookstore event playbook", audience: "The bookstore’s future staff and peer independent bookstores", value: "The pilot’s invitation, run-of-show, layout, marketing calendar, and debrief can become a repeatable operating system.", source_basis: "Jae notes that four documented events could create a guide worth using internally and possibly sharing later.", next_step: "Complete all four events first, document revisions after each one, and ask peer bookstores which parts solve a real problem." },
    ],
  };
}

function extractText(data: unknown) {
  if (!data || typeof data !== "object") return null;
  const output = (data as { output?: Array<{ content?: Array<{ type?: string; text?: string }> }> }).output;
  if (!Array.isArray(output)) return null;
  for (const item of output) {
    for (const content of item.content ?? []) {
      if (content.type === "output_text" && content.text) return content.text;
    }
  }
  return null;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { transcript?: string; sourceType?: SourceType; apiKey?: string; sampleId?: string };
    const transcript = body.transcript?.trim() ?? "";
    const sourceType = body.sourceType ?? "meeting";

    const wordCount = transcript.split(/\s+/).filter(Boolean).length;
    if (wordCount < MIN_WORDS) {
      return NextResponse.json({ error: `Please provide at least ${MIN_WORDS} words to analyze.` }, { status: 400 });
    }

    if (wordCount > MAX_WORDS) {
      return NextResponse.json({ error: `Please shorten this source to ${MAX_WORDS.toLocaleString()} words for the prototype.` }, { status: 400 });
    }

    const apiKey = body.apiKey?.trim() || process.env.OPENAI_API_KEY;
    if (!apiKey) {
      if (body.sampleId === SAMPLE_ID) {
        return NextResponse.json({ brief: previewBrief(), model: "Guided sample", mode: "preview" });
      }
      return NextResponse.json(
        { error: "Custom transcripts require a live GPT-5.6 connection. Add an OpenAI API key for this run, or load the included guided sample." },
        { status: 503 },
      );
    }

    const instructions = `You are the analysis engine for Artifacts to Assets, an operational intelligence product by Beibeaux Sol. Convert an imperfect transcript or block of notes into a rigorous Asset Conversion Brief.

GROUNDING RULES
- Infer an accurate source title and context without overstating the event. Do not call a conversation a workshop, training, sermon, or interview unless the source actually describes itself that way.
- Source sections (executive summary, themes, decisions/actions, questions/follow-ups) must be grounded in the supplied text. Evidence fields should concisely point to the supporting language.
- Separate decisions, actions, commitments, questions, risks, and missing assignments. If an owner or timing is absent, write “Not specified” or “Not assigned in source.” Never invent one.
- Derived assets must have a clear source basis and a realistic next production step.
- Revenue and reuse items are suggestions to validate, not claims that a product, commitment, customer, or revenue already exists. Make them ethical and specific.
- Preserve uncertainty and privacy constraints. Do not invent names, deadlines, numbers, facts, or commitments.
- Analyze meaning even when speaker labels are missing, punctuation is imperfect, or ideas repeat.

Return structured JSON matching the supplied schema.`;

    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-5.6-terra",
        reasoning: { effort: "medium" },
        instructions,
        input: `SOURCE TYPE: ${sourceType}\n\nSOURCE:\n${transcript}`,
        text: {
          format: {
            type: "json_schema",
            name: "asset_conversion_brief",
            strict: true,
            schema,
          },
        },
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      const message = (data as { error?: { message?: string } }).error?.message;
      return NextResponse.json({ error: message || "GPT-5.6 could not complete the analysis." }, { status: response.status });
    }

    const text = extractText(data);
    if (!text) return NextResponse.json({ error: "GPT-5.6 returned an empty result." }, { status: 502 });

    return NextResponse.json({ brief: JSON.parse(text), model: "GPT-5.6 Terra", mode: "live" });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected analysis error.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
