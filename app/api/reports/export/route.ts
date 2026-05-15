import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { prisma } from '@/lib/prisma';
import type { Prisma } from '@prisma/client';

type ReportTransaction = Prisma.TransactionGetPayload<{
  include: {
    customer: true;
    kasir: true;
    items: {
      include: {
        service: true;
      };
    };
  };
}>;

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
    const format = searchParams.get('format');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');
    const branchId = searchParams.get('branchId');

    if (!format || !['excel', 'pdf'].includes(format)) {
      return NextResponse.json(
        { error: 'Format harus excel atau pdf' },
        { status: 400 }
      );
    }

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

    if (branchId && payload.role === 'OWNER') {
      where.branchId = branchId;
    } else if (payload.branchId && payload.role !== 'OWNER') {
      where.branchId = payload.branchId;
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
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (format === 'excel') {
      // Generate CSV (simple Excel alternative)
      const csv = generateCSV(transactions, startDate || '', endDate || '');

      return new NextResponse(csv, {
        headers: {
          'Content-Type': 'text/csv',
          'Content-Disposition': `attachment; filename="laporan-${startDate}-${endDate}.csv"`,
        },
      });
    } else {
      // For PDF, return simple text format (can be enhanced with PDF library)
      const text = generateTextReport(transactions, startDate || '', endDate || '');

      return new NextResponse(text, {
        headers: {
          'Content-Type': 'text/plain',
          'Content-Disposition': `attachment; filename="laporan-${startDate}-${endDate}.txt"`,
        },
      });
    }
  } catch (error) {
    console.error('Export report error:', error);
    return NextResponse.json(
      { error: 'Terjadi kesalahan server' },
      { status: 500 }
    );
  }
}

function generateCSV(transactions: ReportTransaction[], startDate: string, endDate: string): string {
  const header = 'No Transaksi,Tanggal,Pelanggan,Kasir,Total,Status Pembayaran,Metode Pembayaran\n';

  const rows = transactions.map((t) => {
    return [
      t.transactionNumber,
      new Date(t.createdAt).toLocaleString('id-ID'),
      t.customer.name,
      t.kasir.username,
      t.totalAmount,
      t.paymentStatus,
      t.paymentMethod || '-',
    ].join(',');
  }).join('\n');

  const summary = `\n\nRingkasan Laporan (${startDate} - ${endDate})\n`;
  const totalTransactions = `Total Transaksi,${transactions.length}\n`;
  const totalRevenue = `Total Pendapatan,${transactions.reduce((sum, t) => sum + t.totalAmount, 0)}\n`;
  const totalPaid = `Sudah Dibayar,${transactions.filter(t => t.paymentStatus === 'LUNAS').reduce((sum, t) => sum + (t.amountPaid || 0), 0)}\n`;

  return header + rows + summary + totalTransactions + totalRevenue + totalPaid;
}

function generateTextReport(transactions: ReportTransaction[], startDate: string, endDate: string): string {
  let report = `LAPORAN TRANSAKSI\n`;
  report += `Periode: ${startDate} - ${endDate}\n`;
  report += `Tanggal Cetak: ${new Date().toLocaleString('id-ID')}\n`;
  report += `\n${'='.repeat(80)}\n\n`;

  report += `RINGKASAN\n`;
  report += `-`.repeat(80) + '\n';
  report += `Total Transaksi: ${transactions.length}\n`;
  report += `Total Pendapatan: Rp ${transactions.reduce((sum, t) => sum + t.totalAmount, 0).toLocaleString('id-ID')}\n`;
  report += `Sudah Dibayar: Rp ${transactions.filter(t => t.paymentStatus === 'LUNAS').reduce((sum, t) => sum + (t.amountPaid || 0), 0).toLocaleString('id-ID')}\n`;
  report += `Belum Dibayar: Rp ${transactions.filter(t => t.paymentStatus === 'BELUM_LUNAS').reduce((sum, t) => sum + t.totalAmount, 0).toLocaleString('id-ID')}\n`;
  report += `\n${'='.repeat(80)}\n\n`;

  report += `DETAIL TRANSAKSI\n`;
  report += `-`.repeat(80) + '\n';

  transactions.forEach((t, index) => {
    report += `${index + 1}. ${t.transactionNumber}\n`;
    report += `   Tanggal: ${new Date(t.createdAt).toLocaleString('id-ID')}\n`;
    report += `   Pelanggan: ${t.customer.name} (${t.customer.phone})\n`;
    report += `   Kasir: ${t.kasir.username}\n`;
    report += `   Total: Rp ${t.totalAmount.toLocaleString('id-ID')}\n`;
    report += `   Status: ${t.paymentStatus}\n`;
    if (t.paymentMethod) {
      report += `   Metode: ${t.paymentMethod}\n`;
    }
    report += '\n';
  });

  return report;
}
