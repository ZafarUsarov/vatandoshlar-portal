import Image from "next/image";
import styles from "./PremiumSpatialHero.module.css";

type Props = { portrait: string; name: string; locale: "uz" | "de" };
const categories = {
  uz: ["Veb-ilovalar yaratiş", "Microsoft 365 va serverlar", "IT infratuzilmasi", "Avtomatlaştiriş", "Tarmoq va IT xavfsizligi", "IT konsalting va yordam"],
  de: ["Webentwicklung", "Microsoft 365 & Server", "IT-Infrastruktur", "Automatisierung", "Netzwerk & IT-Sicherheit", "IT-Beratung & Support"],
};
export default function PremiumSpatialHero({ name, locale }: Props) {
  return (
    <div className={styles.scene}>
      <div className={styles.imageArea}>
        <Image src="/images/specialists/zafar-portfolio/cinematic-portrait.png" alt={name} fill sizes="100vw" preload className={styles.photograph} />
      </div>
      <ul className={styles.categories} aria-label={locale === "de" ? "Fachgebiete" : "Kasbiy yönalişlar"}>
        {categories[locale].map(category => <li key={category}>{category}</li>)}
      </ul>
    </div>
  );
}
