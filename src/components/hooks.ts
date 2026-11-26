"use client";

import { collection, onSnapshot, orderBy, query, where } from "firebase/firestore";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { db } from "@/lib/firebase";
import { toDate } from "@/lib/format";
import type { Article, Profile } from "@/lib/types";

/** Yönetici tüm makaleleri, editör sadece kendi makalelerini görür. */
export function useArticles() {
  const { user, isAdmin } = useAuth();
  const [articles, setArticles] = useState<Article[] | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    if (!user) return;
    const q = isAdmin
      ? query(collection(db, "articles"), orderBy("updatedAt", "desc"))
      : query(collection(db, "articles"), where("authorId", "==", user.uid));
    return onSnapshot(
      q,
      (s) => {
        const list = s.docs.map((d) => ({ ...(d.data() as Article), id: d.id }));
        list.sort((a, b) => (toDate(b.updatedAt)?.getTime() ?? Date.now()) - (toDate(a.updatedAt)?.getTime() ?? Date.now()));
        setArticles(list);
      },
      (e) => {
        setError(e.message);
        setArticles([]);
      },
    );
  }, [user, isAdmin]);
  return { articles, error };
}

/** Tüm yazar profilleri (herkese açık koleksiyon) */
export function useProfiles() {
  const [profiles, setProfiles] = useState<Record<string, Profile>>({});
  useEffect(
    () =>
      onSnapshot(
        collection(db, "profiles"),
        (s) => setProfiles(Object.fromEntries(s.docs.map((d) => [d.id, d.data() as Profile]))),
        () => {},
      ),
    [],
  );
  return profiles;
}
