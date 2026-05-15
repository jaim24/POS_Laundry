'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { Plus, ArrowRight, TrendingUp, Clock, CheckCircle2, DollarSign, MapPin } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    todayTransactions: 0,
    pendingOrders: 0,
    completedOrders: 0,
    todayRevenue: 0,
  });

  useEffect(() => {
    if (user?.role !== 'KURIR') {
      fetchStats();
    }
  }, [user]);

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/transactions');
      const data = await response.json();

      const today = new Date().toDateString();
      const todayTrx = data.transactions.filter(
        (t: any) => new Date(t.createdAt).toDateString() === today
      );

      setStats({
        todayTransactions: todayTrx.length,
        pendingOrders: data.transactions.filter((t: any) =>
          t.status !== 'DIAMBIL'
        ).length,
        completedOrders: data.transactions.filter((t: any) =>
          t.status === 'SELESAI'
        ).length,
        todayRevenue: todayTrx.reduce((sum: number, t: any) =>
          sum + (t.paymentStatus === 'LUNAS' ? t.totalAmount : 0), 0
        ),
      });
    } catch (error) {
      console.error('Fetch stats error:', error);
    }
  };

  // Tampilan Khusus Kurir
  if (user?.role === 'KURIR') {
    return (
      <div className="space-y-6 pb-12">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight mb-1" style={{ fontFamily: 'var(--font-display)' }}>
            Tugas Anda Hari Ini
          </h1>
          <p className="text-[var(--text-secondary)]">Halo, {user?.username}. Semangat mengantar pesanan!</p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-6 relative overflow-hidden group">
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                <MapPin className="w-5 h-5" />
              </div>
            </div>
            <div className="text-sm font-medium text-[var(--text-secondary)] mb-1">Menunggu Penjemputan</div>
            <div className="text-3xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
              0
            </div>
          </Card>
          <Card className="p-6 relative overflow-hidden group">
            <div className="flex justify-between items-start mb-4">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <div className="text-sm font-medium text-[var(--text-secondary)] mb-1">Siap Diantar</div>
            <div className="text-3xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
              0
            </div>
          </Card>
        </div>

        <Card className="p-8 text-center mt-6">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
            <Clock className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Belum Ada Tugas Aktif</h3>
          <p className="text-[var(--text-secondary)]">Saat ini Anda tidak memiliki order yang di-assign.</p>
        </Card>
      </div>
    );
  }

  // Tampilan Default (Owner, Manager, Kepala Shift, Kasir)
  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)] tracking-tight mb-1" style={{ fontFamily: 'var(--font-display)' }}>
            Overview {user?.role === 'OWNER' ? 'Semua Cabang' : 'Cabang Anda'}
          </h1>
          <p className="text-[var(--text-secondary)]">
            Halo, {user?.username} ({user?.role}). Berikut ringkasan hari ini.
          </p>
        </div>
        <Link href="/dashboard/transactions/new">
          <Button size="large" className="w-full md:w-auto shadow-md shadow-indigo-500/20">
            <Plus className="w-5 h-5" />
            Pesanan Baru (F2)
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="text-sm font-medium text-[var(--text-secondary)] mb-1">Transaksi Hari Ini</div>
          <div className="text-3xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
            {stats.todayTransactions}
          </div>
        </Card>

        <Card className="p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="text-sm font-medium text-[var(--text-secondary)] mb-1">Pesanan Aktif (Proses)</div>
          <div className="text-3xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
            {stats.pendingOrders}
          </div>
        </Card>

        <Card className="p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <div className="text-sm font-medium text-[var(--text-secondary)] mb-1">Siap Diambil</div>
          <div className="text-3xl font-bold text-[var(--success)]" style={{ fontFamily: 'var(--font-display)' }}>
            {stats.completedOrders}
          </div>
        </Card>

        <Card className="p-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          <div className="flex justify-between items-start mb-4">
            <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-sm font-medium text-[var(--text-secondary)] mb-1">Pendapatan Lunas</div>
          <div className="text-3xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
            <span className="text-xl text-[var(--text-secondary)] font-normal mr-1">Rp</span>
            {stats.todayRevenue.toLocaleString('id-ID')}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 p-0 flex flex-col">
          <div className="p-6 border-b border-[var(--border-light)] flex justify-between items-center">
            <h2 className="text-lg font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>Transaksi Terbaru</h2>
            <Link href="/dashboard/transactions" className="text-sm text-[var(--primary)] font-medium hover:underline flex items-center">
              Lihat Semua <ArrowRight className="w-4 h-4 ml-1" />
            </Link>
          </div>
          <div className="p-6 flex-1 flex items-center justify-center min-h-[300px]">
            <div className="text-center">
               <div className="w-16 h-16 bg-[var(--neutral-light)] rounded-full flex items-center justify-center mx-auto mb-4 text-[var(--neutral)]">
                 <Clock className="w-8 h-8" />
               </div>
               <p className="text-[var(--text-secondary)] font-medium">Belum ada transaksi terbaru.</p>
               <Link href="/dashboard/transactions/new">
                 <Button variant="ghost" className="mt-4 text-[var(--primary)]">Buat Transaksi Sekarang</Button>
               </Link>
            </div>
          </div>
        </Card>

        <Card className="p-0 flex flex-col">
           <div className="p-6 border-b border-[var(--border-light)]">
            <h2 className="text-lg font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>Aksi Cepat</h2>
          </div>
          <div className="p-4 flex flex-col gap-2">
            <Link href="/dashboard/transactions/new">
              <div className="p-4 rounded-xl border border-[var(--border-light)] hover:border-[var(--primary)] hover:bg-indigo-50 transition-all group cursor-pointer flex items-center">
                <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                  <Plus className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-[var(--text-primary)] group-hover:text-[var(--primary)] transition-colors">Pesanan Baru</div>
                  <div className="text-xs text-[var(--text-secondary)]">Terima pakaian pelanggan</div>
                </div>
              </div>
            </Link>

            <Link href="/dashboard/transactions">
              <div className="p-4 rounded-xl border border-[var(--border-light)] hover:border-[var(--primary)] hover:bg-indigo-50 transition-all group cursor-pointer flex items-center">
                <div className="w-10 h-10 bg-blue-100 text-blue-600 rounded-lg flex items-center justify-center mr-4 group-hover:scale-110 transition-transform">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-bold text-[var(--text-primary)] group-hover:text-[var(--primary)] transition-colors">Pengambilan</div>
                  <div className="text-xs text-[var(--text-secondary)]">Selesaikan & serahkan pesanan</div>
                </div>
              </div>
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}
