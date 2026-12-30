# Changelog

Semua perubahan penting pada proyek **GachaGo** dicatat di file ini.

Format mengacu pada [Keep a Changelog](https://keepachangelog.com/id-ID/1.1.0/)
dan penomoran versi mengikuti [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Added
- Diagram Mermaid di `docs/PRD.md`: **User Flow (`flowchart TD`)**, **Sequence Diagram** (Tambah Wish & Auto-Detect, Spin & Google Maps), dan **State Diagram** siklus mesin (`stateDiagram-v2`).
- Ringkasan visual **User Flow (`flowchart LR`)** di `README.md` dengan tautan langsung ke diagram lengkap.

## [1.0.0] — 2026-12-30

Rilis publik pertama **GachaGo — Wishlist Supply Station**.

### Added
- **Poster Supply Station UI**: desain grafis bergaya poster Jepang dengan palet sky-cyan, cobalt, coral, gold, dan latar kertas *graph paper* serta watermark **`mooonveil_`**.
- **60 FPS Matter.js Physics**: simulasi kapsul dua warna langsung via `DOM transform` (`translate3d` + `rotate`) tanpa re-render React per frame.
- **Paper Wrap Animation**: animasi pelipatan surat 3D ke dalam kapsul saat menambahkan tempat impian baru.
- **Smart Auto-Detect Lokasi**: pencocokan otomatis nama tempat terhadap **36 spot kurasi** lokal lintas kota dan pencarian online **OpenStreetMap Nominatim** (*debounced*).
- **Filter Kota & Jarak**: mendukung **26 area preset** Indonesia (`Lembang` memiliki region sendiri; filter `Bandung` otomatis mencakup `Lembang`), GPS opsional, filter radius `< 3 km` s/d `< 25 km`, kategori, budget, dan anti-duplikat.
- **Google Maps Search Integration**: tombol aksi ringkas (`CARI DI <KOTA>` / `BUKA MAPS`) memakai URL resmi `https://www.google.com/maps/search/?api=1&query=...`.
- **Claim Ticket & Ekspor PNG**: kartu tiket hasil undian lengkap dengan barcode, watermark `GACHAGO · mooonveil_`, dan ekspor gambar `.png` (`pixelRatio: 2`).
- **Koleksi, Riwayat & Backup Data**: status `Visited`, rating 1–5 bintang, hapus dengan `UNDO`, serta ekspor/impor JSON untuk `localStorage`.
- **SFX & Reduced Motion**: efek suara sintetis via Web Audio API dan dukungan penuh `prefers-reduced-motion`.
- **Dokumentasi Lengkap**: `README.md`, `docs/PRD.md`, `docs/DESIGN_SYSTEM.md`, dan pemisahan aset (`public/assets/`, `src/assets/`, `src/data/`, `src/styles/`).

### Fixed
- Label header auto-deteksi di `AddWishModal` sekarang selalu mengikuti kota dari hasil temuan aktual (`TERDETEKSI DI <KOTA>` / `HASIL DITEMUKAN · <KOTA>`).
- Perbaikan pembukaan tab baru Google Maps di Chromium (`window.open(url, '_blank')` + `opened.opener = null` dengan fallback `window.location.assign`).
- Penghapusan referensi koordinat pusat kota palsu untuk tempat yang belum memiliki titik terverifikasi.
