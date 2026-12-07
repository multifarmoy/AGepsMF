import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { POLYMER_METRICS, type PolymerMetric } from '@/content/eps-history-comparison';
import { useTr, useT } from '@/lib/i18n';

const LABELS = {
  density: { et: 'Tihedus', en: 'Density', ru: 'Плотность', lv: 'Blīvums' },
  tg: { et: 'Klaasistumistemperatuur', en: 'Glass-transition temperature', ru: 'Температура стеклования', lv: 'Stiklošanās temperatūra' },
  tensile: { et: 'Tõmbetugevus', en: 'Tensile strength', ru: 'Прочность при растяжении', lv: 'Stiepes stiprība' },
  refractive: { et: 'Murdumisnäitaja', en: 'Refractive index', ru: 'Показатель преломления', lv: 'Laušanas koeficients' },
} as const;
const EXPLANATIONS = {
  density: { et: 'Sama ruumalaga tükkidest on jäik PVC kõige raskem.', en: 'For pieces of equal volume, rigid PVC is the heaviest.', ru: 'При одинаковом объёме жёсткий PVC самый тяжёлый.', lv: 'Vienāda tilpuma gabaliem stingrs PVC ir vissmagākais.' },
  tg: { et: 'Piirkond, kus jäik plast hakkab pehmenema — mitte lubatud kasutustemperatuur.', en: 'The region where rigid plastic begins to soften — not an allowable service temperature.', ru: 'Область размягчения жёсткого пластика — не допустимая рабочая температура.', lv: 'Apgabals, kur stingra plastmasa sāk mīkstināties — nevis atļautā ekspluatācijas temperatūra.' },
  tensile: { et: 'Vastupidavus venimisele; see ei ole EPS-plaadi survetugevus.', en: 'Resistance to stretching; this is not an EPS board’s compressive strength.', ru: 'Сопротивление растяжению; это не прочность плиты EPS при сжатии.', lv: 'Izturība pret stiepšanu; tā nav EPS plātnes spiedes stiprība.' },
  refractive: { et: 'Kui palju valguse suund materjalis muutub.', en: 'How much the direction of light changes in a material.', ru: 'Насколько меняется направление света в материале.', lv: 'Cik lielā mērā materiālā mainās gaismas virziens.' },
} as const;

export function PolymerComparison() {
  const [selected, setSelected] = useState<PolymerMetric>('density');
  const tr = useTr();
  const { lang } = useT();
  const metric = POLYMER_METRICS[selected];
  const names = [tr({ et: 'Polüstüreen (GPPS)', en: 'Polystyrene (GPPS)', ru: 'Полистирол (GPPS)', lv: 'Polistirols (GPPS)' }), tr({ et: 'Jäik PVC', en: 'Rigid PVC', ru: 'Жёсткий PVC', lv: 'Stingrs PVC' }), tr({ et: 'Akrüül (PMMA)', en: 'Acrylic (PMMA)', ru: 'Акрил (PMMA)', lv: 'Akrils (PMMA)' })];
  const colors = ['fill-accent', 'fill-sky-deep', 'fill-worse'];
  const max = Math.max(...metric.values);
  const unit = lang === 'ru' ? selected === 'density' ? 'г/см³' : selected === 'tensile' ? 'МПа' : metric.unit : metric.unit;
  return (
    <section className="my-8 rounded-sm border-2 border-border bg-card p-4 sm:p-6" aria-label={tr({ et: 'Tahkete plastide võrdlus', en: 'Solid polymer comparison', ru: 'Сравнение твёрдых пластиков', lv: 'Cietu plastmasu salīdzinājums' })}>
      <div className="guide-noprint mb-6 flex flex-wrap gap-2" role="group" aria-label={tr({ et: 'Näitaja', en: 'Property', ru: 'Показатель', lv: 'Rādītājs' })}>
        {(Object.keys(POLYMER_METRICS) as PolymerMetric[]).map(key => <Button key={key} variant={key === selected ? 'default' : 'outline'} aria-pressed={key === selected} className="h-auto min-h-9 max-w-full whitespace-normal text-left" onClick={() => setSelected(key)}>{tr(LABELS[key])}</Button>)}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <p className="mb-5 font-semibold">{tr(LABELS[selected])} · {unit}</p>
        <dl className="space-y-5">
          {metric.values.map((value, i) => <div key={names[i]}>
            <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2"><dt className="text-sm">{names[i]}</dt><dd className="font-mono font-bold tabular-nums">{value.toLocaleString(lang, { minimumFractionDigits: metric.decimals, maximumFractionDigits: metric.decimals })} {unit}</dd></div>
            <svg viewBox="0 0 100 4" className="h-4 w-full" preserveAspectRatio="none" aria-hidden="true"><rect width="100" height="4" className="fill-muted" /><rect width={100 * value / max} height="4" className={colors[i] ?? 'fill-accent'} /></svg>
          </div>)}
        </dl>
        <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{tr(EXPLANATIONS[selected])}</p>
      </div>
    </section>
  );
}
