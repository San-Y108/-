"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";

import { SectionCard } from "@/components/ui/section-card";
import type { BackgroundTier, CareerPreference, HospitalPreference, Region, ResearchTolerance, TrainingPreference } from "@/lib/types";

type WizardState = {
  score: number;
  specialty: string;
  trainingPreference: TrainingPreference;
  researchTolerance: ResearchTolerance;
  phdIntent: boolean;
  regionPreferences: Region[];
  priorityFactors: CareerPreference[];
  backgroundTier: BackgroundTier;
  acceptsHighIntensity: boolean;
  hospitalPreference: HospitalPreference;
};

const initialState: WizardState = {
  score: 360,
  specialty: "神经内科",
  trainingPreference: "临床型",
  researchTolerance: "中",
  phdIntent: false,
  regionPreferences: ["华东"],
  priorityFactors: ["培养质量优先", "就业优先"],
  backgroundTier: "普通医学院/综合院校",
  acceptsHighIntensity: true,
  hospitalPreference: "附属三甲优先"
};

const steps = [
  "基础分数",
  "方向偏好",
  "培养与科研",
  "地区与长期目标",
  "结果偏好"
];

const regionOptions: Region[] = ["华北", "华东", "华中", "华南", "西南", "西北", "东北", "北上广"];
const priorityOptions: CareerPreference[] = ["就业优先", "平台优先", "导师优先", "性价比优先", "城市优先", "培养质量优先"];

function encodeQuery(state: WizardState) {
  const params = new URLSearchParams();
  params.set("score", String(state.score));
  params.set("specialty", state.specialty);
  params.set("trainingPreference", state.trainingPreference);
  params.set("researchTolerance", state.researchTolerance);
  params.set("phdIntent", String(state.phdIntent));
  params.set("regionPreferences", state.regionPreferences.join(","));
  params.set("priorityFactors", state.priorityFactors.join(","));
  params.set("backgroundTier", state.backgroundTier);
  params.set("acceptsHighIntensity", String(state.acceptsHighIntensity));
  params.set("hospitalPreference", state.hospitalPreference);
  return params.toString();
}

function MultiSelectPills<T extends string>({
  options,
  values,
  onToggle
}: {
  options: T[];
  values: T[];
  onToggle: (value: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-3">
      {options.map((option) => {
        const selected = values.includes(option);
        return (
          <button
            key={option}
            type="button"
            onClick={() => onToggle(option)}
            className={`rounded-full border px-4 py-2 text-sm transition ${
              selected ? "border-brand bg-brand text-white" : "border-line bg-white text-slate hover:border-brand/50"
            }`}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

export function IntakeWizard() {
  const router = useRouter();
  const [stepIndex, setStepIndex] = useState(0);
  const [state, setState] = useState<WizardState>(initialState);
  const progress = useMemo(() => Math.round(((stepIndex + 1) / steps.length) * 100), [stepIndex]);

  const next = () => setStepIndex((current) => Math.min(current + 1, steps.length - 1));
  const previous = () => setStepIndex((current) => Math.max(current - 1, 0));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-3">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-brand">信息输入页</p>
        <h1 className="text-3xl font-semibold tracking-tight">用顾问式问卷快速建立你的报考画像</h1>
        <p className="max-w-3xl text-sm leading-6 text-slate">
          每一步只问少量关键问题。系统会把你的分数、方向、地区、培养模式、科研承受度与长期目标转换成可解释推荐。
        </p>
      </div>

      <SectionCard className="mb-6 overflow-hidden p-0">
        <div className="border-b border-line bg-mist px-6 py-4">
          <div className="mb-3 flex items-center justify-between text-sm">
            <span className="font-medium text-ink">
              第 {stepIndex + 1} 步 / {steps.length} 步
            </span>
            <span className="text-slate">{progress}%</span>
          </div>
          <div className="h-2 rounded-full bg-white">
            <div className="h-2 rounded-full bg-brand transition-all" style={{ width: `${progress}%` }} />
          </div>
          <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate">
            {steps.map((step, index) => (
              <span key={step} className={index === stepIndex ? "font-semibold text-ink" : ""}>
                {step}
              </span>
            ))}
          </div>
        </div>

        <div className="space-y-6 px-6 py-8">
          {stepIndex === 0 && (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium">预估初试分数</label>
                <input
                  type="range"
                  min={320}
                  max={420}
                  value={state.score}
                  onChange={(event) => setState((current) => ({ ...current, score: Number(event.target.value) }))}
                  className="w-full"
                />
                <div className="mt-3 flex items-center justify-between text-sm text-slate">
                  <span>320</span>
                  <span className="rounded-full bg-mist px-4 py-2 font-semibold text-ink">{state.score} 分</span>
                  <span>420</span>
                </div>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">本科背景层级</label>
                <select
                  value={state.backgroundTier}
                  onChange={(event) =>
                    setState((current) => ({ ...current, backgroundTier: event.target.value as BackgroundTier }))
                  }
                  className="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm"
                >
                  <option>双一流/强势医学院</option>
                  <option>普通医学院/综合院校</option>
                  <option>跨层级冲刺</option>
                </select>
                <p className="mt-2 text-xs leading-5 text-slate">仅用于拟合录取难度和冲刺策略，不用于做任何歧视性判断。</p>
              </div>
            </>
          )}

          {stepIndex === 1 && (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium">目标方向 / 喜欢的科室</label>
                <input
                  value={state.specialty}
                  onChange={(event) => setState((current) => ({ ...current, specialty: event.target.value }))}
                  className="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm"
                  placeholder="如神经内科、心内科、影像、外科"
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">是否接受高强度科室</label>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { value: true, title: "可以接受", desc: "适合轮转紧凑、值班频繁或科研节奏快的方向。" },
                    { value: false, title: "更希望平衡", desc: "优先推荐节奏更平衡、训练方式更稳妥的项目。" }
                  ].map((option) => (
                    <button
                      key={option.title}
                      type="button"
                      onClick={() => setState((current) => ({ ...current, acceptsHighIntensity: option.value }))}
                      className={`rounded-2xl border p-4 text-left ${
                        state.acceptsHighIntensity === option.value ? "border-brand bg-brand/5" : "border-line"
                      }`}
                    >
                      <p className="font-medium">{option.title}</p>
                      <p className="mt-2 text-sm leading-6 text-slate">{option.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {stepIndex === 2 && (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium">你更偏向哪种培养模式？</label>
                <div className="grid gap-3 sm:grid-cols-3">
                  {(["临床型", "学术型", "均可"] as TrainingPreference[]).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setState((current) => ({ ...current, trainingPreference: option }))}
                      className={`rounded-2xl border p-4 text-left ${
                        state.trainingPreference === option ? "border-brand bg-brand/5" : "border-line"
                      }`}
                    >
                      <p className="font-medium">{option}</p>
                      <p className="mt-2 text-sm text-slate">
                        {option === "临床型" && "优先考虑轮转、附属医院和就业导向。"}
                        {option === "学术型" && "优先考虑课题组、论文训练和读博延展。"}
                        {option === "均可" && "让系统按综合匹配度平衡推荐。"}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">你愿意承受多大的科研压力？</label>
                <div className="grid gap-3 sm:grid-cols-3">
                  {(["低", "中", "高"] as ResearchTolerance[]).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setState((current) => ({ ...current, researchTolerance: option }))}
                      className={`rounded-2xl border p-4 text-left ${
                        state.researchTolerance === option ? "border-brand bg-brand/5" : "border-line"
                      }`}
                    >
                      <p className="font-medium">{option}</p>
                      <p className="mt-2 text-sm text-slate">
                        {option === "低" && "更适合把重心放在规范化培养与就业。"}
                        {option === "中" && "可以接受常规科研任务，但不希望长期高压。"}
                        {option === "高" && "愿意进入项目密集、读博导向强的平台。"}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {stepIndex === 3 && (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium">地区偏好</label>
                <p className="mb-4 text-xs leading-5 text-slate">可多选。系统会把城市、区域和平台集中度一起纳入计算。</p>
                <MultiSelectPills
                  options={regionOptions}
                  values={state.regionPreferences}
                  onToggle={(value) =>
                    setState((current) => ({
                      ...current,
                      regionPreferences: current.regionPreferences.includes(value)
                        ? current.regionPreferences.filter((item) => item !== value)
                        : [...current.regionPreferences, value]
                    }))
                  }
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">是否倾向读博</label>
                <div className="grid gap-3 sm:grid-cols-2">
                  {[
                    { value: true, title: "倾向继续读博", desc: "系统会提高对课题组、平台和博士路径的权重。" },
                    { value: false, title: "硕士后更偏就业", desc: "系统会提高附院实力、训练质量和就业导向权重。" }
                  ].map((option) => (
                    <button
                      key={option.title}
                      type="button"
                      onClick={() => setState((current) => ({ ...current, phdIntent: option.value }))}
                      className={`rounded-2xl border p-4 text-left ${
                        state.phdIntent === option.value ? "border-brand bg-brand/5" : "border-line"
                      }`}
                    >
                      <p className="font-medium">{option.title}</p>
                      <p className="mt-2 text-sm leading-6 text-slate">{option.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {stepIndex === 4 && (
            <>
              <div>
                <label className="mb-2 block text-sm font-medium">你最优先看重什么？</label>
                <p className="mb-4 text-xs leading-5 text-slate">可多选。系统会据此动态调整平台、城市、培养质量、就业等维度的影响。</p>
                <MultiSelectPills
                  options={priorityOptions}
                  values={state.priorityFactors}
                  onToggle={(value) =>
                    setState((current) => ({
                      ...current,
                      priorityFactors: current.priorityFactors.includes(value)
                        ? current.priorityFactors.filter((item) => item !== value)
                        : [...current.priorityFactors, value]
                    }))
                  }
                />
              </div>
              <div>
                <label className="mb-2 block text-sm font-medium">医院偏好</label>
                <select
                  value={state.hospitalPreference}
                  onChange={(event) =>
                    setState((current) => ({ ...current, hospitalPreference: event.target.value as HospitalPreference }))
                  }
                  className="w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm"
                >
                  <option>附属三甲优先</option>
                  <option>普通医学院校也接受</option>
                  <option>均可</option>
                </select>
              </div>
            </>
          )}

          <div className="flex items-center justify-between border-t border-line pt-6">
            <button
              type="button"
              onClick={previous}
              disabled={stepIndex === 0}
              className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-slate disabled:cursor-not-allowed disabled:opacity-50"
            >
              <ArrowLeft className="h-4 w-4" />
              上一步
            </button>

            {stepIndex < steps.length - 1 ? (
              <button
                type="button"
                onClick={next}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-white"
              >
                下一步
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => router.push(`/results?${encodeQuery(state)}`)}
                className="inline-flex items-center gap-2 rounded-full bg-brand px-5 py-2.5 text-sm font-medium text-white"
              >
                生成推荐结果
                <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
