import { SectionCard } from "@/components/ui/section-card";
import type { RecommendationResultItem } from "@/lib/types";

export function ComparisonTable({ results }: { results: RecommendationResultItem[] }) {
  return (
    <SectionCard className="overflow-x-auto">
      <div className="mb-4">
        <h2 className="text-lg font-semibold">多校横向比较</h2>
        <p className="mt-1 text-sm text-slate">用于快速比较平台、培养强度、信息完整度与录取概率估算。</p>
      </div>
      <table className="min-w-full text-left text-sm">
        <thead className="border-b border-line text-slate">
          <tr>
            <th className="pb-3 pr-4">院校</th>
            <th className="pb-3 pr-4">方向</th>
            <th className="pb-3 pr-4">冲稳保</th>
            <th className="pb-3 pr-4">匹配度</th>
            <th className="pb-3 pr-4">概率估算</th>
            <th className="pb-3 pr-4">平台资源</th>
            <th className="pb-3 pr-4">培养强度</th>
            <th className="pb-3">信息完整度</th>
          </tr>
        </thead>
        <tbody>
          {results.map((item) => (
            <tr key={`${item.school.id}-${item.program.id}`} className="border-b border-line/70">
              <td className="py-3 pr-4 font-medium">{item.school.schoolName}</td>
              <td className="py-3 pr-4">{item.program.specialtyDirection}</td>
              <td className="py-3 pr-4">{item.bucket}</td>
              <td className="py-3 pr-4">{item.matchScore}</td>
              <td className="py-3 pr-4">{item.estimatedAdmissionProbability}%</td>
              <td className="py-3 pr-4">{Math.round(item.dimensions.platformResources)}</td>
              <td className="py-3 pr-4">{Math.round(100 - item.dimensions.admissionRisk)}</td>
              <td className="py-3">{item.informationCompleteness}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </SectionCard>
  );
}
