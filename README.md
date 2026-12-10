# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## Supabase sync (merch orders + registrations)

Data disimpan dalam `localStorage` dahulu (fallback offline), kemudian disegerakkan ke Supabase.

1. **Buka akses jadual** — Supabase Dashboard → SQL Editor → paste & Run `supabase/setup.sql`.
   Tanpa langkah ini, PostgREST membalas `42501 permission denied for table ...` dan data kekal dalam localStorage sahaja.
2. **URL projek** — guna `https://<project-ref>.supabase.co` (TANPA `/rest/v1/`).
   `src/lib/supabaseClient.js` auto-buang trailing slash dan `/rest/v1` jika tersilap tampal.
3. **Kunci** — letak `sb_publishable_...` dalam `VITE_SUPABASE_ANON_KEY` atau `DEFAULT_SUPABASE_KEY`.
4. **Uji dari terminal:**
   ```powershell
   curl.exe -s -H "apikey: <PUBLISHABLE_KEY>" "https://<project-ref>.supabase.co/rest/v1/merch_orders?select=*&limit=1"
   ```
   Respons `[]` = berjaya. Respons `permission denied` = langkah 1 belum dijalankan.

Rekod `localStorage` yang belum ada dalam Supabase akan di-**backfill** automatik semasa app dimuatkan (data seed demo dalam `eventData.js` dikecualikan).



The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
