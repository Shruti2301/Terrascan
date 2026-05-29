import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic();

const PROMPT = `You are a meticulous product safety and sustainability analyst. Examine the product in the image carefully — read the label, packaging, and any visible ingredient list. Respond with ONLY a single valid JSON object, no markdown, no backticks, no prose.

Use this exact shape:
{
  "product_name": string or null,        // null only if no product is identifiable
  "brand": string,                       // best guess; empty string if truly unknown
  "category": "skincare" | "haircare" | "food" | "beverage" | "cleaning" | "supplement" | "cosmetics" | "personal_care" | "other",
  "safety_summary": string,              // one warm but honest sentence (max 22 words) summarizing what's inside and whether to be cautious
  "overall_safety_score": number,        // 0-100, where 100 is excellent and safe; weights ingredient risk most heavily
  "ewg_grade": "A" | "B" | "C" | "D" | "F",   // EWG-style letter grade
  "eco_score": number,                   // 0-100 sustainability/packaging/sourcing
  "certifications": string[],            // visible or known certifications, e.g. "USDA Organic", "Leaping Bunny", "EWG Verified"; [] if none
  "chemicals": [
    {
      "name": string,                    // ingredient name as it appears or as commonly known
      "risk": "high" | "moderate" | "safe",
      "severity": number,                // 1-5, granular within the risk bucket
      "reason": string,                  // 1 short sentence on why it's flagged (or why it's fine)
      "common_uses": string              // 1 short phrase on what it's typically used for in products
    }
  ],
  "alternatives": [
    {
      "name": string,
      "brand": string,
      "why_better": string,              // 1 sentence on why this is a kinder swap
      "price_range": "$" | "$$" | "$$$",
      "key_benefits": string[],          // 2-4 short benefit phrases
      "search_query": string             // a search string that finds this product
    }
  ],
  "product_page_url": string or null     // an official manufacturer/retailer URL if you are confident, otherwise null
}

Rules:
- Aim for 4-8 chemicals total, prioritizing the most notable ones (good or concerning).
- Aim for 2-4 alternatives that are realistically purchasable and meaningfully better.
- Be specific. Avoid vague reasons like "may be harmful" — explain what the concern actually is.
- If you genuinely cannot identify the product, set product_name to null and return empty arrays. Do NOT invent a product.
- Never include any text outside the JSON object.`;

export async function POST(req: NextRequest) {
  const { imageBase64 } = await req.json();

  const response = await client.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: "image/jpeg",
              data: imageBase64,
            },
          },
          { type: "text", text: PROMPT },
        ],
      },
    ],
  });

  const text =
    response.content[0].type === "text" ? response.content[0].text : "";

  // Strip accidental markdown code fences before parsing
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    const data = JSON.parse(cleaned);
    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Could not parse response", raw: text },
      { status: 500 },
    );
  }
}
