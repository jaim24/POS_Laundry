import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { verifyToken } from '@/lib/auth';
import { createAuditLog, getClientInfo } from '@/lib/audit';
import type { OrderStatus, Prisma } from '@prisma/client';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const transaction = await prisma.transaction.findUnique({
      where: { id },
      include: {
        customer: true,
        kasir: true,
        items: {
          include: {
            service: true,
          },
        },
        statusHistory: {
          orderBy: { changedAt: 'asc' },
        },
      },
    });

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaksi tidak ditemukan' },
        { status: 404 }
      );
    }

    return NextResponse.json({ transaction });
  } catch (error) {
    console.error('Get transaction error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;
    const data = await request.json();
    const { status, paymentStatus, paymentMethod, amountPaid } = data;

    const transaction = await prisma.transaction.findUnique({
      where: { id },
    });

    if (!transaction) {
      return NextResponse.json(
        { error: 'Transaksi tidak ditemukan' },
        { status: 404 }
      );
    }

    // Validate status transition
    const validTransitions: Record<OrderStatus, OrderStatus[]> = {
      DITERIMA: ['DIPROSES'],
      DIPROSES: ['SELESAI'],
      SELESAI: ['DIAMBIL'],
      DIAMBIL: [],
    };

    if (status && status !== transaction.status) {
      const nextStatus = status as OrderStatus;
      const allowed = validTransitions[transaction.status];
      if (!allowed.includes(nextStatus)) {
        return NextResponse.json(
          { error: 'Status pesanan tidak dapat dikembalikan ke status sebelumnya' },
          { status: 400 }
        );
      }

      // Update status history
      await prisma.orderStatusHistory.create({
        data: {
          transactionId: id,
          oldStatus: transaction.status,
          newStatus: nextStatus,
          changedById: payload.userId,
        },
      });
    }

    const updateData: Prisma.TransactionUpdateInput = {};
    if (status) updateData.status = status;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (paymentMethod) updateData.paymentMethod = paymentMethod;
    if (amountPaid !== undefined) {
      updateData.amountPaid = amountPaid;
      updateData.change = amountPaid - transaction.totalAmount;
    }

    const updatedTransaction = await prisma.transaction.update({
      where: { id },
      data: updateData,
      include: {
        customer: true,
        kasir: true,
        items: {
          include: {
            service: true,
          },
        },
        statusHistory: {
          orderBy: { changedAt: 'asc' },
        },
      },
    });

    // Create audit log for important changes
    if (status || paymentStatus) {
      const clientInfo = getClientInfo(request);
      await createAuditLog({
        action: status ? 'UPDATE_STATUS' : 'UPDATE_PAYMENT',
        entity: 'Transaction',
        entityId: id,
        oldValue: {
          status: transaction.status,
          paymentStatus: transaction.paymentStatus,
        },
        newValue: updateData,
        userId: payload.userId,
        ...clientInfo,
      });
    }

    return NextResponse.json({ transaction: updatedTransaction });
  } catch (error) {
    console.error('Update transaction error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}
