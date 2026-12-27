import { google } from "googleapis";

export type SheetCategory =
  | "NEW_LEAD"
  | "QUALIFIED_LEAD"
  | "BOOKED_APPOINTMENT"
  | "FOLLOW_UP"
  | "LOST_INACTIVE";

const SHEET_TAB_MAP: Record<SheetCategory, string> = {
  NEW_LEAD: "New Leads",
  QUALIFIED_LEAD: "Qualified Leads",
  BOOKED_APPOINTMENT: "Booked Appointments",
  FOLLOW_UP: "Follow-Up",
  LOST_INACTIVE: "Lost-Inactive",
};

export interface SheetLeadRow {
  leadId: string;
  createdAt: string;
  fullName: string;
  email: string;
  phone: string;
  source: string;
  requestedService: string;
  preferredBarber: string;
  preferredDate: string;
  preferredTime: string;
  totalScore: number;
  category: SheetCategory;
  aiIntent: string;
  aiBookingInterest: string;
  aiRecommendedAction: string;
  aiSummary: string;
  consent: string;
}

export async function syncLeadToGoogleSheets(
  row: SheetLeadRow
): Promise<{ synced: boolean; sheetRowId?: string; reason?: string }> {
  const spreadsheetId = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const privateKeyRaw = process.env.GOOGLE_PRIVATE_KEY;

  if (!spreadsheetId || !clientEmail || !privateKeyRaw) {
    return {
      synced: false,
      reason: "Google Sheets credentials are not configured yet.",
    };
  }

  try {
    const privateKey = privateKeyRaw.replace(/\\n/g, "\n");
    const auth = new google.auth.JWT({
      email: clientEmail,
      key: privateKey,
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });

    const sheets = google.sheets({ version: "v4", auth });
    const tabName = SHEET_TAB_MAP[row.category] || "New Leads";

    // Lookup existing row by email to prevent duplicates
    const existingRes = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range: `'${tabName}'!A:D`,
    });

    const existingRows = existingRes.data.values || [];
    const matchIndex = existingRows.findIndex(
      (r) => typeof r[3] === "string" && r[3].trim().toLowerCase() === row.email.trim().toLowerCase()
    );

    const values = [
      [
        row.leadId,
        row.createdAt,
        row.fullName,
        row.email,
        row.phone,
        row.source,
        row.requestedService,
        row.preferredBarber,
        row.preferredDate,
        row.preferredTime,
        row.totalScore,
        tabName,
        row.aiIntent,
        row.aiBookingInterest,
        row.aiRecommendedAction,
        row.aiSummary,
        row.consent,
      ],
    ];

    if (matchIndex >= 1) {
      const rowNum = matchIndex + 1;
      await sheets.spreadsheets.values.update({
        spreadsheetId,
        range: `'${tabName}'!A${rowNum}:Q${rowNum}`,
        valueInputOption: "USER_ENTERED",
        requestBody: { values },
      });
      return { synced: true, sheetRowId: `${tabName}!A${rowNum}` };
    }

    const appendRes = await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: `'${tabName}'!A:Q`,
      valueInputOption: "USER_ENTERED",
      insertDataOption: "INSERT_ROWS",
      requestBody: { values },
    });

    return {
      synced: true,
      sheetRowId: appendRes.data.updates?.updatedRange || `${tabName}!APPEND`,
    };
  } catch (err) {
    console.error("[GoogleSheets] Failed to sync lead:", err);
    return {
      synced: false,
      reason: err instanceof Error ? err.message : "Unknown Google Sheets error",
    };
  }
}
