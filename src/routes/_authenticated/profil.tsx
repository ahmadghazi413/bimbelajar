import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Camera, LockKeyhole, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth";
import { Page } from "@/components/PageTitle";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ReferralPanel } from "@/components/ReferralPanel";
import { changeAccountPassword } from "@/lib/accounts.functions";
import { newPasswordSchema, PASSWORD_HINT, passwordChangeSchema } from "@/lib/account-validation";
import { isProfilePhotoAllowed, PROFILE_PHOTO_MIME_TYPES } from "@/lib/profile-avatar";

export const Route = createFileRoute("/_authenticated/profil")({
  head: () => ({ meta: [{ title: "Profil akun — PadatIlmu" }, { name: "description", content: "Kelola profil, foto, password, kode ajak teman, dan saldo bonus PadatIlmu." }, { property: "og:title", content: "Profil akun — PadatIlmu" }, { property: "og:description", content: "Kelola profil, foto, password, kode ajak teman, dan saldo bonus PadatIlmu." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }] }),
  component: Profil,
});

function Profil() {
  const { userId } = Route.useRouteContext();
  const { session } = useAuth();
  const queryClient = useQueryClient();
  const changePassword = useServerFn(changeAccountPassword);
  const { data } = useQuery({
    queryKey: ["profil", userId],
    queryFn: async () => (await supabase.from("profiles").select("*").eq("id", userId).maybeSingle()).data,
  });
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [avatarBusy, setAvatarBusy] = useState(false);
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);
  const avatarPath = data?.avatar_path ?? null;

  useEffect(() => {
    if (data) { setName(data.full_name ?? ""); setPhone(data.phone ?? ""); }
  }, [data]);

  useEffect(() => {
    if (!avatarPath) { setAvatarUrl(""); return; }
    let active = true;
    supabase.storage.from("profile-photos").createSignedUrl(avatarPath, 60 * 60).then(({ data: signed, error }) => {
      if (!active) return;
      setAvatarUrl(error ? "" : signed.signedUrl);
    });
    return () => { active = false; };
  }, [avatarPath]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabase.from("profiles").update({ full_name: name, phone }).eq("id", userId);
    error ? toast.error(error.message) : toast.success("Profil disimpan.");
  }

  async function uploadAvatar(event: React.ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    if (!isProfilePhotoAllowed(file)) {
      toast.error("Gunakan foto JPEG, PNG, atau WebP dengan ukuran maksimal 3 MB.");
      input.value = "";
      return;
    }

    setAvatarBusy(true);
    const extension = file.type === "image/jpeg" ? "jpg" : file.type === "image/png" ? "png" : "webp";
    const path = `${userId}/${crypto.randomUUID()}.${extension}`;
    try {
      const { error: uploadError } = await supabase.storage.from("profile-photos").upload(path, file, { contentType: file.type, upsert: false });
      if (uploadError) throw uploadError;
      const { error: profileError } = await supabase.from("profiles").update({ avatar_path: path }).eq("id", userId);
      if (profileError) {
        await supabase.storage.from("profile-photos").remove([path]);
        throw profileError;
      }
      if (avatarPath) await supabase.storage.from("profile-photos").remove([avatarPath]);
      await queryClient.invalidateQueries({ queryKey: ["profil", userId] });
      toast.success("Foto profil diperbarui.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Foto profil gagal diunggah.");
    } finally {
      setAvatarBusy(false);
      input.value = "";
    }
  }

  async function removeAvatar() {
    if (!avatarPath) return;
    setAvatarBusy(true);
    try {
      const { error } = await supabase.from("profiles").update({ avatar_path: null }).eq("id", userId);
      if (error) throw error;
      await supabase.storage.from("profile-photos").remove([avatarPath]);
      await queryClient.invalidateQueries({ queryKey: ["profil", userId] });
      toast.success("Foto profil dihapus.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Foto profil gagal dihapus.");
    } finally {
      setAvatarBusy(false);
    }
  }

  async function savePassword(event: React.FormEvent) {
    event.preventDefault();
    const parsed = passwordChangeSchema.safeParse({
      email: session?.user.email ?? "",
      oldPassword,
      newPassword,
      confirmation,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Periksa kembali password Anda.");
      return;
    }
    const newPasswordCheck = newPasswordSchema.safeParse(newPassword);
    if (!newPasswordCheck.success) {
      toast.error(newPasswordCheck.error.issues[0]?.message ?? "Password baru tidak memenuhi syarat.");
      return;
    }
    setPasswordBusy(true);
    try {
      const result = await changePassword({ data: parsed.data });
      if (result.error) throw new Error(result.error);
      setOldPassword("");
      setNewPassword("");
      setConfirmation("");
      toast.success("Password berhasil diganti.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Password gagal diganti.");
    } finally {
      setPasswordBusy(false);
    }
  }

  return (
    <Page title="Profil">
      <form onSubmit={save} className="space-y-4 rounded-3xl border bg-card p-6">
        <p className="text-sm text-muted-foreground">{session?.user.email}</p>
        <div className="space-y-3">
          <Label htmlFor="avatar">Foto profil</Label>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Avatar className="h-20 w-20 border">
              <AvatarImage src={avatarUrl} alt="Foto profil" />
              <AvatarFallback>{name.trim().charAt(0).toUpperCase() || "?"}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1 space-y-2">
              <Input id="avatar" type="file" accept={PROFILE_PHOTO_MIME_TYPES.join(",")} onChange={uploadAvatar} disabled={avatarBusy} className="h-auto min-h-11 py-2" />
              <p className="text-xs text-muted-foreground">JPEG, PNG, atau WebP · maksimal 3 MB</p>
            </div>
          </div>
          {avatarPath && <Button type="button" variant="outline" size="sm" disabled={avatarBusy} onClick={removeAvatar}><Trash2 />Hapus foto</Button>}
          {avatarBusy && <p className="text-sm text-muted-foreground">Menyimpan foto…</p>}
        </div>
        <div className="space-y-2"><Label htmlFor="n">Nama lengkap</Label><Input id="n" value={name} onChange={(e) => setName(e.target.value)} className="h-12" /></div>
        <div className="space-y-2"><Label htmlFor="p">No. WhatsApp</Label><Input id="p" value={phone} onChange={(e) => setPhone(e.target.value)} className="h-12" placeholder="08xxxxxxxxxx" /></div>
        <Button type="submit" variant="hero" className="w-full">Simpan</Button>
      </form>
      <form onSubmit={savePassword} className="mt-6 space-y-4 rounded-3xl border bg-card p-6">
        <div className="flex items-center gap-3">
          <LockKeyhole className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-semibold">Ganti password</h2>
        </div>
        <div className="space-y-2"><Label htmlFor="account-old-password">Password lama</Label><Input id="account-old-password" type="password" autoComplete="current-password" required maxLength={4096} value={oldPassword} onChange={(event) => setOldPassword(event.target.value)} className="h-12" /></div>
        <div className="space-y-2"><Label htmlFor="account-new-password">Password baru</Label><Input id="account-new-password" type="password" autoComplete="new-password" required minLength={8} maxLength={64} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className="h-12" /><p className="text-sm text-muted-foreground">{PASSWORD_HINT}</p></div>
        <div className="space-y-2"><Label htmlFor="account-confirm-password">Ulangi password baru</Label><Input id="account-confirm-password" type="password" autoComplete="new-password" required maxLength={64} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} className="h-12" /></div>
        <Button type="submit" variant="hero" className="w-full" disabled={passwordBusy}><Camera className="sr-only" />{passwordBusy ? "Menyimpan…" : "Simpan password baru"}</Button>
      </form>
      <ReferralPanel userId={userId} />
      <div className="mt-6 rounded-3xl bg-secondary p-6 text-secondary-foreground">
        <h2 className="text-xl font-semibold">Progres belajar</h2>
        <p className="mt-2">Level saat ini: <b>{data?.current_level ? `Level ${data.current_level}` : "Belum dinilai"}</b></p>
        {data?.test_notes && <p className="mt-1">Catatan tes: {data.test_notes}</p>}
      </div>
    </Page>
  );
}
