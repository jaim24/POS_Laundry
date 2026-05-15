'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/Card';
import { useEffect, useState } from 'react';
import { MapPin, CheckCircle2, Clock, Package } from 'lucide-react';

interface DeliveryTask {
  id: string;
  transactionNumber: string;
  customerName: string;
  customerPhone: string;
  address?: string;
  status: string;
  deliveryStatus: string;
}

export default function CourierPage() {
  const { user } = useAuth();
  const [pickupTasks, setPickupTasks] = useState<DeliveryTask[]>([]);
  const [deliveryTasks, setDeliveryTasks] = useState<DeliveryTask[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await fetch('/api/courier/tasks');
      if (response.ok) {
        const data = await response.json();
        setPickupTasks(data.pickupTasks || []);
        setDeliveryTasks(data.deliveryTasks || []);
      }
    } catch (error) {
      console.error('Fetch tasks error:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--primary)] mx-auto"></div>
          <p className="mt-4 text-[var(--text-secondary)]">Memuat tugas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight mb-1" style={{ fontFamily: 'var(--font-display)' }}>
          Tugas Antar-Jemput
        </h1>
        <p className="text-[var(--text-secondary)]">Halo, {user?.username}. Berikut daftar tugas Anda hari ini.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
              <MapPin className="w-5 h-5" />
            </div>
            <div className="text-sm font-medium text-[var(--text-secondary)]">Menunggu Penjemputan</div>
          </div>
          <div className="text-3xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
            {pickupTasks.length}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
            <div className="text-sm font-medium text-[var(--text-secondary)]">Siap Diantar</div>
          </div>
          <div className="text-3xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
            {deliveryTasks.length}
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="text-sm font-medium text-[var(--text-secondary)]">Total Selesai Hari Ini</div>
          </div>
          <div className="text-3xl font-bold text-[var(--text-primary)]" style={{ fontFamily: 'var(--font-display)' }}>
            0
          </div>
        </Card>
      </div>

      {pickupTasks.length === 0 && deliveryTasks.length === 0 ? (
        <Card className="p-8 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
            <Clock className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Belum Ada Tugas Aktif</h3>
          <p className="text-[var(--text-secondary)]">Saat ini Anda tidak memiliki order yang di-assign.</p>
        </Card>
      ) : (
        <div className="space-y-6">
          {pickupTasks.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Penjemputan</h2>
              <div className="space-y-3">
                {pickupTasks.map((task) => (
                  <Card key={task.id} className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="font-bold text-[var(--text-primary)]">{task.transactionNumber}</div>
                        <div className="text-sm text-[var(--text-secondary)] mt-1">{task.customerName}</div>
                        <div className="text-sm text-[var(--text-secondary)]">{task.customerPhone}</div>
                        {task.address && (
                          <div className="text-sm text-[var(--text-secondary)] mt-2 flex items-start gap-2">
                            <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span>{task.address}</span>
                          </div>
                        )}
                      </div>
                      <div className="px-3 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded-full">
                        Pickup
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {deliveryTasks.length > 0 && (
            <div>
              <h2 className="text-lg font-bold text-[var(--text-primary)] mb-4">Pengiriman</h2>
              <div className="space-y-3">
                {deliveryTasks.map((task) => (
                  <Card key={task.id} className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="font-bold text-[var(--text-primary)]">{task.transactionNumber}</div>
                        <div className="text-sm text-[var(--text-secondary)] mt-1">{task.customerName}</div>
                        <div className="text-sm text-[var(--text-secondary)]">{task.customerPhone}</div>
                        {task.address && (
                          <div className="text-sm text-[var(--text-secondary)] mt-2 flex items-start gap-2">
                            <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                            <span>{task.address}</span>
                          </div>
                        )}
                      </div>
                      <div className="px-3 py-1 bg-emerald-100 text-emerald-700 text-xs font-medium rounded-full">
                        Delivery
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
