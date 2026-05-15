import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { generateTransactionNumber } from '@/lib/auth';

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

    const transaction = await prisma.transaction.create({
      data: {
        transactionNumber: generateTransactionNumber(),
        branchId: data.branchId || 'default-branch', // TODO: Get from user's branch
        customerId,
        kasirId: data.kasirId,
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
            changedById: data.kasirId,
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
