import { ClipboardList, Database, ShieldCheck, Sparkles } from "lucide-react";

import { SectionCard } from "@/components/ui/section-card";

const features = [
  {
    icon: ClipboardList,
    title: "顾问式问卷",
    description: "把分数、方向、地区、科研承受度和长期发展偏好转成结构化输入，而不是一页堆满字段。"
  },
  {
    icon: Sparkles,
    title: "可解释推荐",
    description: "不是黑盒排序。系统会清楚标出冲稳保、推荐依据、主要风险和估算概率来源。"
  },
  {
    icon: Database,
    title: "数据层可扩展",
    description: "MVP 内置种子院校数据，同时保留 PostgreSQL、采集器、RAG 和后台管理的扩展接口。"
  },
  {
    icon: ShieldCheck,
    title: "信息可信度分层",
    description: "官方信息、公开经验和低可信匿名反馈严格分层展示，避免把个体观点包装成事实。"
  }
];

export function FeatureGrid() {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      {features.map((feature) => (
        <SectionCard key={feature.title} className="space-y-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand/10 text-brand">
            <feature.icon className="h-5 w-5" />
          </span>
          <div className="space-y-2">
            <h3 className="text-lg font-semibold">{feature.title}</h3>
            <p className="text-sm leading-6 text-slate">{feature.description}</p>
          </div>
        </SectionCard>
      ))}
    </div>
  );
}
