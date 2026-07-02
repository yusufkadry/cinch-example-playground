import { NextResponse } from "next/server";
import { Sandbox, CinchError, type Language } from "@cinch-codes/pangolin";

export const runtime = "nodejs";

/**
 * Server-side execution route. The Cinch API key lives here, never in the
 * browser — the frontend just POSTs { code, language } and gets the result.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const code: unknown = body?.code;
  const language: Language = body?.language === "javascript" ? "javascript" : "python";

  if (typeof code !== "string" || code.length === 0) {
    return NextResponse.json({ error: "code is required" }, { status: 400 });
  }

  const apiKey = process.env.CINCH_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "Server is missing CINCH_API_KEY" },
      { status: 500 }
    );
  }

  try {
    const result = await new Sandbox({ apiKey }).run(code, { language });
    return NextResponse.json(result);
  } catch (err) {
    if (err instanceof CinchError) {
      return NextResponse.json({ error: err.message }, { status: err.status ?? 500 });
    }
    return NextResponse.json({ error: "Unexpected error running code" }, { status: 500 });
  }
}
