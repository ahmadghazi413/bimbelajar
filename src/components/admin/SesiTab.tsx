import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Copy, FileText, GraduationCap, MessageCircle, Pencil, Share2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AdminDelete } from "@/components/AdminDelete";
import { classLevelName, classesInSubject } from "@/lib/class-management";
import { FILE_MAX_BYTES, fileExt, isAudioFile, isVideoFile, normalizeTaskPrompt, openPrivateFile, getPrivateFileUrl } from "@/lib/session-content";
import { tanggal } from "@/lib/format";
import { classHasTeacher } from "@/lib/schedule";
import { sb, field, safeFileName, useClasses, useSubjects } from "./shared";

/** Format jadwal sesi menjadi teks bahasa Indonesia yang rapi. */
export function formatJadwal(val?: string | null): string {
  if (!val) return "";
  const d = new Date(val);
  if (!isNaN(d.getTime())) {
    return (
      d.toLocaleDateString("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      }) +
      " · " +
      d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }) +
      " WIB"
    );
  }
  return val;
}

/** Pesan pengingat sesi untuk dibagikan manual lewat WhatsApp. */
function shareText(className: string, s: { number: number; title: string; scheduled_at?: string | null; zoom_link?: string | null }) {
  const jadwal = formatJadwal(s.scheduled_at);
  return (
    `*Pengingat Sesi Belajar — PadatIlmu*\n\n` +
    (className ? `Kelas *${className}*\n` : "") +
    `Sesi ${s.number}: ${s.title}\n` +
    (jadwal ? `Jadwal: ${jadwal}\n` : "") +
    (s.zoom_link ? `\nLink Zoom:\n${s.zoom_link}\n` : "") +
    `\nMohon bersiap tepat waktu. Jazakumullahu khairan.`
  );
}

/** Buka WhatsApp dengan pesan siap kirim; admin tinggal memilih kontak atau grup. */
function openWa(text: string) {
  const url = `https://wa.me/?text=${encodeURIComponent(text)}`;
  if (!window.open(url, "_blank", "noopener")) window.location.href = url;
}

export function SesiTab({ allowedClassIds, teacherId, allowAll }: { allowedClassIds?: string[] | "all"; teacherId?: string; allowAll?: boolean }) {
  const { data: allClasses = [] } = useClasses();
  const { data: subjects = [] } = useSubjects();
  const classes = allowAll || allowedClassIds === "all" 
    ? allClasses 
    : teacherId 
      ? allClasses.filter((c) => classHasTeacher(c, teacherId) || (allowedClassIds && Array.isArray(allowedClassIds) && allowedClassIds.includes(c.id)))
      : allowedClassIds && Array.isArray(allowedClassIds)
        ? allClasses.filter((c) => allowedClassIds.includes(c.id))
        : allClasses;
  const subjectIds = new Set(classes.map((c) => c.subject_id));
  const visibleSubjects = subjects.filter((s) => subjectIds.has(s.id));
  const [subjectId, setSubjectId] = useState("");
  const [classId, setClassId] = useState("");
  const [edit, setEdit] = useState<any | null>(null);
  const [grading, setGrading] = useState<any | null>(null);
  const qc = useQueryClient();

  useEffect(() => { if (!subjectId && visibleSubjects[0]) setSubjectId(visibleSubjects[0].id); }, [visibleSubjects.length]); // eslint-disable-line
  const classOptions = classesInSubject(classes, subjectId);
  useEffect(() => { if (!classOptions.find((c) => c.id === classId)) setClassId(classOptions[0]?.id ?? ""); }, [subjectId, classes.length]); // eslint-disable-line

  const sessions = useQuery({
    queryKey: ["admin-sessions", classId],
    enabled: !!classId,
    queryFn: async () => {
      const { data, error } = await sb.from("class_sessions").select("*").eq("class_id", classId).order("level").order("number");
      if (error) throw error;
      return (data ?? []) as any[];
    },
  });
  const refresh = () => qc.invalidateQueries({ queryKey: ["admin-sessions", classId] });

  async function openEdit(s: any | null) {
    if (!s) {
      const list = sessions.data ?? [];
      const last = list[list.length - 1];
      return setEdit({
        class_id: classId,
        level: last?.level ?? 1,
        number: (last?.number ?? 0) + 1,
        title: "",
        description: "",
        task_prompt: "",
        scheduled_at: "",
        schedule_date: "",
        schedule_time: "19:30",
        is_published: true,
        zoom_link: "",
        material_path: "",
        material_name: "",
        video_url: "",
      });
    }
    const [priv, rec] = await Promise.all([
      sb.from("session_private").select("*").eq("session_id", s.id).maybeSingle(),
      sb.from("session_recordings").select("*").eq("session_id", s.id).maybeSingle(),
    ]);

    let scheduleDate = "";
    let scheduleTime = "19:30";
    if (s.scheduled_at) {
      const d = new Date(s.scheduled_at);
      if (!isNaN(d.getTime())) {
        scheduleDate = s.scheduled_at.slice(0, 10);
        scheduleTime = s.scheduled_at.slice(11, 16) || "19:30";
      } else {
        const timeMatch = s.scheduled_at.match(/(\d{1,2})[:.](\d{2})/);
        if (timeMatch) {
          scheduleTime = `${timeMatch[1].padStart(2, "0")}:${timeMatch[2]}`;
        }
      }
    }

    setEdit({
      ...s,
      schedule_date: scheduleDate,
      schedule_time: scheduleTime,
      zoom_link: priv.data?.zoom_link ?? "",
      material_path: priv.data?.material_path ?? "",
      material_name: priv.data?.material_name ?? "",
      video_url: rec.data?.video_url ?? "",
    });
  }

  const set = (k: string, v: any) => setEdit((e: any) => ({ ...e, [k]: v }));

  async function save() {
    if (!edit?.title?.trim()) return toast.error("Judul sesi wajib diisi.");

    let taskPrompt = "";
    try {
      taskPrompt = normalizeTaskPrompt(edit.task_prompt ?? "");
    } catch (error) {
      return toast.error(error instanceof Error ? error.message : "Instruksi tugas tidak valid.");
    }

    const scheduledAt = edit.schedule_date
      ? `${edit.schedule_date}T${edit.schedule_time || "19:30"}:00`
      : (edit.scheduled_at || "");

    const base = {
      class_id: edit.class_id,
      level: Number(edit.level || 1),
      number: Number(edit.number || 1),
      title: edit.title.trim(),
      description: edit.description ?? "",
      task_prompt: taskPrompt,
      scheduled_at: scheduledAt,
      is_published: edit.is_published ?? true,
    };

    const res = edit.id
      ? await sb.from("class_sessions").update(base).eq("id", edit.id).select("id").single()
      : await sb.from("class_sessions").insert(base).select("id").single();

    if (res.error) return toast.error(res.error.message.includes("duplicate") ? "Nomor sesi itu sudah dipakai di level ini." : res.error.message);
    const id = res.data.id;
    const priv = await sb.from("session_private").upsert({ session_id: id, class_id: edit.class_id, zoom_link: edit.zoom_link ?? "", material_path: edit.material_path ?? "", material_name: edit.material_name ?? "" }, { onConflict: "session_id" });
    if (priv.error) return toast.error("Sesi tersimpan, tetapi link Zoom/materi gagal: " + priv.error.message);
    const url = (edit.video_url ?? "").trim();
    const rec = url
      ? await sb.from("session_recordings").upsert({ session_id: id, class_id: edit.class_id, video_url: url }, { onConflict: "session_id" })
      : await sb.from("session_recordings").delete().eq("session_id", id);
    if (rec.error) return toast.error("Sesi tersimpan, tetapi rekaman gagal: " + rec.error.message);
    toast.success("Sesi disimpan.");
    setEdit(null);
    await refresh();
    await qc.invalidateQueries({ queryKey: ["student-sessions"] });
  }

  const fileRef = useRef<HTMLInputElement>(null);
  async function uploadMaterial(file: File) {
    if (fileExt(file.name) !== "pdf") return toast.error("Materi harus berupa file PDF.");
    if (file.size === 0 || file.size > FILE_MAX_BYTES) return toast.error("Ukuran PDF maksimal 20 MB.");
    const path = `${edit.class_id}/${safeFileName(file.name)}`;
    const up = await sb.storage.from("session-materials").upload(path, file);
    if (up.error) return toast.error("Gagal mengunggah: " + up.error.message);
    setEdit((e: any) => ({ ...e, material_path: path, material_name: file.name.slice(0, 200) }));
    toast.success("PDF terunggah. Tekan Simpan untuk menyimpan sesi.");
  }

  async function shareSession(s: any) {
    const { data, error } = await sb.from("session_private").select("zoom_link").eq("session_id", s.id).maybeSingle();
    if (error) return toast.error("Gagal mengambil link Zoom: " + error.message);
    const cls = classes.find((c) => c.id === s.class_id) ?? classes.find((c) => c.id === classId);
    openWa(shareText(cls ? classLevelName(cls) : "", { ...s, zoom_link: data?.zoom_link ?? "" }));
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Sesi &amp; Nilai</h2>
        <Button disabled={!classId} onClick={() => openEdit(null)}>Tambah sesi</Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1"><Label>Ilmu</Label>
          <select className={field} value={subjectId} onChange={(e) => setSubjectId(e.target.value)}>
            {visibleSubjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select></div>
        <div className="space-y-1"><Label>Kelas</Label>
          <select className={field} value={classId} onChange={(e) => setClassId(e.target.value)}>
            {classOptions.map((c) => <option key={c.id} value={c.id}>{classLevelName(c)}</option>)}
          </select></div>
      </div>
      {!classId && <p className="text-muted-foreground">Belum ada kelas yang bisa dikelola.</p>}
      {sessions.data?.length === 0 && <p className="text-muted-foreground">Belum ada sesi di kelas ini.</p>}
      {sessions.data?.map((s) => (
        <div key={s.id} className="flex items-center justify-between gap-3 rounded-2xl border bg-card p-4">
          <div className="min-w-0">
            <p className="font-semibold">Sesi {s.number}: {s.title}</p>
            <p className="text-sm text-muted-foreground">{formatJadwal(s.scheduled_at) || "Jadwal belum diisi"} · {s.is_published ? "Terbit" : "Draf (tersembunyi)"}</p>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button variant="outline" size="icon" aria-label="Bagikan ke WhatsApp" title="Bagikan ke WhatsApp" onClick={() => void shareSession(s)}><Share2 className="h-4 w-4" /></Button>
            <Button variant="outline" size="icon" aria-label="Nilai dan tugas" title="Nilai dan tugas" onClick={() => setGrading(s)}><GraduationCap className="h-4 w-4" /></Button>
            <Button variant="outline" size="icon" aria-label="Ubah sesi" onClick={() => openEdit(s)}><Pencil className="h-4 w-4" /></Button>
            <AdminDelete name={`sesi ${s.number}`} description="Sesi beserta rekaman, link Zoom, tugas, dan nilai terkait dihapus permanen."
              onDelete={async () => { const { error } = await sb.from("class_sessions").delete().eq("id", s.id); if (error) throw new Error(error.message); await refresh(); }} />
          </div>
        </div>
      ))}

      {edit && (
        <Dialog open onOpenChange={(o) => !o && setEdit(null)}>
          <DialogContent className="max-h-[90dvh] max-w-xl overflow-y-auto">
            <DialogHeader><DialogTitle>{edit.id ? "Ubah sesi" : "Tambah sesi"}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1">
                <Label>Nomor sesi</Label>
                <Input type="number" min={1} value={edit.number} onChange={(e) => set("number", Number(e.target.value))} placeholder="Misal: 1" />
              </div>
              <div className="space-y-1"><Label>Judul</Label><Input value={edit.title} onChange={(e) => set("title", e.target.value)} /></div>
              <div className="space-y-1"><Label>Deskripsi</Label><Textarea value={edit.description ?? ""} onChange={(e) => set("description", e.target.value)} /></div>
              <div className="space-y-1">
                <Label>Soal / instruksi tugas</Label>
                <Textarea
                  rows={5}
                  maxLength={5000}
                  value={edit.task_prompt ?? ""}
                  onChange={(e) => set("task_prompt", e.target.value)}
                  placeholder="Tulis soal atau arahan yang perlu dikerjakan murid."
                />
                <p className="text-xs text-muted-foreground">{(edit.task_prompt ?? "").length} / 5.000 karakter</p>
              </div>

              {/* Pemilih Jadwal dengan Kalender dan Jam */}
              <div className="space-y-1">
                <Label>Jadwal Sesi</Label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <div>
                    <Label className="text-xs text-muted-foreground">Pilih Tanggal</Label>
                    <Input
                      type="date"
                      value={edit.schedule_date ?? ""}
                      onChange={(e) => {
                        const newDate = e.target.value;
                        const newTime = edit.schedule_time || "19:30";
                        setEdit((prev: any) => ({
                          ...prev,
                          schedule_date: newDate,
                          scheduled_at: newDate ? `${newDate}T${newTime}:00` : "",
                        }));
                      }}
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Pukul (WIB)</Label>
                    <Input
                      type="time"
                      value={edit.schedule_time ?? "19:30"}
                      onChange={(e) => {
                        const newTime = e.target.value;
                        const curDate = edit.schedule_date;
                        setEdit((prev: any) => ({
                          ...prev,
                          schedule_time: newTime,
                          scheduled_at: curDate ? `${curDate}T${newTime}:00` : "",
                        }));
                      }}
                    />
                  </div>
                </div>
                {edit.scheduled_at && (
                  <p className="mt-1 text-xs font-medium text-primary">
                    Pratinjau: {formatJadwal(edit.scheduled_at)}
                  </p>
                )}
              </div>

              <div className="space-y-1"><Label>Link Zoom sesi ini</Label><Input value={edit.zoom_link ?? ""} onChange={(e) => set("zoom_link", e.target.value)} />
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button type="button" variant="success" size="sm" onClick={() => { const cls = classes.find((c) => c.id === (edit.class_id ?? classId)); openWa(shareText(cls ? classLevelName(cls) : "", edit)); }}><MessageCircle className="h-4 w-4" /> Bagikan ke WhatsApp</Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => { const cls = classes.find((c) => c.id === (edit.class_id ?? classId)); void navigator.clipboard.writeText(shareText(cls ? classLevelName(cls) : "", edit)).then(() => toast.success("Pesan disalin"), () => toast.error("Gagal menyalin")); }}><Copy className="h-4 w-4" /> Salin pesan</Button>
                </div></div>
              <div className="space-y-1"><Label>Link video rekaman (YouTube / Drive / Vimeo)</Label><Input value={edit.video_url ?? ""} onChange={(e) => set("video_url", e.target.value)} /></div>
              <div className="space-y-2">
                <Label>Materi PDF</Label>
                {edit.material_path ? (
                  <p className="flex flex-wrap items-center gap-2 text-sm"><FileText className="h-4 w-4" />{edit.material_name}
                    <button type="button" className="text-primary underline" onClick={() => openPrivateFile("session-materials", edit.material_path).catch((e) => toast.error(e.message))}>lihat</button>
                    <button type="button" className="text-destructive underline" onClick={() => setEdit((e: any) => ({ ...e, material_path: "", material_name: "" }))}>hapus</button></p>
                ) : <p className="text-sm text-muted-foreground">Belum ada PDF.</p>}
                <input ref={fileRef} type="file" accept=".pdf" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) void uploadMaterial(f); }} />
                <Button type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}><Upload className="h-4 w-4" /> {edit.material_path ? "Ganti PDF" : "Unggah PDF"}</Button>
              </div>
              <div className="flex items-center justify-between"><Label>Terbitkan sesi (tampil ke murid)</Label><Switch checked={edit.is_published ?? true} onCheckedChange={(v) => set("is_published", v)} /></div>
              <div className="flex justify-end gap-2 pt-2"><Button variant="outline" onClick={() => setEdit(null)}>Batal</Button><Button onClick={save}>Simpan</Button></div>
            </div>
          </DialogContent>
        </Dialog>
      )}
      {grading && <GradingDialog session={grading} onClose={() => setGrading(null)} />}
    </div>
  );
}

function SubmissionReview({ sub }: { sub: any }) {
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const audio = !!sub && isAudioFile(sub.file_name);
  const video = !!sub && isVideoFile(sub.file_name);

  useEffect(() => {
    let active = true;
    setMediaUrl(null);
    if (!sub || (!audio && !video)) return;
    void getPrivateFileUrl("assignments", sub.file_path)
      .then((url) => {
        if (active) setMediaUrl(url);
      })
      .catch(() => {
        if (active) setMediaUrl(null);
      });
    return () => {
      active = false;
    };
  }, [sub?.file_path, sub?.file_name, audio, video]);

  if (!sub) return <p className="text-sm text-muted-foreground">Belum mengirim lampiran.</p>;

  return (
    <div className="space-y-2 rounded-md border p-3">
      <p className="text-sm font-medium">Lampiran: {sub.file_name}</p>
      <p className="text-xs text-muted-foreground">Dikirim {tanggal(sub.created_at)}</p>
      {audio && mediaUrl ? (
        <audio src={mediaUrl} controls className="h-9 w-full" />
      ) : video && mediaUrl ? (
        <video src={mediaUrl} controls playsInline className="max-h-64 w-full rounded-md bg-foreground" />
      ) : (
        <Button type="button" size="sm" variant="outline" onClick={() => openPrivateFile("assignments", sub.file_path).catch((error) => toast.error(error instanceof Error ? error.message : "File tidak dapat dibuka."))}>
          Buka lampiran
        </Button>
      )}
    </div>
  );
}

function GradingDialog({ session, onClose }: { session: any; onClose: () => void }) {
  const qc = useQueryClient();
  const data = useQuery({
    queryKey: ["admin-grading", session.id],
    queryFn: async () => {
      const [enr, subs, answers, res] = await Promise.all([
        sb.from("enrollments").select("user_id").eq("class_id", session.class_id).eq("status", "paid"),
        sb.from("session_submissions").select("*").eq("session_id", session.id),
        sb.from("session_text_answers").select("*").eq("session_id", session.id),
        sb.from("session_results").select("*").eq("session_id", session.id),
      ]);
      const queryError = [enr.error, subs.error, answers.error, res.error].find(Boolean);
      if (queryError) throw queryError;
      const ids = [...new Set((enr.data ?? []).map((e: any) => e.user_id))] as string[];
      const prof = ids.length ? await sb.from("profiles").select("id, full_name").in("id", ids) : { data: [] };
      if ("error" in prof && prof.error) throw prof.error;
      return { ids, subs: (subs.data ?? []) as any[], answers: (answers.data ?? []) as any[], res: (res.data ?? []) as any[], names: (prof.data ?? []) as any[] };
    },
  });
  const [draft, setDraft] = useState<Record<string, { grade: string; feedback: string }>>({});
  const merged = useMemo(() => {
    const result = data.data;
    if (!result) return [];
    return result.ids.map((uid) => {
      const r = result.res.find((x) => x.user_id === uid);
      const d = draft[uid] ?? { grade: r?.grade != null ? String(r.grade) : "", feedback: r?.feedback ?? "" };
      return {
        uid,
        name: result.names.find((p) => p.id === uid)?.full_name || "Murid",
        sub: result.subs.find((x) => x.user_id === uid),
        answer: result.answers.find((x) => x.user_id === uid),
        d,
      };
    });
  }, [data.data, draft]);

  async function saveOne(uid: string, d: { grade: string; feedback: string }) {
    const grade = d.grade.trim() === "" ? null : Number(d.grade);
    if (grade != null && (!Number.isFinite(grade) || grade < 0 || grade > 100)) return toast.error("Nilai harus 0 sampai 100.");
    const { error } = await sb.from("session_results").upsert({ session_id: session.id, user_id: uid, class_id: session.class_id, grade, feedback: d.feedback }, { onConflict: "session_id,user_id" });
    if (error) return toast.error(error.message);
    toast.success("Nilai disimpan.");
    await qc.invalidateQueries({ queryKey: ["admin-grading", session.id] });
    await qc.invalidateQueries({ queryKey: ["student-sessions"] });
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90dvh] max-w-xl overflow-y-auto">
        <DialogHeader><DialogTitle>Nilai · Sesi {session.number}: {session.title}</DialogTitle></DialogHeader>
        {data.isPending && <p>Memuat...</p>}
        {data.isError && <p role="alert" className="text-sm text-destructive">Jawaban murid gagal dimuat: {data.error instanceof Error ? data.error.message : "silakan coba lagi."}</p>}
        {merged.length === 0 && !data.isPending && <p className="text-muted-foreground">Belum ada murid lunas di kelas ini.</p>}
        <div className="space-y-4">
          {merged.map(({ uid, name, sub, answer, d }) => (
            <div key={uid} className="space-y-2 rounded-xl border p-3">
              <p className="font-semibold">{name}</p>
              <div className="space-y-2 rounded-md bg-secondary/50 p-3">
                <p className="text-sm font-semibold">Jawaban teks</p>
                {answer ? <p className="whitespace-pre-wrap break-words text-sm">{answer.answer_text}</p> : <p className="text-sm text-muted-foreground">Belum mengirim jawaban teks.</p>}
              </div>
              <SubmissionReview sub={sub} />
              <div className="grid gap-2 sm:grid-cols-[110px_1fr]">
                <Input type="number" min={0} max={100} placeholder="Nilai" value={d.grade} onChange={(e) => setDraft({ ...draft, [uid]: { ...d, grade: e.target.value } })} />
                <Input placeholder="Catatan untuk murid" value={d.feedback} onChange={(e) => setDraft({ ...draft, [uid]: { ...d, feedback: e.target.value } })} />
              </div>
              <Button size="sm" onClick={() => saveOne(uid, d)}>Simpan nilai</Button>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
