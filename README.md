# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## Supabase sync (merch orders + registrations)

Data disimpan dalam `localStorage` dahulu (fallback offline), kemudian disegerakkan ke Supabase.

1. **Buka akses jadual** — Supabase Dashboard → SQL Editor → paste & Run `supabase/setup.sql`.
   Tanpa langkah ini, PostgREST membalas `42501 permission denied for table ...` dan data kekal dalam localStorage sahaja.
   Jalankan semula skrip ini selepas update yang menambah kolum baharu (cth. `age` untuk umur peserta) —
   semua arahan guna `add column if not exists`, jadi rekod sedia ada tidak terjejas.
2. **URL projek** — guna `https://<project-ref>.supabase.co` (TANPA `/rest/v1/`).
   `src/lib/supabaseClient.js` auto-buang trailing slash dan `/rest/v1` jika tersilap tampal.
3. **Kunci** — letak `sb_publishable_...` dalam `VITE_SUPABASE_ANON_KEY` atau `DEFAULT_SUPABASE_KEY`.
4. **Uji dari terminal:**
   ```powershell
   curl.exe -s -H "apikey: <PUBLISHABLE_KEY>" "https://<project-ref>.supabase.co/rest/v1/merch_orders?select=*&limit=1"
   ```
   Respons `[]` = berjaya. Respons `permission denied` = langkah 1 belum dijalankan.

Rekod `localStorage` yang belum ada dalam Supabase akan di-**backfill** automatik semasa app dimuatkan (data seed demo dalam `eventData.js` dikecualikan).



## Site Editor (CMS penuh)

Admin → **Site Editor** menyunting kandungan laman tanpa kod. Semua perubahan disimpan automatik
dalam `localStorage` (`pfir_site_content_v1`) dan terus digunakan oleh laman awam:

- **Event** — tajuk, tagline, organizer, tahun, tarikh, flag-off, venue, sasaran countdown; butang arkib tahun.
- **Hero & Facts** — tajuk hero (satu baris satu span), perenggan lead, dan jalur fakta (tambah/buang).
- **Routes** — harga asas, flag-off, cut-off, umur, imej, ringkasan laluan, checkpoint dan perks.
- **Packages** — nama, badge, tagline, harga ikut jarak / harga tetap VIP, dan inclusions.
  Jadual perbandingan di landing page dikira semula daripada inclusions ini.
- **Add-ons** — nama & harga item tambahan pendaftaran.
- **Prizes** — kumpulan hadiah podium dan senarai lucky draw.
- **Kit Collection** — venue, tarikh, masa, poster dan polisi koleksi kit.
- **Contact & Social** — alamat, e-mel, telefon dan pautan sosial (footer/About).
- **Merchandise** — tambah/edit/padam produk, stok, saiz, warna, Coming Soon.
- **Results** — arkib keputusan/tahun lalu.
- **Backup & Reset** — muat turun/import JSON semua kandungan, atau reset kandungan kepada default.

## Admin: urus merchandise (Coming Soon) dalam Site Editor

Tab **Merchandise Catalog** dalam Admin telah dibuang. Semua suntingan katalog dibuat di
**Admin → Site Editor → Merchandise**:

- **Set Coming Soon** (butang pantas pada setiap item) — item dipaparkan sebagai “COMING SOON”
  (harga `TBA`, tidak boleh dibeli) di halaman merchandise. Imej asal disimpan untuk dipulihkan.
- **Make Available** — tukar kembali boleh dijual. Stok ditetapkan **50** jika sebelum ini 0
  (ubah nilai sebenar di borang **Edit**).
- **Status** dalam borang Add/Edit — pilih `Available for sale` atau `Coming Soon (TBA)`.
- Produk yang `comingSoon` eksplisit tidak lagi dianggap TBA hanya kerana nama fail imej lama
  (cth. `/merch-cap.png`), jadi imej lama boleh digunakan semula.

## Stripe Checkout (kad + FPX)

Aliran: butang bayar → `POST /api/create-checkout-session` → redirect ke Stripe Checkout → kembali ke `/payment-success` (SPA) → rekod disimpan. Jika backend tiada / kunci bukan `sk_`, app fallback ke FPX mockup.

1. **Kunci API (mode test)** — Stripe Dashboard → Developers → API keys → `sk_test_...` ke `STRIPE_SECRET_KEY` dalam `.env`. Jangan sekali-kali commit `.env`.
2. **Jalankan backend** (terminal berasingan): `npm run server` → `http://localhost:3000`.
3. **Frontend → backend**: `VITE_API_URL=http://localhost:3000` dalam `.env` (dev default sudah sama).
4. **Webhook (dev)**: `stripe listen --forward-to localhost:3000/api/stripe-webhook`, salin `whsec_...` ke `STRIPE_WEBHOOK_SECRET`, restart server.
5. **Aktifkan FPX**: Dashboard → Settings → Payment methods → enable **FPX** + **Card** (currency MYR).
   Server meminta `allowed_payment_method_types: ['card', 'fpx']`; jika salah satu belum aktif ia fallback ke default Dashboard. Minimum Stripe untuk Kad/FPX = **RM2.00**.
6. **Production**: host `server.js` (Render/Railway/Fly), set `FRONTEND_URL=https://site-anda`, `ALLOWED_ORIGINS=https://site-anda`, `VITE_API_URL=https://backend-anda`; daftar webhook `https://backend-anda/api/stripe-webhook` di Dashboard → Developers → Webhooks.
7. **Uji**: `curl http://localhost:3000/api/health` → `{"ok":true,"mode":"test","stripeConfigured":true,...}`.
   Jika `STRIPE_SECRET_KEY` tiada/rosak, server **tidak lagi crash** — health pulang `{"mode":"unconfigured","stripeConfigured":false}` dan `POST /api/create-checkout-session` pulang **503**. Ini sengaja supaya deploy Render tidak gagal dan status mudah dilihat.
   Selepas deploy, `stripeKeyValid` dalam `/api/health` mengesahkan kunci benar-benar **diterima Stripe** (read-only `balance.retrieve`), bukan sekadar format betul.

Fail contoh konfigurasi: `.env.example`.

### Ujian dari telefon (LAN) & CORS

Untuk telefon tidak "terus ke Stripe", semak tiga perkara ini:

1. **URL backend auto** — `src/lib/paymentApi.js` memilih backend begini:
   `VITE_API_URL` → jika nilai itu `localhost`, host ditukar kepada host halaman (cth. telefon buka
   `http://192.168.1.5:5173` → request ke `http://192.168.1.5:3000`) → jika tiada/domain awam,
   guna `https://penangferryrun.onrender.com`.
   Jadi pastikan `server.js` berjalan di mesin dev (`npm run server`) dan firewall Windows benarkan port 3000.
2. **CORS** — `server.js` membenarkan `FRONTEND_URL`, `ALLOWED_ORIGINS` (sokong wildcard `https://*.pages.dev`),
   semua IP LAN (`192.168.*`, `10.*`, `172.16-31.*`), dan secara lalai origin lain juga dibenarkan
   (endpoint ini awam, tiada cookie). Set `CORS_STRICT=true` di Render jika mahu senarai ketat sahaja.
   Semak `GET /api/health` → `"corsStrict": false` dan `"allowedOrigins": [...]`.
3. **Mixed content** — jika site di-host `https://` tetapi `VITE_API_URL` ialah `http://...`, pelayar
   mudah alih akan menyekat permintaan. Guna URL `https` (contoh Render).

Jika Stripe masih tidak dapat dihubungi, halaman FPX demo akan memaparkan notis kuning dengan punca
ralat (timeout, 503, dll.) supaya tidak tersembunyi. Butiran lanjut ada di konsol pelayar (`[Stripe] ...`).

### Deploy backend ke Render (percuma)

`render.yaml` sudah disediakan (Blueprint) — start command `npm start` = `node server.js`, health check `/api/health`.

1. Render Dashboard → **New → Blueprint** → pilih repo `XenoRsx/Penangferryrun` → **Apply**.
   Repo private? Semasa authorize GitHub, pilih **Only select repositories → XenoRsx/Penangferryrun** (atau GitHub → Settings → Applications → **Render** → Configure → tambah repo). Jika repo tak muncul dalam senarai Blueprint, itulah puncanya. `render.yaml` tidak perlu medan `repo:`.
2. Isi env yang `sync: false` (service → **Environment**):
   - `STRIPE_SECRET_KEY` (kunci 107 aksara dari Dashboard → API keys)
   - `STRIPE_WEBHOOK_SECRET` (dari Dashboard → Developers → Webhooks, langkah 5)
3. URL service anda: `https://penangferryrun.onrender.com` (salin dari dashboard jika berbeza) → uji `/api/health`.
4. **VITE_API_URL untuk frontend** — dua cara (pilih satu):
   - **Dashboard:** Cloudflare Dashboard → **Workers & Pages** → projek Pages → **Settings → Variables and Secrets** (UI lama: *Environment variables*) → **Add** → Type **Text** → name `VITE_API_URL`, value `https://penangferryrun.onrender.com` → **Save** → **Deployments → Retry deployment** (env hanya terpakai pada deploy seterusnya).
   - **Fail repo (paling mudah):** `.env.production` sudah disediakan dengan nilai yang sama; Vite memuatkannya automatik semasa `npm run build`. Commit & push → Cloudflare build semula → nilai terbina dalam bundle.
5. **Stripe** → Developers → Webhooks → Add endpoint:
   `https://penangferryrun.onrender.com/api/stripe-webhook`
   Events: `checkout.session.completed`, `checkout.session.async_payment_succeeded`.
   Salin `whsec_...` → env `STRIPE_WEBHOOK_SECRET` di Render → **Save** (restart).
6. Sahkan: `/api/health` → `"stripeKeyValid": true` dan `"webhookConfigured": true`, kemudian cuba daftar/beli dari site Pages.

⚠️ Plan `free` Render tidur selepas ~15 min idle (cold start ~50s). Untuk hari acara, tambah cron ping setiap 10 min ke `/api/health` (cth. cron-job.org) atau naik plan.

### Jika repo bukan milik anda (public + collaborator)

GitHub App Render memerlukan **admin** pada repo untuk dipasang, jadi repo owner-lain tidak akan muncul sebagai pilihan Git Provider walaupun anda ada hak `push`. Dua jalan:

- **Cara pantas (tanpa fork):** Render → New → **Web Service** → **Public Git Repository** → `https://github.com/XenoRsx/Penangferryrun`.
  Isi manual: Region Singapore · Branch `main` · Language **Node** · Build `npm ci --omit=dev` · Start `npm start` · Advanced → Health Check Path `/api/health` · Plan Free.
  Had: `render.yaml` **tidak** dipakai dan **tiada auto-deploy** — klik **Manual Deploy → Deploy latest commit** setiap kali push.
- **Cara terbaik (fork):** Fork repo ke akaun anda, kemudian:
  ```powershell
  git remote set-url origin https://github.com/<akaun-anda>/Penangferryrun.git
  git push -u origin main
  ```
  Render → Git Provider → pilih fork → `render.yaml` + auto-deploy berfungsi sepenuhnya.

## React Compiler


The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
