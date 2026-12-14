"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import Card from "@/components/ui/Card";
import PageTitle from "@/components/ui/PageTitle";

type Report = {
  id: number;
  driver_id: number;
  report_date: string;
  delivery_count: number;
};

export default function AdminDashboard() {
  const [reports, setReports] = useState<Report[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const { data, error } = await supabase
        .from("daily_reports")
        .select("id, driver_id, report_date, delivery_count")
        .is("deleted_at", null);

      if (error) {
        console.error("日報データの取得に失敗しました", error);
        return;
      }

      setReports(data ?? []);
    };

    fetchData();
  }, []);

  const totalDelivery = reports.reduce(
    (sum, r) => sum + (r.delivery_count ?? 0),
    0,
  );

  const driversCount = new Set(reports.map((r) => r.driver_id)).size;

  return (
    <main className="p-4">
      <div className="max-w-7xl mx-auto space-y-4">
        <PageTitle>管理者ダッシュボード</PageTitle>

        <Card className="space-y-4 md:p-5 px-3 bg-white/50">
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-slate-700">
            <Card className="border border-mist-200">
              <KpiCard
                label="総配送数"
                value={totalDelivery.toLocaleString()}
              />
            </Card>

            <Card className="border border-mist-200">
              <KpiCard label="稼働ドライバー数" value={driversCount} />
            </Card>

            <Card className="border border-mist-200">
              <KpiCard label="日報件数" value={`${reports.length}件`} />
            </Card>
          </div>
        </Card>
      </div>
    </main>
  );
}

function KpiCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-2xl font-bold">{value}</p>
    </div>
  );
}
