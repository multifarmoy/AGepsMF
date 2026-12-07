import { useMemo, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { draftCmsContent } from "@/lib/cms-assistant.functions";
import { applyAssistantDraft, type AssistantInput, type AssistantResult } from "@/lib/cms-assistant";
import { hasLang, renderCmsMarkdown, type CmsContent, type CmsLang, type CmsText } from "@/lib/cms";

type Props = { lang: CmsLang; content: CmsContent; onApply: (content: CmsContent) => void };

const actions: { value: AssistantInput["action"]; label: string }[] = [
  { value: "translate", label: "Tõlgi eestikeelsest sisust" },
  { value: "edit", label: "Muuda selle keele sisu" },
  { value: "seo", label: "Paranda pealkirja ja kirjeldust" },
  { value: "format", label: "Koonda Markdown-loetavamalt" },
  { value: "draft", label: "Kirjuta uus mustand" },
];

const errors: Record<Extract<AssistantResult, { ok: false }>["error"], string> = {
  unavailable: "AI teenus pole praegu saadaval. Sinu tekst on alles — proovi hiljem uuesti.",
  credits: "AI kasutamise krediit on otsas. Lisa krediiti või proovi hiljem uuesti.",
  denied: "AI teenuse kasutamine pole selle seadistusega lubatud.",
  invalid: "AI vastus ei olnud kasutatav. Sinu teksti ei muudetud; täpsusta palvet ja proovi uuesti.",
};

export function CmsAssistant({ lang, content, onApply }: Props) {
  const draft = useServerFn(draftCmsContent);
  const [action, setAction] = useState<AssistantInput["action"]>(lang !== "et" && hasLang(content, "et") ? "translate" : "edit");
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<Extract<AssistantResult, { ok: true }> | null>(null);
  const [error, setError] = useState<string | null>(null);
  const preview = useMemo(() => result ? renderCmsMarkdown(result.draft.body) : "", [result]);

  async function generate() {
    setBusy(true); setError(null); setResult(null);
    const source = action === "translate" ? content.et : (content[lang] ?? content.et);
    try {
      const res = await draft({ data: { lang, action, prompt, source } });
      if (res.ok) setResult(res); else setError(errors[res.error]);
    } catch { setError(errors.unavailable); }
    finally { setBusy(false); }
  }

  function apply() {
    if (!result) return;
    onApply(applyAssistantDraft(content, lang, result.draft));
    setResult(null);
  }

  return (
    <section className="space-y-4 rounded-sm border-2 border-border bg-muted/20 p-4" aria-labelledby="cms-ai-title">
      <div className="flex items-start gap-3">
        <Sparkles className="mt-1 size-5 shrink-0 text-accent" aria-hidden />
        <div>
          <h2 id="cms-ai-title" className="font-display text-xl uppercase">AI sisutoimetaja</h2>
          <p className="mt-1 text-sm text-muted-foreground">AI koostab ainult ettepaneku. Vaata see üle, rakenda soovitud keelde ja salvesta leht eraldi — midagi ei avaldata automaatselt.</p>
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_auto]">
        <label className="text-sm font-semibold">Tegevus
          <select value={action} onChange={(e) => { setAction(e.target.value as AssistantInput["action"]); setResult(null); }} className="mt-1 min-h-11 w-full rounded-sm border-2 border-border bg-background px-3 font-normal">
            {actions.map((a) => <option key={a.value} value={a.value} disabled={(a.value === "translate" && (lang === "et" || !hasLang(content, "et")))}>{a.label}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold">Juhend AI-le (valikuline, uue mustandi puhul kohustuslik)
          <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} maxLength={6000} rows={2} className="mt-1 w-full rounded-sm border-2 border-border bg-background px-3 py-2 font-normal" placeholder={action === "translate" ? "Nt säilita tootenimed ja tehnilised tabelid" : "Kirjelda soovitud muudatust"} />
        </label>
        <Button type="button" className="self-end md:mb-0.5" disabled={busy || (action === "draft" && !prompt.trim())} onClick={() => void generate()}>{busy ? "Koostan…" : "Koosta ettepanek"}</Button>
      </div>
      {error && <p role="alert" className="border-l-4 border-destructive pl-3 text-sm font-semibold text-destructive">{error}</p>}
      {result && (
        <div className="space-y-4 border-t-2 border-border pt-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground">Uus ettepanek keelele <strong>{lang.toUpperCase()}</strong> · {result.model}</p>
            <div className="flex gap-2"><Button type="button" variant="outline" onClick={() => setResult(null)}>Loobu</Button><Button type="button" onClick={apply}>Rakenda redaktorisse</Button></div>
          </div>
          <div className="max-h-[36rem] overflow-auto rounded-sm border-2 border-dashed border-border bg-background p-5">
            <h3 className="font-display text-2xl uppercase">{result.draft.title}</h3>
            {result.draft.lede && <p className="mt-2 text-muted-foreground">{result.draft.lede}</p>}
            <article className="data-doc guide-article mt-4" dangerouslySetInnerHTML={{ __html: preview }} />
          </div>
          <p className="text-sm font-semibold">Rakendamine muudab vaid keelt {lang.toUpperCase()}. Püsivaks muutmiseks vajuta seejärel „Salvesta“.</p>
        </div>
      )}
    </section>
  );
}
