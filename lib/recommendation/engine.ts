import { getFacultyGroups, getPrograms, getSchools, getSources, getStudentFeedback, getWeights } from "@/lib/data/repository";
import { average, clamp } from "@/lib/utils";
import type {
  BucketType,
  Program,
  RecommendationInput,
  RecommendationResultItem,
  RecommendationRun,
  School,
  SourceTier
} from "@/lib/types";

const sourceTierScore: Record<SourceTier, number> = {
  high: 1,
  medium: 0.7,
  low: 0.4
};

function specialtyScore(inputSpecialty: string, school: School, program: Program) {
  const normalizedInput = inputSpecialty.trim().toLowerCase();
  const haystack = [program.programName, program.specialtyDirection, ...school.specialtyList].join(" ").toLowerCase();

  if (haystack.includes(normalizedInput)) {
    return 100;
  }

  if (school.specialtyList.some((item) => normalizedInput.includes(item.toLowerCase()) || item.toLowerCase().includes(normalizedInput))) {
    return 85;
  }

  return 55;
}

function scoreMatch(inputScore: number, program: Program) {
  if (inputScore < program.historicalScoreMin - 18) {
    return 20;
  }

  if (inputScore > program.historicalScoreMax + 12) {
    return 92;
  }

  const position = (inputScore - (program.historicalScoreMin - 12)) / ((program.historicalScoreMax + 10) - (program.historicalScoreMin - 12));
  return clamp(Math.round(position * 100), 28, 95);
}

function regionMatch(regions: RecommendationInput["regionPreferences"], school: School) {
  if (!regions.length) {
    return 70;
  }

  if (regions.includes(school.region)) {
    return 100;
  }

  if (regions.includes("北上广") && ["北京", "上海", "广州"].includes(school.city)) {
    return 100;
  }

  return 45;
}

function trainingMatch(input: RecommendationInput, program: Program, school: School) {
  if (input.trainingPreference === "均可") {
    return 78;
  }

  const isAcademic = program.degreeType === "学硕" || school.trainingModel.includes("科研");
  if (input.trainingPreference === "学术型") {
    return isAcademic ? 95 : 60;
  }

  return isAcademic ? 68 : 94;
}

function researchPressureMatch(input: RecommendationInput, school: School) {
  const intensity = school.researchIntensity;
  if (input.researchTolerance === "高") {
    return intensity >= 80 ? 96 : 72;
  }

  if (input.researchTolerance === "中") {
    return intensity >= 72 && intensity <= 88 ? 92 : 70;
  }

  return intensity <= 74 ? 96 : 52;
}

function facultyQuality(schoolId: string) {
  const groups = getFacultyGroups().filter((group) => group.schoolId === schoolId);
  return groups.length ? average(groups.map((group) => group.groupStrength)) : 70;
}

function feedbackQuality(schoolId: string) {
  const items = getStudentFeedback().filter((item) => item.schoolId === schoolId);
  if (!items.length) {
    return 60;
  }

  return average(
    items.map((item) => {
      const base = item.feedbackType === "positive" ? 82 : item.feedbackType === "neutral" ? 68 : 55;
      return base * sourceTierScore[item.confidenceLevel];
    })
  );
}

function platformScore(input: RecommendationInput, school: School) {
  const base = average([school.platformStrength, school.hospitalStrength]);
  const careerBonus =
    input.priorityFactors.includes("平台优先") || input.priorityFactors.includes("就业优先") ? 8 : 0;
  const hospitalBonus =
    input.hospitalPreference === "附属三甲优先" && school.affiliatedHospital.includes("医院") ? 6 : 0;

  return clamp(base + careerBonus + hospitalBonus, 0, 100);
}

function riskScore(inputScore: number, program: Program, school: School, input: RecommendationInput) {
  let risk = 100 - scoreMatch(inputScore, program);

  if (school.clinicalIntensity > 86 && !input.acceptsHighIntensity) {
    risk += 12;
  }

  if (school.researchIntensity > 85 && input.researchTolerance === "低") {
    risk += 12;
  }

  if (program.enrollmentCount <= 15) {
    risk += 8;
  }

  return clamp(100 - risk, 18, 94);
}

function longTermFit(input: RecommendationInput, school: School, program: Program) {
  let score = 68;

  if (input.phdIntent && school.doctoralPath.includes("强")) {
    score += 18;
  }

  if (!input.phdIntent && school.employmentOrientation.includes("就业")) {
    score += 14;
  }

  if (input.priorityFactors.includes("城市优先")) {
    score += school.cityAttractiveness >= 90 ? 12 : 4;
  }

  if (input.priorityFactors.includes("性价比优先") && school.schoolLevel.includes("综合性")) {
    score += 10;
  }

  if (input.priorityFactors.includes("培养质量优先") && school.trainingModel.includes("完善")) {
    score += 10;
  }

  if (input.backgroundTier === "跨层级冲刺" && program.historicalScoreMin >= input.score + 15) {
    score -= 8;
  }

  return clamp(score, 40, 98);
}

function completenessScore(schoolId: string, programId: string) {
  const schoolSources = getSources().filter((source) => source.entityId === schoolId || source.entityId === programId);
  if (!schoolSources.length) {
    return 50;
  }

  return clamp(
    Math.round(
      average(
        schoolSources.map((source) => (source.credibilityLevel === "high" ? 92 : source.credibilityLevel === "medium" ? 74 : 56))
      )
    ),
    50,
    95
  );
}

function probabilityEstimate(matchScoreValue: number, scoreMatchValue: number, enrollmentCount: number, completeness: number) {
  const enrollmentModifier = enrollmentCount >= 20 ? 8 : enrollmentCount >= 15 ? 4 : -4;
  const completenessModifier = Math.round((completeness - 70) / 4);
  return clamp(Math.round(scoreMatchValue * 0.48 + matchScoreValue * 0.32 + enrollmentModifier + completenessModifier), 8, 88);
}

function bucketForProbability(probability: number): BucketType {
  if (probability <= 36) {
    return "冲";
  }

  if (probability <= 64) {
    return "稳";
  }

  return "保";
}

function confidenceLabel(completeness: number) {
  if (completeness >= 85) {
    return "高可信";
  }

  if (completeness >= 68) {
    return "中可信";
  }

  return "信息不足";
}

export function buildRecommendationRun(input: RecommendationInput): RecommendationRun {
  const weights = getWeights();
  const schoolList = getSchools();
  const programList = getPrograms().filter((program) => {
    const school = schoolList.find((item) => item.id === program.schoolId);
    if (!school) {
      return false;
    }

    const passesScore = input.score >= program.historicalScoreMin - 22;
    const passesSpecialty = specialtyScore(input.specialty, school, program) >= 55;
    const passesRegion = input.regionPreferences.length === 0 || regionMatch(input.regionPreferences, school) >= 45;
    return passesScore && passesSpecialty && passesRegion;
  });

  const results = programList
    .map((program) => {
      const school = schoolList.find((item) => item.id === program.schoolId);
      if (!school) {
        return null;
      }

      const dimensions = {
        scoreMatch: scoreMatch(input.score, program),
        specialtyMatch: specialtyScore(input.specialty, school, program),
        regionMatch: regionMatch(input.regionPreferences, school),
        trainingMatch: trainingMatch(input, program, school),
        researchPressureMatch: researchPressureMatch(input, school),
        facultyQuality: facultyQuality(school.id),
        studentFeedback: feedbackQuality(school.id),
        platformResources: platformScore(input, school),
        admissionRisk: riskScore(input.score, program, school, input),
        longTermFit: longTermFit(input, school, program)
      };

      const weightedTotal =
        dimensions.scoreMatch * weights.scoreMatch +
        dimensions.specialtyMatch * weights.specialtyMatch +
        dimensions.regionMatch * weights.regionMatch +
        dimensions.trainingMatch * weights.trainingMatch +
        dimensions.researchPressureMatch * weights.researchPressureMatch +
        dimensions.facultyQuality * weights.facultyQuality +
        dimensions.studentFeedback * weights.studentFeedback +
        dimensions.platformResources * weights.platformResources +
        dimensions.admissionRisk * weights.admissionRisk +
        dimensions.longTermFit * weights.longTermFit;

      const weightSum = Object.values(weights).reduce((sum, value) => sum + value, 0);
      const matchScoreValue = Math.round(weightedTotal / weightSum);
      const completeness = completenessScore(school.id, program.id);
      const probability = probabilityEstimate(matchScoreValue, dimensions.scoreMatch, program.enrollmentCount, completeness);
      const bucket = bucketForProbability(probability);

      return {
        school,
        program,
        bucket,
        matchScore: matchScoreValue,
        estimatedAdmissionProbability: probability,
        confidenceLabel: confidenceLabel(completeness),
        informationCompleteness: completeness,
        dimensions,
        explanation: {
          reasons: [
            `${school.schoolName} 的 ${program.specialtyDirection} 与你的目标方向匹配度为 ${dimensions.specialtyMatch} 分。`,
            `${program.degreeType} 培养模式与“${input.trainingPreference}”偏好匹配度为 ${dimensions.trainingMatch} 分。`,
            `平台与附属医院资源综合评估为 ${Math.round(dimensions.platformResources)} 分。`
          ],
          constraints: [
            dimensions.scoreMatch < 60 ? `你的分数与近年区间仍有差距，当前仅获得 ${dimensions.scoreMatch} 分。` : `分数位于历史区间附近，处于可尝试区间。`,
            dimensions.researchPressureMatch < 70 ? "该校科研或临床压力与你的承受偏好存在一定偏差。" : "培养强度与你的承受偏好整体匹配。"
          ],
          risks: [
            probability <= 36 ? "录取概率偏低，属于冲刺选项，需准备复试与备选方案。" : "仍需关注复试表现、导师名额和当年招生波动。",
            completeness < 70 ? "公开信息完整度一般，部分判断依赖中可信或低可信公开反馈。" : "关键信息较完整，但个体培养体验仍可能差异较大。",
            school.clinicalIntensity > 86 && !input.acceptsHighIntensity ? "该项目临床轮转强度较高，与你的强度偏好可能不完全一致。" : "强度风险总体可控。"
          ],
          estimateBasis: [
            `估算基于历史分数区间 ${program.historicalScoreMin}-${program.historicalScoreMax}、招生人数 ${program.enrollmentCount} 人。`,
            `推荐分来自十个维度加权，当前综合匹配度为 ${matchScoreValue} 分。`,
            `信息充分度为 ${completeness} 分，已用于修正录取概率估算。`
          ]
        }
      };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null)
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, 9);

  return {
    input,
    generatedAt: new Date().toISOString(),
    results
  };
}

export function getSchoolDetail(slug: string, input?: RecommendationInput) {
  const school = getSchools().find((item) => item.slug === slug);
  if (!school) {
    return null;
  }

  const program = getPrograms().find((item) => item.schoolId === school.id);
  const groups = getFacultyGroups().filter((item) => item.schoolId === school.id);
  const feedback = getStudentFeedback().filter((item) => item.schoolId === school.id);
  const schoolSources = getSources().filter((item) => item.entityId === school.id || item.entityType === "feedback");
  const result = input ? buildRecommendationRun(input).results.find((item) => item.school.id === school.id) : null;

  return {
    school,
    program,
    groups,
    feedback,
    sources: schoolSources,
    personalizedResult: result
  };
}
