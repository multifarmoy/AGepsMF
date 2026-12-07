import { useEffect, useRef, useState } from "react";
import { T } from "@/components/warmotech/shared";
import type { Tri } from "@/lib/i18n";
import type { CuttingExportOptions } from "@/lib/warmotech/cutting-plan-document";
import { deliverPreparedCuttingFile, prepareCuttingPlanFile, type CuttingFileFormat, type PreparedCuttingFile } from "@/lib/warmotech/cutting-plan-download";
import type { WarmotechResult } from "@/lib/warmotech/types";

type TrFn = (s: Tri) => string;
const FORMATS: CuttingFileFormat[] = ["jpg", "pdf", "svg", "txt"];

export function CuttingPlanExport({ result, settings, kerf, project, fileBase, tr, disabled }: {
  result: WarmotechResult;
  settings: string;
  kerf: number;
  project: CuttingExportOptions["project"];
  fileBase: string;
  tr: TrFn;
  disabled: boolean;
}) {
  const [pending, setPending] = useState<CuttingFileFormat | null>(null);
  const [prepared, setPrepared] = useState<PreparedCuttingFile | null>(null);
  const [failed, setFailed] = useState(false);
  const generation = useRef(0);
  const projectKey = `${project.name}|${project.site}|${project.client}|${project.date}`;

  useEffect(() => {
    generation.current += 1;
    setPending(null);
    setPrepared(null);
    setFailed(false);
  }, [result, settings, kerf, projectKey, fileBase, disabled]);

  const prepare = async (format: CuttingFileFormat) => {
    if (disabled) return;
    const id = ++generation.current;
    setPending(format);
    setPrepared(null);
    setFailed(false);
    try {
      const file = await prepareCuttingPlanFile(format, fileBase, { result, settings, kerf, project, tr });
      if (id === generation.current) setPrepared(file);
    } catch {
      if (id === generation.current) setFailed(true);
    } finally {
      if (id === generation.current) setPending(null);
    }
  };

  const deliver = () => {
    if (prepared) void deliverPreparedCuttingFile(prepared);
  };

  const button = "rounded-sm border-2 border-foreground px-4 py-2 font-bold uppercase disabled:opacity-40";
  return (
    <div className="mb-5 rounded-sm border-2 border-border bg-background p-4">
      <h3 className="font-display text-xl uppercase">{tr(T("Lõikeplaani fail", "Cutting-plan file", "Файл плана раскроя"))}</h3>
      <p className="mt-1 text-sm text-muted-foreground">{tr(T("Kogu plaan: kõik profiilid, lõiked, jätked ja jäägid. PDF on jagatud lehtedeks.", "The complete plan: every bar, cut, joint and offcut. PDF is split into pages.", "Весь план: все профили, резы, стыки и остатки. PDF разбит на страницы."))}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        {FORMATS.map((format) => (
          <button key={format} type="button" disabled={disabled || pending !== null} onClick={() => void prepare(format)} className={button}>
            {pending === format ? tr(T("Valmistan…", "Preparing…", "Подготовка…")) : format.toUpperCase()}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        {prepared && (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => void deliver()} className="rounded-sm bg-accent px-4 py-2 font-bold uppercase text-accent-foreground">
              {tr(T("Laadi alla", "Download", "Скачать"))} {prepared.format.toUpperCase()}
            </button>
            <span className="text-sm text-muted-foreground">{prepared.filename} · {Math.max(1, Math.round(prepared.blob.size / 1024))} KB</span>
          </div>
        )}
        {failed && <p className="mt-3 text-sm font-semibold">{tr(T("Faili ettevalmistamine ei õnnestunud. Proovi uuesti või vali teine vorming.", "Could not prepare the file. Try again or choose another format.", "Не удалось подготовить файл. Попробуйте ещё раз или выберите другой формат."))}</p>}
      </div>
    </div>
  );
}
