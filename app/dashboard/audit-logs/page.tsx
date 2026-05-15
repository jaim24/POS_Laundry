'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useCallback, useEffect, useState } from 'react';
import { FileText, ChevronLeft, ChevronRight } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface AuditLog {
  id: string;
  action: string;
  entity: string;
  entityId: string;
  oldValue?: unknown;
  newValue?: unknown;
  ipAddress?: string;
  createdAt: string;
  user: {
    username: string;
    role: string;
  };
}

export default function AuditLogsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [expandedLog, setExpandedLog] = useState<string | null>(null);
  const fetchAuditLogs = useCallback(async () => {
   try {
     const response = await fetch(`/api/audit-logs?page=${page}&limit=20`);
     if (response.ok) {
       const data = await response.json();
       setAuditLogs(data.auditLogs);
       setTotalPages(data.pagination.totalPages);
     }
   } catch (error) {
     console.error('Fetch audit logs error:', error);
   } finally {
     setLoading(false);
   }
 }, [page]);

 useEffect(() => {
   if (user?.role !== 'OWNER') {
     router.push('/dashboard');
     return;
   }
   queueMicrotask(() => void fetchAuditLogs());
 }, [user, router, fetchAuditLogs]);

  const getActionColor = (action: string) => {
    if (action.includes('CREATE') || action.includes('TAMBAH')) return 'bg-green-100 text-green-700';
    if (action.includes('UPDATE') || action.includes('EDIT')) return 'bg-blue-100 text-blue-700';
    if (action.includes('DELETE') || action.includes('HAPUS')) return 'bg-red-100 text-red-700';
    if (action.includes('APPROVE')) return 'bg-purple-100 text-purple-700';
    if (action.includes('VOID')) return 'bg-orange-100 text-orange-700';
    return 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[var(--primary)] mx-auto"></div>
          <p className="mt-4 text-[var(--text-secondary)]">Memuat audit logs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)] tracking-tight mb-1" style={{ fontFamily: 'var(--font-display)' }}>
          Audit Log
        </h1>
        <p className="text-[var(--text-secondary)]">Riwayat semua aktivitas penting di sistem</p>
      </div>

      {auditLogs.length === 0 ? (
        <Card className="p-8 text-center">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 text-gray-400">
            <FileText className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-bold text-[var(--text-primary)] mb-2">Belum Ada Log</h3>
          <p className="text-[var(--text-secondary)]">Aktivitas akan tercatat di sini</p>
        </Card>
      ) : (
        <>
          <Card className="p-6">
            <div className="space-y-3">
              {auditLogs.map((log) => (
                <div
                  key={log.id}
                  className="p-4 border border-[var(--border-light)] rounded-lg hover:bg-[var(--background)] transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <span className={`px-2 py-1 text-xs font-medium rounded-full ${getActionColor(log.action)}`}>
                          {log.action}
                        </span>
                        <span className="text-xs text-[var(--text-secondary)]">
                          {log.entity} #{log.entityId.substring(0, 8)}
                        </span>
                      </div>
                      <div className="text-sm text-[var(--text-secondary)]">
                        Oleh <span className="font-medium text-[var(--text-primary)]">{log.user.username}</span> ({log.user.role})
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] mt-1">
                        {new Date(log.createdAt).toLocaleString('id-ID', {
                          dateStyle: 'medium',
                          timeStyle: 'short',
                        })}
                        {log.ipAddress && ` • IP: ${log.ipAddress}`}
                      </div>
                    </div>
                    {(log.oldValue !== null || log.newValue !== null) && (
                      <Button
                        variant="ghost"
                        size="small"
                        onClick={() => setExpandedLog(expandedLog === log.id ? null : log.id)}
                      >
                        {expandedLog === log.id ? 'Sembunyikan' : 'Detail'}
                      </Button>
                    )}
                  </div>

                  {expandedLog === log.id && (log.oldValue !== null || log.newValue !== null) && (
                    <div className="mt-3 pt-3 border-t border-[var(--border-light)] grid grid-cols-1 md:grid-cols-2 gap-4">
                      {log.oldValue !== null && (
                        <div>
                          <div className="text-xs font-medium text-[var(--text-secondary)] mb-2">Nilai Lama</div>
                          <pre className="text-xs bg-gray-50 p-3 rounded overflow-x-auto">
                            {JSON.stringify(log.oldValue, null, 2)}
                          </pre>
                        </div>
                      )}
                      {log.newValue !== null && (
                        <div>
                          <div className="text-xs font-medium text-[var(--text-secondary)] mb-2">Nilai Baru</div>
                          <pre className="text-xs bg-gray-50 p-3 rounded overflow-x-auto">
                            {JSON.stringify(log.newValue, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>

          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <Button
                variant="ghost"
                size="small"
                onClick={() => setPage(page - 1)}
                disabled={page === 1}
              >
                <ChevronLeft className="w-4 h-4" />
                Sebelumnya
              </Button>
              <span className="text-sm text-[var(--text-secondary)]">
                Halaman {page} dari {totalPages}
              </span>
              <Button
                variant="ghost"
                size="small"
                onClick={() => setPage(page + 1)}
                disabled={page === totalPages}
              >
                Selanjutnya
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
