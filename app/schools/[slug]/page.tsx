import Link from "next/link";
import { notFound } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { SectionCard } from "@/components/ui/section-card";
import { getSchoolDetail } from "@/lib/recommendation/engine";
import type { RecommendationInput } from "@/lib/types";

export const runtime = "edge";

function parseInput(searchParams: Record<string, string | string[] | undefined>): RecommendationInput | undefined {
  const scoreValue = typeof searchParams.score === "string" ? searchParams.score : undefined;
  if (!scoreValue) {
    return undefined;
  }

  const getString = (key: string, fallback: string) => {
    const value = searchParams[key];
    return typeof value === "string" ? value : fallback;
  };

  const parseList = (key: string) => {
    const value = getString(key, "");
    return value ? value.split(",").filter(Boolean) : [];
  };

  return {
    score: Number(scoreValue),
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

export default async function SchoolDetailPage({
  params,
  searchParams
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;
  const input = parseInput(resolvedSearchParams);
  const detail = getSchoolDetail(resolvedParams.slug, input);

  if (!detail) {
    notFound();
  }

  const officialSources = detail.sources.filter((source) => source.credibilityLevel === "high" || source.sourceType === "official");
  const experienceSources = detail.sources.filter((source) => source.credibilityLevel === "medium" || source.sourceType === "interview" || source.sourceType === "forum");
  const riskFeedback = detail.feedback.filter((item) => item.feedbackType === "risk" || item.confidenceLevel !== "high");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3">
            <Badge tone="brand">{detail.school.schoolLevel}</Badge>
            <Badge>{detail.school.city}</Badge>
            <Badge>{detail.program?.degreeType ?? "项目待补充"}</Badge>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight">{detail.school.schoolName}</h1>
          <p className="max-w-3xl text-sm leading-6 text-slate">
            {detail.school.affiliatedHospital} · {detail.school.trainingModel} · {detail.school.doctoralPath}
          </p>
        </div>
        <Link href="/results" className="rounded-full border border-line px-4 py-2 text-sm text-slate">
          返回结果页
        </Link>
      </div>

      {detail.personalizedResult && (
        <SectionCard className="mb-6">
          <div className="grid gap-4 md:grid-cols-4">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-slate">你的档位</p>
              <p className="mt-2 text-2xl font-semibold">{detail.personalizedResult.bucket}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-slate">匹配度</p>
              <p className="mt-2 text-2xl font-semibold">{detail.personalizedResult.matchScore}</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-slate">概率估算</p>
              <p className="mt-2 text-2xl font-semibold">{detail.personalizedResult.estimatedAdmissionProbability}%</p>
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-slate">信息可信度</p>
              <p className="mt-2 text-lg font-semibold">{detail.personalizedResult.confidenceLabel}</p>
            </div>
          </div>
        </SectionCard>
      )}

      {detail.personalizedResult && (
        <SectionCard className="mb-6">
          <div className="grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-brand">院校结论摘要</p>
              <h2 className="mt-2 text-2xl font-semibold">这所学校为什么会出现在你的推荐结果里</h2>
              <div className="mt-3 space-y-2 text-sm leading-7 text-slate">
                {detail.personalizedResult.explanation.reasons.map((reason) => (
                  <p key={reason}>{reason}</p>
                ))}
              </div>
            </div>
            <div className="rounded-2xl bg-mist p-5">
              <p className="text-sm font-medium">这一页最适合解决的问题</p>
              <div className="mt-3 space-y-2 text-sm leading-6 text-slate">
                <p>这所学校到底强在平台、方向，还是培养模式？</p>
                <p>我和它的不匹配点主要在哪里？</p>
                <p>公开信息到底充不充分，哪些需要继续人工核验？</p>
              </div>
            </div>
          </div>
        </SectionCard>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <SectionCard className="space-y-4">
            <h2 className="text-xl font-semibold">学校 / 学院 / 附属医院基本信息</h2>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <p className="text-sm font-medium">专业方向匹配</p>
                <p className="mt-2 text-sm leading-6 text-slate">{detail.school.specialtyList.join("、")}</p>
              </div>
              <div>
                <p className="text-sm font-medium">培养模式与轮转模式</p>
                <p className="mt-2 text-sm leading-6 text-slate">{detail.school.trainingModel}</p>
              </div>
              <div>
                <p className="text-sm font-medium">科研要求 / 毕业要求</p>
                <p className="mt-2 text-sm leading-6 text-slate">当前基于公开培养信息与团队画像做摘要，正式要求仍需以当年培养方案为准。</p>
              </div>
              <div>
                <p className="text-sm font-medium">就业 / 读博倾向</p>
                <p className="mt-2 text-sm leading-6 text-slate">{detail.school.employmentOrientation}；{detail.school.doctoralPath}</p>
              </div>
            </div>
          </SectionCard>

          {detail.program && (
            <SectionCard className="space-y-4">
              <h2 className="text-xl font-semibold">历年分数线与录取要求</h2>
              <div className="grid gap-4 lg:grid-cols-[0.95fr_1.05fr]">
                <div className="rounded-2xl border border-line p-4">
                  <p className="text-sm font-medium">历年分数线</p>
                  <div className="mt-3 space-y-2 text-sm leading-6 text-slate">
                    <p>近年区间：{detail.program.historicalScoreMin}-{detail.program.historicalScoreMax} 分</p>
                    {detail.program.historicalScores.map((record) => (
                      <p key={record.year}>
                        {record.year} 年：{record.min}-{record.max} 分，{record.note}
                      </p>
                    ))}
                  </div>
                </div>
                <div className="rounded-2xl border border-line p-4">
                  <p className="text-sm font-medium">考试科目与复试要求</p>
                  <div className="mt-3 space-y-2 text-sm leading-6 text-slate">
                    <p>初试科目：{detail.program.examSubjects.join(" / ")}</p>
                    <p>复试权重：约 {Math.round(detail.program.reexamWeight * 100)}%</p>
                    {detail.program.admissionRequirements.map((item) => (
                      <p key={item}>{item}</p>
                    ))}
                    {detail.program.reexamNotes.map((item) => (
                      <p key={item}>复试提示：{item}</p>
                    ))}
                  </div>
                </div>
              </div>
            </SectionCard>
          )}

          {detail.personalizedResult && (
            <SectionCard className="space-y-4">
              <h2 className="text-xl font-semibold">匹配维度拆解</h2>
              <div className="grid gap-3 md:grid-cols-2">
                {[
                  ["分数匹配度", detail.personalizedResult.dimensions.scoreMatch],
                  ["方向匹配度", detail.personalizedResult.dimensions.specialtyMatch],
                  ["地区偏好匹配", detail.personalizedResult.dimensions.regionMatch],
                  ["培养模式匹配", detail.personalizedResult.dimensions.trainingMatch],
                  ["科研压力匹配", detail.personalizedResult.dimensions.researchPressureMatch],
                  ["平台资源", detail.personalizedResult.dimensions.platformResources],
                  ["录取风险修正", detail.personalizedResult.dimensions.admissionRisk],
                  ["长期发展适配", detail.personalizedResult.dimensions.longTermFit]
                ].map(([label, value]) => (
                  <div key={label} className="rounded-2xl border border-line p-4">
                    <div className="mb-2 flex items-center justify-between text-sm">
                      <span>{label}</span>
                      <span className="font-semibold">{Math.round(Number(value))}</span>
                    </div>
                    <div className="h-2 rounded-full bg-mist">
                      <div className="h-2 rounded-full bg-brand" style={{ width: `${Math.round(Number(value))}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          )}

          <SectionCard className="space-y-4">
            <h2 className="text-xl font-semibold">导师与科研组画像</h2>
            <div className="grid gap-4">
              {detail.groups.map((group) => (
                <div key={group.id} className="rounded-2xl border border-line p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-semibold">{group.groupName}</h3>
                    <Badge>{group.groupStrength} 分</Badge>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate">研究方向：{group.researchFocus}</p>
                  <p className="mt-2 text-sm leading-6 text-slate">经费与成果：{group.fundingSummary}；{group.publicationSummary}</p>
                  <p className="mt-2 text-sm leading-6 text-slate">培养风格：{group.trainingStyleSummary}</p>
                  <p className="mt-2 text-sm leading-6 text-slate">读博支持：{group.phdPathSupport}</p>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard className="space-y-4">
            <h2 className="text-xl font-semibold">学生评价摘要与风险</h2>
            <div className="grid gap-4">
              {detail.feedback.map((item) => (
                <div key={item.id} className="rounded-2xl border border-line p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge tone={item.feedbackType === "risk" ? "warn" : item.feedbackType === "positive" ? "brand" : "default"}>
                      {item.feedbackType}
                    </Badge>
                    <Badge>{item.confidenceLevel === "high" ? "高可信" : item.confidenceLevel === "medium" ? "中可信" : "低可信"}</Badge>
                  </div>
                  <p className="mt-3 text-sm leading-6 text-slate">{item.summary}</p>
                  <p className="mt-2 text-xs leading-5 text-slate">说明：{item.rawExcerpt}</p>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard className="space-y-4">
            <h2 className="text-xl font-semibold">官方信息 / 经验反馈 / 风险提示</h2>
            <div className="grid gap-4 xl:grid-cols-3">
              <div className="rounded-2xl border border-line p-4">
                <p className="text-sm font-medium">官方信息</p>
                <div className="mt-3 space-y-2 text-sm leading-6 text-slate">
                  <p>培养模式：{detail.school.trainingModel}</p>
                  <p>就业 / 读博倾向：{detail.school.employmentOrientation}；{detail.school.doctoralPath}</p>
                  {officialSources.length ? (
                    officialSources.slice(0, 3).map((source) => <p key={source.id}>来源：{source.title}</p>)
                  ) : (
                    <p>当前官方来源结构已预留，后续接入真实招生简章与培养方案后可自动补强。</p>
                  )}
                </div>
              </div>
              <div className="rounded-2xl border border-line p-4">
                <p className="text-sm font-medium">经验反馈</p>
                <div className="mt-3 space-y-2 text-sm leading-6 text-slate">
                  {detail.feedback.length ? (
                    detail.feedback.slice(0, 3).map((item) => (
                      <p key={item.id}>
                        {item.summary} 说明：{item.confidenceLevel === "high" ? "高可信公开反馈" : item.confidenceLevel === "medium" ? "中可信公开反馈" : "低可信个体反馈"}
                      </p>
                    ))
                  ) : (
                    <p>当前暂无足够公开经验摘要，建议后续补充访谈、经验帖和问答资料。</p>
                  )}
                  {experienceSources.slice(0, 2).map((source) => (
                    <p key={source.id}>补充来源：{source.title}</p>
                  ))}
                </div>
              </div>
              <div className="rounded-2xl border border-line p-4">
                <p className="text-sm font-medium">风险提示</p>
                <div className="mt-3 space-y-2 text-sm leading-6 text-slate">
                  {detail.personalizedResult?.explanation.risks.map((risk) => <p key={risk}>{risk}</p>)}
                  {riskFeedback.slice(0, 2).map((item) => (
                    <p key={item.id}>公开反馈风险：{item.summary}</p>
                  ))}
                  <p>低可信或个体化反馈只能视为补充线索，不能当成确定事实。</p>
                </div>
              </div>
            </div>
          </SectionCard>
        </div>

        <div className="space-y-6">
          {detail.personalizedResult && (
            <SectionCard className="space-y-4">
              <h2 className="text-xl font-semibold">为什么不是更高优先级</h2>
              <div className="space-y-3 text-sm leading-6 text-slate">
                {detail.personalizedResult.explanation.constraints.map((constraint) => (
                  <p key={constraint}>{constraint}</p>
                ))}
              </div>
            </SectionCard>
          )}

          <SectionCard className="space-y-4">
            <h2 className="text-xl font-semibold">适合什么样的学生</h2>
            <div className="space-y-3 text-sm leading-6 text-slate">
              <p>适合重视 {detail.school.featuredPrograms.join("、")} 等方向资源的学生。</p>
              <p>适合希望在 {detail.school.city} 或相近区域发展的考生。</p>
              <p>如果你看重 {detail.school.platformStrength >= 90 ? "平台与附属医院实力" : "培养平衡与性价比"}，这所学校更有吸引力。</p>
              {input && (
                <p>
                  结合你的问卷，更适合把它看作
                  {input.trainingPreference === "学术型" ? "科研成长平台" : input.trainingPreference === "临床型" ? "临床训练平台" : "综合平衡平台"}。
                </p>
              )}
            </div>
          </SectionCard>

          <SectionCard className="space-y-4">
            <h2 className="text-xl font-semibold">报考风险</h2>
            <div className="space-y-3 text-sm leading-6 text-slate">
              {detail.personalizedResult?.explanation.risks.map((risk) => <p key={risk}>{risk}</p>)}
              <p>正式录取仍会受当年招生人数、导师名额、复试表现和政策调整影响。</p>
              <p>任何关于培养体验的个体反馈都不等同于确定事实，建议二次核验。</p>
            </div>
          </SectionCard>

          {detail.personalizedResult && (
            <SectionCard className="space-y-4">
              <h2 className="text-xl font-semibold">下一步建议</h2>
              <div className="space-y-3 text-sm leading-6 text-slate">
                {detail.personalizedResult.explanation.estimateBasis.map((item) => (
                  <p key={item}>{item}</p>
                ))}
                <p>建议把这一页和当年招生简章、培养方案一起核对，再决定是否纳入最终报名池。</p>
              </div>
            </SectionCard>
          )}

          <SectionCard className="space-y-4">
            <h2 className="text-xl font-semibold">信息来源列表</h2>
            <div className="space-y-3">
              {detail.sources.map((source) => (
                <div key={source.id} className="rounded-2xl border border-line p-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <Badge tone={source.credibilityLevel === "high" ? "brand" : source.credibilityLevel === "medium" ? "default" : "warn"}>
                      {source.credibilityLevel === "high" ? "高可信" : source.credibilityLevel === "medium" ? "中可信" : "低可信"}
                    </Badge>
                    <Badge>{source.sourceType}</Badge>
                  </div>
                  <p className="mt-3 text-sm font-medium">{source.title}</p>
                  <p className="mt-2 text-sm leading-6 text-slate">{source.extractedSummary}</p>
                  <a href={source.url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-accent underline">
                    查看来源链接
                  </a>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      </div>
    </div>
  );
}
