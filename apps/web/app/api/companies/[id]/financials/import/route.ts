import { NextResponse } from 'next/server';
import { prisma } from '@ircms/db';
import * as XLSX from 'xlsx';
import { logAudit } from '@/lib/audit';
import { enforcePermission } from '@/lib/auth/request-permissions';
import { enforceMutationSecurity } from '@/lib/security/request';

type RouteContext = {
  params: { id: string };
};

export const runtime = 'nodejs';

type ImportRow = {
  fiscalYear: string;
  periodType: 'audited' | 'interim_unaudited';
  salesRevenue: number | null;
  totalAssets: number | null;
  netWorth: number | null;
  notes: string | null;
};

function normalizeHeader(header: string): string {
  return header.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
}

function pickValue(record: Record<string, unknown>, aliases: string[]): unknown {
  for (const alias of aliases) {
    if (alias in record) {
      return record[alias];
    }
  }
  return undefined;
}

function parseNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }

  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }

  if (typeof value === 'string') {
    const normalized = value.replace(/,/g, '').trim();
    if (!normalized) {
      return null;
    }
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
}

function parsePeriodType(value: unknown): 'audited' | 'interim_unaudited' | null {
  if (typeof value !== 'string') {
    return null;
  }

  const normalized = value.trim().toLowerCase().replace(/\s+/g, '_');

  if (normalized === 'audited') {
    return 'audited';
  }

  if (normalized === 'interim_unaudited' || normalized === 'interim-unaudited' || normalized === 'interim') {
    return 'interim_unaudited';
  }

  return null;
}

function normalizeRecord(raw: Record<string, unknown>) {
  const normalized: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(raw)) {
    normalized[normalizeHeader(key)] = value;
  }

  return normalized;
}

function parseImportRows(rawRows: Array<Record<string, unknown>>) {
  const rows: ImportRow[] = [];
  const errors: Array<{ row: number; message: string }> = [];

  rawRows.forEach((rawRow, index) => {
    const rowNumber = index + 2;
    const row = normalizeRecord(rawRow);

    const fiscalYearRaw = pickValue(row, ['fiscal_year', 'fiscalyear', 'fy']);
    const periodTypeRaw = pickValue(row, ['period_type', 'periodtype']);

    const fiscalYear = typeof fiscalYearRaw === 'string' ? fiscalYearRaw.trim() : '';
    const periodType = parsePeriodType(periodTypeRaw);

    if (!fiscalYear) {
      errors.push({ row: rowNumber, message: 'fiscal_year is required.' });
      return;
    }

    if (!/^\d{4}\/\d{2}$/.test(fiscalYear)) {
      errors.push({ row: rowNumber, message: `Invalid fiscal_year format: ${fiscalYear}. Expected YYYY/YY.` });
      return;
    }

    if (!periodType) {
      errors.push({ row: rowNumber, message: 'period_type must be audited or interim_unaudited.' });
      return;
    }

    rows.push({
      fiscalYear,
      periodType,
      salesRevenue: parseNumber(pickValue(row, ['sales_revenue', 'salesrevenue'])),
      totalAssets: parseNumber(pickValue(row, ['total_assets', 'totalassets'])),
      netWorth: parseNumber(pickValue(row, ['net_worth', 'networth'])),
      notes: (() => {
        const value = pickValue(row, ['notes', 'note']);
        return typeof value === 'string' && value.trim() ? value.trim() : null;
      })()
    });
  });

  return { rows, errors };
}

export async function POST(request: Request, { params }: RouteContext) {
  const permission = await enforcePermission(request, 'financial_data:create');
  if (!permission.ok) {
    return permission.response;
  }

  const guarded = enforceMutationSecurity(request, 'financial:import', 20, 60_000);
  if (guarded) {
    return guarded;
  }

  const formData = await request.formData().catch(() => null);
  if (!formData) {
    return NextResponse.json({ message: 'Invalid multipart form payload.' }, { status: 400 });
  }

  const file = formData.get('file');

  if (!(file instanceof File)) {
    return NextResponse.json({ message: 'file is required.' }, { status: 400 });
  }

  if (!(file.name.toLowerCase().endsWith('.xlsx') || file.name.toLowerCase().endsWith('.csv'))) {
    return NextResponse.json({ message: 'Only .xlsx or .csv files are supported.' }, { status: 400 });
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const workbook = XLSX.read(bytes, { type: 'buffer' });
  const firstSheet = workbook.SheetNames[0];

  if (!firstSheet) {
    return NextResponse.json({ message: 'No worksheet found in uploaded file.' }, { status: 400 });
  }

  const worksheet = workbook.Sheets[firstSheet];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(worksheet, {
    defval: null,
    raw: false
  });

  if (rawRows.length === 0) {
    return NextResponse.json({ message: 'Uploaded sheet has no rows.' }, { status: 400 });
  }

  const { rows, errors } = parseImportRows(rawRows);

  const existing = await prisma.financialData.findMany({
    where: { companyId: params.id },
    select: { fiscalYear: true, periodType: true }
  });

  const existingKeys = new Set<string>();
  for (const item of existing as Array<{ fiscalYear: string; periodType: 'audited' | 'interim_unaudited' }>) {
    existingKeys.add(`${item.fiscalYear}::${item.periodType}`);
  }
  let created = 0;
  let updated = 0;

  for (const row of rows) {
    const key = `${row.fiscalYear}::${row.periodType}`;

    await prisma.financialData.upsert({
      where: {
        companyId_fiscalYear_periodType: {
          companyId: params.id,
          fiscalYear: row.fiscalYear,
          periodType: row.periodType
        }
      },
      create: {
        companyId: params.id,
        fiscalYear: row.fiscalYear,
        periodType: row.periodType,
        salesRevenue: row.salesRevenue,
        totalAssets: row.totalAssets,
        netWorth: row.netWorth,
        notes: row.notes
      },
      update: {
        salesRevenue: row.salesRevenue,
        totalAssets: row.totalAssets,
        netWorth: row.netWorth,
        notes: row.notes
      }
    });

    if (existingKeys.has(key)) {
      updated += 1;
    } else {
      created += 1;
      existingKeys.add(key);
    }
  }

  await logAudit({
    companyId: params.id,
    userId: permission.auth.userId,
    userEmail: 'manager@example.com',
    action: 'financial_data.import',
    entityType: 'financial_data',
    entityId: params.id,
    changes: {
      importedCount: { before: null, after: rows.length },
      created: { before: null, after: created },
      updated: { before: null, after: updated },
      errorCount: { before: null, after: errors.length }
    }
  });

  return NextResponse.json(
    {
      importedCount: rows.length,
      created,
      updated,
      errors,
      message: errors.length > 0 ? 'Import completed with row validation errors.' : 'Import completed successfully.'
    },
    { status: 200 }
  );
}