import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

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

    if (!payload || payload.role !== 'KURIR') {
      return NextResponse.json(
        { error: 'Akses ditolak' },
        { status: 403 }
      );
    }

    // Get pickup tasks (orders assigned to this courier with MENUNGGU_PICKUP status)
    const pickupTasks = await prisma.transaction.findMany({
      where: {
        kurirId: payload.userId,
        deliveryStatus: 'MENUNGGU_PICKUP',
      },
      include: {
        customer: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Get delivery tasks (orders assigned to this courier with DI_PICKUP status)
    const deliveryTasks = await prisma.transaction.findMany({
      where: {
        kurirId: payload.userId,
        deliveryStatus: 'DI_PICKUP',
      },
      include: {
        customer: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return NextResponse.json({
      pickupTasks: pickupTasks.map((t) => ({
        id: t.id,
        transactionNumber: t.transactionNumber,
        customerName: t.customer.name,
        customerPhone: t.customer.phone,
        address: t.notes, // Assuming address is stored in notes
        status: t.status,
        deliveryStatus: t.deliveryStatus,
      })),
      deliveryTasks: deliveryTasks.map((t) => ({
        id: t.id,
        transactionNumber: t.transactionNumber,
        customerName: t.customer.name,
        customerPhone: t.customer.phone,
        address: t.notes,
        status: t.status,
        deliveryStatus: t.deliveryStatus,
      })),
    });
  } catch (error) {
    console.error('Courier tasks error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}
