'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Download, TrendingUp, DollarSign, ShoppingCart, Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ReportData {
  summary: {
    totalTransactions: number;
    totalRevenue: number;
    totalPaid: number;
    totalUnpaid: number;
    paymentMethods: Record<string, number>;
  };
  topServices: Array<{
    name: string;
    count: number;
    revenue: number;
  }>;
  dailyRevenue: Array<{
    date: string;
    revenue: number;
    transactions: number;
  }>;
}

interface BranchOption {
  id: string;
  name: string;
}

export default function ReportsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const defaultRange = useMemo(() => {
    const today = new Date();
    const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);

    return {
      start: firstDay.toISOString().split('T')[0],
      end: today.toISOString().split('T')[0],
    };
  }, []);
  const [startDate, setStartDate] = useState(defaultRange.start);
  const [endDate, setEndDate] = useState(defaultRange.end);
  const [branchId, setBranchId] = useState('');
  const [branches, setBranches] = useState<BranchOption[]>([]);

  const fetchBranches = useCallback(async () => {
    try {
      const response = await fetch('/api/branches');
      if (response.ok) {
        const data = await response.json();
        setBranches(data.branches);
      }
    } catch (error) {
      console.error('Fetch branches error:', error);
    }
  }, []);

  const fetchReport = useCallback(async (start: string, end: string, branch: string) => {
    setLoading(true);
    try {
      let url = `/api/reports?startDate=${start}&endDate=${end}`;
      if (branch) url += `&branchId=${branch}`;

      const response = await fetch(url);
      const data = await response.json();
      setReportData(data);
    } catch (error) {
      console.error('Fetch report error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!['OWNER', 'MANAGER', 'KEPALA_SHIFT'].includes(user?.role || '')) {
      router.push('/dashboard');
      return;
    }

    queueMicrotask(() => {
      if (user?.role === 'OWNER') {
        void fetchBranches();
      }

      void fetchReport(defaultRange.start, defaultRange.end, '');
    });
  }, [user, router, fetchBranches, fetchReport, defaultRange]);

  const handleGenerateReport = () => {
    if (startDate && endDate) {
      fetchReport(startDate, endDate, branchId);
    }
  };

  const handleExport = async (format: 'excel' | 'pdf') => {
    try {
      let url = `/api/reports/export?format=${format}&startDate=${startDate}&endDate=${endDate}`;
      if (branchId) url += `&branchId=${branchId}`;

      const response = await fetch(url);
      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = downloadUrl;
      a.download = `laporan-${startDate}-${endDate}.${format === 'excel' ? 'xlsx' : 'pdf'}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (error) {
      console.error('Export error:', error);
      alert('Gagal export laporan');
    }
  };

  if (loading && !reportData) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--primary)] mx-auto"></div>
          <p className="mt-4 text-[var(--text-secondary)]">Memuat laporan...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight mb-1" style={{ fontFamily: 'var(--font-display)' }}>
          Laporan
        </h1>
        <p className="text-[var(--text-secondary)]">Analisis keuangan dan performa bisnis</p>
      </div>

      <Card className="p-6">
        <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Filter Laporan</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Input
            label="Tanggal Mulai"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
          />
          <Input
            label="Tanggal Akhir"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
          />
          {user?.role === 'OWNER' && (
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Cabang
              </label>
              <select
                value={branchId}
                onChange={(e) => setBranchId(e.target.value)}
                className="w-full px-4 py-2 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              >
                <option value="">Semua Cabang</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="flex items-end gap-2">
            <Button onClick={handleGenerateReport} disabled={loading} className="w-full sm:w-auto">
              {loading ? 'Memuat...' : 'Generate'}
            </Button>
          </div>
        </div>
      </Card>

      {reportData && (
        <>
          <div className="flex flex-col sm:flex-row justify-end gap-2 mb-6">
            <Button variant="secondary" size="small" onClick={() => handleExport('excel')} className="w-full sm:w-auto">
              <Download className="w-4 h-4 mr-2" />
              Export Excel
            </Button>
            <Button variant="secondary" size="small" onClick={() => handleExport('pdf')} className="w-full sm:w-auto">
              <Download className="w-4 h-4 mr-2" />
              Export PDF
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            <Card className="p-4 sm:p-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                  <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="text-sm font-medium text-[var(--text-secondary)]">Total Transaksi</div>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
                {reportData.summary.totalTransactions}
              </div>
            </Card>

            <Card className="p-4 sm:p-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-green-100 text-green-600 flex items-center justify-center">
                  <DollarSign className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="text-sm font-medium text-[var(--text-secondary)]">Total Pendapatan</div>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
                <span className="text-lg sm:text-xl text-[var(--text-secondary)] font-normal mr-1">Rp</span>
                {reportData.summary.totalRevenue.toLocaleString('id-ID')}
              </div>
            </Card>

            <Card className="p-4 sm:p-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                  <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="text-sm font-medium text-[var(--text-secondary)]">Sudah Dibayar</div>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-[var(--success)]" style={{ fontFamily: 'var(--font-display)' }}>
                <span className="text-lg sm:text-xl text-[var(--text-secondary)] font-normal mr-1">Rp</span>
                {reportData.summary.totalPaid.toLocaleString('id-ID')}
              </div>
            </Card>

            <Card className="p-4 sm:p-6">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                  <Calendar className="w-4 h-4 sm:w-5 sm:h-5" />
                </div>
                <div className="text-sm font-medium text-[var(--text-secondary)]">Belum Dibayar</div>
              </div>
              <div className="text-2xl sm:text-3xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
                <span className="text-lg sm:text-xl text-[var(--text-secondary)] font-normal mr-1">Rp</span>
                {reportData.summary.totalUnpaid.toLocaleString('id-ID')}
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            <Card className="p-4 sm:p-6">
              <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Metode Pembayaran</h2>
              <div className="space-y-3">
                {Object.entries(reportData.summary.paymentMethods).map(([method, amount]) => (
                  <div key={method} className="flex justify-between items-center">
                    <span className="text-sm text-[var(--text-secondary)]">{method}</span>
                    <span className="font-bold text-[var(--text-primary)]">
                      Rp {(amount as number).toLocaleString('id-ID')}
                    </span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="p-4 sm:p-6">
              <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Layanan Terpopuler</h2>
              <div className="space-y-3">
                {reportData.topServices.slice(0, 5).map((service, index) => (
                  <div key={index} className="flex justify-between items-center">
                    <div className="flex-1">
                      <div className="text-sm font-medium text-[var(--text-primary)]">{service.name}</div>
                      <div className="text-xs text-[var(--text-secondary)]">{service.count} transaksi</div>
                    </div>
                    <span className="font-bold text-[var(--text-primary)]">
                      Rp {service.revenue.toLocaleString('id-ID')}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
