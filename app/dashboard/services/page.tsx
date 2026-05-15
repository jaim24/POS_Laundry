'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Pencil, Trash2 } from 'lucide-react';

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
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    unit: 'kg',
    price: '',
  });
  const [error, setError] = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);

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

  useEffect(() => {
    queueMicrotask(() => void fetchServices());
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const price = parseFloat(formData.price);
    if (price <= 0) {
      setError('Harga harus lebih dari 0');
      return;
    }

    try {
      const url = editingId ? `/api/services/${editingId}` : '/api/services';
      const method = editingId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          unit: formData.unit,
          price,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || `Gagal ${editingId ? 'mengupdate' : 'menambahkan'} layanan`);
        return;
      }

      setFormData({ name: '', unit: 'kg', price: '' });
      setShowForm(false);
      setEditingId(null);
      fetchServices();
    } catch (err) {
      setError('Terjadi kesalahan. Silakan coba lagi.');
    }
  };

  const handleEdit = (service: Service) => {
    setFormData({
      name: service.name,
      unit: service.unit,
      price: service.price.toString(),
    });
    setEditingId(service.id);
    setShowForm(true);
    setError('');
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Apakah Anda yakin ingin menghapus layanan ini?')) {
      return;
    }

    setDeleting(id);
    try {
      const response = await fetch(`/api/services/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchServices();
      } else {
        const data = await response.json();
        alert(data.error || 'Gagal menghapus layanan');
      }
    } catch (error) {
      console.error('Delete service error:', error);
      alert('Terjadi kesalahan');
    } finally {
      setDeleting(null);
    }
  };

  const handleCancelEdit = () => {
    setFormData({ name: '', unit: 'kg', price: '' });
    setEditingId(null);
    setShowForm(false);
    setError('');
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
        <Button variant="primary" onClick={() => {
          if (showForm && !editingId) {
            handleCancelEdit();
          } else {
            setShowForm(!showForm);
          }
        }}>
          {showForm ? 'Batal' : 'Tambah Layanan'}
        </Button>
      </div>

      {showForm && (
        <Card className="p-6">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-4" style={{ fontFamily: 'var(--font-display)' }}>
            {editingId ? 'Edit Layanan' : 'Tambah Layanan Baru'}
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

            <div className="flex gap-3">
              <Button type="submit" variant="primary">
                {editingId ? 'Update Layanan' : 'Simpan Layanan'}
              </Button>
              {editingId && (
                <Button type="button" variant="secondary" onClick={handleCancelEdit}>
                  Batal Edit
                </Button>
              )}
            </div>
          </form>
        </Card>
      )}

      <Card className="p-6">
        {services.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-[var(--text-secondary)]">Belum ada layanan</p>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block border border-[var(--border)] rounded-lg overflow-hidden">
              <table className="w-full">
                <thead className="bg-[var(--background)]">
                  <tr>
                    <th className="text-left p-3 text-sm font-medium text-[var(--text-secondary)]">Nama Layanan</th>
                    <th className="text-left p-3 text-sm font-medium text-[var(--text-secondary)]">Satuan</th>
                    <th className="text-right p-3 text-sm font-medium text-[var(--text-secondary)]">Harga</th>
                    <th className="text-center p-3 text-sm font-medium text-[var(--text-secondary)]">Status</th>
                    <th className="text-left p-3 text-sm font-medium text-[var(--text-secondary)]">Dibuat</th>
                    <th className="text-center p-3 text-sm font-medium text-[var(--text-secondary)]">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {services.map((service) => (
                    <tr key={service.id} className="border-t border-[var(--border)]">
                      <td className="p-3 text-sm font-medium text-[var(--text-primary)]">{service.name}</td>
                      <td className="p-3 text-sm text-[var(--text-primary)]">{service.unit}</td>
                      <td className="p-3 text-sm text-right font-medium text-[var(--text-primary)]">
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
                      <td className="p-3 text-center">
                        <div className="flex gap-2 justify-center">
                          <Button
                            size="small"
                            variant="secondary"
                            onClick={() => handleEdit(service)}
                            className="flex items-center gap-1"
                          >
                            <Pencil className="w-4 h-4" />
                            Edit
                          </Button>
                          <Button
                            size="small"
                            variant="secondary"
                            onClick={() => handleDelete(service.id)}
                            disabled={deleting === service.id}
                            className="flex items-center gap-1 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                            {deleting === service.id ? 'Hapus...' : 'Hapus'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-3">
              {services.map((service) => (
                <Card key={service.id} className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <div className="font-bold text-[var(--text-primary)] mb-1">{service.name}</div>
                      <div className="text-sm text-[var(--text-secondary)] mb-2">
                        Satuan: {service.unit}
                      </div>
                      <div className="font-bold text-lg text-[var(--text-primary)] mb-2">
                        Rp {service.price.toLocaleString('id-ID')}
                      </div>
                      <div className="flex gap-2 items-center">
                        <Badge variant={service.isActive ? 'success' : 'default'}>
                          {service.isActive ? 'Aktif' : 'Nonaktif'}
                        </Badge>
                        <span className="text-xs text-[var(--text-secondary)]">
                          {new Date(service.createdAt).toLocaleDateString('id-ID')}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="small"
                      variant="secondary"
                      onClick={() => handleEdit(service)}
                      className="flex-1 flex items-center justify-center gap-1"
                    >
                      <Pencil className="w-4 h-4" />
                      Edit
                    </Button>
                    <Button
                      size="small"
                      variant="secondary"
                      onClick={() => handleDelete(service.id)}
                      disabled={deleting === service.id}
                      className="flex-1 flex items-center justify-center gap-1 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="w-4 h-4" />
                      {deleting === service.id ? 'Hapus...' : 'Hapus'}
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}
      </Card>
    </div>
  );
}
