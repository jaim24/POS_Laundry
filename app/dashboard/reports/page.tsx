'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';

interface ReportData {
  summary: {
    totalTransactions: number;
    totalRevenue: number;
    paymentMethods: Record<string, number>;
  };
  topServices: Array<{
    name: string;
    count: number;
    revenue: number;
  }>;
}

export default function ReportsPage() {
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    // Set default to today
    const today = new Date().toISOString().split('T')[0];
    setStartDate(today);
    setEndDate(today);
    fetchReport(today, today);
  }, []);

  const fetchReport = async (start: string, end: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/reports?startDate=${start}&endDate=${end}`);
      const data = await response.json();
      setReportData(data);
    } catch (error) {
      console.error('Fetch report error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = () => {
    if (startDate && endDate) {
      fetchReport(startDate, endDate);
    }
  };

  const exportToCSV = () => {
    if (!reportData) return;

    const csvContent = [
      ['Laporan Keuangan POS Laundry'],
      [`Periode: ${startDate} s/d ${endDate}`],
      [],
      ['Ringkasan'],
      ['Total Transaksi', reportData.summary.totalTransactions],
      ['Total Pendapatan', `Rp ${reportData.summary.totalRevenue.toLocaleString('id-ID')}`],
      [],
      ['Metode Pembayaran'],
      ...Object.entries(reportData.summary.paymentMethods).map(([method, amount]) => [
        method,
        `Rp ${amount.toLocaleString('id-ID')}`,
      ]),
      [],
      ['Layanan Terlaris'],
      ['Nama Layanan', 'Jumlah', 'Pendapatan'],
      ...reportData.topServices.map((service) => [
        service.name,
        service.count,
        `Rp ${service.revenue.toLocaleString('id-ID')}`,
      ]),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `laporan-${startDate}-${endDate}.csv`;
    link.click();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2" style={{ fontFamily: 'var(--font-display)' }}>
          Laporan Keuangan
        </h1>
        <p className="text-[var(--text-secondary)]">Analisis transaksi dan pendapatan</p>
      </div>

      <Card className="p-6">
        <div className="flex flex-wrap gap-4 items-end">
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
          <Button variant="primary" onClick={handleGenerateReport} disabled={loading}>
            {loading ? 'Memuat...' : 'Generate Laporan'}
          </Button>
          {reportData && (
            <Button variant="secondary" onClick={exportToCSV}>
              Export CSV
            </Button>
          )}
        </div>
      </Card>

      {loading ? (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--primary)] mx-auto"></div>
            <p className="mt-4 text-[var(--text-secondary)]">Memuat laporan...</p>
          </div>
        </div>
      ) : reportData ? (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="p-6">
              <div className="text-sm text-[var(--text-secondary)] mb-1">Total Transaksi</div>
              <div className="text-3xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
                {reportData.summary.totalTransactions}
              </div>
            </Card>

            <Card className="p-6">
              <div className="text-sm text-[var(--text-secondary)] mb-1">Total Pendapatan</div>
              <div className="text-3xl font-bold text-[var(--success)]" style={{ fontFamily: 'var(--font-display)' }}>
                Rp {reportData.summary.totalRevenue.toLocaleString('id-ID')}
              </div>
            </Card>

            <Card className="p-6">
              <div className="text-sm text-[var(--text-secondary)] mb-2">Metode Pembayaran</div>
              <div className="space-y-2">
                {Object.entries(reportData.summary.paymentMethods).map(([method, amount]) => (
                  <div key={method} className="flex justify-between text-sm">
                    <span>{method}</span>
                    <span className="font-medium">Rp {amount.toLocaleString('id-ID')}</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>

          <Card className="p-6">
            <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              Layanan Terlaris
            </h2>
            {reportData.topServices.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-[var(--text-secondary)]">Tidak ada data layanan</p>
              </div>
            ) : (
              <div className="border border-[var(--border)] rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-[var(--background)]">
                    <tr>
                      <th className="text-left p-3 text-sm font-medium text-[var(--text-secondary)]">Layanan</th>
                      <th className="text-right p-3 text-sm font-medium text-[var(--text-secondary)]">Jumlah</th>
                      <th className="text-right p-3 text-sm font-medium text-[var(--text-secondary)]">Pendapatan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.topServices.map((service, index) => (
                      <tr key={index} className="border-t border-[var(--border)]">
                        <td className="p-3 text-sm font-medium">{service.name}</td>
                        <td className="p-3 text-sm text-right">{service.count}</td>
                        <td className="p-3 text-sm text-right font-medium text-[var(--success)]">
                          Rp {service.revenue.toLocaleString('id-ID')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      ) : null}
    </div>
  );
}
