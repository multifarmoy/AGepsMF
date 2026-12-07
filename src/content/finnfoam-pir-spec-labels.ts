// Russian labels for the generated FF-PIR spec rows (finnfoam-pir-specs.ts stays as the maker states it).
export const PIR_SPEC_RU: Record<string, string> = {
  "Kasutustemperatuur": "Температура эксплуатации",
  "Laius": "Ширина",
  "Laiuse suhteline muutus": "Относительное изменение ширины",
  "Mõõtmete stabiilsus": "Стабильность размеров",
  "Paindetugevus": "Прочность на изгиб",
  "Paksus": "Толщина",
  "Paksuse suhteline muutus": "Относительное изменение толщины",
  "Pikkus": "Длина",
  "Pikkuse suhteline muutus": "Относительное изменение длины",
  "Siseõhu heiteklass": "Класс эмиссии в воздух помещений",
  "Soojusjuhtivus": "Теплопроводность",
  "Soojustakistus, Rᴅ": "Термическое сопротивление, Rᴅ",
  "Survetugevus, lühiajaline 45 päeva, ≥ 30mm": "Прочность на сжатие, кратковременная, 45 суток, ≥ 30 мм",
  "Tuleklass": "Класс пожарной безопасности",
  "Vahu tuleklass": "Класс пожарной безопасности пены",
  "Vee imendumine (Finnfoami tuum) pikaajalisel uputamisel": "Водопоглощение (сердцевина Finnfoam) при длительном погружении",
  "Veeimavus pikaajalisel täisuputamisel": "Водопоглощение при длительном полном погружении",
  "_< 80 mm paksut levyt 0,027 W/(m K), 80 – 119 mm paksut levyt 0,026 W/(m K), ≥ 120 mm paksut levyt 0,025 W/(m K)_": "плиты < 80 мм: 0,027 Вт/(м·К), 80–119 мм: 0,026 Вт/(м·К), ≥ 120 мм: 0,025 Вт/(м·К)",
  "_Eristeen lämmönjohtavuus_": "Теплопроводность утеплителя",
  "λ Declared": "λ декларированная",
};
export const PIR_UNIT_RU: Record<string, string> = { "W/(m K)": "Вт/(м·К)", "mm": "мм", "N": "Н", "C°": "°C", "m²K/W": "м²·К/Вт", "kPa": "кПа", "til.-%": "об. %" };
export const pirValueRu = (v: string) => v.replace(/lyhytaik\.\s*/g, "кратковр. ").replace(/^NPD$/, "–").replace(/^Euroluokka$/, "Еврокласс");
