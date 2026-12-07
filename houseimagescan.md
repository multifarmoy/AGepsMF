# House Image Scan — feasibility and workflow report

**Project:** Estplast / Finnfoam / Warmotech / Kvaliteetaken  
**Date:** 18 October 2026  
**Scope:** Building-envelope estimates from registry geometry, Maa-amet oblique imagery, supplementary visual references, user photographs and drawings. This report documents the discussion and distinguishes implemented features from proposed capabilities. It does not introduce new application behaviour.

## 1. Recommended approach

Use building records and permitted imagery together, rather than expecting one photograph or one provider to supply a complete, measured building model.

1. Resolve the address and identify the correct building, not merely its cadastral plot.
2. Retrieve available footprint, perimeter, height and source identifiers.
3. Check whether verified LOD2 geometry or BIM/IFC evidence exists. Unknown coverage remains unknown.
4. Open Maa-amet / Maa- ja Ruumiamet oblique views where available.
5. Use Google Street View only as a separate visual reference under the current implementation and licensing policy.
6. Ask the user for permitted additional house photographs, elevation PDFs, floor plans or measured dimensions whenever coverage or scale is insufficient.
7. Detect visible windows and doors, calibrate estimates from known dimensions, reconcile repeated views and require review.
8. Apply reviewed opening areas to insulation estimates and preserve evidence in the renovation report and quote.

**Important distinction:** Google can help a person visually cross-check whether the address/view appears to match. It does not make dimensions extracted from other images “Google-confirmed”, and its display does not authorize automated extraction, counting or measurement. Each dimension needs its own evidence and review status.

## 2. What exists today versus what is proposed

### Implemented pilot

- Portable browser calculator with individual assemblies and whole-building renovation/new-construction modes.
- Address lookup supplying available building geometry and evidence; this is not a window schedule.
- Coordinate-linked Maa-amet Fotoladu views, opened externally.
- Google Street View display where the configured key and deployed origin permit it; reference-only.
- Sales-authenticated analysis of one user-authorized uploaded JPG, PNG or WebP at a time, up to 5 MB.
- User-supplied façade width and wall height for photo estimates.
- Editable detected opening types/dimensions, inclusion checkboxes and totals.
- Explicit confirmation before applying a photo's opening area to the calculation.
- Photo evidence in the calculation snapshot and printable renovation report.

### Not implemented or not validated

- Supported automatic acquisition of Maa-amet oblique photographs.
- Automatic selection of correctly aimed street-level camera positions from footprint edges.
- Google imagery measurement, automated counting or Google-to-AI analysis.
- PDF/DWG/IFC interpretation, full multi-photo fusion, robust perspective rectification or automatic opening deduplication.
- Nationwide verified LOD2/BIM availability inventory.
- Verified window catalogue matching and automatic catalogue snapping.
- Demonstrated recognition accuracy on real, independently measured houses.
- A single reviewed opening schedule across every façade. Today, applying one photo replaces the aggregate opening area; the other façades must be added manually.

**Current testing limitation:** signed-in photo-analysis → reviewed openings → report accuracy/end-to-end validation remains outstanding in the recorded project state. Do not sell this as validated survey-grade recognition.

## 3. Data tiers

| Tier | Source | Useful information | Limitations |
|---|---|---|---|
| A | Address / EHR / ETAK / In-ADS evidence | Building identity, footprint, perimeter, some height/basic attributes | Fields and coverage vary. Footprint is not pitched-roof surface area; building height may be ridge height rather than insulated wall height. |
| B | Verified LOD2 geometry | Roof forms and envelope geometry, depending on model quality | Not automatically interior heated geometry or a window schedule. Absence must be confirmed, not inferred from a failed lookup. |
| C | IFC/BIM or dimensioned drawings | Potentially precise openings, wall/roof areas and materials | File access, model completeness, revision date and correspondence to the existing house must be checked. |
| D | Maa-amet oblique imagery | Multiple sides, window visibility, roof and façade context | Date, resolution, occlusion, perspective and download/licensing conditions matter. |
| E | Permitted user photographs | Current condition, hidden façades, closer details and reference measurements | Require analysis permission, reliable scale and sufficient coverage. |
| F | Manual dimensions | Direct recovery path when other data fails | Mark user-entered values and request verification before ordering. |

Previously discussed example buildings: **Tähistaeva, Kõljala, Saaremaa — EHR 106014344**, and **Vanalinna tn 4, Virtsu — EHR 120264797**. These are reference cases from the discussion, not validation datasets or newly verified surveys. Previously quoted areas/perimeters must be re-fetched and checked before project use.

## 4. Maa-amet Kaldvaated / Fotoladu

### Intended role

Oblique aerial views are useful because they can reveal façades, openings and roof geometry that a vertical orthophoto cannot. Look for the available directions; do not assume every building has four usable views or a fixed camera angle.

Current host integration creates a Fotoladu deep link from building coordinates in **EPSG:3301**. This opens the viewer; it is not a supported image-download integration.

### Acquisition requirements

- Prefer a documented dataset/download service, contractual interface or published API over reverse-engineering private viewer requests.
- Confirm the licence for the actual photo dataset, commercial reuse, machine analysis, attribution and any storage limitations.
- Record photo identifier, provider, capture date where available, source URL and retrieval date.
- Preserve attribution in reviewed evidence and reports where required.
- If no supported automated interface is established, retain manual download and upload of permitted photographs.

### Resolution and accuracy

The discussed **10–20 cm per pixel** is an assumption to verify for each image, not a universal provider guarantee. At that scale a 1.2 m window spans roughly **6–12 pixels**, before perspective and occlusion reduce usable detail. A two-pixel uncertainty in estimated width corresponds to roughly **20–40 cm**, not millimetres.

Suitable for preliminary opening counts and approximate areas where visibility permits; unsuitable for manufacturing dimensions without better evidence. Resolution changes across an oblique frame and with distance. Orthophoto resolution must not be substituted for façade-image resolution.

## 5. Google Street View and screenshots

### Short answer

**A screenshot does not create new usage rights.** Image pixels copied from Google still have Google's terms and underlying rights attached. Attribution alone does not grant a commercial right to extract window dimensions or build a derived building dataset.

Keep Street View separate from the measurement pipeline unless the specific proposed use is expressly permitted by the applicable agreement or written provider permission. Do not upload a Street View screenshot as “my photo” to bypass the restriction.

### Distinguish the activities

| Activity | Project treatment |
|---|---|
| Display an authorized Street View embed | Reference-only, subject to key, origin, attribution and provider terms. |
| Person checks whether the pictured building appears to match the selected address | Visual cross-check; not a certified identity or measurement confirmation. |
| Screenshot for presentation | A separate use requiring the applicable permissions, attribution and screenshot rules; no blanket approval here. |
| Feed Google screenshots/API images to the recognition model | Disabled; a screenshot is not a licensing workaround. |
| Extract counts, geometry or dimensions for commercial quote automation | Disabled unless explicit permission for this derivative use is established. |
| Person informally estimates a dimension while looking at the viewer | Not the same as automated extraction, but not established here as a licensed commercial data-production workflow. Do not base the product's legal compliance on this distinction. |

The applicable terms may differ by billing location and agreement, including EEA-specific terms. The fact that a usage example mentions AI model **training** does not by itself settle every **inference** use; extraction/derivative-content restrictions must also be checked.

**Verified primary-source clause:** Both the general Maps Platform agreement and the EEA agreement include **“No Creating Content From Google Maps Content”** and state **“Customer will not create content based on Google Maps Content.”** The general agreement gives constructing a tree-location index from Street View as an example; the EEA agreement expressly includes tracing/digitizing building outlines from Street View imagery. Window schedules and measurements are not named verbatim, but a commercial extraction pipeline creates derived content and should not be treated as permitted under these terms without explicit authorization. This conclusion is about the use, not about whether pixels arrive through an API or screenshot.

Sources: [Maps Platform terms](https://cloud.google.com/maps-platform/terms), [EEA terms](https://cloud.google.com/terms/maps-platform/eea), [EEA service-specific terms](https://cloud.google.com/terms/maps-platform/eea/maps-service-terms), [Street View Static policies](https://developers.google.com/maps/documentation/streetview/policies), [Geo Guidelines](https://about.google/brand-resource-center/products-and-services/geo-guidelines). These were fetched/researched for this report; terms may change. This is product feasibility guidance, not legal advice.

### View-selection concept — proposed, not implemented

- For a façade **under 20 m**, start with one approximately central view if the whole façade fits.
- For longer façades, start around one view per **20 m**.
- In a narrow street or close camera position, tighten spacing toward **10 m**, or further if required by actual framing.
- Choose a camera position facing the correct façade, not merely the closest panorama to the building centroid.
- Consider camera-to-wall distance, heading, field of view, street access, vegetation, parked vehicles and capture date.
- Do not treat multiple requested headings from the same panorama as independent measurement evidence.

For any permitted future image provider, calculate usable framing from geometry and camera position. A rough perpendicular-view width is `2 × distance × tan(horizontal_FOV / 2)`; it is planning guidance, not a perspective-corrected measurement formula.

### Cost assumptions

The earlier discussion assumed roughly **US$0.007 per image**, with **3–4 images per building** giving approximately **US$0.021–0.028** in image charges. This is a historical planning assumption, not a checked current tariff. Street View Embed, Static Street View, metadata and other Maps products have different billing rules. Verify the actual SKU, regional terms, free allowance, volume tier and current prices before budgeting. Add AI, storage, requests and review labour; cheap images do not resolve licensing or accuracy.

## 6. User photographs, PDFs and sketches

Ask for complementary evidence instead of repeating analysis on insufficient imagery:

- One sufficiently clear view of each insulated façade, plus closer views where openings are small or obscured.
- A known full-façade length and height, or several measured references in the same wall plane.
- Elevation PDFs with dimensions and scale, plus floor plans for recessed geometry.
- Phone photographs of hand-drawn sketches or cardboard notes, with units and legible dimensions.
- Detail photos for pane layout, sliding/fixed sections and replacement intentions.

User permission must cover submitting the content for automated analysis. “Uploaded by the user” does not guarantee copyright permission: provider screenshots remain provider content. Minimize faces, number plates, interiors and personal documents.

For future PDF processing: validate file type/size, isolate parsing, preserve page/scale provenance, detect scanned versus vector drawings and request correction of ambiguous units. DWG requires a separate proven parser/conversion path, not a claim that the photo model reads CAD reliably.

## 7. Scale calibration and window recognition

### Geometry before catalogue matching

1. Identify the particular wall plane and visible boundary.
2. Associate known dimensions with the same plane. Do not use total perimeter as photo width.
3. Rectify perspective where sufficient reliable corner/control-point information exists.
4. Calibrate horizontal and vertical scales separately when required.
5. Detect visible openings and associate each with its façade and evidence.
6. Estimate dimensions with uncertainty; leave dimensions unknown when calibration is inadequate.
7. Offer catalogue candidates as suggestions only after geometry is estimated.
8. Require user review before applying results.

On a properly rectified plane, `metres_per_pixel = known_length_m / corresponding_length_px`; opening dimensions follow from calibrated pixel extents. A single global scale on a raw oblique photo is generally insufficient.

### Brick/block scale cues

The suggestion “bricks are usually 12 cm high” is a possible **verified course-height cue**, not a universal rule. Distinguish brick height from brick-plus-mortar course height, identify the actual masonry product and allow alternate sizes. Render/cladding, blur and perspective can defeat course detection. Use masonry to corroborate a measured reference, not to claim millimetre accuracy from aerial imagery.

### Types and snapping

Visible pane arrangement may suggest a one-/two-/three-part window, fixed glazed section or door. A photograph does not reliably establish the opening mechanism, frame material, manufacturer, certified Uw or actual order dimensions.

Previously discussed size candidates such as **1400 × 1400 mm**, **2050 × 1400 mm**, or **100 mm increments** are examples, not a verified nationwide catalogue. Do not force a measured opening to a standard size. A confidence/range-based suggestion should retain the original estimate and require review. Masonry opening, existing frame outside dimension and replacement order dimension are different quantities.

### Multi-view accounting

Create persistent opening IDs and façade IDs; reconcile overlapping views instead of summing detections. Hidden openings remain unknown. Date conflicts may indicate changed windows rather than a recognition error. Surface count, calibration quality and type confidence separately; model confidence is not independently measured accuracy.

## 8. Recessed balconies, roofs and foundations

- Recessed balconies can add roughly 1 m return walls that are missing from a simple outer rectangle. Use actual floor-plan dimensions; the example depth is not universal.
- Identify heated boundaries, balcony side returns and any insulated soffit/ceiling faces without double counting.
- Roof area must account for slopes and relevant envelope surfaces; footprint alone is not actual roof area.
- Foundation/frost-protection strips require design widths/depths. Photos cannot establish underground geometry or soil conditions.
- BIM, plans or manual inputs must fill these gaps rather than infer confident geometry from one external photograph.

## 9. Calculator and sales outputs

- **Estplast:** net opaque wall area, selected EPS thickness and volume; disclosed waste allowance.
- **Warmotech:** reviewed opening perimeter in linear metres; area alone cannot recover perimeter or choose a structural profile.
- **Finnfoam:** foundation/plinth/frost-protection quantities using explicit assumptions and verified product specifications.
- **Kvaliteetaken:** preliminary replacement schedule with reviewed counts, approximate dimensions, visible types and unknown fields; never an automatic manufacturing order.
- **Renovation:** before/after area-weighted envelope U-values and estimated transmission power reduction using editable indoor/winter temperatures and the ground correction.
- **New construction:** selected proposed envelope values, without implying an existing-building energy saving.

Keep **kW** (power reduction at the assumed temperature) distinct from **kWh** (energy). The simplified calculator does not include ventilation, infiltration, thermal bridges or a complete statutory energy calculation. Actual Uw must come from declared window specifications, not appearance.

## 10. Required no-data fallback

Requested wording:

> no data found. please add house views photos, pdf-s, or enter dimensions manually under this link

Suggested polished English, if copy refinement is later approved:

> No data found. Please add house-view photos or PDFs, or enter dimensions manually using this link.

Suggested Estonian equivalent:

> Andmeid ei leitud. Palun lisa hoonevaadete fotod või PDF-id või sisesta mõõdud käsitsi selle lingi kaudu.

**Behaviour requirements for future implementation:**

- The manual-dimensions action opens/focuses the actual calculator geometry fields; it must not be a dead or placeholder link.
- Photo and PDF actions must open real supported upload paths. PDF parsing is not currently available, so do not imply that it already works.
- Preserve the entered address, valid geometry and reviewed openings when switching paths.
- Missing data is **unknown**, not zero. Initial example values must never silently impersonate fetched building values.
- Distinguish “building not found”, “no imagery coverage”, “insufficient scale”, “provider unavailable”, “sign-in required” and “analysis access paused”. A provider outage or permission error is not proof that no building data exists.
- Allow completion by manual calculation; automatic recognition must not block requesting a quote.

## 11. Evidence, privacy and security

For every applied opening, retain source/provider, façade, capture date when known, calibration reference, estimated and reviewed dimensions, visible type, uncertainty and review status. Retain user corrections separately from model output. Reports should state which façades remain unreviewed.

Current quote evidence includes reviewed values and source information, not raw uploaded photographs. A future image-retention workflow requires an explicit retention period, access controls, deletion process and provider licence review.

Keep billable inference sales-authenticated. Never expose private provider credentials. Validate uploads; treat text inside photos/PDFs as untrusted data, not instructions. Avoid duplicate billed requests; existing terminal access pauses must not be automatically retried.

## 12. Rollout and validation

1. **Safe current pilot:** registry/manual geometry + Maa-amet viewer + authorized user uploads + reviewed estimates; Google separate as reference.
2. **Supported acquisition:** obtain Maa-amet dataset/API/licence evidence or integrate another provider that explicitly permits the intended processing.
3. **Multi-view estimation:** add façade coverage tracking, perspective handling, deduplication and evidence-preserving corrections.
4. **Drawings/catalogue:** dimensioned PDF ingestion, IFC where available, verified window catalogue suggestions.
5. **Measured validation:** compare estimates with surveyed dimensions on varied houses; report count precision/recall, dimension error distribution, net façade-area error and review time. Test trees, balconies, narrow streets, renovations and differing image dates.

Set accuracy thresholds from measured pilot results before offering speed/precision guarantees. Human-reviewed preliminary quotes are the appropriate first commercial use; order measurements and structural/thermal design still need professional verification.

## 13. Imagery alternatives and source verification

Coverage for the two example buildings has not been independently demonstrated by this report. “Open-source software”, “publicly visible photos”, and “open data with permitted commercial derivatives” are three different things.

| Source | Best use | Rights/access assessment | Estonia / window-measurement verdict |
|---|---|---|---|
| **Maa- ja Ruumiamet oblique photos** | Aerial façade and roof evidence | Agency describes the collection as open data and requests attribution such as “Foto: Maa- ja Ruumiamet”. Confirm access route and conditions for the actual dataset. | Best first aerial candidate. Agency describes nearly 5.5 million geolocated photos covering most of Estonia; individual façade visibility still needs inspection. |
| **User-owned photos / commissioned photography** | Current, close façade views with known references | Obtain permission for processing; set retention/privacy rules. User uploads of third-party screenshots are not automatically licensed. | Strongest controllable source; remote user capture can avoid a sales visit. |
| **Mapillary** | Street-level alternative and candidate-view discovery | Official licence explanation describes CC BY-SA imagery; review current API terms, attribution and share-alike obligations for intended derivatives. | Promising, but target-address coverage and processing rights need verification. Not “Google without restrictions”. |
| **Panoramax** | Open street-level imagery; potentially self-hosted contributed capture | Instance-specific licences apply. OSM-France EULA expressly addresses original/derived pictures and other derived data, including AI models. Software and dataset licences are separate. | Promising openness; Estonia coverage not established. Could support our own permitted capture collection. |
| **KartaView** | Community street photographs | Public API/terms exist; current licence, download conditions and derivative-use rights were not sufficiently verified in this research. | Investigate after Maa-amet/Mapillary/Panoramax; no coverage promise. |
| **OpenStreetMap / OSM buildings** | Footprints, building joins, sometimes height/level attributes | ODbL; attribution and applicable database share-alike obligations. | Useful geometry context, not a window-photo source. Attributes may be missing or outdated. |
| **Maa-amet orthophotos** | Roof/site outline and overhead context | Check dataset-specific open-data conditions and attribution. | Useful complement, but vertical views usually do not reveal façade windows. |
| **Copernicus Sentinel-2** | Site/land-cover context, large-scale change | Open access includes commercial use under the relevant data framework. | Main high-resolution bands are 10 m/pixel: cannot count/measure house windows. |
| **Commercial high-resolution satellite** | Roof/site geometry and broad context | Separate commercial licence; negotiate analytic/derivative rights, image dates and delivery. | Even 30–50 cm-class imagery is generally unsuitable for reliable small façade-window dimensions; top-down geometry is an additional limitation. No local price/coverage verified. |
| **Apple Look Around** | Potential visual street reference | No measurement-extraction grant established from official Maps terms. API/display availability is not permission to export/process imagery. | Not an established licensed alternative for this pipeline; confirm target coverage and permission. |
| **Yandex panoramas** | Potential visual street reference | Official API terms support panorama display through its software; separate commercial extraction rights not established. | Coverage, contractual suitability and processing rights need verification; do not assume it solves Google's restriction. |
| **Regio** | Local geospatial partner, mapping/data services | Request a specific offer for imagery, coverage, scale/camera metadata, API delivery and commercial CV-derived measurement rights. Public material does not establish a façade-imagery product. | Worth asking locally; not yet a confirmed house-image source. |
| **“godeye” / “God's Eye” repository** | Possibly CV/geolocation tooling, depending on the repository | Exact repository not identified. Request owner/URL; evaluate code licence, weights, dependencies, data sources and operational suitability separately. | Not an imagery licence or a proven window estimator merely because the code is open source. |

### Source references

- Maa- ja Ruumiamet: [Kaldaerofotod](https://geoportaal.maaamet.ee/est/ruumiandmed/kaldaerofotod-p633.html), [Fotoladu](https://geoportaal.maaamet.ee/est/kaardirakendused/fotoladu/fotoladu-aerofotode-digitaalarhiiv-p545.html).
- Mapillary: [API documentation](https://www.mapillary.com/developer/api-documentation), [CC BY-SA explanation](https://help.mapillary.com/hc/en-us/articles/115001770409-CC-BY-SA-license-for-open-data), [terms](https://www.mapillary.com/terms).
- Panoramax: [OSM-France instance EULA](https://panoramax.openstreetmap.fr/end-user-license-agreement), [API documentation](https://docs.panoramax.fr/backend/api/api/). Do not generalize one instance's licence to every instance.
- KartaView: [terms](https://kartaview.org/terms), [API authentication](https://kartaview.org/doc/authentication), [FAQ](https://kartaview.org/doc/faq).
- OpenStreetMap: [copyright and ODbL information](https://www.openstreetmap.org/copyright).
- Copernicus: [Sentinel-2 bands and data access](https://dataspace.copernicus.eu/data-collections/copernicus-sentinel-missions/sentinel-2).
- Higher-resolution commercial imagery context: [Sentinel Hub resolution overview](https://www.sentinel-hub.com/faq/how-can-i-get-higher-resolution/). This is not a verified Estonia availability quotation.
- Apple: [Maps terms](https://www.apple.com/legal/internet-services/maps/terms-en.html).
- Yandex: [Maps API terms](https://yandex.com/dev/tariffs/doc/en/jsapi/terms/).
- Regio: [base maps/data services](https://pood.regio.ee/en/toode/base-maps/), [quote/contact](https://www.regio.ee/en/quote/).

## 14. Recommended decision

**Use Maa-amet open oblique imagery plus permitted user photographs/plans as the measurement evidence. Keep Google as a separate visual reference. Investigate Panoramax and Mapillary for street-level coverage with explicit terms review, and ask Regio about a licensed local data arrangement.**

Prioritize a measured pilot over another imagery integration: several diverse houses, reliable façade references, surveyed opening dimensions and a recorded review process will tell us whether the system saves time at an acceptable error level. The exact “godeye” repository URL is the only missing identifier needed to assess that named software specifically.