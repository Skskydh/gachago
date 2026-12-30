# Design System — GachaGo Supply Station

Dokumen ini merangkum fondasi visual GachaGo agar seluruh komponen konsisten, mudah dibaca, dan mudah dikembangkan. Prinsip yang dipakai mengacu pada pendekatan **editorial poster minimalism** (`unslop`): palet terbatas, ritme spasi `4px`, hierarki tipografi tegas, dan gerak yang fungsional.

Sumber token aktif: [tokens.css](../src/styles/tokens.css) · Aturan komponen: [global.css](../src/styles/global.css).

---

## 1. Visual Hierarchy

Aplikasi membagi layar ke dalam 3 lapisan kedalaman yang jelas:

1. **Latar Poster (Layer 0–2)** — kertas *graph paper* `#F4F6F5`, tipografi raksasa (`GO!`, `SP`, `IN`) dan confetti geometris sebagai tekstur non-interaktif (`pointer-events: none`).
2. **Hero Centerpiece (Layer 6)** — mesin gachapon vektor sky-cyan dengan bayangan lembut (`--shadow-drop`) dan jendela kapsul dinamis; fokus mata utama user langsung tertuju ke sini.
3. **Kontrol & Modal (Layer 12–85)** — header ringkas, bar tombol bawah (`ADD WISH`, `SPIN!`), dan modal `.poster-sheet` dengan outline tinta tegas (`#14171A`) serta bayangan keras (*editorial hard shadow*) agar elemen interaktif selalu mudah dibedakan dari dekorasi latar.

---

## 2. Color Palette

| Token | Hex | Peran |
| --- | --- | --- |
| `--paper-bg` | `#f4f6f5` | Latar kanvas utama & sheet modal |
| `--paper-card` | `#ffffff` | Kartu tiket, input, tombol netral |
| `--cream` | `#f5f2e4` | Kartu catatan (*stationery*), metadata tiket, kotak lokasi |
| `--cream-shade` | `#ddd8c4` | Nuansa bayangan krem |
| `--ink` | `#14171a` | Teks utama, outline, hard shadow |
| `--ink-secondary` | `#4a545b` | Deskripsi sekunder & isi catatan |
| `--ink-muted` | `#727f88` | Label minor & ikon placeholder |
| `--cyan` | `#53d2f5` | Identitas mesin, tombol `ADD WISH`, chip aktif, stempel tiket |
| `--cobalt` | `#1d6ee3` | Aksi primer utama (`SPIN!`, tombol Google Maps), eyebrow modal |
| `--coral` | `#f26b4a` | Aksen sekunder (`SPIN AGAIN`, badge filter, hapus, rating bintang) |
| `--gold` | `#f6cf3b` | Koin, toast notifikasi, kapsul jatuh (`OPEN!`), tombol quick-add |

### Warna Kapsul Wishlist
Didefinisikan di [constants.ts](../src/constants.ts) (`CAPSULE_COLORS`), terhubung otomatis ke kategori:
- **Sky Cyan (`aqua`)** → Alam
- **Cobalt Blue (`rose`)** → Kuliner
- **Coral Pop (`blush`)** → Cafe
- **Sun Gold (`peach`)** → Hiburan
- **Mint Teal (`lavender`)** → Belanja
- **Ice Clear (`pearl`)** → Spontan

---

## 3. Typography & Type Scale

### Font Families
- **Display** (`--font-display`): `Unbounded` — untuk masthead, judul modal, tombol utama, dan judul tiket.
- **UI / Body** (`--font-ui`): `Plus Jakarta Sans` — untuk isi catatan, form input, dan teks panjang agar tetap nyaman dibaca.
- **Mono** (`--font-mono`): `JetBrains Mono` — untuk angka serial (`tabular-nums`), jarak (`km`), badge status, eyebrow, dan watermark `mooonveil_`.

### Type Scale

| Token | Nilai | Penggunaan |
| --- | --- | --- |
| `--text-2xs` | `0.5625rem` (`9px`) | Label mikro metadata tiket & stempel |
| `--text-xs` | `0.6875rem` (`11px`) | Eyebrow, badge mono, label aksi minor |
| `--text-sm` | `0.8125rem` (`13px`) | Teks sekunder, deskripsi chip, meta daftar |
| `--text-base` | `0.9375rem` (`15px`) | Input form & teks catatan utama |
| `--text-lg` | `1.125rem` (`18px`) | Judul modal sheet |
| `--text-xl` | `1.3125rem` (`21px`) | Judul destinasi pada Claim Ticket |
| `--text-masthead` | `clamp(1.38rem, 6.2vw, 2.15rem)` | Masthead `GACHAGO` di header |
| `--text-poster` | `clamp(3.4rem, 16vw, 6.2rem)` | Tipografi latar poster (`GO!`, `SP`, `IN`) |

---

## 4. Spacing System (4px Base Grid)

Semua margin, padding, dan gap utama mengikuti kelipatan `4px`:

| Token | Nilai | Penggunaan Umum |
| --- | --- | --- |
| `--space-1` | `4px` | Gap ikon–teks kecil, padding pill mikro |
| `--space-2` | `8px` | Gap antar tombol footer, jarak antar kartu |
| `--space-3` | `12px` | Padding input, jarak antar baris kontrol |
| `--space-4` | `16px` | Padding tepi kanvas, kartu tiket, margin antar blok |
| `--space-5` | `20px` | Padding dalam modal `.poster-sheet` |
| `--space-6` | `24px` | Ruang *empty state* daftar kosong |
| `--space-8` | `32px` | Margin lega bagian besar |

---

## 5. Borders, Radii & Shadows

### Borders
- `--border-thin`: `1.5px solid var(--ink)` — trigger lokasi, sub-strip, chip pendukung.
- `--border-base`: `2px solid var(--ink)` — tombol utama, kartu, input, toggle.
- `--border-thick`: `2.5px solid var(--ink)` — wadah modal `.poster-sheet` dan Claim Ticket.

### Border Radius
- `--r-xs` (`6px`) → badge mini, slot koin, stempel tiket
- `--r-sm` (`8px`) → tombol ikon header, tombol aksi baris, toast
- `--r-md` (`10px`) → tombol `.p-btn`, input, kartu baris
- `--r-lg` (`14px`) → jendela kaca mesin gachapon
- `--r-xl` (`18px`) → wadah modal `.poster-sheet`
- `--r-pill` (`999px`) → trigger lokasi, toggle switch, pill `OPEN!`

### Shadows
- `--shadow-xs`: `2px 2px 0 var(--ink)` — ikon kecil & chip aktif
- `--shadow-sm`: `3px 3px 0 var(--ink)` — tombol `.p-btn`, toast
- `--shadow-md`: `6px 6px 0 var(--ink)` — `.poster-sheet`, Claim Ticket
- `--shadow-drop`: `0 18px 24px rgba(18, 42, 62, 0.16)` — elevasi lembut khusus siluet mesin gachapon

---

## 6. Micro-Interactions & Motion Tokens

| Token | Nilai | Peran |
| --- | --- | --- |
| `--dur-fast` | `110ms` | Feedback hover/press tombol, fokus input, chip |
| `--dur-base` | `220ms` | Transisi toggle switch |
| `--ease-snap` | `cubic-bezier(0.22, 1, 0.36, 1)` | Kurva responsif tanpa *overshoot* berlebihan |

### Perilaku Interaksi Utama
- **Button Press Tactile**: saat hover tombol naik `(-1px, -1px)` dengan bayangan membesar; saat ditekan turun `(2px, 2px)` dengan bayangan menyusut (`1px 1px 0`), meniru tombol mekanis.
- **Zero-Re-Render Physics**: kapsul di dalam jendela kaca digerakkan `Matter.js` via `requestAnimationFrame` langsung ke properti `transform: translate3d(...) rotate(...)` dengan `will-change: transform`.
- **Paper Wrap Sequence**: catatan dilipat secara 3D (`note` → `fold` → `dock` → `snap` → `fly`) lalu kapsul baru dijatuhkan ke mesin.
- **Claim Ticket Spring**: muncul dengan animasi *spring* halus (`stiffness: 270, damping: 20`) dan rotasi ringan `-0.8deg` menyerupai struk hasil cetakan.
- **Reduced Motion**: animasi dekoratif latar berhenti dan transisi fisika dipangkas lewat `@media (prefers-reduced-motion: reduce)` maupun `<MotionConfig reducedMotion="always">`.

---

## 7. Pemisahan Aset

Agar repository rapi untuk GitHub dan mudah dikelola:

- **`public/assets/icon.svg`** — ikon PWA & favicon statis.
- **`src/assets/GachaMachineArt.tsx`** — ilustrasi vektor mesin gachapon & flap penutup (*memoized React SVG*, diimpor sebagai modul).
- **`src/data/places.ts`** — seluruh data statis terpisah (kota filter, keyword region, preset area, 36 destinasi kurasi, dan 6 data awal).
- **`src/styles/tokens.css`** — satu sumber kebenaran (*single source of truth*) untuk seluruh token desain.
- **`src/styles/global.css`** — gaya layout, poster, modal, tiket, dan utilitas responsif.
