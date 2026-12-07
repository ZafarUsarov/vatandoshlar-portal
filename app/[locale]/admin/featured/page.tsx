import type { Metadata } from "next";
import { getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { requireAdmin } from "@/lib/auth/admin";
import { listFeaturedContent } from "@/lib/featured/featured-repository";
import FeaturedForm from "@/components/admin/featured/FeaturedForm";
import { removeFeaturedAction } from "./actions";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { robots: { index: false, follow: false } };

export default async function FeaturedAdminPage() {
  const locale = (await getLocale()) === "de" ? "de" : "uz";
  await requireAdmin(locale);
  let items: Awaited<ReturnType<typeof listFeaturedContent>> = [];
  let migrationPending = false;
  try {
    items = await listFeaturedContent();
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "42P01") {
      migrationPending = true;
    } else {
      throw error;
    }
  }
  const de = locale === "de";
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 text-slate-950 dark:bg-slate-950 dark:text-white">
      <div className="mx-auto max-w-5xl space-y-7">
        <header>
          <Link href="/admin" className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
            {de ? "← Verwaltung" : "← Admin panel"}
          </Link>
          <h1 className="mt-4 text-3xl font-black">{de ? "Hauptthemen" : "Asosiy mavzular"}</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            {de ? "Priorität und Zeitfenster bestimmen das angezeigte Thema." : "Ustuvorlik va vaqt oralig‘i ko‘rsatiladigan mavzuni belgilaydi."}
          </p>
        </header>
        {migrationPending ? (
          <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100">
            {de
              ? "Die Datenbankmigration für Hauptthemen wurde noch nicht ausgeführt. Die Verwaltung ist bis dahin nicht verfügbar."
              : "Asosiy mavzular uchun ma’lumotlar bazasi migratsiyasi hali bajarilmagan. Hozircha mavzularni boshqarib bo‘lmaydi."}
          </p>
        ) : (
          <FeaturedForm locale={locale} />
        )}
        {items.map((item) => (
          <section key={item.id} className="space-y-3">
            <FeaturedForm item={item} locale={locale} />
            <form action={removeFeaturedAction}>
              <input type="hidden" name="id" value={item.id} />
              <button type="submit" className="rounded-lg border border-rose-300 px-4 py-2 text-sm font-semibold text-rose-700 dark:text-rose-300">
                {de ? "Löschen" : "O‘chirish"}
              </button>
            </form>
          </section>
        ))}
      </div>
    </main>
  );
}
