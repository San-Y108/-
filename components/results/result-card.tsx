"use client";

import Link from "next/link";
import { Copy, GraduationCap, Hospital, MapPin, Microscope, TriangleAlert } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { SectionCard } from "@/components/ui/section-card";
import type { RecommendationInput, RecommendationResultItem } from "@/lib/types";

function buildShareQuery(input: RecommendationInput) {
  return new URLSearchParams({
    score: String(input.score),
    specialty: input.specialty,
    trainingPreference: input.trainingPreference,
    researchTolerance: input.researchTolerance,
    phdIntent: String(input.phdIntent),
    regionPreferences: input.regionPreferences.join(","),
    priorityFactors: input.priorityFactors.join(","),
    backgroundTier: input.backgroundTier,
    acceptsHighIntensity: String(input.acceptsHighIntensity),
    hospitalPreference: input.hospitalPreference
  }).toString();
}

export function ResultCard({ item, input }: { item: RecommendationResultItem; input: RecommendationInput }) {
  const detailsQuery = buildShareQuery(input);
  const summary = `${item.bucket}｜${item.school.schoolName} ${item.program.specialtyDirection}｜匹配度 ${item.matchScore}｜录取概率估算 ${item.estimatedAdmissionProbability}%`;
  const fitSummary =
    item.dimensions.longTermFit >= 85
      ? "与你的长期发展方向高度一致"
      : item.dimensions.longTermFit >= 72
        ? "长期发展整体匹配"
        : "长期路径需要你进一步确认";
  const trainingSummary =
    item.dimensions.trainingMatch >= 88
      ? "培养模式很贴近你的偏好"
      : item.dimensions.trainingMatch >= 72
        ? "培养模式基本匹配"
        : "培养模式存在一定偏差";
  const intensitySummary =
    item.school.clinicalIntensity >= 88
      ? "临床节奏偏快"
      : item.school.clinicalIntensity >= 76
        ? "临床节奏中高"
        : "临床节奏相对平衡";
  const sourceSummary =
    item.informationCompleteness >= 85 ? "官方与高可信来源较充分" : item.informationCompleteness >= 68 ? "官方与公开经验来源混合" : "公开资料偏少，需继续尽调";

  return (
    <SectionCard className="space-y-5">
      <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone={item.bucket === "冲" ? "warn" : item.bucket === "稳" ? "brand" : "default"}>{item.bucket}</Badge>
            <h3 className="text-xl font-semibold">{item.school.schoolName}</h3>
            <Badge>{item.program.programName}</Badge>
            <Badge>{item.program.degreeType}</Badge>
          </div>
          <p className="text-sm text-slate">
            {item.school.city} · {item.school.affiliatedHospital} · {item.program.specialtyDirection}
          </p>
          <p className="max-w-2xl text-sm leading-6 text-slate">
            {fitSummary}，{trainingSummary}。该项目以“{item.school.trainingModel}”为主，当前判断为 {sourceSummary}。
          </p>
        </div>
        <div className="grid grid-cols-3 gap-3 md:min-w-[280px]">
          <div className="rounded-2xl bg-mist p-3 text-center">
            <p className="text-xs text-slate">匹配度</p>
            <p className="mt-1 text-2xl font-semibold">{item.matchScore}</p>
          </div>
          <div className="rounded-2xl bg-mist p-3 text-center">
            <p className="text-xs text-slate">概率估算</p>
            <p className="mt-1 text-2xl font-semibold">{item.estimatedAdmissionProbability}%</p>
          </div>
          <div className="rounded-2xl bg-mist p-3 text-center">
            <p className="text-xs text-slate">可信度</p>
            <p className="mt-1 text-sm font-semibold">{item.confidenceLabel}</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        <div className="rounded-2xl border border-line bg-mist/70 p-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Hospital className="h-4 w-4 text-brand" />
            平台与附院
          </div>
          <p className="mt-3 text-sm leading-6 text-slate">{item.school.affiliatedHospital}</p>
          <p className="mt-2 text-xs text-slate">平台资源 {Math.round(item.dimensions.platformResources)} 分</p>
        </div>
        <div className="rounded-2xl border border-line bg-mist/70 p-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <Microscope className="h-4 w-4 text-brand" />
            科研与训练
          </div>
          <p className="mt-3 text-sm leading-6 text-slate">{item.school.trainingModel}</p>
          <p className="mt-2 text-xs text-slate">科研压力匹配 {Math.round(item.dimensions.researchPressureMatch)} 分</p>
        </div>
        <div className="rounded-2xl border border-line bg-mist/70 p-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <MapPin className="h-4 w-4 text-brand" />
            城市与区域
          </div>
          <p className="mt-3 text-sm leading-6 text-slate">
            {item.school.city} · {item.school.region}
          </p>
          <p className="mt-2 text-xs text-slate">地区匹配 {Math.round(item.dimensions.regionMatch)} 分</p>
        </div>
        <div className="rounded-2xl border border-line bg-mist/70 p-4">
          <div className="flex items-center gap-2 text-sm font-medium">
            <GraduationCap className="h-4 w-4 text-brand" />
            长期路径
          </div>
          <p className="mt-3 text-sm leading-6 text-slate">{item.school.doctoralPath}</p>
          <p className="mt-2 text-xs text-slate">长期适配 {Math.round(item.dimensions.longTermFit)} 分</p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-line p-4">
          <p className="text-sm font-medium">历年分数线与考试要求</p>
          <div className="mt-3 space-y-2 text-sm leading-6 text-slate">
            <p>初试科目：{item.program.examSubjects.join(" / ")}</p>
            <p>近年区间：{item.program.historicalScoreMin}-{item.program.historicalScoreMax} 分</p>
            {item.program.historicalScores.slice(0, 2).map((record) => (
              <p key={record.year}>
                {record.year} 年：{record.min}-{record.max} 分，{record.note}
              </p>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-line p-4">
          <p className="text-sm font-medium">录取与复试要求</p>
          <div className="mt-3 space-y-2 text-sm leading-6 text-slate">
            {item.program.admissionRequirements.slice(0, 2).map((requirement) => (
              <p key={requirement}>{requirement}</p>
            ))}
            {item.program.reexamNotes.slice(0, 1).map((note) => (
              <p key={note}>复试提示：{note}</p>
            ))}
          </div>
        </div>
        <div className="rounded-2xl border border-line p-4">
          <p className="text-sm font-medium">三栏速览</p>
          <div className="mt-3 space-y-2 text-sm leading-6 text-slate">
            <p>官方信息：培养模式、考试科目、历年分数和复试权重已有基础结构化信息。</p>
            <p>经验反馈：已纳入公开经验摘要，但只作为辅助参考，不视为确定事实。</p>
            <p>风险提示：重点关注复试波动、导师名额和强度是否与你匹配。</p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div>
          <p className="mb-2 text-sm font-medium">推荐原因</p>
          <ul className="space-y-2 text-sm leading-6 text-slate">
            {item.explanation.reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-2 text-sm font-medium">为什么不是更高优先级</p>
          <ul className="space-y-2 text-sm leading-6 text-slate">
            {item.explanation.constraints.map((constraint) => (
              <li key={constraint}>{constraint}</li>
            ))}
          </ul>
        </div>
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-medium">
            <TriangleAlert className="h-4 w-4 text-warm" />
            主要风险
          </div>
          <ul className="space-y-2 text-sm leading-6 text-slate">
            {item.explanation.risks.map((risk) => (
              <li key={risk}>{risk}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-line p-4">
          <p className="text-sm font-medium">培养画像</p>
          <div className="mt-3 space-y-2 text-sm leading-6 text-slate">
            <p>项目类型：{item.program.degreeType}，近年招生 {item.program.enrollmentCount} 人。</p>
            <p>训练重点：{item.program.trainingFocus}。</p>
            <p>临床 / 轮转判断：{intensitySummary}。</p>
          </div>
        </div>
        <div className="rounded-2xl border border-line p-4">
          <p className="text-sm font-medium">更适合谁</p>
          <div className="mt-3 space-y-2 text-sm leading-6 text-slate">
            <p>更适合想读 {item.program.specialtyDirection}、且看重 {input.priorityFactors[0] ?? "综合平衡"} 的学生。</p>
            <p>{input.phdIntent ? "如果你倾向继续读博，这所学校的博士延展性更有吸引力。" : "如果你更偏就业，这所学校的平台与附院资源有现实价值。"}</p>
            <p>{input.acceptsHighIntensity ? "你当前能接受较高强度，这一点与项目训练节奏相对匹配。" : "如果你更希望平衡生活，需要重点核验轮转和值班安排。"}</p>
          </div>
        </div>
        <div className="rounded-2xl border border-line p-4">
          <p className="text-sm font-medium">建议怎么尽调</p>
          <div className="mt-3 space-y-2 text-sm leading-6 text-slate">
            <p>先核对当年招生简章、培养方案和附属医院方向页。</p>
            <p>再确认导师组名额、复试权重和近年方向招生波动。</p>
            <p>最后把公开经验反馈当作补充线索，不直接当确定事实。</p>
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <Link
          href={`/schools/${item.school.slug}?${detailsQuery}`}
          className="rounded-full bg-ink px-4 py-2 text-sm font-medium text-white"
        >
          查看详情
        </Link>
        <button
          type="button"
          onClick={() => navigator.clipboard.writeText(summary)}
          className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-slate"
        >
          <Copy className="h-4 w-4" />
          复制结果摘要
        </button>
        <p className="text-xs text-slate">录取概率为估算结果，仅供参考，不构成保证。</p>
      </div>
    </SectionCard>
  );
}
