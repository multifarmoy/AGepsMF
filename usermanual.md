# Estplast calculator — user manual

Updated: 18 October 2026. English explanations use the exact Estonian field labels shown at `/kalkulaator`. All results are estimates, not a construction design, energy certificate, order or confirmed price.

## 1. Workflows and modes

- **Individual construction:** choose **Fassaad**, **Katus**, **Põrand** or **Vundament**, edit layers and dimensions, then request quantities. This works without building search.
- **Whole building:** enable **Hoone arvutus**, find a building or enter dimensions manually. **Renoveerimine** displays before/after performance and savings. **Uusehitus** displays the selected solution only; it does not change the physics or reset inputs. The starting wall U-value still describes the wall before the selected EPS is added.
- Whole-building inputs supply façade geometry and EPS to the individual calculator. These are two related estimates: the individual assembly U-value is calculated from its layers; Uhouse is calculated from the whole-building U inputs. They are not necessarily identical. Selecting another individual construction part does not change the whole-building calculation.

## 2. Building search and data

| Field or action | Meaning |
|---|---|
| **Hoone arvutus** | Enables whole-building calculations, report and photo controls. Disable it to stop supplying whole-building geometry to the layer calculator. |
| **Hoone aadress** | Address query; at least 3 characters. Include settlement, street and number. |
| **Otsi hoonet** | Searches In-ADS/ETAK; choose a returned building. If unavailable, use manual inputs. |
| Result button | Enables the whole-building calculator and fills available perimeter, height, roof/floor starting areas. Missing values retain current inputs, not zero: check them carefully. |
| **EHR** | Registry identifier; unavailable identifiers remain unknown. |
| **Hoonealune pind** | Footprint area in m²; not necessarily actual pitched-roof area or heated ground-floor area. |
| **Perimeeter** | Footprint perimeter in m; verify which walls enclose heated space. |
| **Kõrgus (ETAK)** | Retrieved building height; not necessarily insulated wall height. |
| **LOD2 / 3D**, **BIM** | `Kontrollimata` = unknown, `Kinnitatud` = confirmed, `Kontrollitud: puudub` = verified absent. Unknown does not mean absent. |
| **Allikas**, retrieval date | Origin and time of the retrieved geometry. Window schedules are not supplied by this lookup. |

## 3. Whole-building geometry

| Field | Unit; initial value | Effect |
|---|---|---|
| **Hoone perimeeter** | m; 60 | Multiplied by wall height for gross façade area. |
| **Soojustatava seina kõrgus** | m; 5.2 | Height of insulated walls, not automatically roof ridge height. |
| **Akende ja uste kogupind** | m²; 23.52 | Total exterior openings across all façades. Subtracted from opaque wall area; included as window/door heat-transfer area. |
| **Rõdusüvendite lisaseinad** | m²; 0 | Additional insulated return walls in recesses; add measured area, not balcony floor area. |
| **Katuse tegelik pind** | m²; 200 | Actual roof envelope area including slope where applicable. |
| **Põrand pinnasel** | m²; 200 | Ground-floor envelope area; exclude unheated external areas. |

Net opaque façade = perimeter × wall height − openings + recess returns. Openings exceeding gross façade area invalidate displayed results and disable report download. Geometry inputs cannot be negative.

## 4. Insulation and U-values — both renovation and new construction

| Field | Initial value / options | Meaning |
|---|---|---|
| **EPS materjal** | EPS 60 Silver, λD 0.032 W/mK; Estplast EPS options | Declared thermal conductivity. Lower λ gives more resistance at equal thickness. DoP link identifies the source. |
| **Olemasoleva seina U** / **Seina U enne lisasoojustust** | 1.2 W/m²K | U of the base wall before adding selected EPS. Use a verified assembly value, not its material λ. |
| **EPS paksus** | 200 mm; 0–350 mm in 10 mm steps | Additional EPS thickness. 0 means no added insulation. Results update immediately. |
| **Seina U pärast** | Calculated | `1 / (1/base U + EPS metres/λ)`. Not a thermal-bridge calculation. |
| **Vaheta aknad ja uksed** / **Uued aknad ja uksed** | Checked | Uses the new window Uw in proposed results. Unchecked retains old Uw. |
| **Olemasolevate akende Uw** | 2.7 W/m²K | Existing whole-window performance, also applied to the combined openings area. |
| **Uute akende Uw** | 1.0 W/m²K; visible when checked | Proposed whole-window performance. Uw is not glazing-only Ug. Doors may need separate verified U-values; the current calculator combines them. |
| **Katuse U enne**, **Katuse U pärast** | Both 0.6 W/m²K | Enter separately; façade EPS does not automatically improve the roof. |
| **Põranda U enne**, **Põranda U pärast** | Both 0.5 W/m²K | Enter separately; façade EPS does not automatically improve the ground floor. |

U inputs have a minimum of 0.01. Initial values are illustrative assumptions, not building measurements. In new construction, set roof/floor after-values and new-window Uw to your planned specifications; before-values remain visible but their comparison is hidden.

## 5. Winter assumptions and whole-building results

| Field/result | Meaning |
|---|---|
| **Sisetemperatuur** | Initial 21 °C; editable, minimum −30 °C. |
| **Talve mediaantemperatuur** | Initial −3 °C; editable, minimum −50 °C. This is an example, not fetched local weather and not a design minimum temperature. |
| **Pinnase temperatuuritegur** | Initial 0.5; 0–1, step 0.05. Scales floor heat loss, not Uhouse. A simplification; detailed ground calculation requires EN ISO 13370. |
| **Uhouse · välispiirete keskmine** | Area-weighted `Σ(U×A)/ΣA`, W/m²K. Renovation: **Enne/Pärast**. New construction: **Valitud lahendus**. |
| **Välispiirete pind** | Sum of net opaque walls, openings, roof and floor in m². |
| **Temperatuuride vahe** | `max(0, indoor − winter)` in K. |
| **Soojakadu enne/pärast** | Transmission power in kW: `ΔT × Σ(U×A×temperature factor)/1000`. Floor uses the ground factor; other parts use 1. |
| **Säästetud küttevõimsus** | Before minus after, in kW; percentage relative to before. It is not yearly energy saving in kWh. |
| **Laadi aruanne alla** | Downloads printable HTML with sources, areas, EPS thickness, U-values, kW and assumptions. Open and Print → Save as PDF. Confirmed photo evidence is included if present. |

Not included: ventilation, infiltration, thermal bridges, condensation, solar gains or heating-system efficiency. A designer must confirm final solutions.

## 6. Building photos and automatic opening estimates

Photo analysis is a sales-team pilot: sign in with an authorized sales account. It uses paid Lovable AI workspace credits. Anonymous visitors retain manual calculations.

| Field/action | Meaning |
|---|---|
| **Maa- ja Ruumiameti kaldvaated** | Opens four-direction Fotoladu views at the selected building coordinates. Download an appropriate permitted photo there and upload it below. Automatic oblique-photo retrieval is not implemented; observed website endpoints are not treated as a supported API. |
| **Google Street View** | Displays an interactive visual reference on an authorized deployed Lovable origin. Coverage may be missing or the nearest view may show another façade. It is not automatically aimed using footprint edges. Google imagery is not sent to AI or used to derive dimensions because licensing permission has not been established. |
| **Fotol oleva terve fassaadi laius** | m; initial 20. Width of the *specific complete façade in the photo*, not building perimeter. Use a measured or verified plan dimension. Changing it clears estimates. |
| **Fotol oleva fassaadi seina kõrgus** | m; initial 5.2. Corresponding wall height in the same photo, excluding roof height. Changing it clears estimates. |
| **Kitsas tänav / lähivaade** | Planning guidance changes from roughly one view per 20 m to one per 10 m. A façade under 20 m normally needs one central view; close framing may need more. This does not automatically select or purchase photos. |
| **Foto allikas** | `Minu foto` or `Maa- ja Ruumiameti kaldvaade`. Maa photos retain attribution. No Google-upload option. |
| **Fassaadifoto** | One JPG, PNG or WebP up to 5 MB. Use an unobstructed full façade; avoid personal information. New photos clear prior estimates. |
| Permission checkbox | Confirm you have analysis rights and the photo is not Google Street View content. The photo is sent to Lovable AI; raw images are not saved with the quote. |
| **Tuvasta aknad ja uksed** | Detects visible openings and estimates dimensions using the provided façade scale. No hidden-wall extrapolation. Cannot guarantee correct perspective rectification. Missing calibration produces unknown dimensions (shown as 0). |
| Include checkbox per opening | Each detected opening starts excluded. Check it only after reviewing type, dimensions and duplicates. |
| **Nähtav tüüp** / **Ava N tüüp** | Editable description of visible pane arrangement. Does not establish opening mechanism, material, manufacturer, certified performance or Uw. |
| **Ava N laius**, **Ava N kõrgus** | Editable metres, step 0.01. A displayed 0 means unknown, not a zero-size window. Dimensions must be positive before application. |
| Selected count, area, perimeter | Totals from checked positive-dimension openings only. Perimeter is a review total, not automatically applied to Warmotech quantities. |
| **Kinnita selle fassaadi avade pind** | Replaces whole-building openings area with the checked openings from this photo. Add other façades' openings manually afterwards; do not count an opening twice across views. Saves reviewed dimensions/types/source in the quote snapshot and an evidence note in the report. |

No verified window catalogue or automatic snapping is currently connected. Brick courses are not a universal scale: sizes and mortar joints vary. Photos alone cannot determine Uw or an accurate order specification. Verify dimensions on site before ordering. AI access failures are shown without automatic billed retries; terminal account/access failures pause further recognition until access is restored and the owner requests resumption.

## 7. Individual construction layers

Changing the **Fassaad/Katus/Põrand/Vundament** tab loads its first preset and target; unsaved layer edits are replaced.

| Part | Presets |
|---|---|
| **Fassaad** | Plokksein + EPS Silver 200; Tellissein + EPS 80 150; Puitkarkass + EPS 100 |
| **Katus** | Lamekatus 2× EPS 100 150; Õhuke katus FF-PIR 200 |
| **Põrand** | Põrand pinnasel EPS 120 200 |
| **Vundament** | Sokkel XPS 150 |

| Field/action | Meaning |
|---|---|
| **Kiht N materjal** | Select material and λ in W/mK. `*` indicates unverified data. Non-insulation materials contribute resistance but not insulation order volume. |
| **Kiht N paksus** slider | Thickness in mm; 10–350, step 10. |
| Layer number input | Thickness in mm; clamped 10–350. Unlike the slider, typed values are not automatically rounded to 10 mm. |
| **R** | Layer resistance `thickness metres / λ`, m²K/W. |
| Layer cross-section | Relative visual layer thickness; not a technical drawing. |
| **Eemalda kiht** | Removes the layer. |
| **+ Lisa kiht** | Adds EPS 100 at 100 mm. |
| **Siht U-arv** | W/m²K. Target for the first insulation layer. |
| **Arvuta vajalik paksus** | Solves first insulation layer thickness, rounds up to 10 mm, clamps 10–350. A capped thickness may still miss the target. Available only when an insulation layer exists. |

### Materials (λ in W/mK)

- Estplast: EPS 60 Fassaad 0.039; EPS 80 0.038; EPS 100 0.037; EPS 120 Perimeeter Pluss 0.035; EPS 150 Perimeeter Pluss 0.034; EPS 200 Perimeeter Pluss 0.033; EPS 60 Silver 0.032. Published DoP sources accompany the data.
- Finnfoam: XPS 0.033 and FF-PIR 0.022 — flagged for verification.
- Other assembly materials: Betoon 2.0; Kergbetoonplokk 0.18; Tellis 0.6; Mineraalvill 0.035; Puit 0.13; Krohv 0.8; Tasandusbetoon 1.4. Confirm project-specific material values.

## 8. Individual construction dimensions

| Field | Unit; initial value | Availability/effect |
|---|---|---|
| **Fassaadi brutopind** / **Pind** | m²; 200 | Gross wall area / selected part area. |
| **Avade kogupind (hoone arvutusest)** | m²; supplied | Overrides count × width × height. Whole-building updates may overwrite manual changes while enabled. |
| **Kasuta akende arvu ja mõõte** | Action | Removes aggregate opening override. Disable whole-building calculation first if you want the independent mode to remain active. |
| **Akende arv** | Count; 12 | Façade only; enter a whole number even though the input accepts decimals. |
| **Akna laius**, **Akna kõrgus** | m; both 1.4 | Façade only; one common size for all counted windows. |
| **Süvendatud rõdud** | Count; 0 | Façade only; enter whole number. |
| **Süvendi sügavus** | m; 1 | Adds two return walls per balcony. |
| **Korruse kõrgus** | m; 2.6 | Height of balcony return walls. |
| **Hoone perimeeter** | m; 60 | Foundation only; frost-protection quantity. |

Inputs are nonnegative. Façade net area = `max(0, gross − openings + balcony count × 2 × recess depth × floor height)`. Other parts use entered area. Balcony ceiling/floor faces are not included by this two-return-wall formula; add required areas separately without double counting.

## 9. Individual results and logistics

- **U-arv:** reciprocal of surface resistances plus layer resistances, W/m²K; simplified EN ISO 6946.
- Reference targets: façade **0.17**, roof **0.11**, floor **0.15**, foundation **0.20 W/m²K**. Verify against the project and current requirements; these are not automatic regulatory approval.
- **Vastab võrdlusnõudele:** U ≤ reference; **Piiripealne:** U above reference by up to 15%; **Vajab lisasoojustust:** more than 15% above. Changing target thickness input does not change these reference-status limits.
- **Soojustatav pind:** net selected area in m².
- **Soojustus (+5%):** insulation layer volumes plus 5% waste in m³.
- **Pakke (~0.6 m³):** nominal pack count rounded up. **Poolhaagiseid:** volume / nominal 85 m³ capacity; bar shows fractional final load. Pack size and capacity require confirmation, and mixed materials may not pack identically.
- **Warmotech aknaprofiil:** window count × 2 × (width + height), linear metres. Hidden when aggregate opening area is used because area alone cannot determine perimeter. No automatic profile selection or structural design.
- **Finnfoam XPS külmakaitse:** foundation perimeter × assumed 1 m strip width, in m². Verify frost-protection dimensions with a designer.
- Per-material volumes appear in the quote summary.

## 10. Quote handoff

**Kanna andmed päringusse** opens **Hinnapäring** with the current layer calculation and any enabled whole-building snapshot. **Helista** opens the displayed sales phone link.

| Field/action | Requirement |
|---|---|
| **Arvutuse kokkuvõte** | Expand to review the data being submitted. |
| **Nimi / ettevõte** | Required; up to 200 characters. |
| **E-post** | Required email address; up to 254 characters. |
| **Telefon** | Optional; up to 200 characters. |
| **Tarnekoht** | Optional delivery town/location; up to 200 characters. |
| **Lisainfo** | Optional; up to 3,000 characters. Mention unmeasured façades and delivery requirements. |
| **Saada hinnapäring** | Saves contact data and calculation privately when the host submission service is connected. Disabled in an unconnected standalone calculator. |
| **Sulge** / Escape | Closes the form unless currently saving. |
| **Päring on salvestatud** | Successful save with reference. Sales reviews quantities and contacts you; not an order, price confirmation or guaranteed response deadline. |

Submission errors keep your entered fields. Sales notification emails remain unavailable until sender configuration is complete; a saved request does not mean an email was delivered. The hidden Website field is an anti-spam field, not a customer input. Contact data is used for responding to enquiries; see the on-site privacy policy.

## 11. Suggested checks before requesting a quote

1. Verify all retained/default dimensions after building selection.
2. Measure insulated wall height and actual roof surface, not just footprint.
3. Sum openings across every façade and review photo estimates; check duplicates.
4. Enter verified wall, whole-window, roof and floor U-values.
5. Choose EPS product and thickness, confirm winter assumptions, inspect before/after results.
6. Download the report and review the quote summary; submit contact and delivery details.

The portable calculator can run without host services: manual inputs still work, but address lookup, recognition, Google display and saved submission require their host-provided integrations.