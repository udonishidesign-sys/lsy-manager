"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Button from "@/components/ui/Button";
import Card from "@/components/ui/Card";
import Input from "@/components/ui/Input";
import PageActions from "@/components/ui/PageActions";
import PageTitle from "@/components/ui/PageTitle";

export default function EditProjectPage() {
  const params = useParams();
  const router = useRouter();
  const projectId = Number(params.id);
  const [name, setName] = useState("");
  const [partnerCompany, setPartnerCompany] = useState("");
  const [deliveryArea, setDeliveryArea] = useState("");
  const [deliveryAreas, setDeliveryAreas] = useState<
    {
      id: number;
      name: string;
      start_location: string | null;
      end_location: string | null;
    }[]
  >([]);
  const [originalDeliveryAreas, setOriginalDeliveryAreas] = useState<
    {
      id: number;
      name: string;
      start_location: string | null;
      end_location: string | null;
    }[]
  >([]);
  const [newDeliveryArea, setNewDeliveryArea] = useState("");
  const [startLocation, setStartLocation] = useState("");
  const [endLocation, setEndLocation] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProject = async () => {
      const { data, error } = await supabase
        .from("projects")
        .select(
          "id, name, partner_company, delivery_area, start_location, end_location",
        )
        .eq("id", projectId)
        .single();
      if (error) {
        console.error(error);
        alert("案件が見つかりません");
        router.push("/projects");
        return;
      }
      setName(data.name);
      setPartnerCompany(data.partner_company ?? "");
      setDeliveryArea(data.delivery_area ?? "");
      const { data: areasData, error: areasError } = await supabase
        .from("project_delivery_areas")
        .select("id, name, start_location, end_location")
        .eq("project_id", projectId)
        .order("id", { ascending: true });

      if (areasError) {
        console.error(areasError);
        alert("配送エリアの取得に失敗しました");
        return;
      }

      setDeliveryAreas(areasData ?? []);
      setOriginalDeliveryAreas(areasData ?? []);
      setStartLocation(data.start_location ?? "");
      setEndLocation(data.end_location ?? "");
      setLoading(false);
    };

    fetchProject();
  }, [projectId, router]);
  const addDeliveryArea = () => {
    const areaName = newDeliveryArea.trim();

    if (!areaName) {
      alert("配送エリア名を入力してください");
      return;
    }

    if (deliveryAreas.some((area) => area.name === areaName)) {
      alert("同じ配送エリアは登録できません");
      return;
    }

    setDeliveryAreas((prev) => [
      ...prev,
      {
        id: -Date.now(),
        name: areaName,
        start_location: "",
        end_location: "",
      },
    ]);

    setNewDeliveryArea("");
  };
  const saveProject = async () => {
    if (!name.trim()) {
      alert("案件名を入力してください");
      return;
    }

    setSaving(true);
    const { error } = await supabase
      .from("projects")
      .update({
        name,
        partner_company: partnerCompany || null,
        delivery_area: deliveryArea,
        start_location: startLocation,
        end_location: endLocation,
      })
      .eq("id", projectId);
    setSaving(false);
    if (error) {
      console.error(error);
      alert(error.message);
      return;
    }
    const newAreas = deliveryAreas
      .filter((area) => area.id < 0)
      .map((area) => ({
        project_id: projectId,
        name: area.name,
        start_location: area.start_location,
        end_location: area.end_location,
      }));

    if (newAreas.length > 0) {
      const { error: insertError } = await supabase
        .from("project_delivery_areas")
        .insert(newAreas);

      if (insertError) {
        console.error(insertError);
        alert("配送エリアの保存に失敗しました");
        return;
      }
    }
    const updatedAreas = deliveryAreas.filter((area) => area.id > 0);

    for (const area of updatedAreas) {
      const { error: updateAreaError } = await supabase
        .from("project_delivery_areas")
        .update({
          name: area.name,
          start_location: area.start_location,
          end_location: area.end_location,
        })
        .eq("id", area.id);

      if (updateAreaError) {
        console.error(updateAreaError);
        alert("配送エリアの更新に失敗しました");
        return;
      }
    }
    const deletedAreaIds = originalDeliveryAreas
      .filter(
        (original) => !deliveryAreas.some((area) => area.id === original.id),
      )
      .map((area) => area.id);
    if (deletedAreaIds.length > 0) {
      const { data: assignedAreas, error: assignedError } = await supabase
        .from("driver_projects")
        .select("delivery_area_id")
        .in("delivery_area_id", deletedAreaIds);

      if (assignedError) {
        console.error(assignedError);
        alert("配送エリアの割り当て状況を確認できませんでした");
        return;
      }

      if (assignedAreas && assignedAreas.length > 0) {
        alert(
          "この配送エリアはドライバーに割り当てられています。先にドライバーの担当エリアを変更してください。",
        );
        return;
      }
    }
    if (deletedAreaIds.length > 0) {
      const { error: deleteError } = await supabase
        .from("project_delivery_areas")
        .delete()
        .in("id", deletedAreaIds);

      if (deleteError) {
        console.error(deleteError);
        alert("配送エリアの削除に失敗しました");
        return;
      }
    }
    alert("更新しました");
    router.push("/projects");
  };
  if (loading) {
    return (
      <main className="p-4">
        <div className="max-w-md mx-auto">
          <div className="bg-white rounded-xl p-4 shadow">読み込み中...</div>
        </div>
      </main>
    );
  }

  return (
    <main className="p-4">
      <div className="max-w-3xl mx-auto space-y-4">
        <div className="flex items-center justify-between">
          <PageTitle>案件編集</PageTitle>
        </div>
        <Card className="border border-mist-200">
          <div className="flex items-center gap-4">
            <div className="flex-1 min-w-0">
              <Input
                label="案件名"
                type="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="flex-1 min-w-0">
              <Input
                label="提携先企業名"
                value={partnerCompany}
                onChange={(e) => setPartnerCompany(e.target.value)}
              />
            </div>
          </div>{" "}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              配送エリア
            </label>

            {deliveryAreas.map((area) => (
              <div
                key={area.id}
                className="rounded-lg border border-gray-200 bg-white p-4 space-y-3"
              >
                <div className="flex items-center gap-4">
                  <div className="flex-1 font-medium text-gray-700">
                    {area.name}
                  </div>
                  <Button
                    type="button"
                    variant="delete"
                    onClick={() =>
                      setDeliveryAreas((prev) =>
                        prev.filter((item) => item.id !== area.id),
                      )
                    }
                  >
                    削除
                  </Button>
                </div>

                <div className="flex items-center gap-4">
                  <Input
                    label="出発場所"
                    value={area.start_location ?? ""}
                    onChange={(e) =>
                      setDeliveryAreas((prev) =>
                        prev.map((item) =>
                          item.id === area.id
                            ? { ...item, start_location: e.target.value }
                            : item,
                        ),
                      )
                    }
                    placeholder="例：大阪営業所"
                  />
                  <Input
                    label="帰着場所"
                    value={area.end_location ?? ""}
                    onChange={(e) =>
                      setDeliveryAreas((prev) =>
                        prev.map((item) =>
                          item.id === area.id
                            ? { ...item, end_location: e.target.value }
                            : item,
                        ),
                      )
                    }
                    placeholder="例：大阪営業所"
                  />
                </div>
              </div>
            ))}

            {deliveryAreas.length === 0 && (
              <p className="text-sm text-gray-500">
                配送エリアが登録されていません。
              </p>
            )}
            <div className="flex items-end gap-4">
              <div className="flex-1">
                <Input
                  label="新しい配送エリア"
                  value={newDeliveryArea}
                  onChange={(e) => setNewDeliveryArea(e.target.value)}
                />
              </div>
              <Button onClick={addDeliveryArea} variant="create">
                追加
              </Button>
            </div>
          </div>
        </Card>
        <div className="flex items-center gap-4 mt-6">
          <Button
            onClick={saveProject}
            disabled={loading}
            showIcon
            variant="save"
          >
            {saving ? "保存中..." : "保存"}
          </Button>
          <PageActions
            actions={[
              {
                type: "back",
                href: `/projects`,
              },
            ]}
          />
        </div>
      </div>
    </main>
  );
}
