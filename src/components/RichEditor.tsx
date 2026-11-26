"use client";

import {
  Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Loader2, Pilcrow, Quote,
  Redo2, RemoveFormatting, Undo2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cleanHtml } from "@/lib/sanitize";
import { uploadImage } from "@/lib/upload";

type Props = {
  /** Sadece ilk yüklemede kullanılır; yazarken tekrar uygulanmaz. */
  initialHtml: string;
  onChange: (html: string) => void;
  uid: string;
};

export default function RichEditor({ initialHtml, onChange, uid }: Props) {
  const area = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const savedRange = useRef<Range | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (area.current) area.current.innerHTML = cleanHtml(initialHtml);
  }, [initialHtml]);

  const emit = () => onChange(area.current?.innerHTML ?? "");

  function exec(cmd: string, value?: string) {
    area.current?.focus();
    document.execCommand(cmd, false, value);
    emit();
  }

  function saveSelection() {
    const sel = window.getSelection();
    if (sel && sel.rangeCount && area.current?.contains(sel.anchorNode)) {
      savedRange.current = sel.getRangeAt(0).cloneRange();
    } else {
      savedRange.current = null;
    }
  }

  function restoreSelection() {
    area.current?.focus();
    const sel = window.getSelection();
    if (sel && savedRange.current) {
      sel.removeAllRanges();
      sel.addRange(savedRange.current);
    }
  }

  function addLink() {
    saveSelection();
    const url = window.prompt("Bağlantı adresi (https://...)");
    if (!url) return;
    restoreSelection();
    exec("createLink", /^(https?:|mailto:)/i.test(url) ? url : `https://${url}`);
  }

  async function addImage(file?: File) {
    if (!file) return;
    setUploading(true);
    setError("");
    try {
      const { url } = await uploadImage(file, uid);
      restoreSelection();
      exec("insertImage", url);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Görsel yüklenemedi.");
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  const tools: { icon: React.ElementType; title: string; run: () => void; sep?: boolean }[] = [
    { icon: Bold, title: "Kalın", run: () => exec("bold") },
    { icon: Italic, title: "İtalik", run: () => exec("italic") },
    { icon: Heading2, title: "Başlık", run: () => exec("formatBlock", "<h2>"), sep: true },
    { icon: Heading3, title: "Alt başlık", run: () => exec("formatBlock", "<h3>") },
    { icon: Pilcrow, title: "Normal paragraf", run: () => exec("formatBlock", "<p>") },
    { icon: Quote, title: "Alıntı", run: () => exec("formatBlock", "<blockquote>") },
    { icon: List, title: "Madde işaretli liste", run: () => exec("insertUnorderedList"), sep: true },
    { icon: ListOrdered, title: "Numaralı liste", run: () => exec("insertOrderedList") },
    { icon: Link2, title: "Bağlantı ekle", run: addLink, sep: true },
    {
      icon: ImagePlus,
      title: "Görsel ekle",
      run: () => {
        saveSelection();
        fileInput.current?.click();
      },
    },
    { icon: RemoveFormatting, title: "Biçimi temizle", run: () => exec("removeFormat"), sep: true },
    { icon: Undo2, title: "Geri al", run: () => exec("undo") },
    { icon: Redo2, title: "Yinele", run: () => exec("redo") },
  ];

  return (
    <div className="overflow-hidden rounded-xl border border-slate-300 bg-white focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-0.5 border-b border-slate-200 bg-slate-50 px-2 py-1.5">
        {tools.map((t) => (
          <span key={t.title} className="flex items-center">
            {t.sep && <span className="mx-1 h-5 w-px bg-slate-200" />}
            <button
              type="button"
              title={t.title}
              onMouseDown={(e) => e.preventDefault()}
              onClick={t.run}
              className="rounded-md p-2 text-slate-600 hover:bg-white hover:text-brand"
            >
              <t.icon className="h-4 w-4" />
            </button>
          </span>
        ))}
        {uploading && <Loader2 className="ml-2 h-4 w-4 animate-spin text-brand" />}
      </div>
      <div
        ref={area}
        contentEditable
        suppressContentEditableWarning
        data-placeholder="Makalenizin içeriğini buraya yazın... Metin, başlıklar, fotoğraflar, bağlantılar ve alıntılar ekleyebilirsiniz."
        className="editor-area article-body min-h-[420px] px-5 py-4 outline-none"
        onInput={emit}
        onBlur={emit}
        onPaste={(e) => {
          // Word / web'den yapıştırılan içeriği temizle
          e.preventDefault();
          const html = e.clipboardData.getData("text/html");
          const text = e.clipboardData.getData("text/plain");
          if (html) document.execCommand("insertHTML", false, cleanHtml(html));
          else document.execCommand("insertText", false, text);
          emit();
        }}
      />
      <input ref={fileInput} type="file" accept="image/*" hidden onChange={(e) => addImage(e.target.files?.[0])} />
      {error && <p className="border-t border-slate-200 px-4 py-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}
