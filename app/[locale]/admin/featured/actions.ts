"use server";

import { revalidatePath } from "next/cache";
import { getLocale } from "next-intl/server";
import { requireAdmin } from "@/lib/auth/admin";
import {
  createFeaturedContent,
  deleteFeaturedContent,
  updateFeaturedContent,
} from "@/lib/featured/featured-repository";
import {
  validateFeaturedContentInput,
  type FeaturedContentInput,
} from "@/lib/featured/featured-validation";

export type FeaturedActionState = {
  error: string | null;
  success: boolean;
  values?: Record<string, string>;
  invalidFields?: string[];
};
const empty = (error: string, form: FormData, invalidFields: string[] = []): FeaturedActionState => ({
  error,
  success: false,
  values: Object.fromEntries(
    [...form.entries()].filter((entry): entry is [string, string] => typeof entry[1] === "string"),
  ),
  invalidFields,
});

function validationFields(message: string): string[] {
  if (message.includes("internal path")) return ["internalPath"];
  if (message.includes("image URL")) return ["imageUrl"];
  if (message.includes("source")) return ["sourceId"];
  if (message.includes("schedule")) return ["startsAt", "endsAt"];
  if (message.includes("settings")) return ["priority"];
  if (message.includes("content type")) return ["contentType"];
  if (message.includes("both titles")) return ["titleUz", "titleDe"];
  return [];
}

function field(form: FormData, key: string): string {
  const value = form.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function inputFromForm(form: FormData): FeaturedContentInput {
  return validateFeaturedContentInput({
    contentType: field(form, "contentType") as FeaturedContentInput["contentType"],
    sourceId: field(form, "sourceId") || null,
    internalPath: field(form, "internalPath"),
    titleUz: field(form, "titleUz"),
    titleDe: field(form, "titleDe"),
    descriptionUz: field(form, "descriptionUz"),
    descriptionDe: field(form, "descriptionDe"),
    categoryUz: field(form, "categoryUz"),
    categoryDe: field(form, "categoryDe"),
    imageUrl: field(form, "imageUrl"),
    ctaLabelUz: field(form, "ctaLabelUz"),
    ctaLabelDe: field(form, "ctaLabelDe"),
    isActive: form.get("isActive") === "on",
    priority: Number(field(form, "priority")),
    startsAt: field(form, "startsAt") || null,
    endsAt: field(form, "endsAt") || null,
  });
}

export async function saveFeaturedAction(
  _state: FeaturedActionState,
  form: FormData,
): Promise<FeaturedActionState> {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  await requireAdmin(locale);
  try {
    const input = inputFromForm(form);
    const id = field(form, "id");
    if (id) {
      const updated = await updateFeaturedContent(id, input);
      if (!updated) return empty(locale === "de" ? "Eintrag nicht gefunden." : "Mavzu topilmadi.", form);
    } else {
      await createFeaturedContent(input);
    }
    revalidatePath("/");
    revalidatePath("/admin/featured");
    revalidatePath("/uz/admin/featured");
    revalidatePath("/de/admin/featured");
    return { error: null, success: true };
  } catch (error) {
    if (error instanceof Error && error.message.startsWith("Invalid")) {
      return empty(locale === "de" ? `Bitte prüfen Sie die Eingaben: ${error.message}` : `Maydonlarni tekshiring: ${error.message}`, form, validationFields(error.message));
    }
    console.error("Featured content save failed", error);
    return empty(locale === "de" ? "Speichern fehlgeschlagen." : "Saqlashda xatolik yuz berdi.", form);
  }
}

export async function removeFeaturedAction(form: FormData): Promise<void> {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  await requireAdmin(locale);
  const id = field(form, "id");
  if (!/^[1-9]\d*$/.test(id)) throw new Error("Invalid ID");
  await deleteFeaturedContent(id);
  revalidatePath("/");
  revalidatePath("/admin/featured");
  revalidatePath("/uz/admin/featured");
  revalidatePath("/de/admin/featured");
}
