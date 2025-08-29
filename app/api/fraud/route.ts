import { NextResponse } from "next/server";
import { z } from "zod";
import { score, Tx } from "@/lib/risk";
import ollama from "ollama";

const schema = z.object({
  amount: z.number().nonnegative(),
  timeDelta: z.number().nonnegative(),
  merchantRisk: z.number().min(0).max(1),
  isInternational: z.boolean(),
  isNight: z.boolean(),
});

const MODEL = process.env.OLLAMA_MODEL || "llama3.1";
const HOST = process.env.OLLAMA_HOST || undefined;

async function sendSMS(to: string, msg: string){ console.log("📩 SMS:", to, msg); }
async function makeCall(to: string, msg: string){ console.log("📞 CALL:", to, msg); }
async function blockCard(cardId: string){ console.log("⛔ BLOCK:", cardId); }

export async function POST(req: Request) {
  const data = await req.json();
  const parsed = schema.safeParse(data);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const tx: Tx = parsed.data;
  const scored = score(tx);

  let actionMessage = "Allowed";
  if (scored.probability > 0.80) {
    await blockCard("CARD-12345");
    await sendSMS("+911234567890", "Your card was automatically blocked due to suspected fraud. Open the app to review.");
    actionMessage = "Auto-blocked card and notified customer.";
  } else if (scored.probability >= 0.80) {
    await makeCall("+911234567890", "Suspicious transaction detected. Please confirm this activity.");
    actionMessage = "Placed automated call to cardholder.";
  } else if (scored.probability >= 0.60) {
    await sendSMS("+911234567890", "Suspicious transaction detected. Reply YES if this was you, NO to block.");
    actionMessage = "Sent confirmation SMS to cardholder.";
  }

  const prompt = `You are a bank fraud analyst. In 3 short bullet points, explain why the model produced this decision.
Transaction: ${JSON.stringify(tx)}
Probability: ${(scored.probability*100).toFixed(2)}%
Action: ${scored.action} (${actionMessage})
Keep it concise and actionable.`;

  let rationale = "";
  try {
    const resp = await ollama.chat({
      host: HOST,
      model: MODEL,
      messages: [{ role: "user", content: prompt }],
      options: { temperature: 0.2 }
    });
    // @ts-ignore - types differ across ollama versions
    rationale = (resp.message?.content || resp.messages?.[0]?.content || "").trim();
  } catch {
    rationale = "LLM rationale unavailable (is Ollama running?).";
  }

  return NextResponse.json({ probability: scored.probability, action: scored.action, actionMessage, rationale });
}
