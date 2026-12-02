import { describe, expect, it } from "vitest";
import { buildPageViewStats, isTrackablePagePath, pageAnalyticsStartAt } from "@/lib/page-analytics";

describe("statistik kunjungan anonim", () => {
  it("tidak mencatat halaman akun atau admin, tetapi mencatat katalog kelas", () => {
    expect(isTrackablePagePath("/admin")).toBe(false);
    expect(isTrackablePagePath("/admin/peserta")).toBe(false);
    expect(isTrackablePagePath("/profil")).toBe(false);
    expect(isTrackablePagePath("/kelas-saya")).toBe(false);
    expect(isTrackablePagePath("/kelas/tahsin-ikhwan")).toBe(true);
  });

  it("menghitung tayangan, sesi anonim, dan 30 hari terakhir berdasarkan waktu Jakarta", () => {
    const now = new Date("2026-12-02T03:51:00.000Z");
    const stats = buildPageViewStats([
      { visitor_session_id: "session-a", page_path: "/", referrer_host: null, created_at: "2026-12-02T03:00:00.000Z" },
      { visitor_session_id: "session-a", page_path: "/kelas", referrer_host: "google.com", created_at: "2026-12-02T03:15:00.000Z" },
      { visitor_session_id: "session-b", page_path: "/kelas", referrer_host: "google.com", created_at: "2026-12-01T04:00:00.000Z" },
    ], now);

    expect(stats.totalViews).toBe(3);
    expect(stats.uniqueVisits).toBe(2);
    expect(stats.daily).toHaveLength(30);
    expect(stats.daily[29]?.views).toBe(2);
    expect(stats.popularPages[0]).toEqual({ path: "/kelas", label: "Katalog kelas", views: 2 });
    expect(stats.referrers[0]).toEqual({ host: "google.com", views: 2 });
    expect(pageAnalyticsStartAt(now)).toBe("2026-11-02T17:00:00.000Z");
  });
});