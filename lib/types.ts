export type Region =
  | "华北"
  | "华东"
  | "华中"
  | "华南"
  | "西南"
  | "西北"
  | "东北"
  | "北上广";

export type DegreeType = "学硕" | "专硕";
export type TrainingPreference = "临床型" | "学术型" | "均可";
export type ResearchTolerance = "低" | "中" | "高";
export type CareerPreference = "就业优先" | "平台优先" | "导师优先" | "性价比优先" | "城市优先" | "培养质量优先";
export type BackgroundTier = "双一流/强势医学院" | "普通医学院/综合院校" | "跨层级冲刺";
export type HospitalPreference = "附属三甲优先" | "普通医学院校也接受" | "均可";
export type SourceTier = "high" | "medium" | "low";
export type SourceType = "official" | "forum" | "social" | "news" | "interview";
export type FeedbackType = "positive" | "neutral" | "risk";
export type BucketType = "冲" | "稳" | "保";

export interface HistoricalScoreRecord {
  year: number;
  min: number;
  max: number;
  note: string;
}

export interface School {
  id: string;
  slug: string;
  schoolName: string;
  city: string;
  region: Region;
  schoolLevel: string;
  affiliatedHospital: string;
  specialtyList: string[];
  trainingModel: string;
  doctoralPath: string;
  employmentOrientation: string;
  notes: string;
  platformStrength: number;
  hospitalStrength: number;
  cityAttractiveness: number;
  clinicalIntensity: number;
  researchIntensity: number;
  featuredPrograms: string[];
}

export interface Program {
  id: string;
  schoolId: string;
  programName: string;
  specialtyDirection: string;
  degreeType: DegreeType;
  enrollmentCount: number;
  examSubjects: string[];
  historicalScoreMin: number;
  historicalScoreMax: number;
  historicalScores: HistoricalScoreRecord[];
  reexamWeight: number;
  admissionRequirements: string[];
  reexamNotes: string[];
  trainingFocus: string;
  notes: string;
}

export interface FacultyGroup {
  id: string;
  schoolId: string;
  groupName: string;
  researchFocus: string;
  fundingSummary: string;
  publicationSummary: string;
  trainingStyleSummary: string;
  phdPathSupport: string;
  groupStrength: number;
  notes: string;
}

export interface Mentor {
  id: string;
  schoolId: string;
  facultyGroupId: string | null;
  name: string;
  title: string;
  researchFocus: string;
  fundingInfo: string;
  publicationInfo: string;
  studentFeedbackSummary: string;
  trainingStyleSummary: string;
  riskNotes: string;
  sourceConfidence: SourceTier;
}

export interface StudentFeedback {
  id: string;
  schoolId: string;
  mentorId: string | null;
  sourcePlatform: string;
  feedbackType: FeedbackType;
  summary: string;
  rawExcerpt: string;
  confidenceLevel: SourceTier;
  sourceUrl: string;
  collectedAt: string;
}

export interface Source {
  id: string;
  entityType: "school" | "program" | "faculty_group" | "mentor" | "feedback";
  entityId: string;
  sourceType: SourceType;
  title: string;
  url: string;
  credibilityLevel: SourceTier;
  extractedSummary: string;
  collectedAt: string;
}

export interface RecommendationInput {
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
}

export interface DimensionWeights {
  scoreMatch: number;
  specialtyMatch: number;
  regionMatch: number;
  trainingMatch: number;
  researchPressureMatch: number;
  facultyQuality: number;
  studentFeedback: number;
  platformResources: number;
  admissionRisk: number;
  longTermFit: number;
}

export interface RecommendationExplanation {
  reasons: string[];
  constraints: string[];
  risks: string[];
  estimateBasis: string[];
}

export interface RecommendationResultItem {
  school: School;
  program: Program;
  bucket: BucketType;
  matchScore: number;
  estimatedAdmissionProbability: number;
  confidenceLabel: string;
  informationCompleteness: number;
  dimensions: Record<string, number>;
  explanation: RecommendationExplanation;
}

export interface RecommendationRun {
  input: RecommendationInput;
  generatedAt: string;
  results: RecommendationResultItem[];
}
