'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useEffect, useState } from 'react';
import { Clock, DollarSign, CheckCircle, XCircle, Calendar } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface Shift {
  id: string;
  openedAt: string;
  closedAt?: string;
  startBalance: number;
  endBalance?: number;
  status: 'OPEN' | 'CLOSED';
  openedBy: {
    username: string;
  };
  closedBy?: {
    username: string;
  };
}

export default function ShiftPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [currentShift, setCurrentShift] = useState<Shift | null>(null);
  const [shifts, setShifts] = useState<Shift[]>([]);
  const [loading, setLoading] = useState(true);
  const [showOpenForm, setShowOpenForm] = useState(false);
  const [showCloseForm, setShowCloseForm] = useState(false);
  const [startBalance, setStartBalance] = useState('');
  const [endBalance, setEndBalance] = useState('');

  const fetchShifts = async () => {
    try {
      const response = await fetch('/api/shifts');
      if (response.ok) {
        const data = await response.json();
        setCurrentShift(data.currentShift);
        setShifts(data.shifts);
      }
    } catch (error) {
      console.error('Fetch shifts error:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role !== 'KEPALA_SHIFT' && user?.role !== 'MANAGER' && user?.role !== 'OWNER') {
      router.push('/dashboard');
      return;
    }
    queueMicrotask(() => void fetchShifts());
  }, [user, router]);

  const currentShiftDurationHours = currentShift
    ? Math.floor((new Date().getTime() - new Date(currentShift.openedAt).getTime()) / (1000 * 60 * 60))
    : 0;

  const handleOpenShift = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/shifts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ startBalance: parseFloat(startBalance) }),
      });

      if (response.ok) {
        setShowOpenForm(false);
        setStartBalance('');
        fetchShifts();
      }
    } catch (error) {
      console.error('Open shift error:', error);
    }
  };

  const handleCloseShift = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentShift) return;

    try {
      const response = await fetch(`/api/shifts/${currentShift.id}/close`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ endBalance: parseFloat(endBalance) }),
      });

      if (response.ok) {
        setShowCloseForm(false);
        setEndBalance('');
        fetchShifts();
      }
    } catch (error) {
      console.error('Close shift error:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--primary)] mx-auto"></div>
          <p className="mt-4 text-[var(--text-secondary)]">Memuat data shift...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight mb-1" style={{ fontFamily: 'var(--font-display)' }}>
          Manajemen Shift
        </h1>
        <p className="text-[var(--text-secondary)]">Kelola shift kerja dan rekap kas harian</p>
      </div>

      {/* Current Shift Status */}
      {currentShift ? (
        <Card className="p-6 bg-gradient-to-br from-indigo-50 to-white border-indigo-200">
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-medium rounded-full flex items-center gap-1">
                  <CheckCircle className="w-4 h-4" />
                  Shift Aktif
                </span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-[var(--text-primary)]">
                Shift dibuka oleh {currentShift.openedBy.username}
              </h2>
              <p className="text-sm text-[var(--text-secondary)] mt-1">
                {new Date(currentShift.openedAt).toLocaleString('id-ID', {
                  dateStyle: 'full',
                  timeStyle: 'short',
                })}
              </p>
            </div>
            <Button variant="primary" onClick={() => setShowCloseForm(true)} className="w-full sm:w-auto">
              <XCircle className="w-4 h-4 mr-2" />
              Tutup Shift
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
            <div className="bg-white p-4 rounded-lg border border-[var(--border-light)]">
              <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)] mb-1">
                <DollarSign className="w-4 h-4" />
                Saldo Awal
              </div>
              <div className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                Rp {currentShift.startBalance.toLocaleString('id-ID')}
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg border border-[var(--border-light)]">
              <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)] mb-1">
                <Clock className="w-4 h-4" />
                Durasi
              </div>
              <div className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                {currentShiftDurationHours} jam
              </div>
            </div>
            <div className="bg-white p-4 rounded-lg border border-[var(--border-light)]">
              <div className="flex items-center gap-2 text-sm text-[var(--text-secondary)] mb-1">
                <DollarSign className="w-4 h-4" />
                Transaksi Hari Ini
              </div>
              <div className="text-xl sm:text-2xl font-bold text-[var(--text-primary)]">
                0
              </div>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="p-8 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
            <Clock className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Tidak Ada Shift Aktif</h3>
          <p className="text-[var(--text-secondary)] mb-4">Buka shift baru untuk memulai operasional hari ini</p>
          <Button onClick={() => setShowOpenForm(true)}>
            <CheckCircle className="w-4 h-4 mr-2" />
            Buka Shift Baru
          </Button>
        </Card>
      )}

      {/* Open Shift Form */}
      {showOpenForm && (
        <Card className="p-6">
          <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Buka Shift Baru</h2>
          <form onSubmit={handleOpenShift} className="space-y-4">
            <Input
              label="Saldo Awal Kas (Rp)"
              type="number"
              value={startBalance}
              onChange={(e) => setStartBalance(e.target.value)}
              placeholder="0"
              required
            />
            <div className="flex flex-col sm:flex-row gap-3">
              <Button type="submit" className="flex-1 sm:flex-none">Buka Shift</Button>
              <Button type="button" variant="ghost" onClick={() => setShowOpenForm(false)} className="flex-1 sm:flex-none">
                Batal
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Close Shift Form */}
      {showCloseForm && currentShift && (
        <Card className="p-6">
          <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Tutup Shift</h2>
          <form onSubmit={handleCloseShift} className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg mb-4">
              <div className="text-sm text-[var(--text-secondary)] mb-1">Saldo Awal</div>
              <div className="text-xl font-bold text-[var(--text-primary)]">
                Rp {currentShift.startBalance.toLocaleString('id-ID')}
              </div>
            </div>
            <Input
              label="Saldo Akhir Kas (Rp)"
              type="number"
              value={endBalance}
              onChange={(e) => setEndBalance(e.target.value)}
              placeholder="0"
              required
            />
            <div className="flex flex-col sm:flex-row gap-3">
              <Button type="submit" className="flex-1 sm:flex-none">Tutup Shift</Button>
              <Button type="button" variant="ghost" onClick={() => setShowCloseForm(false)} className="flex-1 sm:flex-none">
                Batal
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Shift History */}
      <div>
        <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Riwayat Shift</h2>
        <div className="space-y-3">
          {shifts.map((shift) => (
            <Card key={shift.id} className="p-4">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    {shift.status === 'OPEN' ? (
                      <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded-full">
                        Aktif
                      </span>
                    ) : (
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full">
                        Ditutup
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-[var(--text-secondary)]">
                    <div className="flex items-center gap-2 mb-1">
                      <Calendar className="w-4 h-4" />
                      Dibuka: {new Date(shift.openedAt).toLocaleString('id-ID')} oleh {shift.openedBy.username}
                    </div>
                    {shift.closedAt && shift.closedBy && (
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Ditutup: {new Date(shift.closedAt).toLocaleString('id-ID')} oleh {shift.closedBy.username}
                      </div>
                    )}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-[var(--text-secondary)]">Saldo Awal</div>
                  <div className="font-bold text-[var(--text-primary)]">
                    Rp {shift.startBalance.toLocaleString('id-ID')}
                  </div>
                  {shift.endBalance !== null && shift.endBalance !== undefined && (
                    <>
                      <div className="text-sm text-[var(--text-secondary)] mt-2">Saldo Akhir</div>
                      <div className="font-bold text-[var(--text-primary)]">
                        Rp {shift.endBalance.toLocaleString('id-ID')}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
