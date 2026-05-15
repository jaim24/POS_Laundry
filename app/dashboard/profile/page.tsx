'use client';

import { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { User, Lock, Camera } from 'lucide-react';

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [profileData, setProfileData] = useState({
    displayName: '',
    username: '',
  });

  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      queueMicrotask(() => {
        setProfileData({
          displayName: user.displayName || user.username,
          username: user.username,
        });
        if (user.photoUrl) {
          setPhotoPreview(user.photoUrl);
        }
      });
    }
  }, [user]);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await fetch('/api/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: profileData.displayName,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Gagal mengupdate profil');
        return;
      }

      setSuccess('Profil berhasil diupdate');
      refreshUser();
    } catch (err) {
      setError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      setError('Password baru tidak cocok');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      setError('Password minimal 6 karakter');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/profile/password', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Gagal mengubah password');
        return;
      }

      setSuccess('Password berhasil diubah');
      setPasswordData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (err) {
      setError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('File harus berupa gambar');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError('Ukuran file maksimal 2MB');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('photo', file);

      const response = await fetch('/api/profile/photo', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || 'Gagal mengupload foto');
        return;
      }

      setPhotoPreview(data.photoUrl);
      setSuccess('Foto profil berhasil diupdate');
      refreshUser();
    } catch (err) {
      setError('Terjadi kesalahan. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-3xl font-bold text-[var(--text-primary)] mb-2" style={{ fontFamily: 'var(--font-display)' }}>
          Pengaturan Profil
        </h1>
        <p className="text-[var(--text-secondary)]">Kelola informasi profil dan keamanan akun Anda</p>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-[var(--error)] rounded-lg">
          <p className="text-sm text-[var(--error)]">{error}</p>
        </div>
      )}

      {success && (
        <div className="p-4 bg-green-50 border border-[var(--success)] rounded-lg">
          <p className="text-sm text-[var(--success)]">{success}</p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Foto Profil */}
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-full bg-[var(--primary)] text-white flex items-center justify-center">
              <Camera className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
              Foto Profil
            </h2>
          </div>

          <div className="flex flex-col items-center">
            <div className="relative mb-4">
              <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-[var(--primary)] text-white flex items-center justify-center text-3xl sm:text-4xl font-bold overflow-hidden">
                {photoPreview ? (
                  <img src={photoPreview} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  user?.displayName?.charAt(0).toUpperCase() || user?.username?.charAt(0).toUpperCase()
                )}
              </div>
              <label className="absolute bottom-0 right-0 w-8 h-8 sm:w-10 sm:h-10 bg-[var(--primary)] rounded-full flex items-center justify-center cursor-pointer hover:bg-[var(--primary-hover)] transition-colors">
                <Camera className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoUpload}
                  className="hidden"
                  disabled={loading}
                />
              </label>
            </div>
            <p className="text-sm text-[var(--text-secondary)] text-center">
              Klik ikon kamera untuk mengubah foto
            </p>
            <p className="text-xs text-[var(--text-secondary)] text-center mt-1">
              Maksimal 2MB (JPG, PNG)
            </p>
          </div>
        </Card>

        {/* Informasi Profil */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-[var(--primary)] text-white flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <h2 className="text-lg font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
              Informasi Profil
            </h2>
          </div>

          <form onSubmit={handleProfileUpdate} className="space-y-4">
            <Input
              label="Nama Tampilan"
              type="text"
              value={profileData.displayName}
              onChange={(e) => setProfileData({ ...profileData, displayName: e.target.value })}
              placeholder="Masukkan nama Anda"
              required
            />

            <Input
              label="Username"
              type="text"
              value={profileData.username}
              disabled
              className="bg-[var(--neutral-light)] cursor-not-allowed"
            />

            <div className="pt-2">
              <Button type="submit" disabled={loading} className="w-full sm:w-auto">
                {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
              </Button>
            </div>
          </form>
        </Card>
      </div>

      {/* Ubah Password */}
      <Card className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-full bg-[var(--primary)] text-white flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h2 className="text-lg font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
            Ubah Password
          </h2>
        </div>

        <form onSubmit={handlePasswordUpdate} className="space-y-4 max-w-full lg:max-w-md">
          <Input
            label="Password Saat Ini"
            type="password"
            value={passwordData.currentPassword}
            onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
            placeholder="Masukkan password saat ini"
            required
          />

          <Input
            label="Password Baru"
            type="password"
            value={passwordData.newPassword}
            onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
            placeholder="Masukkan password baru"
            required
          />

          <Input
            label="Konfirmasi Password Baru"
            type="password"
            value={passwordData.confirmPassword}
            onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
            placeholder="Konfirmasi password baru"
            required
          />

          <div className="pt-2">
            <Button type="submit" disabled={loading} className="w-full sm:w-auto">
              {loading ? 'Mengubah...' : 'Ubah Password'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
