import { NextResponse } from "next/server";

import { getRuntimeStore } from "@/lib/data/runtime-store";
import type { School } from "@/lib/types";

export const runtime = "edge";

export async function POST(request: Request) {
  const { entityType, payload } = (await request.json()) as { entityType: string; payload: string };

  if (entityType !== "schools") {
    return NextResponse.json({ ok: false, message: "当前 MVP 仅实现学校数据导入。" }, { status: 400 });
  }

  try {
    const parsed = JSON.parse(payload) as School[];
    getRuntimeStore().importedSchools = parsed;

    return NextResponse.json({
      ok: true,
      message: `已导入 ${parsed.length} 条学校数据（当前运行实例内有效）。`
    });
  } catch {
    return NextResponse.json({ ok: false, message: "JSON 解析失败，请检查格式。" }, { status: 400 });
  }
}
