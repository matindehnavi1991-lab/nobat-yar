/**
 * Server-side Excel export for admin reservations
 * Uses ExcelJS to generate a properly formatted .xlsx file
 */
import ExcelJS from 'exceljs';
import type { Reservation } from '@/types';
import { getServiceLabel, getCityLabel } from '@/lib/utils';

export interface ExportRow {
  id: string;
  customer: string;
  provider: string;
  service: string;
  city: string;
  date: string;
  time: string;
  status: string;
  payment_status: string;
  created_at: string;
}

function toExportRow(r: Reservation, locale: string): ExportRow {
  return {
    id:             r.id.slice(0, 8).toUpperCase(),
    customer:       r.profiles?.full_name ?? r.customer_id.slice(0, 8),
    provider:       r.providers?.profiles?.full_name ?? r.provider_id.slice(0, 8),
    service:        getServiceLabel(r.service_type, locale),
    city:           getCityLabel(r.providers?.profiles?.city ?? '', locale),
    date:           r.jalali_date,
    time:           `${r.start_time} – ${r.end_time}`,
    status:         r.status,
    payment_status: r.payments?.status ?? 'N/A',
    created_at:     new Date(r.created_at).toISOString().slice(0, 10),
  };
}

const STATUS_FILL: Record<string, string> = {
  pending:   'FFFBBF24',
  confirmed: 'FF10B981',
  cancelled: 'FFEF4444',
  paid:      'FF10B981',
  failed:    'FFEF4444',
};

export async function buildReservationsXlsx(
  reservations: Reservation[],
  locale: string = 'fa',
): Promise<Buffer> {
  const workbook  = new ExcelJS.Workbook();
  workbook.creator = 'NobatYar نوبت‌یار';
  workbook.created = new Date();

  const sheet = workbook.addWorksheet(locale === 'fa' ? 'رزروها' : 'Reservations', {
    rightToLeft: locale === 'fa',
    pageSetup:   { paperSize: 9, orientation: 'landscape' },
  });

  // ── Column definitions ──────────────────────────────────────
  const headers = locale === 'fa'
    ? ['شناسه','مشتری','خدمات‌دهنده','خدمت','شهر','تاریخ (شمسی)','ساعت','وضعیت','پرداخت','تاریخ ثبت']
    : ['ID','Customer','Provider','Service','City','Date (Shamsi)','Time','Status','Payment','Created At'];

  sheet.columns = [
    { key: 'id',             width: 12 },
    { key: 'customer',       width: 22 },
    { key: 'provider',       width: 22 },
    { key: 'service',        width: 18 },
    { key: 'city',           width: 14 },
    { key: 'date',           width: 14 },
    { key: 'time',           width: 16 },
    { key: 'status',         width: 16 },
    { key: 'payment_status', width: 14 },
    { key: 'created_at',     width: 14 },
  ];

  // ── Header row ──────────────────────────────────────────────
  const headerRow = sheet.addRow(headers);
  headerRow.height = 28;
  headerRow.eachCell((cell) => {
    cell.fill = {
      type: 'pattern', pattern: 'solid',
      fgColor: { argb: 'FF6B21A8' }, // NobatYar purple
    };
    cell.font  = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11, name: 'Tahoma' };
    cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    cell.border = {
      top:    { style: 'thin', color: { argb: 'FFFFFFFF' } },
      bottom: { style: 'thin', color: { argb: 'FFFFFFFF' } },
      left:   { style: 'thin', color: { argb: 'FFFFFFFF' } },
      right:  { style: 'thin', color: { argb: 'FFFFFFFF' } },
    };
  });

  // ── Data rows ───────────────────────────────────────────────
  const rows = reservations.map((r) => toExportRow(r, locale));
  rows.forEach((rowData, idx) => {
    const row = sheet.addRow(Object.values(rowData));
    row.height = 22;
    const isEven = idx % 2 === 0;

    row.eachCell((cell, colNum) => {
      cell.font      = { size: 10, name: 'Tahoma' };
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
      cell.fill = {
        type: 'pattern', pattern: 'solid',
        fgColor: { argb: isEven ? 'FFF5F0FF' : 'FFFFFFFF' },
      };
      cell.border = {
        bottom: { style: 'hair', color: { argb: 'FFE0D0F0' } },
        right:  { style: 'hair', color: { argb: 'FFE0D0F0' } },
      };

      // Colour-code status columns
      if (colNum === 8) {
        const fill = STATUS_FILL[rowData.status] ?? 'FFFFFFFF';
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fill } };
        cell.font = { ...cell.font, color: { argb: 'FFFFFFFF' }, bold: true };
      }
      if (colNum === 9) {
        const fill = STATUS_FILL[rowData.payment_status] ?? 'FFFFFFFF';
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: fill } };
        cell.font = { ...cell.font, color: { argb: 'FFFFFFFF' }, bold: true };
      }
    });
  });

  // ── Summary row ─────────────────────────────────────────────
  sheet.addRow([]);
  const totalLabel = locale === 'fa'
    ? `مجموع: ${rows.length} رزرو`
    : `Total: ${rows.length} reservation(s)`;
  const summaryRow = sheet.addRow([totalLabel]);
  summaryRow.getCell(1).font = { bold: true, size: 11, name: 'Tahoma', color: { argb: 'FF6B21A8' } };

  // ── Freeze header ───────────────────────────────────────────
  sheet.views = [{ state: 'frozen', ySplit: 1 }];

  // ── Auto-filter ─────────────────────────────────────────────
  sheet.autoFilter = { from: 'A1', to: `J1` };

  const buffer = await workbook.xlsx.writeBuffer();
  return buffer as Buffer;
}
