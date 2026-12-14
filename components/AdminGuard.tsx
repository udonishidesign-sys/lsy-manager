"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export type AdminRole = "admin" | "editor";

export default function AdminGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<AdminRole | null>(null);

  useEffect(() => {
    let mounted = true;

    const checkRole = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!mounted) return;

      if (!session) {
        setRole(null);
        router.replace("/admin-login");
        return;
      }

      const { data, error } = await supabase.rpc("get_admin_role");

      if (!mounted) return;

      if (error) {
        console.error("権限の確認エラー:", error);
        setRole(null);
        setLoading(false);
        return;
      }

      if (data !== "admin" && data !== "editor") {
        setRole(null);
        router.replace("/report");
        return;
      }

      setRole(data);
      setLoading(false);
    };

    checkRole();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      checkRole();
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [router]);

  if (loading) {
    return <div className="p-4 text-sm text-gray-400">権限を確認中...</div>;
  }

  if (!role) return null;

  return <>{children}</>;
}
