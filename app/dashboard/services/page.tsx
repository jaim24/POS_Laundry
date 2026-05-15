'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';

interface Service {
  id: string;
  name: string;
  unit: string;
  price: number;
  isActive: boolean;
  createdAt: string;
}

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    name: '',
    unit: 'kg',
    price: '',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      const response = await fetch('/api/services');
      const data = await response.json();
      setServices(data.services);
    } catch (error) {
      console.error('Fetch services error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const price = parseFloat(formData.price);
    if (price <= 0) {
      setError('Harga harus lebih dari 0');
      return;
    }

    try {
      const response = await fetch('/api/services', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          unit: formData.unit,
          price,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Gagal menambahkan layanan');
        return;
      }

      setFormData({ name: '', unit: 'kg', price: '' });
      setShowForm(false);
      fetchServices();
    } catch (err) {
      setError('Terjadi kesalahan. Silakan coba lagi.');
    }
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
            Manajemen Layanan
          </h1>
          <p className="text-[var(--text-secondary)]">Kelola layanan laundry dan harga</p>
        </div>
        <Button variant="primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Batal' : 'Tambah Layanan'}
        </Button>
      </div>

      {showForm && (
        <Card className="p-6">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4" style={{ fontFamily: 'var(--font-display)' }}>
            Tambah Layanan Baru
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                label="Nama Layanan"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="Contoh: Cuci Kering"
                required
              />
              <Select
                label="Satuan"
                value={formData.unit}
                onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                options={[
                  { value: 'kg', label: 'Kilogram (kg)' },
                  { value: 'item', label: 'Item' },
                  { value: 'set', label: 'Set' },
                ]}
              />
              <Input
                label="Harga"
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                placeholder="0"
                required
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 border border-[var(--error)] rounded-md">
                <p className="text-sm text-[var(--error)]">{error}</p>
              </div>
            )}

            <Button type="submit" variant="primary">
              Simpan Layanan
            </Button>
          </form>
        </Card>
      )}

      <Card className="p-6">
        {services.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-[var(--text-secondary)]">Belum ada layanan</p>
          </div>
        ) : (
          <div className="border border-[var(--border)] rounded-lg overflow-hidden">
            <table className="w-full">
              <thead className="bg-[var(--background)]">
                <tr>
                  <th className="text-left p-3 text-sm font-medium text-[var(--text-secondary)]">Nama Layanan</th>
                  <th className="text-left p-3 text-sm font-medium text-[var(--text-secondary)]">Satuan</th>
                  <th className="text-right p-3 text-sm font-medium text-[var(--text-secondary)]">Harga</th>
                  <th className="text-center p-3 text-sm font-medium text-[var(--text-secondary)]">Status</th>
                  <th className="text-left p-3 text-sm font-medium text-[var(--text-secondary)]">Dibuat</th>
                </tr>
              </thead>
              <tbody>
                {services.map((service) => (
                  <tr key={service.id} className="border-t border-[var(--border)]">
                    <td className="p-3 text-sm font-medium">{service.name}</td>
                    <td className="p-3 text-sm">{service.unit}</td>
                    <td className="p-3 text-sm text-right font-medium">
                      Rp {service.price.toLocaleString('id-ID')}
                    </td>
                    <td className="p-3 text-center">
                      <Badge variant={service.isActive ? 'success' : 'default'}>
                        {service.isActive ? 'Aktif' : 'Nonaktif'}
                      </Badge>
                    </td>
                    <td className="p-3 text-sm text-[var(--text-secondary)]">
                      {new Date(service.createdAt).toLocaleDateString('id-ID')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
