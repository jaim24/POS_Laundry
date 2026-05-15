'use client';

import { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PaymentModal } from '@/components/PaymentModal';
import { AssignKurirModal } from '@/components/AssignKurirModal';
import type { BadgeProps } from '@/components/ui/Badge';

interface Transaction {
  id: string;
  transactionNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string | null;
  totalAmount: number;
  amountPaid: number | null;
  change: number | null;
  createdAt: string;
  customer: {
    name: string;
    phone: string;
  };
  kasir: {
    username: string;
  };
  kurir?: {
    username: string;
  };
  items: Array<{
    id: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
    service: {
      name: string;
      unit: string;
    };
  }>;
}

export default function TransactionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter();
  const { user } = useAuth();
  const unwrappedParams = use(params);
  const [transaction, setTransaction] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showAssignKurirModal, setShowAssignKurirModal] = useState(false);

  const fetchTransaction = async () => {
    try {
      const response = await fetch(`/api/transactions/${unwrappedParams.id}`);
      const data = await response.json();
      setTransaction(data.transaction);
    } catch (error) {
      console.error('Fetch transaction error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    queueMicrotask(() => void fetchTransaction());
  }, [unwrappedParams.id]);

  const updateStatus = async (newStatus: string) => {
    if (!transaction || !user) return;

    setUpdating(true);
    try {
      const response = await fetch(`/api/transactions/${unwrappedParams.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          changedBy: user.id,
        }),
      });

      if (response.ok) {
        fetchTransaction();
      }
    } catch (error) {
      console.error('Update status error:', error);
    } finally {
      setUpdating(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, BadgeProps['variant']> = {
      DITERIMA: 'default',
      DIPROSES: 'warning',
      SELESAI: 'success',
      DIAMBIL: 'default',
    };
    return <Badge variant={variants[status] || 'default'}>{status}</Badge>;
  };

  const getNextStatus = (currentStatus: string) => {
    const transitions: Record<string, string> = {
      DITERIMA: 'DIPROSES',
      DIPROSES: 'SELESAI',
      SELESAI: 'DIAMBIL',
    };
    return transitions[currentStatus];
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

  if (!transaction) {
    return (
      <div className="text-center py-12">
        <p className="text-[var(--text-secondary)]">Transaksi tidak ditemukan</p>
      </div>
    );
  }

  const nextStatus = getNextStatus(transaction.status);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2" style={{ fontFamily: 'var(--font-display)' }}>
            {transaction.transactionNumber}
          </h1>
          <p className="text-[var(--text-secondary)]">
            {new Date(transaction.createdAt).toLocaleString('id-ID')}
          </p>
        </div>
        <div className="flex gap-3">
          {transaction.paymentStatus === 'BELUM_LUNAS' && (
            <Button
              variant="primary"
              onClick={() => setShowPaymentModal(true)}
            >
              Proses Pembayaran
            </Button>
          )}
          {nextStatus && (
            <Button
              variant="secondary"
              onClick={() => updateStatus(nextStatus)}
              disabled={updating}
            >
              {updating ? 'Memproses...' : `Update ke ${nextStatus}`}
            </Button>
          )}
          <Button variant="secondary" onClick={() => router.push('/dashboard/transactions')}>
            Kembali
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              Item Layanan
            </h2>
            {/* Desktop Table */}
            <div className="hidden md:block border border-[var(--border)] rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-[var(--background)]">
                  <tr>
                    <th className="text-left p-3 text-sm font-medium text-[var(--text-secondary)]">Layanan</th>
                    <th className="text-right p-3 text-sm font-medium text-[var(--text-secondary)]">Jumlah</th>
                    <th className="text-right p-3 text-sm font-medium text-[var(--text-secondary)]">Harga</th>
                    <th className="text-right p-3 text-sm font-medium text-[var(--text-secondary)]">Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {transaction.items.map((item) => (
                    <tr key={item.id} className="border-t border-[var(--border)]">
                      <td className="p-3 text-sm text-[var(--text-primary)]">{item.service.name}</td>
                      <td className="p-3 text-sm text-right text-[var(--text-primary)]">{item.quantity} {item.service.unit}</td>
                      <td className="p-3 text-sm text-right text-[var(--text-primary)]">Rp {item.unitPrice.toLocaleString('id-ID')}</td>
                      <td className="p-3 text-sm text-right font-medium text-[var(--text-primary)]">Rp {item.subtotal.toLocaleString('id-ID')}</td>
                    </tr>
                  ))}
                  <tr className="border-t-2 border-[var(--border)] bg-[var(--background)]">
                    <td colSpan={3} className="p-3 text-right font-bold text-[var(--text-primary)]">Total</td>
                    <td className="p-3 text-right font-bold text-[var(--primary)]">
                      Rp {transaction.totalAmount.toLocaleString('id-ID')}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Mobile List */}
            <div className="md:hidden space-y-3">
              {transaction.items.map((item) => (
                <div key={item.id} className="flex justify-between items-center p-3 bg-[var(--background)] rounded-lg border border-[var(--border)]">
                  <div className="flex-1">
                    <div className="text-sm font-medium text-[var(--text-primary)]">{item.service.name}</div>
                    <div className="text-xs text-[var(--text-secondary)]">{item.quantity} {item.service.unit}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-medium text-[var(--text-primary)]">Rp {item.subtotal.toLocaleString('id-ID')}</div>
                    <div className="text-xs text-[var(--text-secondary)]">Rp {item.unitPrice.toLocaleString('id-ID')}/unit</div>
                  </div>
                </div>
              ))}
              <div className="flex justify-between items-center p-3 bg-[var(--background)] rounded-lg border-2 border-[var(--border)]">
                <div className="font-bold text-[var(--text-primary)]">Total</div>
                <div className="font-bold text-[var(--primary)]">
                  Rp {transaction.totalAmount.toLocaleString('id-ID')}
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              Status
            </h2>
            <div className="space-y-3">
              <div>
                <span className="text-sm text-[var(--text-secondary)]">Status Pesanan</span>
                <div className="mt-1">{getStatusBadge(transaction.status)}</div>
              </div>
              <div>
                <span className="text-sm text-[var(--text-secondary)]">Status Pembayaran</span>
                <div className="mt-1">
                  <Badge variant={transaction.paymentStatus === 'LUNAS' ? 'success' : 'warning'}>
                    {transaction.paymentStatus}
                  </Badge>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              Informasi
            </h2>
            <div className="space-y-3 text-sm">
              <div>
                <span className="text-[var(--text-secondary)]">Pelanggan</span>
                <p className="font-medium text-[var(--text-primary)]">{transaction.customer.name}</p>
                <p className="text-[var(--text-secondary)]">{transaction.customer.phone}</p>
              </div>
              <div>
                <span className="text-[var(--text-secondary)]">Kasir</span>
                <p className="font-medium text-[var(--text-primary)]">{transaction.kasir.username}</p>
              </div>
              {transaction.kurir && (
                <div>
                  <span className="text-[var(--text-secondary)]">Kurir</span>
                  <p className="font-medium text-[var(--text-primary)]">{transaction.kurir.username}</p>
                </div>
              )}
              {(user?.role === 'KEPALA_SHIFT' || user?.role === 'MANAGER' || user?.role === 'OWNER') && (
                <div className="pt-2">
                  <Button
                    variant="secondary"
                    size="small"
                    onClick={() => setShowAssignKurirModal(true)}
                    className="w-full"
                  >
                    {transaction.kurir ? 'Ubah Kurir' : 'Assign Kurir'}
                  </Button>
                </div>
              )}
              {transaction.paymentMethod && (
                <div>
                  <span className="text-[var(--text-secondary)]">Metode Pembayaran</span>
                  <p className="font-medium text-[var(--text-primary)]">{transaction.paymentMethod}</p>
                </div>
              )}
              {transaction.amountPaid && (
                <>
                  <div>
                    <span className="text-[var(--text-secondary)]">Jumlah Dibayar</span>
                    <p className="font-medium text-[var(--text-primary)]">Rp {transaction.amountPaid.toLocaleString('id-ID')}</p>
                  </div>
                  <div>
                    <span className="text-[var(--text-secondary)]">Kembalian</span>
                    <p className="font-medium text-[var(--text-primary)]">Rp {(transaction.change || 0).toLocaleString('id-ID')}</p>
                  </div>
                </>
              )}
            </div>
          </Card>
        </div>
      </div>

      {showPaymentModal && transaction && (
        <PaymentModal
          transactionId={transaction.id}
          totalAmount={transaction.totalAmount}
          onSuccess={fetchTransaction}
          onClose={() => setShowPaymentModal(false)}
        />
      )}

      {showAssignKurirModal && transaction && (
        <AssignKurirModal
          transactionId={transaction.id}
          currentKurirId={transaction.kurir?.username}
          onSuccess={fetchTransaction}
          onClose={() => setShowAssignKurirModal(false)}
        />
      )}
    </div>
  );
}
