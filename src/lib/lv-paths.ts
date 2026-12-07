/** Routes whose text is fully translated into Latvian; others show a short "in English" note in LV. */
export const LV_PATHS = [/^\/kasulikku\/eps-history\/?$/, /^\/$/, /^\/products(\/.*)?$/, /^\/tooted\/finnfoam(\/.*)?$/, /^\/warmotech\/(pro|m-frame)\/?$/, /^\/sellers\/?$/, /^\/kontakt\/?$/, /^\/kalkulaator\/?$/, /^\/kalkulaator\/hoone\/?$/, /^\/lahendused(\/.*)?$/, /^\/sertifikaadid(\/.*)?$/];
export const isLvPath = (path: string) => LV_PATHS.some((r) => r.test(path));
