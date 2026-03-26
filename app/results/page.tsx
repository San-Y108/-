import Link from "next/link";

import { ComparisonTable } from "@/components/results/comparison-table";
import { ResultCard } from "@/components/results/result-card";
import { Badge } from "@/components/ui/badge";
import { SectionCard } from "@/components/ui/section-card";
import { buildRecommendationRun } from "@/lib/recommendation/engine";
import type { RecommendationInput } from "@/lib/types";

export const runtime = "edge";

function buildPersonaReport(input: RecommendationInput) {
  const styleLabel =
    input.trainingPreference === "临床型"
      ? "临床执行型"
      : input.trainingPreference === "学术型"
        ? "科研探索型"
        : "平衡发展型";

  const specialtySuggestion =
    input.trainingPreference === "学术型" && input.researchTolerance === "高"
      ? "你更适合继续深挖科研路径更清晰、读博延展性更强的科室，如神经内科、肿瘤、影像等偏学术延展方向。"
      : input.trainingPreference === "临床型" && input.acceptsHighIntensity
        ? "你更适合轮转扎实、专科训练密集的方向，如外科、麻醉、心内等临床强度较高科室。"
        : "你更适合培养节奏更均衡、长期路径更稳定的方向，可优先比较神经内科、影像、内科学等兼顾训练与生活平衡的科室。";

  const caution =
    input.researchTolerance === "低"
      ? "如果目标科室科研要求偏高，建议把“导师课题压力”和“毕业要求”作为重点核验项。"
      : input.acceptsHighIntensity
        ? "你对强度的容忍度较高，但仍要确认值班、轮转和病区安排是否与你的生活预期一致。"
        : "你更适合先排除轮转与值班强度特别高的方向，避免后续培养体验失衡。";

  return {
    styleLabel,
    summary: `从当前问卷来看，你更像“${styleLabel}”画像：分数 ${input.score} 分，偏好 ${input.trainingPreference} 培养，科研承受度 ${input.researchTolerance}。这意味着你选科室时不应该只看名气，还要看训练节奏、读博通道和附属医院的真实培养模式。`,
    specialtySuggestion,
    caution
  };
}

function parseInput(searchParams: Record<string, string | string[] | undefined>): RecommendationInput {
  const getString = (key: string, fallback: string) => {
    const value = searchParams[key];
    return typeof value === "string" ? value : fallback;
  };

  const parseList = (key: string) => {
    const value = getString(key, "");
    return value ? value.split(",").filter(Boolean) : [];
  };

  return {
    score: Number(getString("score", "360")),
    specialty: getString("specialty", "神经内科"),
    trainingPreference: getString("trainingPreference", "临床型") as RecommendationInput["trainingPreference"],
    researchTolerance: getString("researchTolerance", "中") as RecommendationInput["researchTolerance"],
    phdIntent: getString("phdIntent", "false") === "true",
    regionPreferences: parseList("regionPreferences") as RecommendationInput["regionPreferences"],
    priorityFactors: parseList("priorityFactors") as RecommendationInput["priorityFactors"],
    backgroundTier: getString("backgroundTier", "普通医学院/综合院校") as RecommendationInput["backgroundTier"],
    acceptsHighIntensity: getString("acceptsHighIntensity", "true") === "true",
    hospitalPreference: getString("hospitalPreference", "附属三甲优先") as RecommendationInput["hospitalPreference"]
  };
}

export default async function ResultsPage({
  searchParams
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedSearchParams = await searchParams;
  const input = parseInput(resolvedSearchParams);
  const run = buildRecommendationRun(input);
  const grouped = {
    冲: run.results.filter((item) => item.bucket === "冲"),
    稳: run.results.filter((item) => item.bucket === "稳"),
    保: run.results.filter((item) => item.bucket === "保")
  };
  const topSchool = run.results[0];
  const sourceMix = run.results.filter((item) => item.confidenceLabel === "高可信").length;
  const persona = buildPersonaReport(input);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-3">
          <Badge tone="brand">推荐结果页</Badge>
          <h1 className="text-3xl font-semibold tracking-tight">你的医学考研院校建议</h1>
          <p className="max-w-3xl text-sm leading-6 text-slate">
            结果基于分数匹配、方向匹配、地区偏好、培养模式、科研压力、平台资源、学生反馈和长期发展等十个维度计算。
          </p>
        </div>
        <div className="flex gap-3">
          <Link href="/intake" className="rounded-full border border-line px-4 py-2 text-sm text-slate">
            重新填写
          </Link>
        </div>
      </div>

      <SectionCard className="mb-6">
        <div className="grid gap-4 md:grid-cols-4">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-slate">你的画像</p>
            <p className="mt-2 text-lg font-semibold">{input.specialty}</p>
            <p className="text-sm text-slate">
              {input.score} 分 · {input.trainingPreference} · 科研承受度 {input.researchTolerance}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-slate">地区偏好</p>
            <p className="mt-2 text-sm text-ink">{input.regionPreferences.length ? input.regionPreferences.join(" / ") : "未限定"}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-slate">优先因素</p>
            <p className="mt-2 text-sm text-ink">{input.priorityFactors.join(" / ") || "综合平衡"}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-slate">说明</p>
            <p className="mt-2 text-sm text-slate">录取概率为估算结果，仅供参考，不构成保证。</p>
          </div>
        </div>
      </SectionCard>

      <SectionCard className="mb-6">
        <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-brand">科室选择辅助</p>
            <h2 className="mt-2 text-2xl font-semibold">你的报考画像更接近“{persona.styleLabel}”</h2>
            <p className="mt-3 text-sm leading-7 text-slate">{persona.summary}</p>
          </div>
          <div className="grid gap-3">
            <div className="rounded-2xl bg-mist p-4">
              <p className="text-sm font-medium">科室倾向建议</p>
              <p className="mt-2 text-sm leading-6 text-slate">{persona.specialtySuggestion}</p>
            </div>
            <div className="rounded-2xl bg-mist p-4">
              <p className="text-sm font-medium">需要特别留意</p>
              <p className="mt-2 text-sm leading-6 text-slate">{persona.caution}</p>
            </div>
          </div>
        </div>
      </SectionCard>

      {topSchool && (
        <SectionCard className="mb-6 bg-white">
          <div className="grid gap-5 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-brand">结果摘要</p>
              <h2 className="mt-2 text-2xl font-semibold">当前最值得优先研究的院校是 {topSchool.school.schoolName}</h2>
              <p className="mt-3 text-sm leading-7 text-slate">
                它的综合匹配度为 {topSchool.matchScore} 分，属于“{topSchool.bucket}”档。主要优势在于
                {topSchool.program.specialtyDirection} 方向匹配、{topSchool.school.affiliatedHospital} 平台资源，以及
                {topSchool.school.trainingModel}。如果你只先深入研究 2-3 所学校，可以优先从它和同档位院校开始。
              </p>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl bg-mist p-4">
                <p className="text-xs text-slate">入选院校</p>
                <p className="mt-2 text-2xl font-semibold">{run.results.length}</p>
              </div>
              <div className="rounded-2xl bg-mist p-4">
                <p className="text-xs text-slate">高可信结果</p>
                <p className="mt-2 text-2xl font-semibold">{sourceMix}</p>
              </div>
              <div className="rounded-2xl bg-mist p-4">
                <p className="text-xs text-slate">最高匹配度</p>
                <p className="mt-2 text-2xl font-semibold">{topSchool.matchScore}</p>
              </div>
            </div>
          </div>
        </SectionCard>
      )}

      <div className="space-y-8">
        {(["冲", "稳", "保"] as const).map((bucket) => (
          <section key={bucket} className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-semibold">{bucket} 院校池</h2>
                <p className="mt-1 text-sm text-slate">
                  {bucket === "冲" && "分数或竞争压力偏高，但值得重点冲刺准备。"}
                  {bucket === "稳" && "匹配度和风险相对平衡，是当前推荐的中轴选择。"}
                  {bucket === "保" && "适合作为稳妥备选，但仍需结合复试和当年名额判断。"}
                </p>
              </div>
              <Badge>{grouped[bucket].length} 所</Badge>
            </div>
            <div className="grid gap-5">
              {grouped[bucket].length ? (
                grouped[bucket].map((item) => <ResultCard key={`${item.school.id}-${item.program.id}`} item={item} input={input} />)
              ) : (
                <SectionCard>
                  <p className="text-sm text-slate">当前输入下暂无该档位院校，建议调整地区偏好或分数策略后再试。</p>
                </SectionCard>
              )}
            </div>
          </section>
        ))}
      </div>

      <div className="mt-8">
        <ComparisonTable results={run.results} />
      </div>
    </div>
  );
}
