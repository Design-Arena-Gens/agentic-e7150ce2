import { NextResponse } from "next/server";
import { inputPackSchema } from "@/lib/types";
import { runAgenticFlow } from "@/lib/engine";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const body = await request.json();
  const parsed = inputPackSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "invalid_input",
        details: parsed.error.flatten()
      },
      { status: 400 }
    );
  }

  const runArtifact = runAgenticFlow(parsed.data);

  return NextResponse.json(runArtifact, { status: 200 });
}
