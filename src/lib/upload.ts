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
