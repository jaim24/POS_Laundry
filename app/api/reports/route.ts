import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';
import type { Prisma } from '@prisma/client';

interface ServiceStat {
  name: string;
  count: number;
  revenue: number;
}

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Tidak terautentikasi' },
        { status: 401 }
      );
    }

    const payload = verifyToken(token);

    if (!payload || !['OWNER', 'MANAGER', 'KEPALA_SHIFT'].includes(payload.role)) {
      return NextResponse.json(
        { error: 'Akses ditolak' },
        { status: 403 }
      );
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const branchId = searchParams.get('branchId');

    const where: Prisma.TransactionWhereInput = {};

    if (startDate && endDate) {
      const start = new Date(startDate);
      start.setHours(0, 0, 0, 0);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);

      where.createdAt = {
        gte: start,
        lte: end,
      };
    }

    // Filter by branch
    if (branchId && payload.role === 'OWNER') {
      where.branchId = branchId;
    } else if (payload.branchId && payload.role !== 'OWNER') {
      where.branchId = payload.branchId;
    }

    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        items: {
          include: {
            service: true,
          },
        },
      },
    });

    // Calculate summary
    const totalTransactions = transactions.length;
    const totalRevenue = transactions.reduce((sum, t) => sum + t.totalAmount, 0);
    const totalPaid = transactions
      .filter((t) => t.paymentStatus === 'LUNAS')
      .reduce((sum, t) => sum + (t.amountPaid || 0), 0);
    const totalUnpaid = transactions
      .filter((t) => t.paymentStatus === 'BELUM_LUNAS')
      .reduce((sum, t) => sum + t.totalAmount, 0);

    const paymentMethods: Record<string, number> = {};
    transactions.forEach((t) => {
      if (t.paymentMethod && t.paymentStatus === 'LUNAS') {
        paymentMethods[t.paymentMethod] = (paymentMethods[t.paymentMethod] || 0) + (t.amountPaid || 0);
      }
    });

    // Service statistics
    const serviceStats: Record<string, ServiceStat> = {};
    transactions.forEach((t) => {
      t.items.forEach((item) => {
        const serviceName = item.service.name;
        if (!serviceStats[serviceName]) {
          serviceStats[serviceName] = {
            name: serviceName,
            count: 0,
            revenue: 0,
          };
        }
        serviceStats[serviceName].count += item.quantity;
        serviceStats[serviceName].revenue += item.subtotal;
      });
    });

    const topServices = Object.values(serviceStats)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 10);

    // Daily revenue
    const dailyRevenueMap: Record<string, { revenue: number; transactions: number }> = {};
    transactions.forEach((t) => {
      const date = new Date(t.createdAt).toISOString().split('T')[0];
      if (!dailyRevenueMap[date]) {
        dailyRevenueMap[date] = { revenue: 0, transactions: 0 };
      }
      if (t.paymentStatus === 'LUNAS') {
        dailyRevenueMap[date].revenue += t.amountPaid || 0;
      }
      dailyRevenueMap[date].transactions += 1;
    });

    const dailyRevenue = Object.entries(dailyRevenueMap)
      .map(([date, data]) => ({ date, ...data }))
      .sort((a, b) => a.date.localeCompare(b.date));

    return NextResponse.json({
      summary: {
        totalTransactions,
        totalRevenue,
        totalPaid,
        totalUnpaid,
        paymentMethods,
      },
      topServices,
      dailyRevenue,
    });
  } catch (error) {
    console.error('Get reports error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}
