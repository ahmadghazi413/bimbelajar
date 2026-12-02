export const PAGE_ANALYTICS_WINDOW_DAYS = 30;

const PRIVATE_PAGE_PREFIXES = [
  "/admin",
  "/auth",
  "/bayar",
  "/kelas-saya",
  "/profil",
  "/reset-password",
] as const;

export type PageViewRecord = {
  visitor_session_id: string;
  page_path: string;
  referrer_host: string | null;
  created_at: string;
};

export type PageViewStats = {
  totalViews: number;
  uniqueVisits: number;
  daily: Array<{ date: string; label: string; views: number }>;
  popularPages: Array<{ path: string; label: string; views: number }>;
  referrers: Array<{ host: string; views: number }>;
};

function jakartaDateKey(date: Date): string {
  const shifted = new Date(date.getTime() + 7 * 60 * 60 * 1000);
  const year = shifted.getUTCFullYear();
  const month = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const day = String(shifted.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function lastDateKeys(now: Date): string[] {
  const today = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  const todayMidnight = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  return Array.from({ length: PAGE_ANALYTICS_WINDOW_DAYS }, (_, index) => {
    const offset = index - (PAGE_ANALYTICS_WINDOW_DAYS - 1);
    return new Date(todayMidnight + offset * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  });
}

export function pageAnalyticsStartAt(now = new Date()): string {
  const firstDay = lastDateKeys(now)[0];
  return firstDay ? new Date(`${firstDay}T00:00:00+07:00`).toISOString() : now.toISOString();
}

export function isTrackablePagePath(pathname: string): boolean {
  if (!pathname.startsWith("/") || pathname.startsWith("//") || pathname.includes("?") || pathname.includes("#")) return false;
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return !PRIVATE_PAGE_PREFIXES.some((prefix) => normalized === prefix || normalized.startsWith(`${prefix}/`));
}

function pageLabel(path: string): string {
  if (path === "/") return "Beranda";
  if (path === "/kelas") return "Katalog kelas";
  if (path.startsWith("/kelas/")) return "Detail kelas";
  if (path.startsWith("/ilmu/")) return "Halaman ilmu";
  if (path === "/kontak") return "Kontak";
  return path;
}

function labelForDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
}

export function buildPageViewStats(rows: readonly PageViewRecord[], now = new Date()): PageViewStats {
  const dailyCounts = new Map<string, number>();
  const pageCounts = new Map<string, number>();
  const referrerCounts = new Map<string, number>();
  const sessions = new Set<string>();

  for (const row of rows) {
    const createdAt = new Date(row.created_at);
    if (Number.isNaN(createdAt.getTime())) continue;
    const day = jakartaDateKey(createdAt);
    dailyCounts.set(day, (dailyCounts.get(day) ?? 0) + 1);
    pageCounts.set(row.page_path, (pageCounts.get(row.page_path) ?? 0) + 1);
    const referrer = row.referrer_host || "Langsung";
    referrerCounts.set(referrer, (referrerCounts.get(referrer) ?? 0) + 1);
    if (row.visitor_session_id) sessions.add(row.visitor_session_id);
  }

  const daily = lastDateKeys(now).map((date) => ({
    date,
    label: labelForDate(date),
    views: dailyCounts.get(date) ?? 0,
  }));
  const popularPages = [...pageCounts.entries()]
    .map(([path, views]) => ({ path, label: pageLabel(path), views }))
    .sort((a, b) => b.views - a.views || a.path.localeCompare(b.path))
    .slice(0, 5);
  const referrers = [...referrerCounts.entries()]
    .map(([host, views]) => ({ host, views }))
    .sort((a, b) => b.views - a.views || a.host.localeCompare(b.host))
    .slice(0, 5);

  return {
    totalViews: rows.length,
    uniqueVisits: sessions.size,
    daily,
    popularPages,
    referrers,
  };
}