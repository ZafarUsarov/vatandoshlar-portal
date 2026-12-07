"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import type { FeaturedContent } from "@/types/featured-content";
import { saveFeaturedAction, type FeaturedActionState } from "@/app/[locale]/admin/featured/actions";

import FeaturedImageUpload from "./FeaturedImageUpload";

const initialState: FeaturedActionState = { error: null, success: false };

export default function FeaturedForm({
  item,
  locale,
}: {
  item?: FeaturedContent;
  locale: "uz" | "de";
}) {
  const [state, action, pending] = useActionState(saveFeaturedAction, initialState);
  const [preview, setPreview] = useState(false);
  const [imagePath, setImagePath] = useState(item?.imageUrl ?? "");
  const [uploading, setUploading] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const errorRef = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!state.error) return;
    const form = formRef.current;
    if (form && state.values) {
      for (const [name, value] of Object.entries(state.values)) {
        const field = form.elements.namedItem(name);
        if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement) {
          if (field instanceof HTMLInputElement && field.type === "checkbox") field.checked = value === "on";
          else field.value = value;
        }
      }
      const active = form.elements.namedItem("isActive");
      if (active instanceof HTMLInputElement && !("isActive" in state.values)) active.checked = false;
    }
    const firstInvalid = state.invalidFields?.[0];
    const field = firstInvalid && formRef.current?.elements.namedItem(firstInvalid);
    if (field instanceof HTMLElement) field.focus();
    else errorRef.current?.focus();
  }, [state]);
  const savedValue = (name: string, fallback: string) => state.values?.[name] ?? fallback;
  const invalid = (name: string) => state.invalidFields?.includes(name) ?? false;
  const applyServicesPreset = () => {
    const form = formRef.current;
    if (!form) return;
    const values: Record<string, string> = {
      contentType: "platform",
      internalPath: "/uzde-services",
      sourceId: "",
      titleUz: "UzDe xizmatlari",
      titleDe: "UzDe Dienstleistungen",
      descriptionUz: "Germaniyadagi hayotingiz va loyihalaringiz uchun professional xizmatlar.",
      descriptionDe: "Professionelle Dienstleistungen für Ihr Leben und Ihre Projekte in Deutschland.",
      categoryUz: "UZDE / XIZMATLAR",
      categoryDe: "UZDE / DIENSTLEISTUNGEN",
      ctaLabelUz: "Xizmatlarni ko‘rish",
      ctaLabelDe: "Dienstleistungen entdecken",
    };
    for (const [name, value] of Object.entries(values)) {
      const field = form.elements.namedItem(name);
      if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement || field instanceof HTMLTextAreaElement) {
        field.value = value;
      }
    }
  };
  const de = locale === "de";
  const labels = de
    ? { save: "Speichern", new: "Neuer Schwerpunkt", preview: "Vorschau", active: "Aktiv", success: "Gespeichert", source: "Quell-ID (Artikel/Guide)" }
    : { save: "Saqlash", new: "Yangi asosiy mavzu", preview: "Oldindan ko‘rish", active: "Faol", success: "Saqlandi", source: "Manba ID (maqola/qo‘llanma)" };
  const fields = [
    ["internalPath", "Ichki sahifa / Interner Pfad", item?.internalPath ?? "/", true],
    ["sourceId", labels.source, item?.sourceId ?? "", false],
    ["titleUz", "Sarlavha (UZ)", item?.titleUz ?? "", false],
    ["titleDe", "Titel (DE)", item?.titleDe ?? "", false],
    ["descriptionUz", "Tavsif (UZ)", item?.descriptionUz ?? "", false],
    ["descriptionDe", "Beschreibung (DE)", item?.descriptionDe ?? "", false],
    ["categoryUz", "Kategoriya (UZ)", item?.categoryUz ?? "", false],
    ["categoryDe", "Kategorie (DE)", item?.categoryDe ?? "", false],
    ["ctaLabelUz", "CTA (UZ)", item?.ctaLabelUz ?? "", false],
    ["ctaLabelDe", "CTA (DE)", item?.ctaLabelDe ?? "", false],
  ] as const;
  return (
    <form ref={formRef} action={action} onSubmit={e => { if (uploading) e.preventDefault(); }} className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
      <h2 className="text-xl font-bold">{item ? `#${item.id}` : labels.new}</h2>
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
        <span className="text-sm font-medium">{de ? "Vorlage für einen Bereich" : "Bo‘lim uchun tayyor shablon"}</span>
        <button type="button" onClick={applyServicesPreset} className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-800">
          {de ? "UzDe Dienstleistungen auswählen" : "UzDe xizmatlarini tanlash"}
        </button>
        <span className="text-xs text-slate-500">/uzde-services</span>
      </div>
      {item && <input type="hidden" name="id" value={item.id} />}
      <label className="block text-sm font-semibold">
        {de ? "Inhaltstyp" : "Kontent turi"}
        <select name="contentType" defaultValue={savedValue("contentType", item?.contentType ?? "platform")} aria-invalid={invalid("contentType")} className="mt-1 w-full rounded-lg border p-2 text-slate-950">
          {["article", "guide", "platform", "page", "custom"].map((type) => <option key={type} value={type}>{type}</option>)}
        </select>
      </label>
      <div className="grid gap-4 md:grid-cols-2">
        {fields.map(([name, label, value, required]) => (
          <label key={name} className="block text-sm font-semibold">
            {label}
            {name.startsWith("description") ? (
              <textarea name={name} defaultValue={savedValue(name, value)} aria-invalid={invalid(name)} rows={3} className="mt-1 w-full rounded-lg border p-2 text-slate-950" />
            ) : (
              <input name={name} defaultValue={savedValue(name, value)} aria-invalid={invalid(name)} required={required} className="mt-1 w-full rounded-lg border p-2 text-slate-950" />
            )}
          </label>
        ))}
      </div>
      <label className="block text-sm font-semibold">
        Rasm URL / Bild-URL
        <input name="imageUrl" value={imagePath} onChange={e => setImagePath(e.target.value)} aria-invalid={invalid("imageUrl")} disabled={uploading} className="mt-1 w-full rounded-lg border p-2 text-slate-950" />
      </label>
      <FeaturedImageUpload locale={locale} path={imagePath} onUploaded={setImagePath} onBusy={setUploading} disabled={pending} />
      <div className="grid gap-4 md:grid-cols-3">
        <label className="text-sm font-semibold">Priority
          <input type="number" name="priority" defaultValue={savedValue("priority", String(item?.priority ?? 0))} aria-invalid={invalid("priority")} min={-100000} max={100000} required className="mt-1 w-full rounded-lg border p-2 text-slate-950" />
        </label>
        <label className="text-sm font-semibold">Start (ISO 8601)
          <input name="startsAt" placeholder="2026-12-01T09:00:00+01:00" defaultValue={savedValue("startsAt", item?.startsAt ?? "")} aria-invalid={invalid("startsAt")} className="mt-1 w-full rounded-lg border p-2 text-slate-950" />
        </label>
        <label className="text-sm font-semibold">Ende (ISO 8601)
          <input name="endsAt" placeholder="2026-12-31T23:59:00+01:00" defaultValue={savedValue("endsAt", item?.endsAt ?? "")} aria-invalid={invalid("endsAt")} className="mt-1 w-full rounded-lg border p-2 text-slate-950" />
        </label>
      </div>
      <label className="flex items-center gap-2 text-sm font-semibold">
        <input type="checkbox" name="isActive" defaultChecked={state.values ? state.values.isActive === "on" : (item?.isActive ?? false)} /> {labels.active}
      </label>
      {state.error && <p ref={errorRef} tabIndex={-1} role="alert" className="text-sm text-rose-600">{state.error}</p>}
      {state.success && <p role="status" className="text-sm text-emerald-600">{labels.success}</p>}
      <div className="flex flex-wrap gap-3">
        <button type="submit" disabled={pending || uploading} className="rounded-lg bg-emerald-700 px-5 py-3 font-semibold text-white disabled:opacity-50">{labels.save}</button>
        <button type="button" onClick={() => setPreview(!preview)} className="rounded-lg border px-5 py-3 font-semibold">{labels.preview}</button>
      </div>
      {preview && <div className="rounded-xl border p-5" role="region" aria-label={labels.preview}>
        <p className="text-xs uppercase tracking-widest">{de ? item?.categoryDe : item?.categoryUz}</p>
        <p className="mt-3 text-2xl font-black">{de ? item?.titleDe : item?.titleUz}</p>
        <p className="mt-2 text-sm">{de ? item?.descriptionDe : item?.descriptionUz}</p>
        <p className="mt-2 text-xs text-slate-500">{de ? "Gespeicherter Stand" : "Saqlangan holat"} — {item?.internalPath}</p>
      </div>}
    </form>
  );
}
