import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { manuscriptTitle, field, mainClaims, methodology, reviewerRole } = body;

  if (!manuscriptTitle || !field) {
    return NextResponse.json({ error: "Manuscript title and field are required" }, { status: 400 });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "API key not configured" }, { status: 500 });
  }

  const prompt = `You are an expert peer reviewer in ${field || "a scientific field"}. You are acting as a ${reviewerRole || "external reviewer"}. Provide a rigorous, constructive, and fair peer review.

**Manuscript Title:** ${manuscriptTitle}
**Field:** ${field}
**Main Claims:** ${mainClaims || "Not specified"}
**Methodology:** ${methodology || "Not specified"}
**Reviewer Role:** ${reviewerRole || "External Reviewer"}

Please provide:

## OVERALL RECOMMENDATION
State your recommendation clearly: Major Revision / Minor Revision / Accept / Reject

## SUMMARY OF MANUSCRIPT
Brief 2–3 sentence summary of what the manuscript does and its main contribution.

## MAJOR ISSUES (Critical)
List 2–5 major issues that must be addressed before publication:
- For each: describe the issue, why it is a problem, and what is needed to address it
- Categories: validity of claims, methodological flaws, insufficient data, logical errors, missing controls

## MINOR ISSUES
List 4–6 minor issues:
- Clarity and writing quality
- Figure/table presentation
- Citation gaps
- Supplementary material suggestions

## QUESTIONS FOR AUTHORS
Provide 5–8 specific questions the authors must answer in their rebuttal. Be pointed and scientific.

## STRENGTHS
Acknowledge 2–4 genuine strengths of the manuscript.

## RECOMMENDATIONS FOR REVISION
Provide a clear list of what must be done (major) vs. should be done (minor) in revision.

Be rigorous, fair, specific, and constructive. Ground your criticism in evidence.`;

  try {
    const response = await fetch("https://api.deepseek.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [{ role: "user", content: prompt }],
        temperature: 0.7,
        max_tokens: 2500,
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      return NextResponse.json({ error: `DeepSeek API error: ${err}` }, { status: 502 });
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content || "No response generated.";
    return NextResponse.json({ result: content });
  } catch (e: unknown) {
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
