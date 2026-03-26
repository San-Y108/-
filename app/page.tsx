import Link from "next/link";
import { ArrowRight, ShieldAlert } from "lucide-react";

import { FeatureGrid } from "@/components/home/feature-grid";
import { Badge } from "@/components/ui/badge";
import { SectionCard } from "@/components/ui/section-card";
import { schools } from "@/lib/data/mock-data";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="space-y-6">
          <Badge tone="brand">可部署 MVP Web App</Badge>
          <div className="space-y-4">
            <h1 className="max-w-3xl text-4xl font-semibold tracking-tight text-ink sm:text-5xl">
              医学考研院校推荐与尽调助手
            </h1>
            <p className="max-w-2xl text-base leading-8 text-slate">
              根据你的分数、专业方向、培养偏好、科研承受度和长期发展目标，生成“冲 / 稳 / 保”院校建议，并给出院校画像、风险提示、信息来源分层和估算逻辑。
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/intake" className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-white">
              进入评估
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/admin" className="rounded-full border border-line px-5 py-3 text-sm font-medium text-slate">
              查看后台雏形
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: "示例院校", value: `${schools.length} 所` },
              { label: "评价维度", value: "10 项" },
              { label: "输出形式", value: "冲稳保 + 详情页" }
            ].map((item) => (
              <div key={item.label} className="rounded-2xl border border-line bg-white p-4 shadow-panel">
                <p className="text-sm text-slate">{item.label}</p>
                <p className="mt-2 text-2xl font-semibold">{item.value}</p>
              </div>
            ))}
          </div>
        </div>

        <SectionCard className="space-y-4">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-brand">输出内容</p>
          <div className="grid gap-3">
            {[
              "推荐院校列表与冲 / 稳 / 保分类",
              "匹配度评分、录取概率估算与解释文本",
              "培养模式、科研压力、平台资源与长期发展画像",
              "信息来源分层与可信度标签",
              "院校详情页、横向比较、结果复制与分享"
            ].map((item) => (
              <div key={item} className="rounded-2xl bg-mist px-4 py-3 text-sm text-slate">
                {item}
              </div>
            ))}
          </div>
        </SectionCard>
      </section>

      <section className="mt-12">
        <FeatureGrid />
      </section>

      <section className="mt-12 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <SectionCard className="space-y-4">
          <h2 className="text-2xl font-semibold">适合谁使用</h2>
          <div className="grid gap-3 text-sm leading-7 text-slate">
            <p>适合已经开始准备医学考研、但还没有形成明确选校池的用户。</p>
            <p>适合需要同时比较院校平台、附属医院、培养模式、科研压力与就业去向的用户。</p>
            <p>也适合作为教育咨询、内容运营和数据产品原型的演示底座。</p>
          </div>
        </SectionCard>

        <SectionCard className="space-y-4 border-warm/30 bg-amber-50/60">
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-5 w-5 text-warm" />
            <h2 className="text-2xl font-semibold">免责声明</h2>
          </div>
          <div className="space-y-3 text-sm leading-7 text-slate">
            <p>本产品当前为 MVP，内置的是 mock / seed 数据，不代表实时官方信息。</p>
            <p>录取概率为估算结果，仅供参考，不构成任何录取保证。</p>
            <p>涉及导师、培养风格和学生反馈的内容均采用“公开资料 + 公开经验摘要”的形式，避免传播未经证实的主观攻击信息。</p>
          </div>
        </SectionCard>
      </section>
    </div>
  );
}
