export const NEWS_RICH_PREFIX = "UZDE_RICH_V1:";
export const newsRichClass = "space-y-4 break-words text-base leading-7 text-slate-700 dark:text-slate-300 [&_h2]:text-2xl [&_h2]:font-semibold [&_h3]:text-xl [&_h3]:font-semibold [&_ul]:list-disc [&_ol]:list-decimal [&_ul]:pl-6 [&_ol]:pl-6 [&_a]:underline [&_a]:text-emerald-700 dark:[&_a]:text-emerald-400 [&_blockquote]:border-l-2 [&_blockquote]:pl-4 [&_p]:min-h-[1em]";
export function escapeNewsText(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");
}
