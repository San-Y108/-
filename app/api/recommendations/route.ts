import { NextResponse } from "next/server";

import { buildRecommendationRun } from "@/lib/recommendation/engine";
import type { RecommendationInput } from "@/lib/types";

export const runtime = "edge";

export async function POST(request: Request) {
  const input = (await request.json()) as RecommendationInput;
  const run = buildRecommendationRun(input);

  return NextResponse.json(run);
}
