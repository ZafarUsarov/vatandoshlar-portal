import { getTranslations } from "next-intl/server";
import type { ReactNode } from "react";
import styles from "./PremiumEditorialOverview.module.css";

function EditorialSection({ id, label, title, children }: { id: string; label: string; title: string; children: ReactNode }) {
  return <section className={styles.section} aria-labelledby={id}>
    <header className={styles.header}>
      <p className={styles.label}>{label}</p>
      <h2 id={id}>{title}</h2>
    </header>
    {children}
  </section>;
}

const metadataKeys = ["occupation", "education", "project", "location"] as const;
const serviceKeys = ["software", "infrastructure", "security", "automation", "consulting", "academic"] as const;
const paragraphKeys = ["first", "second", "third"] as const;

export default async function PremiumEditorialOverview() {
  const t = await getTranslations("PremiumEditorialOverview");
  return <div className={styles.canvas}>
    <div className={styles.grid}>
      <EditorialSection id="editorial-about" label={t("about.label")} title={t("about.title")}>
        <p className={styles.lead}>{t("about.lead")}</p>
        <div className={styles.biography}>{paragraphKeys.map(key => <p key={key}>{t(`about.paragraphs.${key}`)}</p>)}</div>
        <dl className={styles.metadata}>{metadataKeys.map(key => <div key={key}><dt>{t(`metadata.${key}.label`)}</dt><dd>{t(`metadata.${key}.value`)}</dd></div>)}</dl>
      </EditorialSection>
      <EditorialSection id="editorial-services" label={t("services.label")} title={t("services.title")}>
        <ol className={styles.services}>{serviceKeys.map((key, index) => <li key={key}>
          <span className={styles.index} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
          <div><h3>{t(`services.items.${key}.title`)}</h3><p>{t(`services.items.${key}.description`)}</p></div>
        </li>)}</ol>
      </EditorialSection>
    </div>
  </div>;
}
