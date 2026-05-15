'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

interface PaymentModalProps {
  transactionId: string;
  totalAmount: number;
  onSuccess: () => void;
  onClose: () => void;
}

export function PaymentModal({ transactionId, totalAmount, onSuccess, onClose }: PaymentModalProps) {
  const [paymentMethod, setPaymentMethod] = useState('TUNAI');
  const [amountPaid, setAmountPaid] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const change = parseFloat(amountPaid) - totalAmount;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const paid = parseFloat(amountPaid);
    if (paid < totalAmount) {
      setError('Jumlah pembayaran tidak mencukupi');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/transactions/${transactionId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentStatus: 'LUNAS',
          paymentMethod,
          amountPaid: paid,
        }),
      });

      if (response.ok) {
        onSuccess();
        onClose();
      } else {
        const data = await response.json();
        setError(data.error || 'Gagal memproses pembayaran');
      }
    } catch (err) {
      setError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-[var(--surface)] rounded-xl max-w-md w-full p-6">
        <h2 className="text-2xl font-bold text-[var(--text-primary)] mb-4" style={{ fontFamily: 'var(--font-display)' }}>
          Proses Pembayaran
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="p-4 bg-[var(--background)] rounded-lg">
            <div className="text-sm text-[var(--text-secondary)] mb-1">Total Tagihan</div>
            <div className="text-2xl font-bold text-[var(--text-primary)]">
              Rp {totalAmount.toLocaleString('id-ID')}
            </div>
          </div>

          <Select
            label="Metode Pembayaran"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            options={[
              { value: 'TUNAI', label: 'Tunai' },
              { value: 'TRANSFER', label: 'Transfer Bank' },
            ]}
          />

          <Input
            label="Jumlah Dibayar"
            type="number"
            value={amountPaid}
            onChange={(e) => setAmountPaid(e.target.value)}
            placeholder="0"
            required
          />

          {amountPaid && parseFloat(amountPaid) >= totalAmount && (
            <div className="p-4 bg-green-50 border border-[var(--success)] rounded-lg">
              <div className="text-sm text-[var(--text-secondary)] mb-1">Kembalian</div>
              <div className="text-2xl font-bold text-[var(--success)]">
                Rp {change.toLocaleString('id-ID')}
              </div>
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-50 border border-[var(--error)] rounded-md">
              <p className="text-sm text-[var(--error)]">{error}</p>
            </div>
          )}

          <div className="flex gap-3">
            <Button type="submit" variant="primary" className="flex-1" disabled={loading}>
              {loading ? 'Memproses...' : 'Konfirmasi Pembayaran'}
            </Button>
            <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
              Batal
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
