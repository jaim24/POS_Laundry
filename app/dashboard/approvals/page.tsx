'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useCallback, useEffect, useState } from 'react';
import { CheckCircle, XCircle, Clock, AlertCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ApprovalRequest {
  id: string;
  type: 'VOID' | 'DISCOUNT_HIGH' | 'REFUND';
  notes?: string;
  createdAt: string;
  requestedBy: {
    username: string;
    role: string;
  };
  transaction: {
    transactionNumber: string;
    totalAmount: number;
    discountPercentage?: number;
    customer: {
      name: string;
    };
  };
}

export default function ApprovalsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState<string | null>(null);

  const fetchApprovals = useCallback(async () => {
    try {
      const response = await fetch('/api/approvals');
      if (response.ok) {
        const data = await response.json();
        setApprovals(data.approvalRequests);
      }
    } catch (error) {
      console.error('Fetch approvals error:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!['KEPALA_SHIFT', 'MANAGER', 'OWNER'].includes(user?.role || '')) {
      router.push('/dashboard');
      return;
    }
    queueMicrotask(() => void fetchApprovals());
  }, [user, router, fetchApprovals]);

  const handleProcess = async (id: string, action: 'APPROVED' | 'REJECTED') => {
    setProcessing(id);
    try {
      const response = await fetch(`/api/approvals/${id}/process`, {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      });

      if (response.ok) {
        fetchApprovals();
      } else {
        const data = await response.json();
        alert(data.error || 'Gagal memproses approval');
      }
    } catch (error) {
      console.error('Process approval error:', error);
      alert('Terjadi kesalahan');
    } finally {
      setProcessing(null);
    }
  };

  const getTypeLabel = (type: 'VOID' | 'DISCOUNT_HIGH' | 'REFUND') => {
    const labels: Record<'VOID' | 'DISCOUNT_HIGH' | 'REFUND', string> = {
      VOID: 'Void Transaksi',
      DISCOUNT_HIGH: 'Diskon Tinggi',
      REFUND: 'Refund',
    };
    return labels[type] || type;
  };

  const getTypeColor = (type: 'VOID' | 'DISCOUNT_HIGH' | 'REFUND') => {
    const colors: Record<'VOID' | 'DISCOUNT_HIGH' | 'REFUND', string> = {
      VOID: 'bg-red-100 text-red-700',
      DISCOUNT_HIGH: 'bg-amber-100 text-amber-700',
      REFUND: 'bg-purple-100 text-purple-700',
    };
    return colors[type] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--primary)] mx-auto"></div>
          <p className="mt-4 text-[var(--text-secondary)]">Memuat approval requests...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight mb-1" style={{ fontFamily: 'var(--font-display)' }}>
          Approval Requests
        </h1>
        <p className="text-[var(--text-secondary)]">Kelola permintaan approval dari kasir</p>
      </div>

      {approvals.length === 0 ? (
        <Card className="p-8 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
            <CheckCircle className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Tidak Ada Request Pending</h3>
          <p className="text-[var(--text-secondary)]">Semua approval request sudah diproses</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {approvals.map((approval) => (
            <Card key={approval.id} className="p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${getTypeColor(approval.type)}`}>
                      {getTypeLabel(approval.type)}
                    </span>
                    <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-xs font-medium rounded-full flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Pending
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-[var(--text-primary)] mb-1">
                    {approval.transaction.transactionNumber}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)]">
                    Pelanggan: {approval.transaction.customer.name}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-1">Total Transaksi</div>
                  <div className="font-bold text-[var(--text-primary)]">
                    Rp {approval.transaction.totalAmount.toLocaleString('id-ID')}
                  </div>
                </div>
                {approval.type === 'DISCOUNT_HIGH' && approval.transaction.discountPercentage && (
                  <div>
                    <div className="text-xs text-[var(--text-secondary)] mb-1">Diskon</div>
                    <div className="font-bold text-[var(--text-primary)]">
                      {approval.transaction.discountPercentage}%
                    </div>
                  </div>
                )}
                <div>
                  <div className="text-xs text-[var(--text-secondary)] mb-1">Diminta oleh</div>
                  <div className="font-bold text-[var(--text-primary)]">
                    {approval.requestedBy.username} ({approval.requestedBy.role})
                  </div>
                </div>
              </div>

              {approval.notes && (
                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <div className="text-xs font-medium text-blue-900 mb-1">Catatan</div>
                      <div className="text-sm text-blue-800">{approval.notes}</div>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pt-4 border-t border-[var(--border-light)] gap-3">
                <div className="text-xs text-[var(--text-secondary)]">
                  {new Date(approval.createdAt).toLocaleString('id-ID')}
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <Button
                    variant="ghost"
                    size="small"
                    onClick={() => handleProcess(approval.id, 'REJECTED')}
                    disabled={processing === approval.id}
                    className="flex-1 sm:flex-none text-red-600 hover:bg-red-50"
                  >
                    <XCircle className="w-4 h-4 mr-1" />
                    {processing === approval.id ? 'Memproses...' : 'Tolak'}
                  </Button>
                  <Button
                    variant="primary"
                    size="small"
                    onClick={() => handleProcess(approval.id, 'APPROVED')}
                    disabled={processing === approval.id}
                    className="flex-1 sm:flex-none"
                  >
                    <CheckCircle className="w-4 h-4 mr-1" />
                    {processing === approval.id ? 'Memproses...' : 'Approve'}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
