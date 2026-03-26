import { NextResponse } from "next/server";

import { getRuntimeStore } from "@/lib/data/runtime-store";
import type { DimensionWeights } from "@/lib/types";

export const runtime = "edge";

export async function GET() {
  return NextResponse.json(getRuntimeStore().weights);
}

export async function POST(request: Request) {
  const payload = (await request.json()) as DimensionWeights;
  getRuntimeStore().weights = payload;

  return NextResponse.json({
    ok: true,
    message: "权重已更新为当前运行实例配置。"
  });
}
