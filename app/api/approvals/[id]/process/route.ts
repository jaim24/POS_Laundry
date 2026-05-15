import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import { createAuditLog, getClientInfo } from '@/lib/audit';
import type { ApprovalRequest, ApprovalType, Role, Transaction } from '@prisma/client';

export async function POST(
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

    if (!payload || !['KEPALA_SHIFT', 'MANAGER', 'OWNER'].includes(payload.role)) {
      return NextResponse.json(
        { error: 'Akses ditolak. Hanya Kepala Shift, Manager, dan Owner yang dapat approve.' },
        { status: 403 }
      );
    }

    const { id } = await params;
    const { action, notes } = await request.json();

    if (!action || !['APPROVED', 'REJECTED'].includes(action)) {
      return NextResponse.json(
        { error: 'Action harus APPROVED atau REJECTED' },
        { status: 400 }
      );
    }

    const approvalRequest = await prisma.approvalRequest.findUnique({
      where: { id },
      include: {
        transaction: true,
        requestedBy: true,
      },
    });

    if (!approvalRequest) {
      return NextResponse.json(
        { error: 'Approval request tidak ditemukan' },
        { status: 404 }
      );
    }

    if (approvalRequest.status !== 'PENDING') {
      return NextResponse.json(
        { error: 'Approval request sudah diproses' },
        { status: 400 }
      );
    }

    // Check authorization based on approval type and role
    const canApprove = checkApprovalPermission(
      payload.role,
      approvalRequest.type,
      approvalRequest.transaction
    );

    if (!canApprove) {
      return NextResponse.json(
        { error: 'Anda tidak memiliki wewenang untuk approve request ini' },
        { status: 403 }
      );
    }

    // Update approval request
    const updatedApproval = await prisma.approvalRequest.update({
      where: { id },
      data: {
        status: action,
        approvedById: payload.userId,
        resolvedAt: new Date(),
        notes: notes || approvalRequest.notes,
      },
      include: {
        requestedBy: {
          select: {
            username: true,
          },
        },
        approvedBy: {
          select: {
            username: true,
          },
        },
        transaction: true,
      },
    });

    // If approved, execute the action
    if (action === 'APPROVED') {
      await executeApprovedAction(approvalRequest);
    }

    // Create audit log
    const clientInfo = getClientInfo(request);
    await createAuditLog({
      action: `APPROVAL_${action}`,
      entity: 'ApprovalRequest',
      entityId: id,
      oldValue: { status: 'PENDING' },
      newValue: { status: action, type: approvalRequest.type },
      userId: payload.userId,
      ...clientInfo,
    });

    return NextResponse.json({ approvalRequest: updatedApproval });
  } catch (error) {
    console.error('Process approval error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}

function checkApprovalPermission(role: Role, type: ApprovalType, transaction: Transaction): boolean {
  // OWNER can approve everything
  if (role === 'OWNER') return true;

  // MANAGER can approve everything except very high discounts (>30%)
  if (role === 'MANAGER') {
    if (type === 'DISCOUNT_HIGH' && (transaction.discountPercentage ?? 0) > 30) {
      return false;
    }
    return true;
  }

  // KEPALA_SHIFT can approve small voids and medium discounts
  if (role === 'KEPALA_SHIFT') {
    if (type === 'VOID' && transaction.totalAmount <= 100000) {
      return true;
    }
    if (type === 'DISCOUNT_HIGH' && (transaction.discountPercentage ?? 0) <= 20) {
      return true;
    }
    return false;
  }

  return false;
}

async function executeApprovedAction(approvalRequest: ApprovalRequest) {
  const { type, transactionId } = approvalRequest;

  switch (type) {
    case 'VOID':
      await prisma.transaction.update({
        where: { id: transactionId },
        data: { isVoid: true },
      });
      break;

    case 'REFUND':
      await prisma.transaction.update({
        where: { id: transactionId },
        data: {
          paymentStatus: 'BELUM_LUNAS',
          amountPaid: 0,
          change: 0,
        },
      });
      break;

    // DISCOUNT_HIGH is already applied, just needs approval
    case 'DISCOUNT_HIGH':
      // No action needed, discount already in transaction
      break;
  }
}
