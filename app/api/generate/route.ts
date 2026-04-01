import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

export async function POST(req: NextRequest) {
  try {
    const { goal } = await req.json();

    if (!goal?.trim()) {
      return NextResponse.json({ error: "Please describe your genealogical research goal." }, { status: 400 });
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json({ error: "API key not configured." }, { status: 500 });
    }

    const client = new OpenAI({ apiKey, baseURL: "https://api.deepseek.com/v1" });

    const response = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        {
          role: "system",
          content: `You are an expert genealogical researcher specializing in family history research methodology, archival research, and genealogical record analysis. Generate strategic research plans that help trace family lineages using appropriate genealogical sources, geographic context, and research methodology. Format responses with ## section headers, **bold** key terms, and structured sections.`,
        },
        {
          role: "user",
          content: `Generate a genealogical research strategy for the following research goal.\n\nResearch Goal:\n${goal}\n\nPlease provide:\n1. **Research Objective** — A clear restatement of the research goal and what lineage or family connection is being investigated.\n2. **Known Information Assessment** — What information is already confirmed? What gaps need to be filled?\n3. **Recommended Starting Points** — First records and sources to search, including census records, vital records, church records, immigration records, and military records.\n4. **Key Record Types** — Specific genealogical records most relevant to this research (e.g., BMD certificates, passenger manifests, land records, wills, military pensions).\n5. **Geographic Focus** — Which countries, regions, or archives are most relevant? Are there migration patterns to consider?\n6. **Methodology** — Research methodology including the FAN club principle (friends, associates, neighbors), cluster research, and triangulation.\n7. **Potential Challenges** — Common obstacles in this type of research (name variations, record loss, illegitimacy, slavery, immigration, language barriers).\n8. **Recommended Resources** — Key websites, archives, databases, and reference works to consult.\n9. **Research Plan** — A step-by-step research plan with priorities and logical order.\n\nFormat with ## section headers and numbered/bulleted lists.`,
        },
      ],
    });

    const output = response.choices[0]?.message?.content || "No response generated.";
    return NextResponse.json({ output });
  } catch (err: unknown) {
    console.error("Generate error:", err);
    const message = err instanceof Error ? err.message : "Internal server error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
