import { describe, expect, it } from "vitest";
import { buildingFromEhr } from "./buildings.server";

const ehrResponse = {
  ehitis: {
    ehitiseAndmed: {
      adsOid: "ME01156049",
      ehrKood: "120264797",
      nimetus: "Autoremondi töökoda",
      taisaadress: "Pärnu maakond, Lääneranna vald, Virtsu alevik, Vanalinna tn 4",
      esmaneKasutus: "1978",
    },
    ehitisePohiandmed: { ehitisalunePind: "1062.0", korgus: "4.3", maxKorrusteArv: "1" },
    ehitiseKujud: {
      ruumikuju: [{
        lahiaadress: "Vanalinna tn 4",
        geometry: { type: "Polygon", coordinates: [[[0, 0], [20, 0], [20, 10], [0, 10], [0, 0]]] },
      }],
    },
    ehitiseKatastriyksused: { ehitiseKatastriyksus: [{ katastritunnus: "43001:001:0005" }] },
  },
};

describe("EHR building selection", () => {
  it("loads the explicitly selected building with its own identity and dimensions", () => {
    const building = buildingFromEhr(ehrResponse, "https://livekluster.ehr.ee/buildingData?ehr_code=120264797", "2026-11-30T00:00:00.000Z");
    expect(building).toMatchObject({
      id: "ME01156049",
      name: "Autoremondi töökoda",
      ehrCode: "120264797",
      cadastralCode: "43001:001:0005",
      built: 1978,
      footprintArea: 200,
      perimeter: 60,
      height: 4.3,
      floors: 1,
      hasLod2: null,
      hasBim: null,
    });
  });

  it("does not invent a building when the EHR code has no record", () => {
    expect(buildingFromEhr({}, "https://livekluster.ehr.ee", "2026-11-30T00:00:00.000Z")).toBeNull();
  });
});
