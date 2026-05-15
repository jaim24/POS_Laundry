'use client';

import { useAuth } from '@/contexts/AuthContext';
 import { Card } from '@/components/ui/Card';
 import { Button } from '@/components/ui/Button';
 import { useCallback, useEffect, useState } from 'react';
 import { Plus, Edit, MapPin, Phone, CheckCircle, XCircle } from 'lucide-react';
 import { useRouter } from 'next/navigation';

interface Branch {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  isActive: boolean;
  createdAt: string;
  _count?: {
    users: number;
    transactions: number;
  };
}

export default function BranchesPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    phone: '',
  });

  const fetchBranches = useCallback(async () => {
    try {
      const response = await fetch('/api/branches');
      if (response.ok) {
        const data = await response.json();
        setBranches(data.branches);
      }
    } catch (error) {
      console.error('Fetch branches error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user?.role !== 'OWNER') {
      router.push('/dashboard');
      return;
    }
    queueMicrotask(() => void fetchBranches());
  }, [user, router, fetchBranches]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingBranch ? `/api/branches/${editingBranch.id}` : '/api/branches';
      const method = editingBranch ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        setShowForm(false);
        setEditingBranch(null);
        setFormData({ name: '', address: '', phone: '' });
        fetchBranches();
      }
    } catch (error) {
      console.error('Save branch error:', error);
    }
  };

  const handleEdit = (branch: Branch) => {
    setEditingBranch(branch);
    setFormData({
      name: branch.name,
      address: branch.address || '',
      phone: branch.phone || '',
    });
    setShowForm(true);
  };

  const handleToggleActive = async (branchId: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/branches/${branchId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !isActive }),
      });

      if (response.ok) {
        fetchBranches();
      }
    } catch (error) {
      console.error('Toggle branch error:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--primary)] mx-auto"></div>
          <p className="mt-4 text-[var(--text-secondary)]">Memuat data cabang...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight mb-1" style={{ fontFamily: 'var(--font-display)' }}>
            Manajemen Cabang
          </h1>
          <p className="text-[var(--text-secondary)]">Kelola semua cabang laundry Anda</p>
        </div>
        <Button onClick={() => { setShowForm(true); setEditingBranch(null); setFormData({ name: '', address: '', phone: '' }); }}>
          <Plus className="w-4 h-4 mr-2" />
          Tambah Cabang
        </Button>
      </div>

      {showForm && (
        <Card className="p-6">
          <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">
            {editingBranch ? 'Edit Cabang' : 'Tambah Cabang Baru'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Nama Cabang *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Alamat
              </label>
              <textarea
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                className="w-full px-4 py-2 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Nomor Telepon
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-4 py-2 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              />
            </div>
            <div className="flex gap-3">
              <Button type="submit">
                {editingBranch ? 'Update' : 'Simpan'}
              </Button>
              <Button type="button" variant="ghost" onClick={() => { setShowForm(false); setEditingBranch(null); }}>
                Batal
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {branches.map((branch) => (
          <Card key={branch.id} className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex-1">
                <h3 className="text-lg font-bold text-[var(--text-primary)] mb-1">{branch.name}</h3>
                <div className="flex items-center gap-2 mb-2">
                  {branch.isActive ? (
                    <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      Aktif
                    </span>
                  ) : (
                    <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full flex items-center gap-1">
                      <XCircle className="w-3 h-3" />
                      Nonaktif
                    </span>
                  )}
                </div>
              </div>
            </div>

            {branch.address && (
              <div className="flex items-start gap-2 text-sm text-[var(--text-secondary)] mb-2">
                <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{branch.address}</span>
              </div>
            )}

            {branch.phone && (
              <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)] mb-4">
                <Phone className="w-4 h-4" />
                <span>{branch.phone}</span>
              </div>
            )}

            <div className="border-t border-[var(--border-light)] pt-4 mb-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-[var(--text-secondary)]">Karyawan</div>
                  <div className="font-bold text-[var(--text-primary)]">{branch._count?.users || 0}</div>
                </div>
                <div>
                  <div className="text-[var(--text-secondary)]">Transaksi</div>
                  <div className="font-bold text-[var(--text-primary)]">{branch._count?.transactions || 0}</div>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button variant="ghost" size="small" onClick={() => handleEdit(branch)} className="flex-1">
                <Edit className="w-4 h-4 mr-1" />
                Edit
              </Button>
              <Button
                variant="ghost"
                size="small"
                onClick={() => handleToggleActive(branch.id, branch.isActive)}
                className="flex-1"
              >
                {branch.isActive ? 'Nonaktifkan' : 'Aktifkan'}
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {branches.length === 0 && (
        <Card className="p-8 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
            <MapPin className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Belum Ada Cabang</h3>
          <p className="text-[var(--text-secondary)] mb-4">Mulai dengan menambahkan cabang pertama Anda</p>
          <Button onClick={() => setShowForm(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Tambah Cabang
          </Button>
        </Card>
      )}
    </div>
  );
}
