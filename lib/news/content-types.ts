export const newsContentTypes = [
  {"value": "news", "uz": "Yangiliklar", "de": "Nachrichten"} ,
  {"value": "politics", "uz": "Siyosat", "de": "Politik"} ,
  {"value": "economy", "uz": "Iqtisodiyot", "de": "Wirtschaft"} ,
  {"value": "society", "uz": "Jamiyat", "de": "Gesellschaft"} ,
  {"value": "law", "uz": "Qonun va huquq", "de": "Recht & Gesetze"} ,
  {"value": "work_migration", "uz": "Ish va migratsiya", "de": "Arbeit und Migration"} ,
  {"value": "education", "uz": "Ta’lim", "de": "Bildung"} ,
  {"value": "health", "uz": "Soǵliqni saqlaş", "de": "Gesundheit"} ,
  {"value": "science_technology", "uz": "Ilm-fan va texnologiya", "de": "Wissenschaft & Technologie"} ,
  {"value": "culture", "uz": "Madaniyat", "de": "Kultur"} ,
  {"value": "sports", "uz": "Sport", "de": "Sport"} ,
  {"value": "consular", "uz": "Konsullik", "de": "Konsularisches"} ,
  {"value": "official_info", "uz": "Rasmiy ma’lumot", "de": "Offizielle Information"} ,
  {"value": "guide", "uz": "Foydali qo‘llanma", "de": "Praktischer Ratgeber"} ,
] as const;

export type NewsContentType = (typeof newsContentTypes)[number]["value"];
export type NewsContentTypeLabel = (typeof newsContentTypes)[number]["uz" | "de"];

export function isNewsContentType(value: string): value is NewsContentType {
  return newsContentTypes.some(option => option.value === value);
}

export function getNewsContentTypeLabel(value: string, locale: "uz" | "de"): NewsContentTypeLabel {
  return (newsContentTypes.find(option => option.value === value) ?? newsContentTypes.find(option => option.value === "official_info")!)[locale];
}
