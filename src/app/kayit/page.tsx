import { redirect } from "next/navigation";

// E-posta/şifre ile kayıt kaldırıldı: giriş yalnızca Google hesabıyla yapılır.
export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  redirect(next ? `/giris?next=${encodeURIComponent(next)}` : "/giris");
}
