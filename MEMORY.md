# Memory

Tanggal terakhir: 2026-05-15

## Status Terakhir

- Project path: `C:\Aplikasi\pos-laundry`
- Framework: Next.js `16.2.6` dengan Turbopack default.
- Gunakan `npm.cmd`, bukan `npm`, karena PowerShell memblokir `npm.ps1` lewat execution policy.
- Verifikasi terakhir:
  - `npm.cmd run build` sukses.
  - `npm.cmd run lint` sukses dengan `0 errors`.
  - Masih ada `14 warnings` non-blocking.

## Perbaikan Yang Sudah Dilakukan

- Memperbaiki syntax error fatal di `app/page.tsx` akibat JSX duplikat setelah component sudah ditutup.
- Memperluas `components/ui/Card.tsx` agar menerima props HTML standar seperti `style`.
- Mengekspor `BadgeProps` dari `components/ui/Badge.tsx` untuk typing badge variant.
- Mengganti banyak `any` di API route dengan tipe Prisma/lokal.
- Menyesuaikan beberapa pola `useEffect`/fetch agar tidak menjadi error React hooks lint.
- Refactor ringan `contexts/AuthContext.tsx` agar `checkAuth` dan `logout` tidak dipakai sebelum deklarasi.

## Warning Yang Masih Tersisa

- Beberapa `catch (err)` unused.
- Beberapa `<img>` direkomendasikan diganti ke `next/image`.
- `app/dashboard/transactions/[id]/page.tsx` masih punya warning dependency `fetchTransaction`.
- `components/PaymentModal.tsx` punya import `Input` unused.
- `lib/auth.ts` punya `catch (error)` unused.

## Lanjutan Yang Disarankan

- Bersihkan 14 warning lint agar output benar-benar clean.
- Cek UI manual dengan dev server setelah build:
  - `npm.cmd run dev`
- Uji alur utama:
  - login
  - dashboard
  - buat transaksi
  - pembayaran
  - assign kurir
  - laporan

## Catatan Git

- Sebelum perbaikan, worktree sudah punya banyak file modified.
- Jangan revert perubahan user yang tidak terkait.
- Setelah perbaikan, build dan lint sudah lewat, tetapi belum dibuat commit.
