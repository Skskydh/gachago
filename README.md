<div align="center">

# GACHAGO

**Wishlist Supply Station — Ubah daftar tempat impianmu menjadi kapsul gachapon siap putar.**

[![Release](https://img.shields.io/github/v/release/Skskydh/gachago?style=flat-square&color=1d6ee3)](https://github.com/Skskydh/gachago/releases)
[![Version](https://img.shields.io/badge/version-1.0.0-53d2f5?style=flat-square&labelColor=14171a)](CHANGELOG.md)
[![React](https://img.shields.io/badge/React-18.3-14171a?style=flat-square&logo=react&logoColor=53d2f5)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-1d6ee3?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0-f6cf3b?style=flat-square&logo=vite&logoColor=14171a)](https://vite.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-f26b4a?style=flat-square)](LICENSE)

*Designed & crafted by **`mooonveil_`***

<br />

<img src="docs/assets/preview.png" alt="Preview GachaGo Wishlist Supply Station" width="380" />

</div>

---

## Tentang GachaGo

Sering bingung mau pergi ke mana walaupun catatan *wishlist* sudah penuh? **GachaGo** membantu kamu mengambil keputusan dalam hitungan detik dengan pengalaman gachapon bergaya poster grafis Jepang yang ringan, interaktif, dan tanpa perlu login.

### Alur Penggunaan
1. **Atur Lokasi** — gunakan GPS opsional atau pilih dari **26 preset area** (Bandung, Lembang, Jabodetabek, Yogyakarta, Surabaya, Malang, Bali, dan lainnya).
2. **Isi Kapsul (`ADD WISH`)** — cukup ketik nama tempat (mis. `Summaba`, `JCO`, `Farmhouse`). Area dideteksi otomatis, lalu catatan dilipat menjadi surat 3D dan masuk ke mesin.
3. **Putar Dial (`SPIN!`)** — filter sesuai kota, radius jarak, kategori, atau budget, lalu putar mesin untuk mengacak kapsul.
4. **Klaim & Berangkat** — dapatkan **Claim Ticket** siap simpan sebagai PNG atau langsung klik **`CARI DI <KOTA>` / `BUKA MAPS`** untuk membuka Google Maps.

### User Flow

```mermaid
flowchart LR
    A["Set Lokasi / Filter"] --> B["ADD WISH"]
    B --> C["Auto-Detect & Paper Wrap"]
    C --> D["Kapsul Masuk Mesin"]
    D --> E["SPIN! (Coin -> Spin -> Drop)"]
    E --> F["Claim Ticket"]
    F --> G["Google Maps / Save PNG / Visited"]
```

> Diagram **User Flow lengkap**, **Sequence Diagram** (*Add Wish + Auto-Detect* dan *Spin -> Google Maps*), serta **State Diagram** siklus mesin tersedia di [docs/PRD.md](docs/PRD.md#5-diagram-user-flow--sequence).

---

## Fitur Utama

| Fitur | Ringkasan |
| --- | --- |
| **Physics 60 FPS** | Simulasi kapsul dua warna memakai **Matter.js** yang memperbarui `DOM transform` langsung tanpa re-render React per frame. |
| **Paper Wrap 3D** | Animasi pelipatan surat (*note → fold → dock → snap → fly*) sebelum kapsul baru jatuh ke dalam ruang kaca. |
| **Smart Auto-Detect** | Mencocokkan nama tempat ke **36 destinasi kurasi** lokal dan pencarian online **OpenStreetMap Nominatim** (*debounced*). |
| **Filter Kota & Jarak** | `Lembang` memiliki region mandiri; filter **`Bandung`** ikut mencakup **`Lembang`**. Mendukung radius `< 3 km` s/d `< 25 km`. |
| **Google Maps Search** | Menggunakan URL resmi `google.com/maps/search/?api=1&query=...` agar brand bercabang maupun tempat unik selalu terbuka tepat. |
| **Claim Ticket & PNG** | Kartu hasil undian bergaya poster dengan barcode, watermark `mooonveil_`, dan ekspor `.png` beresolusi 2×. |
| **Koleksi & Riwayat** | Tandai `Visited`, beri rating 1–5 bintang, hapus dengan **`UNDO`**, serta ekspor/impor backup JSON. |
| **Aksesibilitas & Audio** | Web Audio API sintetis (tanpa file MP3), dukungan `Escape` & dialog ARIA, dan `prefers-reduced-motion`. |

---

## Struktur Proyek

Aset statis, ilustrasi vektor, data, design tokens, dan logika aplikasi dipisahkan secara rapi:

```text
gachago/
├── docs/
│   ├── assets/
│   │   └── preview.png         # Screenshot pratinjau aplikasi
│   ├── PRD.md                  # Product Requirements Document lengkap
│   └── DESIGN_SYSTEM.md        # Hierarki visual, type scale, spacing 4px, motion
├── public/
│   ├── assets/
│   │   └── icon.svg            # Ikon PWA & favicon statis
│   └── manifest.webmanifest    # Manifest PWA
├── src/
│   ├── assets/
│   │   └── GachaMachineArt.tsx # Ilustrasi SVG mesin gachapon & flap (memoized)
│   ├── components/             # Komponen UI, mesin fisika, overlay & modal
│   ├── data/
│   │   └── places.ts           # Preset area, keyword kota, spot kurasi & seed
│   ├── styles/
│   │   ├── tokens.css          # Single source of truth design tokens
│   │   └── global.css          # Layout poster, tiket, modal & micro-interactions
│   ├── utils/
│   │   ├── geo.ts              # Haversine, auto-detect & URL Google Maps
│   │   ├── sound.ts            # Synthesizer Web Audio API & haptic
│   │   └── storage.ts          # Persistensi localStorage + ekspor/impor JSON
│   ├── App.tsx                 # Orkestrasi state & alur fase mesin
│   ├── constants.ts            # Metadata warna, kategori, budget & defaults
│   ├── main.tsx                # Entry point React
│   └── types.ts                # Definisi tipe TypeScript
├── CHANGELOG.md                # Catatan rilis Semantic Versioning
├── LICENSE                     # Lisensi MIT
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Tech Stack

- **UI & Build**: React 18 · TypeScript 5.6 · Vite 6
- **Physics & Motion**: Matter.js 0.20 · Framer Motion 11
- **Icons & Export**: Lucide React · html-to-image
- **Typography**: `Unbounded` · `Plus Jakarta Sans` · `JetBrains Mono`

---

## Menjalankan Secara Lokal

Prasyarat: **Node.js 18+** dan **npm**.

```bash
# Clone repository
git clone https://github.com/Skskydh/gachago.git
cd gachago

# Install dependensi
npm install

# Jalankan mode pengembangan
npm run dev

# Type-check & build produksi
npm run build

# Preview hasil build
npm run preview
```

---

## Version Control & Release

Repository ini menerapkan **Semantic Versioning (`MAJOR.MINOR.PATCH`)**, **Annotated Git Tags**, dan gaya **Conventional Commits**:

| Prefix Commit | Fungsi |
| --- | --- |
| `feat:` | Fitur baru |
| `fix:` | Perbaikan bug |
| `refactor:` | Perapihan kode / performa tanpa mengubah perilaku |
| `docs:` | Pembaruan dokumentasi (`README`, `PRD`, `DESIGN_SYSTEM`) |
| `chore:` | Konfigurasi, build, aset, atau rilis |

### Rilis Saat Ini
- **`v1.0.0`** (`2026-12-30`) — Rilis publik perdana *Wishlist Supply Station*. Lihat detail lengkap di [CHANGELOG.md](CHANGELOG.md) dan halaman [GitHub Releases](https://github.com/Skskydh/gachago/releases).

---

## Dokumentasi

- [Product Requirements Document (`docs/PRD.md`)](docs/PRD.md)
- [Design System (`docs/DESIGN_SYSTEM.md`)](docs/DESIGN_SYSTEM.md)
- [Changelog (`CHANGELOG.md`)](CHANGELOG.md)

---

## Catatan & Limitasi

- Seluruh wishlist dan riwayat disimpan lokal di browser (`localStorage`), tanpa backend atau akun.
- Pencarian auto-detect online & reverse geocoding memakai endpoint publik **OpenStreetMap Nominatim** (membutuhkan koneksi dan memiliki *rate limit*); saat gagal, aplikasi otomatis mundur ke dataset lokal.

---

## Lisensi & Kredit

Dirilis di bawah lisensi [MIT](LICENSE) — © 2026 **Salma Nur Oktavia (`mooonveil_`)**.
