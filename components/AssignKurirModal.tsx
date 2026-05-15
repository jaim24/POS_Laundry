'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { X } from 'lucide-react';

interface Kurir {
  id: string;
  username: string;
}

interface AssignKurirModalProps {
  transactionId: string;
  currentKurirId?: string | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function AssignKurirModal({ transactionId, currentKurirId, onClose, onSuccess }: AssignKurirModalProps) {
  const [kurir, setKurir] = useState<Kurir[]>([]);
  const [selectedKurirId, setSelectedKurirId] = useState(currentKurirId || '');
  const [deliveryStatus, setDeliveryStatus] = useState('MENUNGGU_PICKUP');
  const [loading, setLoading] = useState(false);

  const fetchKurir = async () => {
    try {
      const response = await fetch('/api/users/kurir');
      if (response.ok) {
        const data = await response.json();
        setKurir(data.kurir);
      }
    } catch (error) {
      console.error('Fetch kurir error:', error);
    }
  };

  useEffect(() => {
    queueMicrotask(() => void fetchKurir());
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedKurirId) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/transactions/${transactionId}/assign-kurir`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kurirId: selectedKurirId, deliveryStatus }),
      });

      if (response.ok) {
        onSuccess();
        onClose();
      } else {
        const data = await response.json();
        alert(data.error || 'Gagal assign kurir');
      }
    } catch (error) {
      console.error('Assign kurir error:', error);
      alert('Terjadi kesalahan');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-[var(--surface)] rounded-xl shadow-xl max-w-md w-full p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold text-[var(--text-primary)]">Assign Kurir</h2>
          <button onClick={onClose} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Pilih Kurir *
            </label>
            <select
              value={selectedKurirId}
              onChange={(e) => setSelectedKurirId(e.target.value)}
              className="w-full px-4 py-2 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] bg-[var(--background)] text-[var(--text-primary)]"
              required
            >
              <option value="">-- Pilih Kurir --</option>
              {kurir.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.username}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
              Status Pengiriman *
            </label>
            <select
              value={deliveryStatus}
              onChange={(e) => setDeliveryStatus(e.target.value)}
              className="w-full px-4 py-2 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)] bg-[var(--background)] text-[var(--text-primary)]"
              required
            >
              <option value="MENUNGGU_PICKUP">Menunggu Pickup</option>
              <option value="DI_PICKUP">Di Pickup</option>
              <option value="DIKIRIM">Dikirim</option>
              <option value="TERKIRIM">Terkirim</option>
            </select>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <Button type="submit" disabled={loading || !selectedKurirId} className="flex-1">
              {loading ? 'Menyimpan...' : 'Assign Kurir'}
            </Button>
            <Button type="button" variant="ghost" onClick={onClose} disabled={loading} className="flex-1 sm:flex-none">
              Batal
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
