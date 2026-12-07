const facade = { url: "/assets/solutions/facade_thick_silver_eps.jpg" } as const;
const roof = { url: "/assets/solutions/roof_between_rafters_silver_eps.jpg" } as const;
const floor = { url: "/assets/solutions/floor_silver_eps.jpg" } as const;
const slab = { url: "/assets/solutions/slab_foundation_silver_eps.jpg" } as const;
const frame = { url: "/assets/solutions/timber_frame_silver_eps.jpg" } as const;
const pipe = { url: "/assets/solutions/utility_pipe_eps.jpg" } as const;
const plinth = { url: "/assets/solutions/plinth_shiplap_perimeeter_eps.jpg" } as const;
const pipeSection = { url: "/assets/tehnovorgud-loige.png" } as const;
type L4 = { et: string; en: string; ru: string; lv: string };
export type SolutionPhoto = { src: string; alt: L4 };

/** AI-made illustrations (unprinted boards — Silver, white or Perimeeter blue — no packaging) — always captioned as illustrations, never as real job photos. */
export const SOLUTION_PHOTOS: Record<string, SolutionPhoto[]> = {
  fassaadid: [{ src: facade.url, alt: { et: "Silver EPS fassaadiplaadi paigaldus liimmördile", en: "Installing a Silver EPS façade board on adhesive mortar", ru: "Монтаж фасадной плиты Silver EPS на клеевой раствор", lv: "Silver EPS fasādes plātnes montāža uz līmjavas" } }],
  katused: [{ src: roof.url, alt: { et: "Silver EPS plaatide paigaldus sarikate vahele", en: "Fitting Silver EPS boards between roof rafters", ru: "Монтаж плит Silver EPS между стропилами", lv: "Silver EPS plātņu montāža starp spārēm" } }],
  porandad: [{ src: floor.url, alt: { et: "Silver EPS plaatide paigaldus põrandale", en: "Laying Silver EPS boards on a floor", ru: "Укладка плит Silver EPS на пол", lv: "Silver EPS plātņu ieklāšana grīdā" } }],
  karkasskonstruktsioonid: [{ src: frame.url, alt: { et: "Silver EPS plaatide paigaldus karkassposti vahele", en: "Fitting Silver EPS boards between timber studs", ru: "Монтаж плит Silver EPS между стойками каркаса", lv: "Silver EPS plātņu montāža starp karkasa statņiem" } }],
  tehnovorgud: [{ src: pipe.url, alt: { et: "EPS plaatide paigaldus torustiku kohale kraavis", en: "Laying EPS boards over a pipe in a trench", ru: "Укладка плит EPS над трубой в траншее", lv: "EPS plātņu ieklāšana virs caurules tranšejā" } }, { src: pipeSection.url, alt: { et: "Torustiku soojustuse läbilõige: EPS-plaadid toru kohal, külgedel ja all", en: "Cross-section of pipe insulation: EPS boards above, beside and below the pipe", ru: "Разрез утепления трубы: плиты EPS сверху, по бокам и снизу", lv: "Caurules siltinājuma griezums: EPS plātnes virs, sānos un zem caurules" } }],
  plaatvundament: [
    { src: slab.url, alt: { et: "EPS plaatide paigaldus kahes kihis plaatvundamendi alla", en: "Laying EPS boards in two layers under a slab foundation", ru: "Укладка плит EPS в два слоя под плитный фундамент", lv: "EPS plātņu ieklāšana divos slāņos zem plātņu pamata" } },
    { src: plinth.url, alt: { et: "Sokli soojustamine valtsservaga EPS Perimeeter plaatidega", en: "Insulating the plinth with shiplap-edged EPS Perimeeter boards", ru: "Утепление цоколя плитами EPS Perimeeter со ступенчатой кромкой", lv: "Cokola siltināšana ar EPS Perimeeter plātnēm ar pakāpenisku malu" } },
  ],
};
