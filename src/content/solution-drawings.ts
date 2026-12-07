// Existing Estplast CAD detail drawings (public/kasulikku/joonised) shown on solution pages.
const D = (file: string, name: string) => ({ svg: `/kasulikku/joonised/${file}.svg`, pdf: `/kasulikku/joonised/${file}.pdf`, name });
export const SOLUTION_DRAWINGS: Record<string, { svg: string; pdf: string; name: string }[]> = {
  fassaadid: [
    D("07-akna-paiknemine-soojustuse-tasapinnas-tuulduv-fassaad-horisontaalloige", "Akna paiknemine soojustuse tasapinnas, tuulduv fassaad (horisontaallõige)"),
    D("08-akna-paiknemine-soojustuse-tasapinnas-tuulduv-fassaad-vertikaalloige", "Akna paiknemine soojustuse tasapinnas, tuulduv fassaad (vertikaallõige)"),
    D("09-akna-paiknemine-soojustuse-tasapinnas-mittetuulduv-fassaad", "Akna paiknemine soojustuse tasapinnas, mittetuulduv fassaad"),
    D("10-vihmaveetoru-kinnitus-soojustatud-seinale", "Vihmaveetoru kinnitus soojustatud seinale"),
  ],
  katused: [
    D("14-sarikatevahelise-soojusisolatsiooniga-viilkatuse-uhendus-seinaga-raastas", "Sarikatevahelise soojustusega viilkatuse ühendus seinaga"),
    D("15-sarikate-kohal-oleva-soojusisolatsiooniga-viilkatuse-uhendus-seinaga", "Sarikate kohal oleva soojustusega viilkatuse ühendus seinaga"),
    D("16-lamekatusega-hoone-katuse-parapeti-ja-fassaadi-soojustamine", "Lamekatuse parapeti ja fassaadi soojustamine"),
  ],
  porandad: [
    D("06-pinnasel-paikneva-poranda-sokli-ja-valisseina-soojustus", "Pinnasel paikneva põranda, sokli ja välisseina soojustus"),
    D("02-valimise-soojusisolatsiooniga-seina-uhendus-lintvundamendi-ja-porandaga", "Seina ühendus lintvundamendi ja põrandaga"),
  ],
  karkasskonstruktsioonid: [
    D("12-soojusisolatsioon-teraskonstruktsioonist-hoone-seintes-ja-katusel-katuse-ja-sein", "Teraskarkassiga hoone: katuse ja seina sõlm"),
    D("13-soojusisolatsioon-teraskonstruktsioonist-hoone-seintes-ja-katusel-karniisi-solm", "Teraskarkassiga hoone: karniisi sõlm"),
  ],
  plaatvundament: [
    D("01-vundamendi-perimeetri-horisontaalne-soojustus", "Vundamendi perimeetri horisontaalne soojustus"),
    D("03-kihilise-vundamendi-uhendus-seina-soojustusega", "Kihilise vundamendi ühendus seina soojustusega"),
    D("04-keldri-seina-vundamendi-soojustus", "Keldri seina (vundamendi) soojustus"),
    D("05-renoveeritavate-paneelmajade-keldriga-sokli-soojusisolatsioon", "Paneelmaja keldriga sokli soojustus"),
  ],
};
