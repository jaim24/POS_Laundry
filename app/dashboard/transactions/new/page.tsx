'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Card } from '@/components/ui/Card';

interface Service {
  id: string;
  name: string;
  unit: string;
  price: number;
}

interface TransactionItem {
  serviceId: string;
  serviceName: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export default function NewTransactionPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [services, setServices] = useState<Service[]>([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [items, setItems] = useState<TransactionItem[]>([]);
  const [selectedService, setSelectedService] = useState('');
  const [quantity, setQuantity] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchServices = async () => {
    try {
      const response = await fetch('/api/services');
      const data = await response.json();
      setServices(data.services);
    } catch (error) {
      console.error('Fetch services error:', error);
    }
  };

  useEffect(() => {
    queueMicrotask(() => void fetchServices());
  }, []);

  const handlePhoneChange = async (phone: string) => {
    setCustomerPhone(phone);
    if (phone.length >= 10) {
      try {
        const response = await fetch(`/api/customers?phone=${phone}`);
        const data = await response.json();
        if (data.customer) {
          setCustomerName(data.customer.name);
        }
      } catch (error) {
        console.error('Fetch customer error:', error);
      }
    }
  };

  const addItem = () => {
    if (!selectedService || !quantity) {
      setError('Pilih layanan dan masukkan jumlah');
      return;
    }

    const service = services.find((s) => s.id === selectedService);
    if (!service) return;

    const qty = parseFloat(quantity);
    if (qty <= 0) {
      setError('Jumlah harus lebih dari 0');
      return;
    }

    const newItem: TransactionItem = {
      serviceId: service.id,
      serviceName: service.name,
      quantity: qty,
      unitPrice: service.price,
      subtotal: qty * service.price,
    };

    setItems([...items, newItem]);
    setSelectedService('');
    setQuantity('');
    setError('');
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);

  const handleSubmit = async () => {
    if (!customerName || !customerPhone) {
      setError('Nama dan nomor telepon pelanggan harus diisi');
      return;
    }

    if (items.length === 0) {
      setError('Transaksi harus memiliki minimal satu item layanan');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Create or get customer
      const customerResponse = await fetch('/api/customers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: customerName, phone: customerPhone }),
      });

      const customerData = await customerResponse.json();

      // Create transaction
      const transactionResponse = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerId: customerData.customer.id,
          kasirId: user?.id,
          items,
        }),
      });

      if (!transactionResponse.ok) {
        const errorData = await transactionResponse.json();
        setError(errorData.error || 'Gagal membuat transaksi');
        setLoading(false);
        return;
      }

      const transactionData = await transactionResponse.json();
      router.push(`/dashboard/transactions/${transactionData.transaction.id}`);
    } catch (err) {
      setError('Terjadi kesalahan. Silakan coba lagi.');
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2" style={{ fontFamily: 'var(--font-display)' }}>
          Transaksi Baru
        </h1>
        <p className="text-[var(--text-secondary)]">Buat pesanan laundry baru</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              Data Pelanggan
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Nomor Telepon"
                type="tel"
                value={customerPhone}
                onChange={(e) => handlePhoneChange(e.target.value)}
                placeholder="08xxxxxxxxxx"
                required
              />
              <Input
                label="Nama Pelanggan"
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Nama pelanggan"
                required
              />
            </div>
          </Card>

          <Card className="p-6">
            <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              Item Layanan
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
              <Select
                label="Layanan"
                value={selectedService}
                onChange={(e) => setSelectedService(e.target.value)}
                options={[
                  { value: '', label: 'Pilih layanan' },
                  ...services.map((s) => ({
                    value: s.id,
                    label: `${s.name} - Rp ${s.price.toLocaleString('id-ID')}/${s.unit}`,
                  })),
                ]}
              />
              <Input
                label="Jumlah"
                type="number"
                step="0.1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="0"
              />
              <div className="flex items-end">
                <Button onClick={addItem} className="w-full">
                  Tambah
                </Button>
              </div>
            </div>

            {items.length > 0 && (
              <>
                {/* Desktop Table */}
                <div className="hidden md:block border border-[var(--border)] rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-[var(--background)]">
                      <tr>
                        <th className="text-left p-3 text-sm font-medium text-[var(--text-secondary)]">Layanan</th>
                        <th className="text-right p-3 text-sm font-medium text-[var(--text-secondary)]">Jumlah</th>
                        <th className="text-right p-3 text-sm font-medium text-[var(--text-secondary)]">Harga</th>
                        <th className="text-right p-3 text-sm font-medium text-[var(--text-secondary)]">Subtotal</th>
                        <th className="w-16"></th>
                      </tr>
                    </thead>
                    <tbody>
                      {items.map((item, index) => (
                        <tr key={index} className="border-t border-[var(--border)]">
                          <td className="p-3 text-sm text-[var(--text-primary)]">{item.serviceName}</td>
                          <td className="p-3 text-sm text-right text-[var(--text-primary)]">{item.quantity}</td>
                          <td className="p-3 text-sm text-right text-[var(--text-primary)]">Rp {item.unitPrice.toLocaleString('id-ID')}</td>
                          <td className="p-3 text-sm text-right font-medium text-[var(--text-primary)]">Rp {item.subtotal.toLocaleString('id-ID')}</td>
                          <td className="p-3 text-right">
                            <Button
                              variant="destructive"
                              size="small"
                              onClick={() => removeItem(index)}
                            >
                              Hapus
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile List */}
                <div className="md:hidden space-y-3">
                  {items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-[var(--background)] rounded-lg border border-[var(--border)]">
                      <div className="flex-1">
                        <div className="text-sm font-medium text-[var(--text-primary)]">{item.serviceName}</div>
                        <div className="text-xs text-[var(--text-secondary)]">{item.quantity}</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium text-[var(--text-primary)]">Rp {item.subtotal.toLocaleString('id-ID')}</div>
                        <div className="text-xs text-[var(--text-secondary)]">Rp {item.unitPrice.toLocaleString('id-ID')}/unit</div>
                      </div>
                      <Button
                        variant="destructive"
                        size="small"
                        onClick={() => removeItem(index)}
                        className="ml-2"
                      >
                        Hapus
                      </Button>
                    </div>
                  ))}
                </div>
              </>
            )}
          </Card>
        </div>

        <div>
          <Card className="p-6 sticky top-20">
            <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4" style={{ fontFamily: 'var(--font-display)' }}>
              Ringkasan
            </h2>
            <div className="space-y-3 mb-6">
              <div className="flex justify-between text-sm">
                <span className="text-[var(--text-secondary)]">Total Item</span>
                <span className="font-medium">{items.length}</span>
              </div>
              <div className="border-t border-[var(--border)] pt-3">
                <div className="flex justify-between">
                  <span className="font-bold text-lg">Total</span>
                  <span className="font-bold text-lg text-[var(--primary)]">
                    Rp {totalAmount.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-[var(--error)] rounded-md">
                <p className="text-sm text-[var(--error)]">{error}</p>
              </div>
            )}

            <div className="space-y-3">
              <Button
                variant="primary"
                className="w-full"
                onClick={handleSubmit}
                disabled={loading || items.length === 0}
              >
                {loading ? 'Memproses...' : 'Simpan Transaksi'}
              </Button>
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => router.back()}
                disabled={loading}
              >
                Batal
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
