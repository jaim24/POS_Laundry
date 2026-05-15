'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import type { BadgeProps } from '@/components/ui/Badge';

interface Transaction {
  id: string;
  transactionNumber: string;
  status: string;
  paymentStatus: string;
  totalAmount: number;
  createdAt: string;
  customer: {
    name: string;
    phone: string;
  };
}

export default function TransactionsPage() {
  const router = useRouter();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchTransactions = async () => {
    try {
      const response = await fetch('/api/transactions');
      const data = await response.json();
      setTransactions(data.transactions);
    } catch (error) {
      console.error('Fetch transactions error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    queueMicrotask(() => void fetchTransactions());
  }, []);

  const filteredTransactions = transactions.filter((t) =>
    t.transactionNumber.toLowerCase().includes(search.toLowerCase()) ||
    t.customer.name.toLowerCase().includes(search.toLowerCase()) ||
    t.customer.phone.includes(search)
  );

  const getStatusBadge = (status: string) => {
    const variants: Record<string, BadgeProps['variant']> = {
      DITERIMA: 'default',
      DIPROSES: 'warning',
      SELESAI: 'success',
      DIAMBIL: 'default',
    };
    return <Badge variant={variants[status] || 'default'}>{status}</Badge>;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--primary)] mx-auto"></div>
          <p className="mt-4 text-[var(--text-secondary)]">Memuat...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2" style={{ fontFamily: 'var(--font-display)' }}>
            Daftar Transaksi
          </h1>
          <p className="text-[var(--text-secondary)]">Kelola semua transaksi laundry</p>
        </div>
        <Button variant="primary" onClick={() => router.push('/dashboard/transactions/new')}>
          Transaksi Baru
        </Button>
      </div>

      <Card className="p-6">
        <div className="mb-6">
          <Input
            type="text"
            placeholder="Cari nomor transaksi, nama, atau nomor telepon..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {filteredTransactions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-[var(--text-secondary)]">
              {search ? 'Transaksi tidak ditemukan' : 'Belum ada transaksi'}
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block border border-[var(--border)] rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-[var(--background)]">
                  <tr>
                    <th className="text-left p-3 text-sm font-medium text-[var(--text-secondary)]">No. Transaksi</th>
                    <th className="text-left p-3 text-sm font-medium text-[var(--text-secondary)]">Pelanggan</th>
                    <th className="text-left p-3 text-sm font-medium text-[var(--text-secondary)]">Tanggal</th>
                    <th className="text-right p-3 text-sm font-medium text-[var(--text-secondary)]">Total</th>
                    <th className="text-center p-3 text-sm font-medium text-[var(--text-secondary)]">Status</th>
                    <th className="text-center p-3 text-sm font-medium text-[var(--text-secondary)]">Pembayaran</th>
                    <th className="w-32"></th>
                  </tr>
                </thead>
                <tbody>
                  {filteredTransactions.map((transaction) => (
                    <tr key={transaction.id} className="border-t border-[var(--border)] hover:bg-[var(--background)]">
                      <td className="p-3 text-sm font-medium text-[var(--text-primary)]">{transaction.transactionNumber}</td>
                      <td className="p-3 text-sm">
                        <div className="text-[var(--text-primary)]">{transaction.customer.name}</div>
                        <div className="text-xs text-[var(--text-secondary)]">{transaction.customer.phone}</div>
                      </td>
                      <td className="p-3 text-sm text-[var(--text-primary)]">
                        {new Date(transaction.createdAt).toLocaleDateString('id-ID')}
                      </td>
                      <td className="p-3 text-sm text-right font-medium text-[var(--text-primary)]">
                        Rp {transaction.totalAmount.toLocaleString('id-ID')}
                      </td>
                      <td className="p-3 text-center">
                        {getStatusBadge(transaction.status)}
                      </td>
                      <td className="p-3 text-center">
                        <Badge variant={transaction.paymentStatus === 'LUNAS' ? 'success' : 'warning'}>
                          {transaction.paymentStatus}
                        </Badge>
                      </td>
                      <td className="p-3 text-right">
                        <Button
                          variant="secondary"
                          size="small"
                          onClick={() => router.push(`/dashboard/transactions/${transaction.id}`)}
                        >
                          Detail
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-3">
              {filteredTransactions.map((transaction) => (
                <Card key={transaction.id} className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="font-bold text-[var(--text-primary)] mb-1">
                        {transaction.transactionNumber}
                      </div>
                      <div className="text-sm text-[var(--text-primary)]">{transaction.customer.name}</div>
                      <div className="text-xs text-[var(--text-secondary)]">{transaction.customer.phone}</div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-[var(--text-primary)]">
                        Rp {transaction.totalAmount.toLocaleString('id-ID')}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] mt-1">
                        {new Date(transaction.createdAt).toLocaleDateString('id-ID')}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 mb-3">
                    {getStatusBadge(transaction.status)}
                    <Badge variant={transaction.paymentStatus === 'LUNAS' ? 'success' : 'warning'}>
                      {transaction.paymentStatus}
                    </Badge>
                  </div>
                  <Button
                    variant="secondary"
                    size="small"
                    onClick={() => router.push(`/dashboard/transactions/${transaction.id}`)}
                    className="w-full"
                  >
                    Lihat Detail
                  </Button>
                </Card>
              ))}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
