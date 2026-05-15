# POS Laundry

Aplikasi Point of Sales (POS) untuk bisnis laundry yang dibangun dengan Next.js 16, TypeScript, Prisma, dan Genesis Design System.

## Fitur Utama

### ✅ Autentikasi & Keamanan
- Login dengan role-based access (Kasir & Pemilik)
- Auto-lock setelah 5x login gagal (15 menit)
- Auto-logout setelah 30 menit tidak aktif
- Session management dengan JWT

### ✅ Manajemen Transaksi
- Buat transaksi baru dengan auto-generated nomor transaksi (TRX-YYYYMMDD-XXXX)
- Input data pelanggan (auto-fill berdasarkan nomor telepon)
- Tambah multiple item layanan per transaksi
- Kalkulasi otomatis subtotal dan total
- Validasi: minimal 1 item layanan per transaksi

### ✅ Manajemen Status Pesanan
- Status flow: Diterima → Diproses → Selesai → Diambil
- Validasi: status tidak bisa mundur
- History tracking untuk setiap perubahan status
- Visual indicator untuk pesanan siap diambil

### ✅ Pembayaran
- Support metode: Tunai & Transfer Bank
- Kalkulasi kembalian otomatis
- Validasi: jumlah pembayaran harus mencukupi
- Update status pembayaran (Belum Lunas → Lunas)

### ✅ Pencarian & Riwayat
- Cari transaksi berdasarkan nomor transaksi, nama, atau nomor telepon
- Filter berdasarkan status pesanan dan status pembayaran
- Response time < 2 detik

### ✅ Laporan Keuangan (Pemilik Only)
- Laporan harian dan periode custom
- Total transaksi dan pendapatan
- Breakdown per metode pembayaran
- Layanan terlaris (berdasarkan jumlah & revenue)
- Export ke CSV

### ✅ Manajemen Layanan (Pemilik Only)
- CRUD layanan laundry
- Set harga per satuan (kg/item/set)
- Validasi: harga > 0, nama unik
- Status aktif/nonaktif

## Tech Stack

- **Framework**: Next.js 16.2.6 (App Router)
- **Language**: TypeScript
- **Database**: SQLite (Prisma ORM)
- **Styling**: Tailwind CSS
- **Design System**: Genesis
- **Authentication**: JWT + HTTP-only cookies
- **Fonts**: General Sans (display), DM Sans (body), JetBrains Mono (code)

## Prerequisites

- Node.js 18+ 
- npm atau yarn

## Installation

1. Clone repository
```bash
git clone <repository-url>
cd pos-laundry
```

2. Install dependencies
```bash
npm install
```

3. Setup database
```bash
npx prisma db push
npm run prisma:seed
```

4. Run development server
```bash
npm run dev
```

5. Open browser
```
http://localhost:3000
```

## Default Credentials

### Pemilik (Full Access)
- Username: `pemilik`
- Password: `admin123`

### Kasir (Limited Access)
- Username: `kasir`
- Password: `admin123`

## Project Structure

```
pos-laundry/
├── app/
│   ├── api/                    # API routes
│   │   ├── auth/              # Authentication endpoints
│   │   ├── customers/         # Customer management
│   │   ├── services/          # Service management
│   │   ├── transactions/      # Transaction management
│   │   └── reports/           # Reporting endpoints
│   ├── dashboard/             # Dashboard pages
│   │   ├── transactions/      # Transaction pages
│   │   ├── services/          # Service management (Pemilik)
│   │   └── reports/           # Reports (Pemilik)
│   ├── login/                 # Login page
│   ├── layout.tsx             # Root layout
│   └── globals.css            # Global styles (Genesis)
├── components/
│   ├── ui/                    # UI components (Button, Input, Card, etc.)
│   ├── layout/                # Layout components (Navigation)
│   └── PaymentModal.tsx       # Payment modal
├── contexts/
│   └── AuthContext.tsx        # Authentication context
├── lib/
│   ├── prisma.ts              # Prisma client
│   └── auth.ts                # Auth utilities
├── prisma/
│   ├── schema.prisma          # Database schema
│   └── seed.ts                # Seed data
└── middleware.ts              # Route protection
```

## Database Schema

### Users
- Role-based (KASIR, PEMILIK)
- Failed login tracking
- Account locking

### Services
- Name, unit, price
- Active/inactive status

### Customers
- Name, phone (unique)
- Auto-fill on repeat transactions

### Transactions
- Unique transaction number
- Status tracking (DITERIMA, DIPROSES, SELESAI, DIAMBIL)
- Payment status (BELUM_LUNAS, LUNAS)
- Payment method (TUNAI, TRANSFER)

### Transaction Items
- Service reference
- Quantity, unit price, subtotal

### Order Status History
- Audit trail for status changes
- Changed by user tracking

## Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run prisma:seed  # Seed database
```

## Features by Role

### Kasir
- ✅ Dashboard (view stats)
- ✅ Create new transactions
- ✅ View transaction list
- ✅ Update order status
- ✅ Process payments
- ✅ Search transactions
- ❌ Manage services
- ❌ View reports

### Pemilik
- ✅ All Kasir features
- ✅ Manage services (CRUD)
- ✅ View financial reports
- ✅ Export reports to CSV
- ✅ Manage users (future)

## Design System (Genesis)

### Colors
- Primary: #6366F1 (Indigo)
- Success: #10B981 (Green)
- Warning: #F59E0B (Amber)
- Error: #EF4444 (Red)
- Background: #FAFAFA
- Surface: #FFFFFF

### Typography
- Display: General Sans (bold, -0.03em)
- Body: DM Sans (regular, medium)
- Code: JetBrains Mono

### Components
- Buttons: 6px radius, hover lift
- Cards: 12px radius, subtle border
- Inputs: 6px radius, focus ring
- Badges: Pill shape, semantic colors

## Security Features

- ✅ JWT authentication
- ✅ HTTP-only cookies
- ✅ Password hashing (bcrypt)
- ✅ Rate limiting (5 failed attempts)
- ✅ Auto-logout on inactivity
- ✅ Role-based access control
- ✅ Input validation
- ✅ SQL injection protection (Prisma)

## Performance

- ✅ Search response < 2 seconds
- ✅ Report generation < 5 seconds
- ✅ Auto-generated transaction numbers
- ✅ Optimized database queries
- ✅ Client-side caching

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT

## Support

Untuk bantuan atau pertanyaan, silakan buka issue di repository ini.

---

**Dibuat dengan ❤️ menggunakan Claude Code**
