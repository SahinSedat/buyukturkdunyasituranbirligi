"use client";

import { useAuth } from "@/lib/auth";
import { Notice } from "./ui";

export default function AdminOnly({ children }: { children: React.ReactNode }) {
  const { isAdmin } = useAuth();
  if (!isAdmin) return <Notice kind="warn">Bu bölüm yalnızca yöneticilere açıktır.</Notice>;
  return <>{children}</>;
}
