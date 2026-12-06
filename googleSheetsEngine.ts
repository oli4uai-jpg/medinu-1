import type { GoogleSheetsLeadConfig, LeadRecord } from '../src/types/csc.ts';

export const DEFAULT_LINKED_LEADS_EMAIL = 'candidatesscreeningcell@gmail.com';
export const DEFAULT_SHEET_TITLE = 'CSC GlobalPath — Unified Leads Sheet';
export const DEFAULT_SHEET_TAB = 'CSC Unified Leads';

export const LEAD_SHEET_HEADERS = [
  'Lead ID',
  'Enrolled At (IST)',
  'Full Name',
  'Mobile / WhatsApp',
  'Email',
  'City / State',
  'Preferred Country',
  'Course / Program',
  'Lead Source',
  'CRM Status',
  'Notes',
];

export const DEFAULT_GOOGLE_SHEETS_CONFIG: GoogleSheetsLeadConfig = {
  spreadsheetId: null,
  spreadsheetTitle: DEFAULT_SHEET_TITLE,
  spreadsheetUrl: null,
  sheetName: DEFAULT_SHEET_TAB,
  linkedEmail: DEFAULT_LINKED_LEADS_EMAIL,
  emailSharedStatus: 'Not Shared',
  autoEnrollOnSubmit: false,
  lastSyncedAt: null,
  totalEnrolledRows: 0,
  connectedByEmail: null,
};

export function extractSpreadsheetId(input: string): string | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  const urlMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]{15,120})/);
  const candidate = urlMatch ? urlMatch[1] : trimmed;
  if (/^[a-zA-Z0-9-_]{15,120}$/.test(candidate)) {
    return candidate;
  }
  return null;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function sanitizeSheetFormulaCell(value: string): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ').trim();
  // Prevent CSV/spreadsheet formula injection from untrusted lead fields
  if (/^[=+\-@]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

export function formatIstTimestamp(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-IN', {
      timeZone: 'Asia/Kolkata',
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function leadToSheetRow(lead: LeadRecord): string[] {
  return [
    sanitizeSheetFormulaCell(lead.id),
    sanitizeSheetFormulaCell(formatIstTimestamp(lead.createdAt)),
    sanitizeSheetFormulaCell(lead.name),
    sanitizeSheetFormulaCell(lead.mobile),
    sanitizeSheetFormulaCell(lead.email),
    sanitizeSheetFormulaCell(lead.cityState || 'India'),
    sanitizeSheetFormulaCell(lead.preferredCountry || 'Undecided'),
    sanitizeSheetFormulaCell(lead.preferredCourse || 'MBBS / Counselling'),
    sanitizeSheetFormulaCell(lead.source),
    sanitizeSheetFormulaCell(lead.status),
    sanitizeSheetFormulaCell(lead.notes || ''),
  ];
}

function quoteTabName(sheetName: string): string {
  const clean = sheetName.replace(/'/g, "''").trim() || DEFAULT_SHEET_TAB;
  return `'${clean}'`;
}

async function parseGoogleJson(res: Response): Promise<Record<string, unknown>> {
  const text = await res.text();
  try {
    return JSON.parse(text) as Record<string, unknown>;
  } catch {
    return { raw: text };
  }
}

function getGoogleErrorMessage(data: Record<string, unknown>, fallback: string): string {
  const errObj = data.error as { message?: string; status?: string } | undefined;
  if (errObj?.message) return errObj.message;
  if (typeof data.error_description === 'string') return data.error_description;
  return fallback;
}

export async function createUnifiedLeadsSpreadsheet(
  accessToken: string,
  title: string,
  sheetName: string
): Promise<{
  spreadsheetId: string;
  spreadsheetUrl: string;
  spreadsheetTitle: string;
  sheetName: string;
  sheetNames: string[];
}> {
  const safeTitle = title.trim() || DEFAULT_SHEET_TITLE;
  const safeTab = sheetName.trim() || DEFAULT_SHEET_TAB;

  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title: safeTitle,
        timeZone: 'Asia/Kolkata',
      },
      sheets: [
        {
          properties: {
            title: safeTab,
            gridProperties: {
              frozenRowCount: 1,
            },
          },
        },
      ],
    }),
  });

  const createData = await parseGoogleJson(createRes);
  if (!createRes.ok) {
    throw new Error(
      getGoogleErrorMessage(createData, `Failed to create Google Sheet (HTTP ${createRes.status}).`)
    );
  }

  const spreadsheetId = String(createData.spreadsheetId || '');
  const spreadsheetUrl =
    String(createData.spreadsheetUrl || '') ||
    `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

  const sheetsArr = Array.isArray(createData.sheets) ? createData.sheets : [];
  const sheetNames = sheetsArr
    .map((s) => String((s as { properties?: { title?: string } })?.properties?.title || ''))
    .filter(Boolean);
  const actualTab = sheetNames[0] || safeTab;

  await ensureSheetHeaders(accessToken, spreadsheetId, actualTab);

  return {
    spreadsheetId,
    spreadsheetUrl,
    spreadsheetTitle: safeTitle,
    sheetName: actualTab,
    sheetNames: sheetNames.length > 0 ? sheetNames : [actualTab],
  };
}

export async function fetchSpreadsheetMetadata(
  accessToken: string,
  spreadsheetId: string
): Promise<{
  spreadsheetId: string;
  spreadsheetTitle: string;
  spreadsheetUrl: string;
  sheetNames: string[];
}> {
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}?fields=spreadsheetId,spreadsheetUrl,properties.title,sheets.properties.title`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    }
  );
  const data = await parseGoogleJson(res);
  if (!res.ok) {
    throw new Error(
      getGoogleErrorMessage(
        data,
        `Could not read spreadsheet metadata (HTTP ${res.status}). Check that you have access to this sheet.`
      )
    );
  }

  const props = (data.properties || {}) as { title?: string };
  const sheetsArr = Array.isArray(data.sheets) ? data.sheets : [];
  const sheetNames = sheetsArr
    .map((s) => String((s as { properties?: { title?: string } })?.properties?.title || ''))
    .filter(Boolean);

  return {
    spreadsheetId: String(data.spreadsheetId || spreadsheetId),
    spreadsheetTitle: String(props.title || DEFAULT_SHEET_TITLE),
    spreadsheetUrl:
      String(data.spreadsheetUrl || '') ||
      `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`,
    sheetNames,
  };
}

export async function ensureSheetHeaders(
  accessToken: string,
  spreadsheetId: string,
  sheetName: string
): Promise<void> {
  const headerRange = `${quoteTabName(sheetName)}!A1:K1`;
  const readRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${encodeURIComponent(headerRange)}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  if (readRes.ok) {
    const existing = await parseGoogleJson(readRes);
    const values = Array.isArray(existing.values) ? existing.values : [];
    if (values.length > 0 && Array.isArray(values[0]) && values[0].length >= 3) {
      return;
    }
  }

  const putRes = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${encodeURIComponent(headerRange)}?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range: headerRange,
        majorDimension: 'ROWS',
        values: [LEAD_SHEET_HEADERS],
      }),
    }
  );
  if (!putRes.ok) {
    const errData = await parseGoogleJson(putRes);
    throw new Error(
      getGoogleErrorMessage(errData, `Failed to write header row to tab "${sheetName}".`)
    );
  }
}

export async function shareSpreadsheetWithEmail(
  accessToken: string,
  spreadsheetId: string,
  emailAddress: string
): Promise<{ shared: boolean; message: string }> {
  const res = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(
      spreadsheetId
    )}/permissions?sendNotificationEmail=true`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        type: 'user',
        role: 'writer',
        emailAddress: emailAddress.trim().toLowerCase(),
      }),
    }
  );
  const data = await parseGoogleJson(res);
  if (!res.ok) {
    return {
      shared: false,
      message: getGoogleErrorMessage(
        data,
        `Could not share spreadsheet with ${emailAddress} (HTTP ${res.status}).`
      ),
    };
  }
  return {
    shared: true,
    message: `Editor access shared with ${emailAddress.trim().toLowerCase()}.`,
  };
}

export async function appendLeadsToSheet(
  accessToken: string,
  spreadsheetId: string,
  sheetName: string,
  leads: LeadRecord[]
): Promise<{ updatedRange: string; updatedRows: number }> {
  if (leads.length === 0) {
    return { updatedRange: '', updatedRows: 0 };
  }

  await ensureSheetHeaders(accessToken, spreadsheetId, sheetName);

  const range = `${quoteTabName(sheetName)}!A:K`;
  const rows = leads.map(leadToSheetRow);

  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        majorDimension: 'ROWS',
        values: rows,
      }),
    }
  );

  const data = await parseGoogleJson(res);
  if (!res.ok) {
    throw new Error(
      getGoogleErrorMessage(data, `Failed to append leads to Google Sheet (HTTP ${res.status}).`)
    );
  }

  const updates = (data.updates || {}) as { updatedRange?: string; updatedRows?: number };
  return {
    updatedRange: String(updates.updatedRange || range),
    updatedRows: Number(updates.updatedRows || leads.length),
  };
}

export async function fetchSheetPreviewRows(
  accessToken: string,
  spreadsheetId: string,
  sheetName: string,
  maxRows = 50
): Promise<{ headers: string[]; rows: string[][]; totalRows: number }> {
  const range = `${quoteTabName(sheetName)}!A1:K${Math.max(2, Math.min(maxRows + 1, 200))}`;
  const res = await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(
      spreadsheetId
    )}/values/${encodeURIComponent(range)}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
    }
  );
  const data = await parseGoogleJson(res);
  if (!res.ok) {
    throw new Error(
      getGoogleErrorMessage(data, `Failed to read rows from tab "${sheetName}".`)
    );
  }
  const values = Array.isArray(data.values)
    ? (data.values as unknown[][]).map((r) => r.map((cell) => String(cell ?? '')))
    : [];
  if (values.length === 0) {
    return { headers: LEAD_SHEET_HEADERS, rows: [], totalRows: 0 };
  }
  return {
    headers: values[0],
    rows: values.slice(1),
    totalRows: Math.max(0, values.length - 1),
  };
}
