# Product Requirements Document (PRD) — GachaGo

> **Wishlist Supply Station** — aplikasi web interaktif bergaya poster grafis Jepang yang mengubah daftar tempat impian (*wishlist*) menjadi kapsul gachapon siap putar.
>
> Credit desain & konsep: **`mooonveil_`**

---

## 1. Latar Belakang & Masalah

Banyak orang menyimpan ratusan rekomendasi tempat makan, kafe, atau destinasi liburan di berbagai catatan dan *bookmark*—tetapi saat akhir pekan tiba, mereka tetap bingung memilih **mau pergi ke mana**.

**GachaGo** menyelesaikan *decision fatigue* tersebut dengan cara yang ringan, visual, dan cepat:
1. Tulis tempat yang ingin dikunjungi → aplikasi melipat catatan menjadi surat dan membungkusnya ke dalam kapsul dua warna.
2. Masukkan lokasi atau pilih filter kota/jarak → aplikasi otomatis memprioritaskan tempat yang relevan dan terdekat.
3. Putar dial mesin gachapon → sistem memilih satu destinasi acak yang cocok dengan filter, mengeluarkan **Claim Ticket**, lalu menyediakan satu tombol cepat untuk mencarinya di Google Maps.

---

## 2. Tujuan Produk & Non-Goals

### Tujuan
- **Keputusan < 10 detik**: dari buka aplikasi hingga dapat 1 rekomendasi tempat + link Google Maps.
- **Input tanpa friksi**: user cukup mengetik nama tempat (mis. `Summaba`, `JCO`, `Farmhouse`); alamat & kota dideteksi otomatis bila cocok dengan lokasi/filter aktif.
- **Tactile & bersih**: visual poster grafis yang rapi dengan fisika kapsul `60 FPS`, tanpa *clutter* atau teks panjang yang membingungkan.
- **Local-first & privat**: seluruh data tersimpan di browser (`localStorage`), dilengkapi ekspor/impor JSON tanpa wajib login.

### Non-Goals (di luar cakupan v1.0)
- Autentikasi akun, sinkronisasi cloud, atau fitur sosial multipengguna.
- Pemetaan interaktif penuh (Google Maps SDK / Mapbox) atau navigasi *turn-by-turn* di dalam aplikasi.
- Jaminan akurasi cabang untuk semua merek di luar hasil pencarian Google Maps dan data OpenStreetMap.

---

## 3. Target Pengguna

- **Explorer spontan**: ingin ide hangout cepat berdasarkan kota/jarak tanpa *scrolling* panjang.
- **Kolektor kafe & kuliner**: sering menyimpan wishlist di notes dan ingin tempat yang rapi + status sudah dikunjungi (`Visited`) lengkap dengan rating bintang.
- **Pencatat kasual**: tidak ingin mengisi form alamat panjang—cukup ketik nama tempat dan biarkan filter kota mengarahkan pencarian Google Maps.

---

## 4. Fitur Utama & Alur Pengguna

### 4.1 Layar Utama (Poster Supply Station)
- **Header Masthead**: judul `GACHAGO`, tombol lokasi aktif (`SET LOKASI` / nama area), tombol toggle suara (`SFX`), dan pengaturan (`Settings`).
- **Sub-strip Status**: label `WISHLIST SUPPLY STATION`, watermark `BY mooonveil_`, dan rasio kapsul siap undi (`eligible / active`).
- **Mesin Gachapon Vektor (Centerpiece)**:
  - Kapsul dua warna nyata (sesuai wishlist aktif) digerakkan mesin fisika **Matter.js** langsung via `DOM transform` (`60 FPS`, tanpa re-render React per frame).
  - Klik dial putar **atau** tombol `SPIN!` untuk mengacak.
- **Action Bar Bawah**:
  - `List` → buka Koleksi (`Dalam mesin` & `Riwayat`).
  - `Filter` → saring kategori, budget, kota, jarak maksimum, dan opsi anti-duplikat.
  - `ADD WISH` → tambah wishlist baru dengan animasi pelipatan surat (*Paper Wrap*).
  - `SPIN!` → jalankan undian gachapon.
- **Footer Rail**: stempel `@mooonveil_`, barcode dekoratif, dan penghitung jumlah kapsul aktif.

### 4.2 Tambah Wishlist & Deteksi Lokasi Otomatis (`ADD WISH`)
1. User mengetik nama tempat (mis. `JCO`, `Summaba`, atau `Farmhouse Susu Lembang`).
2. Sistem mencoba mendeteksi area dengan urutan prioritas:
   - Pencocokan database lokal (`CURATED_SPOTS` — 36 destinasi populer lintas kota).
   - Pencarian online ringan via **OpenStreetMap Nominatim** (*debounced*) jika tersedia koneksi.
3. User dapat memilih saran auto-detect atau langsung menyimpan tanpa mengisi alamat manual.
4. Setelah disimpan, overlay **Paper Wrap** melipat catatan menjadi surat, memasukkannya ke dalam kapsul, lalu menjatuhkannya ke dalam mesin.

### 4.3 Lokasi Pengguna & Filter Kota/Jarak
- **Deteksi GPS** (opsional) dengan *reverse geocoding* otomatis, atau pilih dari **26 area preset** (`Lembang`, `Braga`, `Dago`, `Kemang`, `Blok M`, `Malioboro`, `Ubud`, dll.), atau cari area manual.
- **Filter Kota** (`Bandung`, `Lembang`, `Jakarta`, `Bogor`, `Yogyakarta`, `Surabaya`, `Malang`, `Bali`):
  - `Lembang` memiliki region mandiri.
  - Memilih filter **`Bandung`** ikut menampilkan tempat di **`Lembang`**.
  - Memilih filter **`Lembang`** mempersempit ke destinasi area Lembang/Bandung Barat.
- **Filter Jarak**: `Semua jarak`, `< 3 km`, `< 5 km`, `< 10 km`, `< 25 km` (aktif bila lokasi user sudah diset).
- **Filter Tambahan**: Kategori (`Cafe`, `Kuliner`, `Alam`, `Hiburan`, `Belanja`, `Spontan`), Budget (`Hemat`, `Sedang`, `Spesial`), `Hanya belum dikunjungi`, dan `Hindari hasil terakhir`.

### 4.4 Undian & Claim Ticket (`SPIN!`)
Urutan mikro-interaksi saat user menekan `SPIN!`:
1. **Coin** (`0–380 ms`): koin emas masuk ke slot.
2. **Spinning** (`380–1580 ms`): dial berputar & kapsul diaduk gaya impuls di ruang kaca.
3. **Dropped** (`1580–2280 ms`): flap biru terbuka & kapsul pemenang jatuh di mulut mesin.
4. **Claim Ticket Reveal**: menampilkan kartu tiket bergaya poster lengkap dengan barcode dan watermark `GACHAGO · mooonveil_`, serta tombol aksi:
   - **`CARI DI <KOTA>` / `BUKA MAPS`**: membuka pencarian resmi Google Maps dalam tab baru.
   - **`VISITED`**: memindahkan tempat ke tab *Riwayat*.
   - **`SAVE PNG`**: mengekspor kartu tiket menjadi file `.png` (`pixelRatio: 2`).
   - **`SPIN AGAIN`**: menutup tiket dan langsung memutar ulang.

### 4.5 Koleksi & Riwayat
- Tab **`Dalam mesin`**: daftar wishlist aktif (otomatis diurutkan terdekat jika lokasi aktif), fitur cari cepat, tombol pintas Google Maps, tandai `Visited`, edit, dan hapus (dilengkapi tombol **`UNDO`** pada toast).
- Tab **`Riwayat`**: daftar tempat yang sudah dikunjungi, rating 1–5 bintang, pintas Google Maps, pulihkan ke mesin, dan hapus.

### 4.6 Pengaturan & Backup Data
- Toggle suara efek (*Web Audio API*, tanpa file audio eksternal).
- Toggle mode kurangi animasi (`reducedMotion`, juga mengikuti preferensi sistem `prefers-reduced-motion`).
- Ekspor backup JSON, impor JSON, dan muat ulang 6 data contoh (`SEED_WISHES`).

---

## 5. Diagram User Flow & Sequence

Seluruh diagram di bawah memakai sintaks **Mermaid** sehingga otomatis ter-render di GitHub maupun viewer Markdown modern.

### 5.1 User Flow (Alur Utama)

```mermaid
flowchart TD
    Start(["Buka GachaGo"]) --> Home["Layar Utama (Poster Supply Station)"]
    Home --> LocChoice{"Lokasi sudah diset?"}
    LocChoice -- "Belum" --> SetLoc["Atur Lokasi: GPS / 26 Preset / Cari Area"]
    SetLoc --> Home
    LocChoice -- "Sudah" --> Action{"Pilih Aksi"}

    Action -- "ADD WISH" --> Form["Isi Nama Tempat"]
    Form --> Detect{"Alamat manual kosong?"}
    Detect -- "Ya" --> Auto["Auto-Detect: Spot Kurasi / Nominatim"]
    Detect -- "Tidak" --> SaveWish["Simpan Wish Baru"]
    Auto --> SaveWish
    SaveWish --> Wrap["Animasi Paper Wrap 3D"]
    Wrap --> DropIn["Kapsul Jatuh ke Mesin"]
    DropIn --> Home

    Action -- "Filter" --> FilterSheet["Filter Kota, Jarak, Kategori, Budget"]
    FilterSheet --> Home

    Action -- "List" --> Collection["Koleksi: Dalam Mesin / Riwayat"]
    Collection --> Home

    Action -- "SPIN!" --> Eligible{"Ada kapsul cocok filter?"}
    Eligible -- "Tidak" --> FilterSheet
    Eligible -- "Ya" --> SpinSeq["Fase Coin -> Spinning -> Dropped"]
    SpinSeq --> Ticket["Claim Ticket Reveal"]

    Ticket --> TicketAct{"Aksi Tiket"}
    TicketAct -- "CARI DI KOTA / BUKA MAPS" --> GMaps["Buka Google Maps Search"]
    TicketAct -- "VISITED" --> History["Pindah ke Tab Riwayat + Rating"]
    TicketAct -- "SAVE PNG" --> ExportPng["Unduh Kartu Tiket (.png 2x)"]
    TicketAct -- "SPIN AGAIN" --> SpinSeq
    TicketAct -- "Tutup" --> Home
    History --> Home
```

### 5.2 Sequence Diagram — Tambah Wish & Auto-Detect Lokasi

```mermaid
sequenceDiagram
    actor User
    participant Modal as AddWishModal
    participant Geo as geo.ts
    participant OSM as Nominatim API
    participant Wrap as PaperWrapOverlay
    participant App as App + localStorage
    participant Engine as CyanGachaMachine

    User->>Modal: Ketik nama tempat (mis. "Farmhouse")
    Modal->>Geo: Debounce 380ms -> findNearestPlaceMatches()
    Geo-->>Geo: Cek 36 spot kurasi lokal + hitung jarak Haversine
    alt Tidak cukup hasil lokal & online
        Geo->>OSM: GET /search?q=<nama>+<kota>
        OSM-->>Geo: Kandidat tempat & koordinat
    end
    Geo-->>Modal: Daftar saran terdekat (beserta kota aktual)
    User->>Modal: Klik "PAKAI" atau langsung submit
    Modal->>App: onSubmit(draft)
    App->>App: Simpan serial baru & trigger PaperWrapOverlay
    App->>Wrap: Mulai animasi (note -> fold -> dock -> snap -> fly)
    Wrap-->>App: onComplete()
    App->>App: Tambah ke wishes[] & persist ke localStorage
    App->>Engine: Render kapsul baru & jatuhkan ke Matter.js
```

### 5.3 Sequence Diagram — Undian Gachapon & Google Maps

```mermaid
sequenceDiagram
    actor User
    participant Machine as CyanGachaMachine
    participant App as App.tsx
    participant Ticket as TicketRevealModal
    participant Geo as geo.ts
    participant Maps as Google Maps

    User->>Machine: Klik dial atau tombol SPIN!
    Machine->>App: onTriggerSpin()
    App->>App: Pilih 1 pemenang dari eligibleWishes[]
    App->>Machine: phase = "coin" (0-380ms)
    App->>Machine: phase = "spinning" (380-1580ms, aduk kapsul)
    App->>Machine: phase = "dropped" (1580-2280ms, buka flap biru)
    App->>Ticket: Tampilkan Claim Ticket + catat riwayat
    User->>Ticket: Klik "CARI DI <KOTA>" / "BUKA MAPS"
    Ticket->>Geo: getActiveSearchArea() & buildDirectionsUrl()
    Geo-->>Ticket: https://www.google.com/maps/search/?api=1&query=...
    Ticket->>Maps: window.open(url, "_blank") + opener = null
    Ticket->>App: Deferred onGas(wish) ke riwayat
```

### 5.4 State Diagram — Siklus Mesin Gachapon

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> coin: Klik dial / SPIN! (eligible > 0)
    coin --> spinning: 380ms (masukkan koin emas)
    spinning --> dropped: 1200ms (kapsul pemenang keluar)
    dropped --> reveal: 700ms (tampilkan Claim Ticket)
    reveal --> coin: Klik SPIN AGAIN
    reveal --> idle: Tutup tiket / tandai VISITED
    idle --> idle: reducedMotion aktif langsung ke reveal
```

---

## 6. Logika Pencarian Google Maps

Agar semua jenis tempat—baik brand bercabang (`JCO`), tempat unik (`Summaba`), maupun destinasi wisata (`Farmhouse Susu Lembang`)—selalu terbuka dengan benar:

- Menggunakan URL resmi **Google Maps Search API**:
  ```text
  https://www.google.com/maps/search/?api=1&query=<NAMA_TEMPAT>+<AREA>
  ```
- **Tidak** menyuntikkan koordinat pusat kota palsu untuk tempat yang belum memiliki koordinat terverifikasi.
- **Prioritas penentuan `<AREA>`** (`getActiveSearchArea`):
  1. Nama kota/region yang disebut langsung di dalam judul tempat (mis. `Farmhouse Susu Lembang` → `Lembang`).
  2. Kota/region yang sudah tersimpan pada `locationText` (agar item Jakarta tidak tertimpa filter Bandung).
  3. `cityFilter` yang sedang dipilih user.
  4. Kota/area dari `userLocation` aktif.
- Dibuka menggunakan `window.open(url, '_blank')` dengan `opened.opener = null` (fallback `window.location.assign`) agar kompatibel dengan Chromium dan tidak memicu return `null` palsu dari string fitur `noopener`.

---

## 7. Model Data & Penyimpanan

Seluruh state persisten disimpan di `localStorage`:

| Key | Isi |
| --- | --- |
| `gachago_wishes_v1` | Array objek `PlaceWish` (judul, kategori, budget, vibe, koordinat opsional, status, rating, warna kapsul, `serialNo`) |
| `gachago_history_v1` | Riwayat undian dan aksi buka Maps (`TicketRecord[]`) |
| `gachago_settings_v2` | Preferensi suara & *reduced motion* |
| `gachago_serial_v1` | Penghitung nomor urut tiket berikutnya |
| `gachago_user_location_v1` | Lokasi user aktif (`label`, `area`, `lat`, `lng`, `source`) |

---

## 8. Panduan Aksesibilitas & Performa

- Semua modal memakai `role="dialog"`, `aria-modal="true"`, label deskriptif, dan bisa ditutup via tombol `Escape`.
- Simulasi fisika `Matter.js` memutakhirkan posisi kapsul langsung pada DOM node melalui `ref` + `translate3d`/`rotate`, sehingga React tidak melakukan re-render 60 kali per detik.
- Mendukung `prefers-reduced-motion` baik dari OS maupun toggle internal.
- Target utama *mobile-first* (skala mesin otomatis mengecil di layar pendek `<= 760px` dan `<= 670px`).

---

## 9. Risiko yang Diketahui & Rencana Lanjutan

- **Risiko eksternal**: auto-detect online dan reverse geocoding memakai endpoint publik OpenStreetMap Nominatim yang memiliki batas laju (*rate limit*) dan butuh koneksi internet. Jika gagal, aplikasi otomatis mundur ke data lokal tanpa error yang merusak alur.
- **Risiko lokal**: penyimpanan `localStorage` terikat pada satu browser/perangkat (ditangani via ekspor/impor JSON).
- **Roadmap potensial**:
  - Suite *unit test* untuk utilitas geospasial (`src/utils/geo.ts`).
  - Dukungan *service worker* offline penuh untuk PWA installable.
  - Berbagi daftar wishlist melalui URL terkompresi.
