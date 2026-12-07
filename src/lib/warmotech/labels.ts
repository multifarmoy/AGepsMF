// Names and notes for every parts-list line, in the site languages. Shared by the page and the public API.
import type { Tri } from "@/lib/i18n";
import type { BomLine, Role, WallType } from "./types";

const T = (et: string, en: string, ru: string): Tri => ({ et, en, ru });

export const ITEM: Record<string, Tri> = {
  profile: T("Profiil", "Profile", "Профиль"),
  wallHolder: T("M FRAME seinakonsool", "M FRAME wall bracket", "Настенная консоль M FRAME"),
  bottomHolder: T("Alumine tugi", "Bottom support holder", "Нижний держатель"),
  concreteScrew: T("Konsool → sein, kruvi", "Bracket → wall, screw", "Консоль → стена, шуруп"),
  holderScrew: T("Profiil → konsool, kruvi", "Profile → bracket, screw", "Профиль → консоль, шуруп"),
  cornerScrew: T("Nurga kruvi", "Corner screw", "Угловой шуруп"),
  kps: T("Nurga ühendus (tüübel + kruvi)", "Corner connector (plug + screw)", "Угловое соединение (дюбель + шуруп)"),
  adhesive: T("Liim-hermeetik", "Adhesive sealant", "Клей-герметик"),
  proScrew: T("Profiil → sein, kruvi", "Profile → wall, screw", "Профиль → стена, шуруп"),
  proAdhesive: T("Liim, 600 ml pakend", "Adhesive, 600 ml pack", "Клей, упаковка 600 мл"),
  jointScrew: T("Profiilide jätkukruvi", "Profile joint screw", "Шуруп стыка профилей"),
  support: T("Tugiklotsid alumise profiili alla", "Supports under the bottom profile", "Опоры под нижний профиль"),
};
export const NOTE: Record<string, Tri> = {
  bottomHolder: T("Alumisele servale, sama samm mis konsoolidel", "On the bottom edge, same spacing as the brackets", "По нижней кромке, тот же шаг, что у консолей"),
  concreteScrew: T("Vähemalt 2 konsooli kohta", "At least 2 per bracket", "Не менее 2 на консоль"),
  holderScrew: T("4 konsooli kohta; tellitakse täiskarbina", "4 per bracket; ordered as a full box", "4 на консоль; заказывается полной коробкой"),
  cornerScrew: T("2 nurga kohta", "2 per corner", "2 на угол"),
  kps: T("3 nurga kohta", "3 per corner", "3 на угол"),
  adhesive: T("Vähemalt 1 pakend projekti kohta", "At least 1 pack per project", "Не менее 1 упаковки на проект"),
  proScrew: T("150 mm iga profiiliosa otstest, vahe kuni 700 mm (jätkuga detailil mõlemal osal); 2 iga toe kohta", "150 mm from the ends of every profile part, max 700 mm apart (both parts of a joined piece); 2 per support", "150 мм от концов каждой части профиля, шаг до 700 мм (у детали со стыком — на обеих частях); 2 на опору"),
  proAdhesive: T("Kaks triipu kogu pikkuses, ~100 ml/m; ebatasane sein vajab rohkem", "Two strips along the whole length, ~100 ml/m; an uneven wall needs more", "Две полосы по всей длине, ~100 мл/м; неровная стена — больше"),
  jointScrew: T("Ainult standardjätkudel kuni 2,5 m profiilidel; kogus jätkude järgi", "Only on standard joints of profiles up to 2.5 m; count by joints", "Только на стандартных стыках профилей до 2,5 м; по числу стыков"),
  support: T("Lõigatakse profiilist (juba ülal profiilide arvus): 2 akna kohta raami otste alla, lisaks 1 iga posti alla", "Cut from the profile (already in the profile count above): 2 per window under the frame ends, plus 1 under each mullion", "Нарезаются из профиля (уже в количестве профилей выше): 2 на окно под концы рамы, плюс 1 под каждый импост"),
};
export const UNIT: Record<BomLine["unit"], Tri> = { pcs: T("tk", "pcs", "шт"), bar: T("tk", "pcs", "шт"), pack: T("pk", "pk", "упак."), box: T("karp", "box", "кор.") };
export const ROLE: Record<Role, Tri> = {
  bottom: T("alumine", "bottom", "нижний"), top: T("ülemine", "top", "верхний"),
  left: T("vasak", "left", "левый"), right: T("parem", "right", "правый"),
  support: T("tugi", "support", "опора"),
};
export const WALLS: { id: WallType; name: Tri }[] = [
  { id: "concrete", name: T("Raudbetoon", "Reinforced concrete", "Железобетон") },
  { id: "silicate", name: T("Silikaatkivi", "Silicate block", "Силикатный блок") },
  { id: "ceramic", name: T("Keraamiline plokk", "Ceramic block", "Керамический блок") },
  { id: "ceramsite", name: T("Kergkruusplokk", "Expanded clay block", "Керамзитобетонный блок") },
  { id: "aerated", name: T("Gaasbetoon", "Aerated concrete", "Газобетон") },
];
export const DOC = "https://www.warmotech.com/s/";
export const SOURCES = {
  pro: { title: "Warmotech PRO/PRO+ system assembly instructions 002-MI-2024-07-19", url: DOC + "ENG_PROPROplus_system_assembly_.pdf" },
  mframe: { title: "Warmotech M FRAME datasheet and installation manual 002-MI-2022-07-26", url: DOC + "Technical_datasheet_M-Frame_ENG.pdf" },
} as const;
