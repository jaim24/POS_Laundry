import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateTransactionNumber, verifyToken } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const paymentStatus = searchParams.get('paymentStatus');
    const search = searchParams.get('search');

    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (paymentStatus) {
      where.paymentStatus = paymentStatus;
    }

    if (search) {
      where.OR = [
        { transactionNumber: { contains: search, mode: 'insensitive' } },
        { customer: { name: { contains: search, mode: 'insensitive' } } },
      ];
    }

    const transactions = await prisma.transaction.findMany({
      where,
      include: {
        customer: true,
        kasir: true,
        items: {
          include: {
            service: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ transactions });
  } catch (error) {
    console.error('Get transactions error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json(
        { error: 'Tidak terautentikasi' },
        { status: 401 }
      );
    }

    const payload = verifyToken(token);

    if (!payload) {
      return NextResponse.json(
        { error: 'Token tidak valid' },
        { status: 401 }
      );
    }

    const data = await request.json();
    const { customerId, items, paymentMethod, amountPaid, notes } = data;

    if (!items || items.length === 0) {
      return NextResponse.json(
        { error: 'Transaksi harus memiliki minimal satu item layanan' },
        { status: 400 }
      );
    }

    const totalAmount = items.reduce(
      (sum: number, item: any) => sum + item.subtotal,
      0
    );

    // Get or create default branch
    let branchId = payload.branchId;
    if (!branchId) {
      let defaultBranch = await prisma.branch.findFirst({
        where: { name: 'Cabang Utama' },
      });

      if (!defaultBranch) {
        defaultBranch = await prisma.branch.create({
          data: {
            name: 'Cabang Utama',
            isActive: true,
          },
        });
      }

      branchId = defaultBranch.id;
    }

    const transaction = await prisma.transaction.create({
      data: {
        transactionNumber: generateTransactionNumber(),
        branchId,
        customerId,
        kasirId: payload.userId,
        status: 'DITERIMA',
        paymentStatus: amountPaid ? 'LUNAS' : 'BELUM_LUNAS',
        paymentMethod: amountPaid ? paymentMethod : null,
        totalAmount,
        amountPaid: amountPaid || null,
        change: amountPaid ? amountPaid - totalAmount : null,
        notes,
        items: {
          create: items.map((item: any) => ({
            serviceId: item.serviceId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            subtotal: item.subtotal,
          })),
        },
        statusHistory: {
          create: {
            oldStatus: null,
            newStatus: 'DITERIMA',
            changedById: payload.userId,
          },
        },
      },
      include: {
        customer: true,
        kasir: true,
        items: {
          include: {
            service: true,
          },
        },
      },
    });

    return NextResponse.json({ transaction }, { status: 201 });
  } catch (error) {
    console.error('Create transaction error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}
