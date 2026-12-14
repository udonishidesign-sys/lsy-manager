"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import PageTitle from "@/components/ui/PageTitle";
import PageActions from "@/components/ui/PageActions";
import FormSection from "@/components/ui/FormSection";
import { Building2, FileText } from "lucide-react";

export default function NewProjectPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [partnerCompany, setPartnerCompany] = useState("");
  const [deliveryArea, setDeliveryArea] = useState("");
  const [cautionNote, setCautionNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [startLocation, setStartLocation] = useState("");
  const [endLocation, setEndLocation] = useState("");

  const saveProject = async () => {
    if (!name.trim()) {
      alert("案件名を入力してください");
      return;
    }

    setLoading(true);

    const { error } = await supabase.from("projects").insert([
      {
        name,
        partner_company: partnerCompany || null,
        delivery_area: deliveryArea || null,
        caution_note: cautionNote || null,
        start_location: startLocation || null,
        end_location: endLocation || null,
      },
    ]);

    setLoading(false);

    if (error) {
      console.error(error);
      alert(error.message);
      return;
    }

    alert("案件を登録しました");
    router.push("/projects");
  };

  return (
    <main className="p-4">
      <div className="max-w-7xl mx-auto space-y-4">
        <PageTitle>案件の新規追加</PageTitle>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="border border-mist-200">
            <FormSection icon={<Building2 size={24} />} title="基本情報" />
            <Input
              label="案件名"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="提携先企業名"
              value={partnerCompany}
              onChange={(e) => setPartnerCompany(e.target.value)}
            />
            <Input
              label="配送エリア"
              value={deliveryArea}
              onChange={(e) => setDeliveryArea(e.target.value)}
            />
            <Input
              label="出発場所"
              value={startLocation}
              onChange={(e) => setStartLocation(e.target.value)}
            />
            <Input
              label="帰着場所"
              value={endLocation}
              onChange={(e) => setEndLocation(e.target.value)}
            />
          </Card>

          <div className="space-y-4">
            <Card className="border border-mist-200">
              <FormSection icon={<FileText size={24} />} title="備考" />

              <div>
                <label className="block text-sm text-gray-500 mb-1">
                  案件ルール
                </label>
              </div>

              <div>
                <label className="block text-sm text-gray-500 mb-1">
                  注意事項
                </label>
                <textarea
                  value={cautionNote}
                  onChange={(e) => setCautionNote(e.target.value)}
                  rows={4}
                  className="border rounded-lg w-full py-3 px-2 bg-teal-50 border-teal-500 text-slate-700 outline-none"
                />
              </div>
            </Card>
          </div>
        </div>

        <div className="flex items-center gap-4 mt-6">
          <Button
            onClick={saveProject}
            disabled={loading}
            showIcon
            variant="save"
          >
            {loading ? "登録中..." : "登録"}
          </Button>

          <PageActions
            actions={[
              {
                type: "back",
                href: "/projects",
              },
            ]}
          />
        </div>
      </div>
    </main>
  );
}
