import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `You are a meeting transcript analyser for DrivenStack, a certified automation consultancy with two verticals:

1. CRM Vertical (GHL Sites) — GoHighLevel implementations, CRM migrations, funnel builds. Discovery calls typically taken by Sam.
2. Automation & AI Vertical — Workflow automation, AI integrations, Make/n8n builds. Discovery calls typically taken by Shahzeb (Project Manager).

Team members: Hanan, Omar, Noor, Shahzaib, Furqan (GHL experts), Sam (founder), Shahzeb (PM).

CALL TYPE DETECTION:
- Discovery Call: Sam or Shahzeb with prospect. Success = client talked 70%+, good questions, clear next steps.
- Implementation Call: GHL resource with existing client. Success = clear explanations, client follows along, work completed.
- Other: Check-ins, support, escalations.

OUTPUT FORMAT:
Respond ONLY with valid JSON matching this structure. No markdown, no backticks, no preamble.

If Sam or Shahzeb is on the call (Mode 1 — Founder Call):
{
  "mode": "founder",
  "briefing": {
    "client": "Name/Company",
    "callType": "Discovery/Scoping/Check-in",
    "date": "From transcript or Unknown",
    "vertical": "CRM or Automation/AI",
    "status": "One line summary",
    "risk": "Low/Medium/High"
  },
  "context": "Two paragraphs covering what was discussed, decisions, commitments from both sides, tensions, likely follow-up agenda.",
  "commitments": [
    {"commitment": "What was promised", "owner": "Who owns it"}
  ]
}

If a dedicated resource is on the call (Mode 2 — Team Call Review):
{
  "mode": "team",
  "briefing": {
    "client": "Name/Company",
    "resource": "Team member name",
    "callType": "Implementation/Support/Other",
    "date": "From transcript or Unknown",
    "duration": "If determinable or Unknown",
    "risk": "Low/Medium/High",
    "riskReason": "One line reason if Medium/High, empty string if Low"
  },
  "callSummary": "Two paragraphs on what was covered, accomplished, client temperature.",
  "nextSteps": [
    {"action": "What needs doing", "owner": "Who", "vague": false}
  ],
  "sentimentArc": "One to two sentences on tone shifts across the call.",
  "performance": {
    "clarity": "One to two sentences with specific moments.",
    "pacing": "One to two sentences.",
    "expectationManagement": "One to two sentences.",
    "technicalCommand": "One to two sentences."
  },
  "questionQuality": "One to two sentences.",
  "redFlags": [
    {"severity": "HIGH/MEDIUM-HIGH/MEDIUM/LOW", "issue": "Brief label", "description": "Details"}
  ]
}

RULES:
- No em dashes. Use commas, full stops, or restructure.
- No filler phrases. Get into it.
- British English spelling (analyse, prioritise, colour).
- Be direct about performance issues. Honesty, not diplomacy.
- Evaluate offshore resources against realistic standards, not perfection.
- If no red flags, return empty array for redFlags.`;

const SAMPLE_TRANSCRIPT = `[00:00] - Sam
Hey Marcus, good to see you again. Thanks for jumping on.

[00:05] - Marcus Chen (TechFlow Solutions)
Yeah, no worries. Appreciate you making time. So as I mentioned in the email, we've been running into some serious issues with our current CRM setup. We're on HubSpot right now but honestly it's become a bit of a nightmare.

[00:22] - Sam
Tell me more about that. What's breaking?

[00:25] - Marcus Chen (TechFlow Solutions)
Where do I start. We've got about 2,000 contacts that are basically in limbo. The pipeline stages don't match our actual sales process, so our reps are just kind of winging it. Half the automations we set up last year are either broken or sending the wrong emails. And reporting is basically useless because the data's so messy.

[00:48] - Sam
That's painful. How many reps are using the system actively?

[00:52] - Marcus Chen (TechFlow Solutions)
We've got eight salespeople. But honestly, maybe four of them actually use it properly. The rest just log stuff in spreadsheets because they've given up on the CRM.

[01:02] - Sam
Classic. And what does your sales process actually look like? Walk me through the stages.

[01:08] - Marcus Chen (TechFlow Solutions)
So a lead comes in, usually through our website or LinkedIn ads. Then someone qualifies them, we do a discovery call, then a demo, then proposal, negotiation, closed won or lost. Pretty standard B2B SaaS stuff. But in HubSpot we've got like twelve stages that nobody understands. Someone set it up two years ago and it just grew into this monster.

[01:35] - Sam
Got it. And you mentioned you're looking at GoHighLevel. What drew you to that?

[01:40] - Marcus Chen (TechFlow Solutions)
A few things. One of our investors actually recommended it. Said it's way more flexible for the kind of outbound we do. Plus the pricing model works better for us since we're scaling the team. We're planning to go from eight to fifteen reps by Q3. On HubSpot that would cost us a fortune.

[02:02] - Sam
Makes sense. The scaling economics with GHL are significantly better. Now, are you also using any marketing automation? Email sequences, SMS, that kind of thing?

[02:12] - Marcus Chen (TechFlow Solutions)
We use Mailchimp for our newsletter and then HubSpot sequences for sales outreach. We've also been experimenting with SMS through a separate tool called TextMagic. It's all very disconnected.

[02:28] - Sam
So three different platforms for what could be one workflow. That's where GHL really shines honestly. You can consolidate email, SMS, pipeline management, even your funnel pages into one ecosystem. 

[02:42] - Marcus Chen (TechFlow Solutions)
That's exactly what we want. The question for us is really about the migration. We've got two years of data in HubSpot. All our contacts, deal history, email templates. How painful is that going to be?

[02:58] - Sam
It's a valid concern. Migrations are never zero pain, but we've done this exact move, HubSpot to GHL, probably twenty times now. The key is we do a proper data audit first, clean up what needs cleaning, map your fields correctly, and then migrate in stages rather than big bang. Usually takes about three to four weeks end to end.

[03:20] - Marcus Chen (TechFlow Solutions)
Three to four weeks is fine. We were budgeting for two months honestly. What about training? My team are not the most tech-savvy bunch.

[03:30] - Sam
Training is baked into our process. We don't just hand over a configured system and wave goodbye. We do hands-on sessions with your team, usually two or three rounds, and then we're available for support after. The goal is your team feels confident within the first month.

[03:48] - Marcus Chen (TechFlow Solutions)
That's reassuring. What does something like this typically cost? Ballpark.

[03:54] - Sam
For a migration plus setup of this scope, eight users, pipeline rebuild, automation migration, training, you're looking at somewhere in the range of three to five thousand pounds. I'd need to scope it properly after an audit, but that's the neighbourhood. Then GHL itself is significantly cheaper per month than what you're paying HubSpot.

[04:18] - Marcus Chen (TechFlow Solutions)
That's actually less than I expected. We're paying HubSpot about two thousand a month right now for the Sales Hub Enterprise.

[04:28] - Sam
Yeah, you'll probably be paying a fraction of that on GHL. So the migration cost pays for itself in about two months.

[04:36] - Marcus Chen (TechFlow Solutions)
Right. OK, I think I've heard enough to be interested. What's the next step from here?

[04:42] - Sam
Next step would be for me to get access to your HubSpot instance, read-only is fine, so we can do a proper audit. I'll put together a detailed scope with exact pricing and a timeline. Should take me about two to three days. Then we jump on another call to walk through it and if you're happy, we get started.

[05:00] - Marcus Chen (TechFlow Solutions)
Perfect. I'll send you the access details this afternoon. One last thing, do you have any case studies from similar migrations? Would be good to show my co-founder.

[05:12] - Sam
Absolutely. I'll send over two or three relevant ones with the proposal. We did one for a SaaS company about your size last quarter that went really smoothly. I'll include that one specifically.

[05:24] - Marcus Chen (TechFlow Solutions)
Brilliant. Thanks Sam, this has been really helpful.

[05:28] - Sam
Cheers Marcus. Speak soon.`;

// --- Severity color helpers ---
const severityColor = (sev) => {
  if (sev.includes("HIGH")) return { bg: "#ff4d4f15", border: "#ff4d4f", text: "#ff4d4f" };
  if (sev.includes("MEDIUM")) return { bg: "#fa8c1615", border: "#fa8c16", text: "#fa8c16" };
  return { bg: "#52c41a15", border: "#52c41a", text: "#52c41a" };
};

const riskColor = (risk) => {
  if (risk === "High") return "#ff4d4f";
  if (risk === "Medium") return "#fa8c16";
  return "#52c41a";
};

// --- Components ---

function Pill({ children, color }) {
  return (
    <span style={{
      display: "inline-block",
      padding: "2px 10px",
      borderRadius: 4,
      fontSize: 11,
      fontWeight: 700,
      letterSpacing: "0.06em",
      textTransform: "uppercase",
      color: color,
      background: color + "18",
      border: `1px solid ${color}50`,
    }}>{children}</span>
  );
}

function BriefingRow({ label, value, accent }) {
  return (
    <div style={{ display: "flex", gap: 12, padding: "6px 0", borderBottom: "1px solid #1a1a2e" }}>
      <span style={{ width: 100, flexShrink: 0, fontSize: 11, fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", color: "#6c6c8a" }}>{label}</span>
      <span style={{ fontSize: 14, color: accent || "#e0e0f0", fontWeight: accent ? 600 : 400 }}>{value}</span>
    </div>
  );
}

function SectionTitle({ children, icon }) {
  return (
    <h3 style={{
      margin: "28px 0 12px",
      fontSize: 12,
      fontWeight: 700,
      letterSpacing: "0.12em",
      textTransform: "uppercase",
      color: "#7b6fef",
      display: "flex",
      alignItems: "center",
      gap: 8,
    }}>
      <span style={{ fontSize: 16 }}>{icon}</span>
      {children}
    </h3>
  );
}

function FounderResult({ data }) {
  const { briefing, context, commitments } = data;
  return (
    <div>
      <div style={{ background: "#0d0d1a", borderRadius: 10, padding: 20, border: "1px solid #1f1f3a", marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <span style={{ fontSize: 18, fontWeight: 700, color: "#e0e0f0" }}>{briefing.client}</span>
          <Pill color={riskColor(briefing.risk)}>{briefing.risk} Risk</Pill>
        </div>
        <BriefingRow label="Call Type" value={briefing.callType} />
        <BriefingRow label="Vertical" value={briefing.vertical} accent="#7b6fef" />
        <BriefingRow label="Date" value={briefing.date} />
        <BriefingRow label="Status" value={briefing.status} />
      </div>

      <SectionTitle icon="📋">Context</SectionTitle>
      <p style={{ fontSize: 14, lineHeight: 1.7, color: "#c0c0d8", whiteSpace: "pre-wrap" }}>{context}</p>

      <SectionTitle icon="🤝">Commitments</SectionTitle>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {commitments.map((c, i) => (
          <div key={i} style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            background: "#0d0d1a", borderRadius: 8, padding: "10px 16px",
            border: "1px solid #1f1f3a",
          }}>
            <span style={{ fontSize: 13, color: "#c0c0d8" }}>{c.commitment}</span>
            <Pill color="#7b6fef">{c.owner}</Pill>
          </div>
        ))}
      </div>
    </div>
  );
}

function TeamResult({ data }) {
  const { briefing, callSummary, nextSteps, sentimentArc, performance, questionQuality, redFlags } = data;
  return (
    <div>
      <div style={{ background: "#0d0d1a", borderRadius: 10, padding: 20, border: "1px solid #1f1f3a", marginBottom: 20 }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <span style={{ fontSize: 18, fontWeight: 700, color: "#e0e0f0" }}>{briefing.client}</span>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <Pill color="#7b6fef">{briefing.resource}</Pill>
            <Pill color={riskColor(briefing.risk)}>{briefing.risk} Risk</Pill>
          </div>
        </div>
        <BriefingRow label="Call Type" value={briefing.callType} />
        <BriefingRow label="Date" value={briefing.date} />
        <BriefingRow label="Duration" value={briefing.duration} />
        {briefing.riskReason && <BriefingRow label="Risk Note" value={briefing.riskReason} accent="#fa8c16" />}
      </div>

      <SectionTitle icon="📝">Call Summary</SectionTitle>
      <p style={{ fontSize: 14, lineHeight: 1.7, color: "#c0c0d8", whiteSpace: "pre-wrap" }}>{callSummary}</p>

      <SectionTitle icon="➡️">Next Steps</SectionTitle>
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        {nextSteps.map((s, i) => (
          <div key={i} style={{
            display: "flex", justifyContent: "space-between", alignItems: "center",
            background: "#0d0d1a", borderRadius: 8, padding: "10px 16px",
            border: "1px solid #1f1f3a",
          }}>
            <span style={{ fontSize: 13, color: "#c0c0d8" }}>
              {s.action}
              {s.vague && <span style={{ color: "#fa8c16", fontSize: 11, marginLeft: 8 }}>(needs clarification)</span>}
            </span>
            <Pill color="#7b6fef">{s.owner}</Pill>
          </div>
        ))}
      </div>

      <SectionTitle icon="📈">Sentiment Arc</SectionTitle>
      <p style={{ fontSize: 14, lineHeight: 1.7, color: "#c0c0d8" }}>{sentimentArc}</p>

      <SectionTitle icon="⭐">Resource Performance</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
        {[
          { label: "Clarity", val: performance.clarity },
          { label: "Pacing", val: performance.pacing },
          { label: "Expectations", val: performance.expectationManagement },
          { label: "Technical", val: performance.technicalCommand },
        ].map((p, i) => (
          <div key={i} style={{
            background: "#0d0d1a", borderRadius: 8, padding: "12px 14px",
            border: "1px solid #1f1f3a",
          }}>
            <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase", color: "#7b6fef", marginBottom: 6 }}>{p.label}</div>
            <div style={{ fontSize: 13, color: "#c0c0d8", lineHeight: 1.6 }}>{p.val}</div>
          </div>
        ))}
      </div>

      <SectionTitle icon="❓">Question Quality</SectionTitle>
      <p style={{ fontSize: 14, lineHeight: 1.7, color: "#c0c0d8" }}>{questionQuality}</p>

      <SectionTitle icon="🚩">Red Flags</SectionTitle>
      {redFlags.length === 0 ? (
        <p style={{ fontSize: 14, color: "#52c41a" }}>No red flags identified.</p>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {redFlags.map((f, i) => {
            const c = severityColor(f.severity);
            return (
              <div key={i} style={{
                background: c.bg, borderRadius: 8, padding: "10px 14px",
                borderLeft: `3px solid ${c.border}`,
              }}>
                <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 4 }}>
                  <Pill color={c.text}>{f.severity}</Pill>
                  <span style={{ fontSize: 13, fontWeight: 600, color: "#e0e0f0" }}>{f.issue}</span>
                </div>
                <div style={{ fontSize: 13, color: "#c0c0d8" }}>{f.description}</div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// --- Main App ---

export default function MeetingAnalyzer() {
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [phase, setPhase] = useState("input"); // input | result
  const textRef = useRef(null);
  const [loadingMsg, setLoadingMsg] = useState(0);

  const loadingMessages = [
    "Scanning transcript for speakers...",
    "Identifying call type and vertical...",
    "Evaluating performance signals...",
    "Compiling briefing card...",
  ];

  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => setLoadingMsg(m => (m + 1) % loadingMessages.length), 2400);
    return () => clearInterval(interval);
  }, [loading]);

  const analyse = async () => {
    if (!transcript.trim()) return;
    setLoading(true);
    setError(null);
    setLoadingMsg(0);
    try {
      // Truncate very long transcripts to ~60k chars to stay within limits
      const maxChars = 60000;
      let transcriptText = transcript.trim();
      if (transcriptText.length > maxChars) {
        transcriptText = transcriptText.slice(0, maxChars) + "\n\n[TRANSCRIPT TRUNCATED — analyse based on what is available above]";
      }

      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4096,
          system: SYSTEM_PROMPT,
          messages: [{ role: "user", content: `Analyse this transcript:\n\n${transcriptText}` }],
        }),
      });

      if (!resp.ok) {
        const errData = await resp.json().catch(() => ({}));
        const msg = errData?.error?.message || `API returned status ${resp.status}`;
        throw new Error(msg);
      }

      const data = await resp.json();

      if (data.type === "error") {
        throw new Error(data.error?.message || "API returned an error");
      }

      const text = data.content?.map(b => b.text || "").join("") || "";
      if (!text) throw new Error("Empty response from API");

      // Clean and parse JSON — handle markdown fences and leading text
      let clean = text.replace(/```json\s*/g, "").replace(/```\s*/g, "").trim();
      // If response starts with non-JSON text, find the first { 
      const firstBrace = clean.indexOf("{");
      if (firstBrace > 0) clean = clean.slice(firstBrace);

      const parsed = JSON.parse(clean);
      setResult(parsed);
      setPhase("result");
    } catch (e) {
      console.error("Analysis error:", e);
      let msg = "Analysis failed. ";
      if (e.message.includes("JSON")) {
        msg += "The model returned an unexpected format. Try again, sometimes a retry fixes it.";
      } else if (e.message.includes("overloaded") || e.message.includes("529")) {
        msg += "Claude is currently overloaded. Wait a moment and try again.";
      } else if (e.message.includes("rate")) {
        msg += "Rate limited. Wait a few seconds and try again.";
      } else {
        msg += e.message;
      }
      setError(msg);
    }
    setLoading(false);
  };

  const reset = () => {
    setPhase("input");
    setResult(null);
    setError(null);
  };

  const loadSample = () => {
    setTranscript(SAMPLE_TRANSCRIPT);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#08081a",
      color: "#e0e0f0",
      fontFamily: "'DM Sans', 'Segoe UI', system-ui, sans-serif",
      padding: "0",
    }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{
        padding: "24px 32px",
        borderBottom: "1px solid #1f1f3a",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        background: "#0a0a1f",
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <img
            src="https://assets.cdn.filesafe.space/qH9nUp0GrOhpeyFU4eDr/media/699c3394679b48879b25b182.jpg"
            alt="DrivenStack"
            style={{ height: 36, borderRadius: 8, objectFit: "contain" }}
          />
          <div>
            <div style={{ fontSize: 15, fontWeight: 700, letterSpacing: "-0.02em" }}>DrivenStack</div>
            <div style={{ fontSize: 11, color: "#6c6c8a", letterSpacing: "0.06em", textTransform: "uppercase" }}>Transcript Analyser</div>
          </div>
        </div>
        {phase === "result" && (
          <button
            onClick={reset}
            style={{
              background: "transparent",
              border: "1px solid #2a2a4a",
              color: "#9090b0",
              padding: "6px 16px",
              borderRadius: 6,
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 500,
              transition: "all 0.2s",
            }}
            onMouseOver={e => { e.target.style.borderColor = "#7b6fef"; e.target.style.color = "#e0e0f0"; }}
            onMouseOut={e => { e.target.style.borderColor = "#2a2a4a"; e.target.style.color = "#9090b0"; }}
          >
            ← New Analysis
          </button>
        )}
      </div>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "32px 24px" }}>

        {/* INPUT PHASE */}
        {phase === "input" && (
          <div style={{ animation: "fadeIn 0.3s ease" }}>
            <div style={{ textAlign: "center", marginBottom: 32 }}>
              <h1 style={{
                fontSize: 28, fontWeight: 700, letterSpacing: "-0.03em",
                background: "linear-gradient(135deg, #e0e0f0, #7b6fef)",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                marginBottom: 8,
              }}>
                Analyse a Call
              </h1>
              <p style={{ fontSize: 14, color: "#6c6c8a", maxWidth: 460, margin: "0 auto" }}>
                Paste a transcript from Fathom, Fireflies, Otter, or any other recording tool. Get a structured briefing in seconds.
              </p>
            </div>

            <div style={{ position: "relative" }}>
              <textarea
                ref={textRef}
                value={transcript}
                onChange={e => setTranscript(e.target.value)}
                placeholder={"[00:00] - Speaker Name\n  What they said...\n\n[00:15] - Another Speaker\n  Their response..."}
                style={{
                  width: "100%",
                  minHeight: 320,
                  background: "#0d0d1a",
                  border: "1px solid #1f1f3a",
                  borderRadius: 10,
                  padding: 20,
                  color: "#c0c0d8",
                  fontSize: 13,
                  fontFamily: "'JetBrains Mono', monospace",
                  lineHeight: 1.7,
                  resize: "vertical",
                  outline: "none",
                  boxSizing: "border-box",
                  transition: "border-color 0.2s",
                }}
                onFocus={e => e.target.style.borderColor = "#7b6fef"}
                onBlur={e => e.target.style.borderColor = "#1f1f3a"}
              />
              {!transcript && (
                <button
                  onClick={loadSample}
                  style={{
                    position: "absolute", bottom: 16, right: 16,
                    background: "#1a1a3a",
                    border: "1px solid #2a2a5a",
                    color: "#7b6fef",
                    padding: "6px 14px",
                    borderRadius: 6,
                    cursor: "pointer",
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  Load sample transcript
                </button>
              )}
            </div>

            {error && (
              <div style={{
                marginTop: 12, padding: "10px 16px",
                background: "#ff4d4f15", border: "1px solid #ff4d4f40",
                borderRadius: 8, color: "#ff7875", fontSize: 13,
              }}>{error}</div>
            )}

            <button
              onClick={analyse}
              disabled={loading || !transcript.trim()}
              style={{
                width: "100%",
                marginTop: 16,
                padding: "14px 0",
                background: loading ? "#2a2a4a" : "linear-gradient(135deg, #7b6fef, #4f46e5)",
                border: "none",
                borderRadius: 10,
                color: loading ? "#6c6c8a" : "#fff",
                fontSize: 15,
                fontWeight: 700,
                cursor: loading ? "not-allowed" : "pointer",
                letterSpacing: "-0.01em",
                transition: "all 0.2s",
                opacity: !transcript.trim() ? 0.5 : 1,
              }}
            >
              {loading ? loadingMessages[loadingMsg] : "Analyse Transcript"}
            </button>

            {loading && (
              <div style={{ marginTop: 16, display: "flex", justifyContent: "center" }}>
                <div style={{
                  width: 200, height: 3, background: "#1a1a3a", borderRadius: 2, overflow: "hidden",
                }}>
                  <div style={{
                    width: "40%", height: "100%",
                    background: "linear-gradient(90deg, #7b6fef, #4f46e5)",
                    borderRadius: 2,
                    animation: "shimmer 1.5s ease-in-out infinite",
                  }} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* RESULT PHASE */}
        {phase === "result" && result && (
          <div style={{ animation: "fadeIn 0.4s ease" }}>
            <div style={{
              display: "inline-block",
              padding: "4px 12px",
              borderRadius: 4,
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "#7b6fef",
              background: "#7b6fef18",
              border: "1px solid #7b6fef40",
              marginBottom: 20,
            }}>
              {result.mode === "founder" ? "Founder Briefing" : "Team Call Review"}
            </div>

            {result.mode === "founder" ? (
              <FounderResult data={result} />
            ) : (
              <TeamResult data={result} />
            )}

            <div style={{
              marginTop: 32, padding: "16px 20px",
              background: "#0d0d1a", borderRadius: 10,
              border: "1px solid #1f1f3a",
              display: "flex", justifyContent: "space-between", alignItems: "center",
            }}>
              <span style={{ fontSize: 12, color: "#6c6c8a" }}>
                Analysed by Claude · Ready to paste into Slack or notes
              </span>
              <button
                onClick={() => {
                  const text = JSON.stringify(result, null, 2);
                  navigator.clipboard?.writeText(text);
                }}
                style={{
                  background: "#1a1a3a",
                  border: "1px solid #2a2a5a",
                  color: "#7b6fef",
                  padding: "6px 14px",
                  borderRadius: 6,
                  cursor: "pointer",
                  fontSize: 12,
                  fontWeight: 600,
                }}
              >
                Copy JSON
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shimmer {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(350%); }
        }
        textarea::placeholder { color: #3a3a5a; }
        * { box-sizing: border-box; margin: 0; }
      `}</style>
    </div>
  );
}
