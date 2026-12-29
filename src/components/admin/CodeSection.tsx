import { useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState, type ChangeEvent } from "react";
import { Download, FileCode2, Save, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { MAX_CODE_CHARS, codeDownloadName, codeFileError } from "@/lib/code-library";
import { cn } from "@/lib/utils";
import { AddTile, Editor, Field, Head, fail, failed, inputCls } from "./kit";

type CodeForm = { id: string | null; title: string; language: string; content: string; sourceName: string | null };
type CodeSnippet = Omit<CodeForm, "id"> & { id: string };

function blankCode(): CodeForm {
  return { id: null, title: "", language: "text", content: "", sourceName: null };
}

export function CodeSection({ add }: { add: string | null }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [editor, setEditor] = useState<CodeForm | null>(null);
  const query = useQuery({ queryKey: ["admin-code-snippets"], queryFn: async (): Promise<CodeSnippet[]> => {
    const { data, error } = await supabase.from("code_snippets").select("id, title, language, content, source_name").order("updated_at", { ascending: false }).order("id");
    fail(error);
    return (data ?? []).map((row) => ({ id: row.id, title: row.title, language: row.language, content: row.content, sourceName: row.source_name }));
  } });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["admin-code-snippets"] });

  useEffect(() => {
    if (add !== "new" || !query.data) return;
    setEditor(blankCode());
    void navigate({ to: "/admin", search: { s: "code" }, replace: true });
  }, [add, query.data, navigate]);

  return (
    <>
      <Head title="Code library" hint="Private code and .txt files for the manager. Nothing here appears on the website or runs on public pages." back={{ label: "All sections", search: {} }} />
      {query.isPending ? <p className="mt-6 text-muted-foreground">Loading…</p> : null}
      {query.isError ? <p role="alert" className="mt-6 rounded-xl border border-destructive/50 bg-card p-5">The code library could not be loaded. Please try again.</p> : null}
      {query.data ? (
        <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <li><AddTile label="New code" onClick={() => setEditor(blankCode())} className="min-h-44 w-full" /></li>
          {query.data.map((snippet) => <CodeCard key={snippet.id} snippet={snippet} onEdit={() => setEditor({ ...snippet })} />)}
        </ul>
      ) : null}
      {editor ? <CodeEditor initial={editor} onClose={() => setEditor(null)} refresh={refresh} /> : null}
    </>
  );
}

function CodeCard({ snippet, onEdit }: { snippet: CodeSnippet; onEdit: () => void }) {
  return (
    <li>
      <button type="button" onClick={onEdit} className="flex min-h-44 w-full flex-col rounded-3xl border border-border bg-card p-5 text-left transition hover:-translate-y-0.5 hover:border-primary hover:shadow-glow">
        <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary"><FileCode2 className="size-6" /></span>
        <span className="mt-4 line-clamp-2 text-xl font-semibold text-secondary">{snippet.title}</span>
        <span className="mt-2 self-start rounded-full bg-muted px-3 py-1 text-sm font-medium text-muted-foreground">{snippet.language}</span>
        <span className="mt-auto pt-4 text-sm text-muted-foreground">{snippet.sourceName ? `From ${snippet.sourceName}` : "Typed in the manager"}</span>
      </button>
    </li>
  );
}

function CodeEditor({ initial, onClose, refresh }: { initial: CodeForm; onClose: () => void; refresh: () => Promise<void> }) {
  const [form, setForm] = useState(initial);
  const [fileError, setFileError] = useState<string | null>(null);
  const save = useMutation({
    mutationFn: async (value: CodeForm) => {
      const row = { title: value.title.trim(), language: value.language.trim() || "text", content: value.content, source_name: value.sourceName, updated_at: new Date().toISOString() };
      const { error } = value.id ? await supabase.from("code_snippets").update(row).eq("id", value.id) : await supabase.from("code_snippets").insert(row);
      fail(error);
    },
    onSuccess: async () => { toast.success("Saved in the private code library."); await refresh(); onClose(); },
    onError: failed,
  });
  const remove = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("code_snippets").delete().eq("id", id); fail(error); },
    onSuccess: async () => { toast.success("Code removed."); await refresh(); onClose(); },
    onError: failed,
  });

  async function readFile(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    const problem = codeFileError(file);
    if (problem) { setFileError(problem); input.value = ""; return; }
    try {
      const content = await file.text();
      if (content.length > MAX_CODE_CHARS) { setFileError("The text in this file is too large. Please use a file of 1 MB or smaller."); input.value = ""; return; }
      setFileError(null);
      setForm((current) => ({ ...current, content, sourceName: file.name, title: current.title.trim() ? current.title : file.name.replace(/\.txt$/i, "") }));
    } catch {
      setFileError("This file could not be read. Please try another .txt file.");
    }
  }

  function download() {
    const blob = new Blob([form.content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = codeDownloadName(form.title, form.sourceName);
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  const canSave = form.title.trim().length > 0 && form.content.trim().length > 0 && form.content.length <= MAX_CODE_CHARS;
  return (
    <Editor title={form.id ? "Edit code" : "New code"} hint="Type code or choose a .txt file. It is stored privately and never runs on the website." onClose={onClose} actions={<>
      <Button className="h-11" disabled={!canSave || save.isPending} onClick={() => save.mutate(form)}><Save /> Save code</Button>
      <Button variant="outline" className="h-11" disabled={!form.content} onClick={download}><Download /> Download .txt</Button>
      {form.id ? <Button variant="destructive" className="h-11" disabled={remove.isPending} onClick={() => { if (form.id && window.confirm("Remove this code from the library?")) remove.mutate(form.id); }}><Trash2 /> Remove</Button> : null}
    </>}>
      <Field label="Title"><input aria-label="Title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className={inputCls} placeholder="For example: Analytics code" /></Field>
      <Field label="Code type" hint="For example HTML, CSS, JavaScript or plain text."><input aria-label="Code type" value={form.language} onChange={(event) => setForm({ ...form, language: event.target.value })} className={inputCls} /></Field>
      <Field label="Upload a .txt file" hint="Choosing a file replaces the code below with its text. Maximum 1 MB.">
        <input aria-label="Upload a .txt file" type="file" accept=".txt,text/plain" onChange={(event) => void readFile(event)} className={cn(inputCls, "file:mr-4 file:rounded-lg file:border-0 file:bg-primary file:px-4 file:py-2 file:font-semibold file:text-primary-foreground")} />
      </Field>
      {fileError ? <p role="alert" className="rounded-xl border border-destructive/50 bg-destructive/5 p-3 text-destructive">{fileError}</p> : null}
      {form.sourceName ? <p className="flex items-center gap-2 text-sm text-muted-foreground"><Upload className="size-4" /> Loaded from {form.sourceName}</p> : null}
      <Field label="Code" hint="This text is only stored for the manager. It is not added to any public page.">
        <textarea aria-label="Code" rows={18} value={form.content} onChange={(event) => setForm({ ...form, content: event.target.value })} spellCheck={false} className={cn(inputCls, "resize-y font-mono text-sm leading-6")} placeholder="Paste or type code here…" />
      </Field>
    </Editor>
  );
}
