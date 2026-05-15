'use client';

import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ShoppingCart, Scissors, FileText, LogOut, Shirt, Building2, Clock, CheckSquare, Users, Shield, UserCircle } from 'lucide-react';

export function Navigation() {
  const { user, logout } = useAuth();
  const pathname = usePathname();

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['OWNER', 'MANAGER', 'KEPALA_SHIFT', 'KASIR', 'KURIR'] },
    { href: '/dashboard/courier', label: 'Tugas Antar-Jemput', icon: ShoppingCart, roles: ['KURIR'] },
    { href: '/dashboard/transactions', label: 'Transaksi', icon: ShoppingCart, roles: ['OWNER', 'MANAGER', 'KEPALA_SHIFT', 'KASIR'] },
    { href: '/dashboard/approvals', label: 'Approval', icon: CheckSquare, roles: ['OWNER', 'MANAGER', 'KEPALA_SHIFT'] },
    { href: '/dashboard/shifts', label: 'Shift', icon: Clock, roles: ['OWNER', 'MANAGER', 'KEPALA_SHIFT'] },
    { href: '/dashboard/users', label: 'User', icon: Users, roles: ['OWNER'] },
    { href: '/dashboard/branches', label: 'Cabang', icon: Building2, roles: ['OWNER'] },
    { href: '/dashboard/services', label: 'Layanan', icon: Scissors, roles: ['OWNER', 'MANAGER'] },
    { href: '/dashboard/reports', label: 'Laporan', icon: FileText, roles: ['OWNER', 'MANAGER', 'KEPALA_SHIFT'] },
    { href: '/dashboard/audit-logs', label: 'Audit Log', icon: Shield, roles: ['OWNER'] },
    { href: '/dashboard/profile', label: 'Profil', icon: UserCircle, roles: ['OWNER', 'MANAGER', 'KEPALA_SHIFT', 'KASIR', 'KURIR'] },
  ];

  const visibleItems = navItems.filter((item) =>
    user?.role ? item.roles.includes(user.role) : false
  );

  return (
    <aside className="w-64 bg-[var(--surface)] border-r border-[var(--border-light)] h-screen sticky top-0 flex flex-col hidden md:flex shadow-sm">
      <div className="h-20 flex items-center px-8 border-b border-[var(--border-light)]">
        <div className="flex items-center gap-3 text-[var(--primary)]">
          <Shirt className="w-8 h-8" />
          <Link href="/dashboard" className="font-bold text-xl tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
            CleanFlow
          </Link>
        </div>
      </div>

      <div className="flex-1 py-6 px-4 flex flex-col gap-2">
        <div className="text-xs font-bold text-[var(--neutral)] uppercase tracking-wider mb-2 px-4">Menu Utama</div>
        {visibleItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all ${
                isActive
                  ? 'bg-indigo-50 text-[var(--primary)] shadow-sm border border-indigo-100/50'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--neutral-light)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="w-5 h-5" />
              {item.label}
            </Link>
          );
        })}
      </div>

      <div className="p-4 border-t border-[var(--border-light)] bg-[var(--surface)]">
        <div className="flex items-center gap-3 px-4 py-3 mb-4 rounded-xl bg-[var(--neutral-light)] border border-[var(--border-light)]">
          <div className="w-8 h-8 rounded-full bg-[var(--primary)] text-white flex items-center justify-center font-bold overflow-hidden">
            {user?.photoUrl ? (
              <img src={user.photoUrl} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              (user?.displayName?.charAt(0) || user?.username?.charAt(0))?.toUpperCase()
            )}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm font-bold text-[var(--text-primary)] truncate">
              {user?.displayName || user?.username}
            </div>
            <div className="text-xs text-[var(--text-secondary)]">
              {user?.role === 'OWNER' ? 'Owner' :
               user?.role === 'MANAGER' ? 'Manager' :
               user?.role === 'KEPALA_SHIFT' ? 'Kepala Shift' :
               user?.role === 'KASIR' ? 'Kasir' : 'Kurir'}
            </div>
          </div>
        </div>
        <Button
          variant="ghost"
          className="w-full justify-start text-[var(--text-secondary)] hover:text-[var(--error)] hover:bg-red-50"
          onClick={logout}
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </aside>
  );
}
