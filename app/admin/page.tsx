import { AdminConsole } from "@/components/admin/admin-console";
import { SectionCard } from "@/components/ui/section-card";
import { getWeights } from "@/lib/data/repository";

export default function AdminPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 space-y-3">
        <p className="text-sm font-medium uppercase tracking-[0.18em] text-brand">管理后台 MVP</p>
        <h1 className="text-3xl font-semibold tracking-tight">导入数据、维护来源、调整规则权重</h1>
        <p className="max-w-3xl text-sm leading-6 text-slate">
          当前后台聚焦演示核心数据流：学校数据导入、信息来源维护的接口雏形，以及推荐权重的运行时调节。
        </p>
      </div>

      <SectionCard className="mb-6 bg-mist">
        <div className="grid gap-4 md:grid-cols-4">
          {[
            "导入学校数据",
            "导师 / 科研组接口预留",
            "学生反馈摘要预留",
            "权重规则在线调整"
          ].map((item) => (
            <div key={item} className="rounded-2xl border border-line bg-white px-4 py-3 text-sm text-slate">
              {item}
            </div>
          ))}
        </div>
      </SectionCard>

      <AdminConsole initialWeights={getWeights()} />
    </div>
  );
}
