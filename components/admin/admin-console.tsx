"use client";

import { useMemo, useState } from "react";

import { SectionCard } from "@/components/ui/section-card";
import type { DimensionWeights } from "@/lib/types";

const initialPayload = `[
  {
    "id": "custom-school-1",
    "slug": "demo-medical-college",
    "schoolName": "示例医学院",
    "city": "南京",
    "region": "华东",
    "schoolLevel": "演示导入院校",
    "affiliatedHospital": "示例附属医院",
    "specialtyList": ["内科", "影像"],
    "trainingModel": "演示数据",
    "doctoralPath": "待补充",
    "employmentOrientation": "待补充",
    "notes": "通过后台 JSON 导入",
    "platformStrength": 70,
    "hospitalStrength": 72,
    "cityAttractiveness": 82,
    "clinicalIntensity": 68,
    "researchIntensity": 66,
    "featuredPrograms": ["内科学"]
  }
]`;

export function AdminConsole({ initialWeights }: { initialWeights: DimensionWeights }) {
  const [weights, setWeights] = useState(initialWeights);
  const [payload, setPayload] = useState(initialPayload);
  const [importMessage, setImportMessage] = useState("");
  const [weightsMessage, setWeightsMessage] = useState("");
  const weightEntries = useMemo(() => Object.entries(weights) as [keyof DimensionWeights, number][], [weights]);

  async function saveWeights() {
    const response = await fetch("/api/admin/weights", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(weights)
    });
    const data = await response.json();
    setWeightsMessage(data.message);
  }

  async function importData() {
    const response = await fetch("/api/admin/import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ entityType: "schools", payload })
    });
    const data = await response.json();
    setImportMessage(data.message);
  }

  return (
    <div className="grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
      <SectionCard className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold">数据导入</h2>
          <p className="mt-2 text-sm leading-6 text-slate">
            MVP 先支持通过 JSON 导入院校数据。后续可扩展为 CSV、官方采集任务、导师和科研组批量导入。
          </p>
        </div>
        <textarea
          value={payload}
          onChange={(event) => setPayload(event.target.value)}
          className="min-h-[300px] w-full rounded-2xl border border-line bg-mist px-4 py-3 font-mono text-sm"
        />
        <div className="flex items-center gap-4">
          <button onClick={importData} className="rounded-full bg-brand px-4 py-2 text-sm font-medium text-white">
            导入学校数据
          </button>
          <p className="text-sm text-slate">{importMessage}</p>
        </div>
      </SectionCard>

      <SectionCard className="space-y-5">
        <div>
          <h2 className="text-xl font-semibold">权重规则</h2>
          <p className="mt-2 text-sm leading-6 text-slate">
            当前为运行时内存配置，适合演示调权流程。接入 PostgreSQL 后可改为持久化版本。
          </p>
        </div>
        <div className="space-y-4">
          {weightEntries.map(([key, value]) => (
            <div key={key}>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span>{key}</span>
                <span>{value.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min={0.2}
                max={2}
                step={0.05}
                value={value}
                onChange={(event) => setWeights((current) => ({ ...current, [key]: Number(event.target.value) }))}
                className="w-full"
              />
            </div>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <button onClick={saveWeights} className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white">
            保存权重
          </button>
          <p className="text-sm text-slate">{weightsMessage}</p>
        </div>
      </SectionCard>
    </div>
  );
}
