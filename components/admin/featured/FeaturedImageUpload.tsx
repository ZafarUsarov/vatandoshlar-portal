"use client";
import { useEffect, useRef, useState } from "react";

export default function FeaturedImageUpload({ locale, path, onUploaded, onBusy, disabled, endpoint = "/api/admin/featured/image" }: { endpoint?: string; locale: "uz" | "de"; path: string; onUploaded: (path: string) => void; onBusy: (busy: boolean) => void; disabled: boolean }) {
  const de = locale === "de";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const lock = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (!preview) return;
    return () => URL.revokeObjectURL(preview);
  }, [preview]);
  function select(next?: File) {
    if (!next || disabled || lock.current) return;
    setError("");
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(next.type) || next.size > 10 * 1024 * 1024 || !next.size) {
      setError(de ? "Bitte JPG, PNG oder WebP bis 10 MB wählen." : "10 MB gacha JPG, PNG yoki WebP tanlang."); return;
    }
    setFile(next);
    setPreview(URL.createObjectURL(next));
  }
  async function upload() {
    if (!file || lock.current || disabled) return;
    lock.current = true; setBusy(true); onBusy(true); setError("");
    try {
      const response = await fetch(endpoint, { method: "POST", headers: { "Content-Type": file.type }, body: file });
      if (!response.ok) throw new Error("Upload failed");
      const result: { path: string } = await response.json();
      onUploaded(result.path); setFile(null); setPreview("");
    } catch { setError(de ? "Upload fehlgeschlagen. Bitte erneut versuchen." : "Yuklaşda xatolik. Qayta urinib köring."); }
    finally { lock.current = false; setBusy(false); onBusy(false); }
  }
  const image = file ? preview : path;
  const previewLabel = de ? "Bildvorschau" : "Rasm körinişi";
  return (
    <div className="space-y-4 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
      <div className="flex flex-col items-center gap-3 rounded-xl border-2 border-dashed border-slate-300 p-5 text-center dark:border-slate-600"
        onDragOver={e => e.preventDefault()}
        onDrop={e => { e.preventDefault(); select(e.dataTransfer.files[0]); }}>
        <p className="text-sm font-semibold">{de ? "Bild hierher ziehen" : "Rasmni bu yerga sudrab keling"}</p>
        <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp" hidden disabled={disabled || busy}
          onChange={e => { select(e.target.files?.[0]); e.target.value = ""; }} />
        <button type="button" disabled={disabled || busy} onClick={() => inputRef.current?.click()}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {de ? "Bild auswählen" : "Rasm tanlaş"}
        </button>
        <p className="text-xs text-slate-500 dark:text-slate-400">JPG / PNG / WebP · max. 10 MB</p>
        {file && <p className="max-w-full break-all text-xs">{file.name}</p>}
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={!file || busy || disabled} onClick={() => void upload()}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">
          {de ? "Bild hochladen" : "Rasmni yuklaş"}
        </button>
        <button type="button" disabled={!file || busy || disabled} onClick={() => { setFile(null); setPreview(""); setError(""); }}
          className="rounded-lg border px-4 py-2 text-sm disabled:opacity-50">{de ? "Abbrechen" : "Bekor qiliş"}</button>
      </div>
      {busy && <p role="status" className="text-sm">{de ? "Wird hochgeladen…" : "Yuklanmoqda…"}</p>}
      {error && <p role="alert" className="text-sm text-rose-600">{error}</p>}
      {image && <div className="flex flex-wrap items-center gap-3 border-t border-slate-200 pt-4 dark:border-slate-700">
        <button type="button" onClick={() => dialogRef.current?.showModal()} aria-label={de ? "Bild vergrößern" : "Rasmni kattalaştiriş"}
          className="overflow-hidden rounded-lg border border-slate-200 bg-slate-100 focus-visible:ring-2 focus-visible:ring-emerald-600 dark:border-slate-700 dark:bg-slate-800">
          {/* eslint-disable-next-line @next/next/no-img-element -- Local object URL and editable preview. */}
          <img src={image} alt={previewLabel} className="h-[90px] w-[160px] object-contain" />
        </button>
        <div className="space-y-1">
          <p className="text-sm font-semibold">{file ? (de ? "Ausgewähltes Bild" : "Tanlangan rasm") : (de ? "Aktuelles Bild" : "Joriy rasm")}</p>
          <p className="text-xs text-slate-500 dark:text-slate-400">{de ? "Zum Vergrößern anklicken" : "Kattalaştiriş uçun bosing"}</p>
        </div>
      </div>}
      <dialog ref={dialogRef} aria-label={previewLabel} className="fixed inset-0 m-auto max-h-[90dvh] w-[min(92vw,1200px)] max-w-none overflow-auto rounded-xl border-0 bg-white p-3 text-slate-900 shadow-xl backdrop:bg-black/80 dark:bg-slate-900 dark:text-white">
        <div className="mb-3 flex justify-end">
          <button type="button" autoFocus onClick={() => dialogRef.current?.close()} className="rounded-lg border px-4 py-2 text-sm">{de ? "Schließen" : "Yopiş"}</button>
        </div>
        {image && (
          // eslint-disable-next-line @next/next/no-img-element -- Full-size editable preview.
          <img src={image} alt={previewLabel} className="mx-auto max-h-[75dvh] w-full object-contain" />
        )}
      </dialog>
    </div>
  );
}
