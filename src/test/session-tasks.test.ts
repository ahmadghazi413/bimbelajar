import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
import { normalizeSessionAnswer, normalizeTaskPrompt } from "@/lib/session-content";

describe("validasi tugas sesi", () => {
  it("menerima instruksi opsional sampai 5.000 karakter", () => {
    expect(normalizeTaskPrompt("")).toBe("");
    expect(normalizeTaskPrompt("  Baca huruf hijaiyah  ")).toBe("Baca huruf hijaiyah");
    expect(normalizeTaskPrompt("x".repeat(5000))).toHaveLength(5000);
  });

  it("menolak instruksi tugas lebih dari 5.000 karakter", () => {
    expect(() => normalizeTaskPrompt("x".repeat(5001))).toThrow("5.000 karakter");
  });

  it("mewajibkan jawaban berisi 1 sampai 5.000 karakter", () => {
    expect(normalizeSessionAnswer("  Alif  ")).toBe("Alif");
    expect(normalizeSessionAnswer("x".repeat(5000))).toHaveLength(5000);
    expect(() => normalizeSessionAnswer("   ")).toThrow("tidak boleh kosong");
    expect(() => normalizeSessionAnswer("x".repeat(5001))).toThrow("5.000 karakter");
  });
});