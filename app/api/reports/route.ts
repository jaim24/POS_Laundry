import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    const where: any = {};

    if (startDate && endDate) {
      where.createdAt = {
        gte: new Date(startDate),
        lte: new Date(endDate + 'T23:59:59.999Z'),
      };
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
    const totalRevenue = transactions
      .filter((t) => t.paymentStatus === 'LUNAS')
      .reduce((sum, t) => sum + t.totalAmount, 0);

    const paymentMethods = transactions
      .filter((t) => t.paymentMethod)
      .reduce((acc: any, t) => {
        const method = t.paymentMethod || 'UNKNOWN';
        acc[method] = (acc[method] || 0) + t.totalAmount;
        return acc;
      }, {});

    // Service statistics
    const serviceStats: any = {};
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
      .sort((a: any, b: any) => b.revenue - a.revenue)
      .slice(0, 10);

    return NextResponse.json({
      summary: {
        totalTransactions,
        totalRevenue,
        paymentMethods,
      },
      topServices,
      transactions,
    });
  } catch (error) {
    console.error('Get reports error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}
