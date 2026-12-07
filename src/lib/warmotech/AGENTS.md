# Warmotech optimator

- Estimating rules are pure functions that run only on the server (`engine.server.ts`, reached via `warmotech.functions.ts` and the public API), citing the maker's manual for every rule; the browser gets `types.ts` shapes and results only, and quantities the manuals do not specify stay null with a note.
- Window-list import reads spreadsheets, documents, text and DXF in the browser (`import-files.ts`, `import-parse.ts`); only PDFs/photos (or unreadable text on request) go to the AI reader (`scan.server.ts`), which asks for outer sizes and quantities only. Visitor limits use hashed counters in `ai_scan_events` (sales role unlimited) with terminal blocks in `ai_feature_state`.
- Imports never delete rows: the first import replaces only the untouched sample row, later imports append; flagged rows stay marked until the user confirms them.
- Cutting compares whole pieces with joined pieces and keeps joins only when they buy less profile (ties go to fewer joints), returning the whole-pieces result alongside, so the page can show what joining saves; the offcut pool is a sorted array (binary search) so 20 000-window projects stay within seconds.
- PRO/PRO+ `edges` = frame | bottom: bottom-only cuts just the bottom profile and always adds supports (length user-set, never below the manual's 150 mm).
