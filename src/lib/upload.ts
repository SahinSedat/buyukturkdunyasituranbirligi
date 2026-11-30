"use client";

import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { deleteObject, getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { storage } from "./client";
import { db } from "./firebase";

const MAX = 8 * 1024 * 1024;

export async function uploadImage(
  file: File,
  uid: string,
  opts: { folder?: "uploads" | "site"; addToMedia?: boolean } = {},
): Promise<{ url: string; path: string }> {
  if (!file.type.startsWith("image/")) throw new Error("Lütfen bir görsel dosyası seçin.");
  if (file.size > MAX) throw new Error("Görsel 8 MB'tan küçük olmalı.");

  const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-");
  const path =
    opts.folder === "site" ? `site/${Date.now()}-${safe}` : `uploads/${uid}/${Date.now()}-${safe}`;
  const r = ref(storage, path);
  await uploadBytes(r, file, { contentType: file.type });
  const url = await getDownloadURL(r);

  if (opts.folder !== "site" && opts.addToMedia !== false) {
    await addDoc(collection(db, "media"), {
      url,
      path,
      name: file.name,
      uploadedBy: uid,
      createdAt: serverTimestamp(),
    });
  }
  return { url, path };
}

export async function deleteFile(path: string) {
  try {
    await deleteObject(ref(storage, path));
  } catch {
    // dosya zaten silinmiş olabilir
  }
}

const DOC_MAX = 10 * 1024 * 1024;

/** Gizli belge yükleme (dekont, imzalı form, vesikalık). Yolu döner; görüntülemek için fileUrl kullanılır. */
export async function uploadPrivate(file: File, folder: string): Promise<{ path: string; name: string }> {
  const okType = file.type.startsWith("image/") || file.type === "application/pdf";
  if (!okType) throw new Error("Sadece fotoğraf (JPG, PNG) veya PDF yükleyebilirsiniz.");
  if (file.size > DOC_MAX) throw new Error("Dosya 10 MB'tan küçük olmalı.");
  const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").slice(-60);
  const path = `${folder}/${Date.now()}-${safe}`;
  await uploadBytes(ref(storage, path), file, { contentType: file.type });
  return { path, name: file.name };
}

export async function fileUrl(path: string): Promise<string> {
  return getDownloadURL(ref(storage, path));
}

/** Site dosyası (PDF veya görsel) — herkese açık bağlantı döner */
export async function uploadSiteFile(file: File): Promise<string> {
  const okType = file.type.startsWith("image/") || file.type === "application/pdf";
  if (!okType) throw new Error("Sadece PDF veya görsel yükleyebilirsiniz.");
  if (file.size > DOC_MAX) throw new Error("Dosya 10 MB'tan küçük olmalı.");
  const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").slice(-60);
  const r = ref(storage, `site/${Date.now()}-${safe}`);
  await uploadBytes(r, file, { contentType: file.type });
  return getDownloadURL(r);
}

/** Admin: arka plan müziği yükler (mp3, m4a vb. — en fazla 30 MB). */
export async function uploadMusic(file: File): Promise<{ url: string; path: string }> {
  const type = file.type || (file.name.toLowerCase().endsWith(".mp3") ? "audio/mpeg" : "");
  if (!type.startsWith("audio/")) throw new Error("Sadece ses dosyası (MP3 vb.) yükleyebilirsiniz.");
  if (file.size > 30 * 1024 * 1024) throw new Error("Dosya 30 MB'tan küçük olmalı.");
  const safe = file.name
    .toLocaleLowerCase("tr-TR")
    .replace(/[çğıöşü]/g, (c) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u" })[c] || c)
    .replace(/[^a-z0-9.]+/g, "-")
    .slice(-60);
  const path = `music/${Date.now()}-${safe}`;
  const r = ref(storage, path);
  await uploadBytes(r, file, { contentType: type });
  return { url: await getDownloadURL(r), path };
}
