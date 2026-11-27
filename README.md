<h1 align="center">📦 Stok Opname & Inventaris (PWA)</h1>
<p align="center">
  Aplikasi web untuk mencatat stok barang dan melakukan <b>stok opname</b> (hitung fisik gudang),<br>
  dengan scan barcode lewat kamera HP dan laporan selisih otomatis.
</p>
<p align="center">
  <img src="https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript">
  <img src="https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind">
  <img src="https://img.shields.io/badge/Fastify-000000?style=flat-square&logo=fastify&logoColor=white" alt="Fastify">
  <img src="https://img.shields.io/badge/SQLite-003B57?style=flat-square&logo=sqlite&logoColor=white" alt="SQLite">
  <img src="https://img.shields.io/badge/PWA-5A0FC8?style=flat-square&logo=pwa&logoColor=white" alt="PWA">
</p>

> 🔒 Source code bersifat **private**. Repo ini adalah etalase project: deskripsi, fitur, dan tangkapan layar.

<p align="center">
  <a href="https://kmpery-id.github.io/stok-opname-pwa/"><img src="https://img.shields.io/badge/▶_Coba_Demo-Langsung_di_Browser-2ea44f?style=for-the-badge" alt="Coba Demo"></a>
</p>

> 💡 **Demo berjalan sepenuhnya di browser**: logika backend asli dijalankan dengan SQLite (WebAssembly), tanpa server. Data contoh tersimpan di browser Anda dan bisa dikembalikan lewat tombol *Reset data*. Tidak perlu login.

![Dashboard](screenshots/dashboard.png)

## Latar Belakang

Banyak gudang dan toko masih menghitung stok dengan kertas lalu menyalin ke Excel. Prosesnya lama, rawan salah ketik, dan selisih stok baru ketahuan berhari-hari kemudian. Aplikasi ini memindahkan seluruh proses itu ke browser, cukup lewat HP petugas gudang.

## Fitur Utama

- **Master barang**: kelola data barang per gudang dan departemen, dengan pencarian cepat (full-text search).
- **Sesi stok opname**: buat sesi hitung, input stok fisik, lalu lihat status **Cocok / Lebih / Kurang** secara langsung.
- **Scan barcode dengan kamera HP**: cari barang tanpa mengetik.
- **Import & export Excel**: impor master barang dan nomor seri, ekspor hasil opname.
- **Gabung sesi SO**: satukan hasil hitung beberapa petugas.
- **Riwayat barang, ITT, dan barang keluar.**
- **PWA**: bisa dipasang di HP seperti aplikasi dan tetap terbuka saat sinyal buruk.
- **Mode akses fleksibel**: lokal, jaringan Wi-Fi kantor, atau publik.

## Tangkapan Layar

| Master Barang | Cek Hasil SO |
|---|---|
| ![Master barang](screenshots/master.png) | ![Hasil SO](screenshots/opname.png) |

| Input / Lanjutkan SO | Tampilan HP |
|---|---|
| ![Input SO](screenshots/scan.png) | <img src="screenshots/mobile-dashboard.png" width="260" alt="Tampilan HP"> |

<sub>Seluruh data pada tangkapan layar adalah data contoh.</sub>

## Teknologi

| Bagian | Teknologi |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS, PWA (Service Worker) |
| Backend | Node.js, Fastify, Zod |
| Database | SQLite (better-sqlite3, FTS5) |
| Lainnya | ExcelJS (import/export), scan barcode via kamera |

---

<p align="center">Dibuat oleh <a href="https://github.com/kmpery-id">Km Pery Permana</a> · Makassar</p>
