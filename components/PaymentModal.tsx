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

  const parseAmount = (value: string) => {
    return parseFloat(value.replace(/[^0-9]/g, '')) || 0;
  };

  const formatCurrency = (value: string) => {
    const number = parseAmount(value);
    if (number === 0) return '';
    return number.toLocaleString('id-ID');
  };

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const formatted = formatCurrency(value);
    setAmountPaid(formatted);
  };

  const setQuickAmount = (amount: number) => {
    setAmountPaid(amount.toLocaleString('id-ID'));
  };

  const change = parseAmount(amountPaid) - totalAmount;

  const quickAmounts = [10000, 20000, 50000, 100000];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const paid = parseAmount(amountPaid);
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

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Nominal Cepat
            </label>
            <div className="grid grid-cols-4 gap-2 mb-3">
              {quickAmounts.map((amount) => (
                <Button
                  key={amount}
                  type="button"
                  variant="secondary"
                  size="small"
                  onClick={() => setQuickAmount(amount)}
                >
                  {(amount / 1000)}k
                </Button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Jumlah Dibayar
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]">
                Rp
              </span>
              <input
                type="text"
                value={amountPaid}
                onChange={handleAmountChange}
                placeholder="0"
                required
                className="w-full pl-10 pr-4 py-2 border border-[var(--border)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] bg-[var(--background)] text-[var(--text-primary)]"
              />
            </div>
          </div>

          {amountPaid && parseAmount(amountPaid) >= totalAmount && (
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

          <div className="flex flex-col sm:flex-row gap-3">
            <Button type="submit" variant="primary" className="flex-1" disabled={loading}>
              {loading ? 'Memproses...' : 'Konfirmasi Pembayaran'}
            </Button>
            <Button type="button" variant="secondary" onClick={onClose} disabled={loading} className="flex-1 sm:flex-none">
              Batal
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
