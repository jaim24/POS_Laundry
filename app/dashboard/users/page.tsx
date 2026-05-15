'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, UserCheck, UserX, Eye, EyeOff } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface User {
  id: string;
  username: string;
  role: string;
  isActive: boolean;
  branchId?: string | null;
  branch?: {
    name: string;
  } | null;
  createdAt: string;
}

interface Branch {
  id: string;
  name: string;
}

interface UserPayload {
  username: string;
  role: string;
  branchId: string | null;
  password?: string;
}

export default function UsersPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [users, setUsers] = useState<User[]>([]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    role: 'KASIR',
    branchId: '',
  });

  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users);
      }
    } catch (error) {
      console.error('Fetch users error:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchBranches = async () => {
    try {
      const response = await fetch('/api/branches');
      if (response.ok) {
        const data = await response.json();
        setBranches(data.branches);
      }
    } catch (error) {
      console.error('Fetch branches error:', error);
    }
  };

  useEffect(() => {
    if (user?.role !== 'OWNER') {
      router.push('/dashboard');
      return;
    }
    queueMicrotask(() => {
      void fetchUsers();
      void fetchBranches();
    });
  }, [user, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const url = editingUser ? `/api/users/${editingUser.id}` : '/api/users';
      const method = editingUser ? 'PUT' : 'POST';

      const payload: UserPayload = {
        username: formData.username,
        role: formData.role,
        branchId: formData.branchId || null,
      };

      if (!editingUser || formData.password) {
        payload.password = formData.password;
      }

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setShowForm(false);
        setEditingUser(null);
        setFormData({ username: '', password: '', role: 'KASIR', branchId: '' });
        fetchUsers();
      } else {
        const data = await response.json();
        alert(data.error || 'Gagal menyimpan user');
      }
    } catch (error) {
      console.error('Save user error:', error);
      alert('Terjadi kesalahan');
    }
  };

  const handleEdit = (user: User) => {
    setEditingUser(user);
    setFormData({
      username: user.username,
      password: '',
      role: user.role,
      branchId: user.branchId || '',
    });
    setShowForm(true);
  };

  const handleToggleActive = async (userId: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !isActive }),
      });

      if (response.ok) {
        fetchUsers();
      }
    } catch (error) {
      console.error('Toggle user error:', error);
    }
  };

  const handleDelete = async (userId: string) => {
    if (!confirm('Yakin ingin menghapus user ini?')) return;

    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        fetchUsers();
      } else {
        const data = await response.json();
        alert(data.error || 'Gagal menghapus user');
      }
    } catch (error) {
      console.error('Delete user error:', error);
      alert('Terjadi kesalahan');
    }
  };

  const getRoleBadge = (role: string) => {
    const colors: Record<string, string> = {
      OWNER: 'bg-purple-100 text-purple-700',
      MANAGER: 'bg-blue-100 text-blue-700',
      KEPALA_SHIFT: 'bg-indigo-100 text-indigo-700',
      KASIR: 'bg-green-100 text-green-700',
      KURIR: 'bg-amber-100 text-amber-700',
    };
    return colors[role] || 'bg-gray-100 text-gray-700';
  };

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      OWNER: 'Owner',
      MANAGER: 'Manager',
      KEPALA_SHIFT: 'Kepala Shift',
      KASIR: 'Kasir',
      KURIR: 'Kurir',
    };
    return labels[role] || role;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--primary)] mx-auto"></div>
          <p className="mt-4 text-[var(--text-secondary)]">Memuat data user...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight mb-1" style={{ fontFamily: 'var(--font-display)' }}>
            Manajemen User
          </h1>
          <p className="text-[var(--text-secondary)]">Kelola semua user dan karyawan</p>
        </div>
        <Button onClick={() => { setShowForm(true); setEditingUser(null); setFormData({ username: '', password: '', role: 'KASIR', branchId: '' }); }}>
          <Plus className="w-4 h-4 mr-2" />
          Tambah User
        </Button>
      </div>

      {showForm && (
        <Card className="p-6">
          <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">
            {editingUser ? 'Edit User' : 'Tambah User Baru'}
          </h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Username *"
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              placeholder="Masukkan username"
              required
            />

            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Password {editingUser ? '(Kosongkan jika tidak ingin mengubah)' : '*'}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full px-4 py-2 pr-10 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                  placeholder="Masukkan password"
                  required={!editingUser}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Role *
              </label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-4 py-2 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
                required
              >
                <option value="KASIR">Kasir</option>
                <option value="KURIR">Kurir</option>
                <option value="KEPALA_SHIFT">Kepala Shift</option>
                <option value="MANAGER">Manager</option>
                <option value="OWNER">Owner</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-[var(--text-primary)] mb-2">
                Cabang
              </label>
              <select
                value={formData.branchId}
                onChange={(e) => setFormData({ ...formData, branchId: e.target.value })}
                className="w-full px-4 py-2 border border-[var(--border-light)] rounded-lg focus:outline-none focus:ring-2 focus:ring-[var(--primary)]"
              >
                <option value="">-- Tidak Ada Cabang --</option>
                {branches.map((branch) => (
                  <option key={branch.id} value={branch.id}>
                    {branch.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-3">
              <Button type="submit">
                {editingUser ? 'Update' : 'Simpan'}
              </Button>
              <Button type="button" variant="ghost" onClick={() => { setShowForm(false); setEditingUser(null); }}>
                Batal
              </Button>
            </div>
          </form>
        </Card>
      )}

      <Card className="p-6">
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full">
            <thead className="bg-[var(--background)]">
              <tr>
                <th className="text-left p-3 text-sm font-medium text-[var(--text-secondary)]">Username</th>
                <th className="text-left p-3 text-sm font-medium text-[var(--text-secondary)]">Role</th>
                <th className="text-left p-3 text-sm font-medium text-[var(--text-secondary)]">Cabang</th>
                <th className="text-center p-3 text-sm font-medium text-[var(--text-secondary)]">Status</th>
                <th className="text-center p-3 text-sm font-medium text-[var(--text-secondary)]">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-[var(--border-light)] hover:bg-[var(--background)]">
                  <td className="p-3">
                    <div className="font-medium text-[var(--text-primary)]">{u.username}</div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {new Date(u.createdAt).toLocaleDateString('id-ID')}
                    </div>
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getRoleBadge(u.role)}`}>
                      {getRoleLabel(u.role)}
                    </span>
                  </td>
                  <td className="p-3 text-sm text-[var(--text-secondary)]">
                    {u.branch?.name || '-'}
                  </td>
                  <td className="p-3 text-center">
                    {u.isActive ? (
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full inline-flex items-center gap-1">
                        <UserCheck className="w-3 h-3" />
                        Aktif
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full inline-flex items-center gap-1">
                        <UserX className="w-3 h-3" />
                        Nonaktif
                      </span>
                    )}
                  </td>
                  <td className="p-3">
                    <div className="flex items-center justify-center gap-2">
                      <Button variant="ghost" size="small" onClick={() => handleEdit(u)}>
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="small"
                        onClick={() => handleToggleActive(u.id, u.isActive)}
                      >
                        {u.isActive ? <UserX className="w-4 h-4" /> : <UserCheck className="w-4 h-4" />}
                      </Button>
                      {u.id !== user?.id && (
                        <Button
                          variant="ghost"
                          size="small"
                          onClick={() => handleDelete(u.id)}
                          className="text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-3">
          {users.map((u) => (
            <Card key={u.id} className="p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <div className="font-bold text-[var(--text-primary)] mb-1">{u.username}</div>
                  <div className="text-xs text-[var(--text-secondary)] mb-2">
                    {new Date(u.createdAt).toLocaleDateString('id-ID')}
                  </div>
                  <div className="flex gap-2 mb-2">
                    <span className={`px-2 py-1 text-xs font-medium rounded-full ${getRoleBadge(u.role)}`}>
                      {getRoleLabel(u.role)}
                    </span>
                    {u.isActive ? (
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full inline-flex items-center gap-1">
                        <UserCheck className="w-3 h-3" />
                        Aktif
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded-full inline-flex items-center gap-1">
                        <UserX className="w-3 h-3" />
                        Nonaktif
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-[var(--text-secondary)]">
                    Cabang: {u.branch?.name || '-'}
                  </div>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="secondary" size="small" onClick={() => handleEdit(u)} className="flex-1">
                  <Edit className="w-4 h-4 mr-1" />
                  Edit
                </Button>
                <Button
                  variant="secondary"
                  size="small"
                  onClick={() => handleToggleActive(u.id, u.isActive)}
                  className="flex-1"
                >
                  {u.isActive ? <UserX className="w-4 h-4 mr-1" /> : <UserCheck className="w-4 h-4 mr-1" />}
                  {u.isActive ? 'Nonaktifkan' : 'Aktifkan'}
                </Button>
                {u.id !== user?.id && (
                  <Button
                    variant="secondary"
                    size="small"
                    onClick={() => handleDelete(u.id)}
                    className="text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </Card>
          ))}
        </div>
      </Card>
    </div>
  );
}
