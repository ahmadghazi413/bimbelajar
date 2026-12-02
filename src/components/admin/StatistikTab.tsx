import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { BarChart3, Eye, RefreshCw, UsersRound } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { buildPageViewStats, pageAnalyticsStartAt, PAGE_ANALYTICS_WINDOW_DAYS, type PageViewRecord } from "@/lib/page-analytics";

const numberFormat = new Intl.NumberFormat("id-ID");

export function StatistikTab() {
  const startAt = pageAnalyticsStartAt();
  const { data: rows = [], isLoading, isError, isFetching, refetch } = useQuery({
    queryKey: ["admin-page-views", startAt],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("page_views")
        .select("visitor_session_id, page_path, referrer_host, created_at")
        .gte("created_at", startAt)
        .order("created_at", { ascending: true });
      if (error) throw error;
      return (data ?? []) as PageViewRecord[];
    },
    refetchInterval: 5 * 60 * 1000,
  });
  const stats = useMemo(() => buildPageViewStats(rows), [rows]);
  const averageViews = stats.uniqueVisits ? stats.totalViews / stats.uniqueVisits : 0;
  const metrics = [
    { label: "Tampilan halaman", value: stats.totalViews, icon: Eye },
    { label: "Sesi pengunjung", value: stats.uniqueVisits, icon: UsersRound },
    { label: "Tampilan per sesi", value: averageViews.toFixed(1), icon: BarChart3 },
  ];

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold">Statistik kunjungan</h2>
          <p className="mt-1 text-sm text-muted-foreground">30 hari terakhir · pencatatan dimulai saat fitur aktif.</p>
        </div>
        <Button type="button" variant="outline" size="sm" onClick={() => void refetch()} disabled={isFetching} aria-label="Muat ulang statistik">
          <RefreshCw className={isFetching ? "animate-spin" : ""} />
          Perbarui
        </Button>
      </header>

      {isError ? (
        <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
          Statistik belum dapat dimuat. Pastikan Anda masuk sebagai admin, lalu coba lagi.
        </div>
      ) : isLoading ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Memuat statistik…</p>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            {metrics.map(({ label, value, icon: Icon }) => (
              <section key={label} className="flex min-w-0 items-center gap-3 rounded-xl border bg-card p-4">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-secondary text-secondary-foreground">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm text-muted-foreground">{label}</p>
                  <p className="mt-0.5 text-2xl font-bold tabular-nums">{typeof value === "number" ? numberFormat.format(value) : value}</p>
                </div>
              </section>
            ))}
          </div>

          <section className="rounded-xl border bg-card p-4 sm:p-5">
            <div className="mb-4">
              <h3 className="font-semibold">Tampilan halaman per hari</h3>
              <p className="mt-1 text-xs text-muted-foreground">Waktu mengikuti WIB.</p>
            </div>
            <div className="h-64 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.daily} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} interval={4} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                  <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "var(--muted-foreground)" }} />
                  <Tooltip cursor={{ fill: "var(--secondary)" }} />
                  <Bar dataKey="views" name="Tampilan" fill="var(--primary)" radius={[4, 4, 0, 0]} maxBarSize={24} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            {stats.totalViews === 0 && <p className="mt-2 text-center text-sm text-muted-foreground">Belum ada kunjungan yang tercatat.</p>}
          </section>

          <div className="grid gap-5 lg:grid-cols-2">
            <section className="rounded-xl border bg-card p-4 sm:p-5">
              <h3 className="font-semibold">Halaman populer</h3>
              {stats.popularPages.length ? (
                <ol className="mt-3 divide-y">
                  {stats.popularPages.map((page, index) => (
                    <li key={page.path} className="flex items-center gap-3 py-3 first:pt-1 last:pb-1">
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-secondary text-xs font-semibold text-secondary-foreground">{index + 1}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{page.label}</span>
                        <span className="block truncate text-xs text-muted-foreground">{page.path}</span>
                      </span>
                      <span className="shrink-0 text-sm font-semibold tabular-nums">{numberFormat.format(page.views)}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-3 py-5 text-sm text-muted-foreground">Belum ada data halaman.</p>
              )}
            </section>

            <section className="rounded-xl border bg-card p-4 sm:p-5">
              <h3 className="font-semibold">Sumber kunjungan</h3>
              {stats.referrers.length ? (
                <ul className="mt-3 divide-y">
                  {stats.referrers.map((source) => (
                    <li key={source.host} className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1">
                      <span className="truncate text-sm">{source.host}</span>
                      <span className="shrink-0 text-sm font-semibold tabular-nums">{numberFormat.format(source.views)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 py-5 text-sm text-muted-foreground">Belum ada sumber kunjungan.</p>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}