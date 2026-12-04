import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { ipaymuPost } from "./ipaymu.server";

const Input = z.object({
  classId: z.string().uuid(),
  amount: z.number().int().positive(),
  packageType: z.string().max(20).optional(),
  sessionsTotal: z.number().int().min(0).max(100).optional(),
  packageMonths: z.number().int().min(1).max(12).optional(),
  voucherCode: z.string().max(50).nullable().optional(),
  referralCode: z.string().max(50).nullable().optional(),
  useReward: z.boolean().optional(),
  origin: z.string().url(),
});

export const getQrisImageUrl = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: setting, error } = await context.supabase
      .from("settings")
      .select("value")
      .eq("key", "qris_image_url")
      .maybeSingle();
    const path = setting?.value;
    if (error || !path || !/^qris\/[^/]+$/.test(path)) return "";

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error: signingError } = await supabaseAdmin.storage
      .from("payment-proofs")
      .createSignedUrl(path, 3600);
    if (signingError || !data?.signedUrl) return "";
    return data.signedUrl;
  });

export const createIpaymuPayment = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => Input.parse(d))
  .handler(async ({ data, context }) => {
    const { supabase, userId, claims } = context;

    // Admin bisa menonaktifkan iPaymu (setting payment_mode = "manual")
    const { data: modeRow } = await supabase.from("settings").select("value").eq("key", "payment_mode").maybeSingle();
    if (modeRow?.value?.trim() === "manual") {
      throw new Error("Pembayaran otomatis (iPaymu) sedang dinonaktifkan admin. Gunakan transfer manual.");
    }

    // Pendaftaran dibuat atas nama user yang sedang login
    const { data: enr, error } = await supabase
      .from("enrollments")
      .insert({
        user_id: userId,
        class_id: data.classId,
        amount: data.amount,
        method: "iPaymu",
        package_type: data.packageType,
        sessions_total: data.sessionsTotal,
        package_months: data.packageType === "session" ? 1 : (data.packageMonths ?? 1),
        voucher_code: data.voucherCode ?? null,
        referral_code: data.referralCode ?? null,
        use_referral_reward: data.useReward ?? false,
      } as any)
      .select("id, amount, class_id")
      .single();

    if (error || !enr) {
      throw new Error(error?.message ?? "Pendaftaran gagal dibuat.");
    }

    // Ambil info nama kelas & slug untuk link pengalihan
    const { data: cls } = await supabase
      .from("classes")
      .select("name, slug")
      .eq("id", enr.class_id)
      .single();

    const email = (claims as any)?.email ?? "murid@padatilmu.com";

    // Panggil API v2 iPaymu untuk membuat tagihan QRIS/Virtual Account
    const res = await ipaymuPost<any>("/api/v2/payment", {
      product: [cls?.name ?? "Kelas"],
      qty: [1],
      price: [enr.amount],
      referenceId: enr.id,
      returnUrl: `${data.origin}/kelas-saya`,
      cancelUrl: `${data.origin}/bayar/${cls?.slug ?? ""}`,
      notifyUrl: `${data.origin}/api/public/ipaymu-callback`,
      buyerName: email.split("@")[0],
      buyerEmail: email,
    });

    const url = res?.Data?.Url as string | undefined;
    if (!url) {
      throw new Error("Link pembayaran tidak tersedia dari iPaymu.");
    }

    return { url };
  });
