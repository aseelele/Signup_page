import { NextResponse } from "next/server";
import { google } from "googleapis";

type VerifyBody = {
  name: string;
  password: string;
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as VerifyBody;
    const name = (body.name || "").trim();
    const password = (body.password || "").trim();

    if (!name || !password) {
      return NextResponse.json(
        { ok: false, message: "Missing name or password." },
        { status: 400 }
      );
    }

    const sheetId = process.env.GOOGLE_SHEETS_ID;
    const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
    const privateKey = process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, "\n");

    if (!sheetId || !clientEmail || !privateKey) {
      return NextResponse.json(
        { ok: false, message: "Server is not configured." },
        { status: 500 }
      );
    }

    const auth = new google.auth.JWT({
      email: clientEmail,
      key: privateKey,
      scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
    });

    const sheets = google.sheets({ version: "v4", auth });

    // Sheet format assumed:
    // Columns: Name | Password | Verified
    // Example row: Aseel | 1234 | TRUE
    const range = "Users!A2:C";

    const res = await sheets.spreadsheets.values.get({
      spreadsheetId: sheetId,
      range,
    });

    const rows = res.data.values ?? [];

    const match = rows.find((r) => {
      const rName = String(r?.[0] ?? "").trim().toLowerCase();
      const rPass = String(r?.[1] ?? "").trim();
      return rName === name.toLowerCase() && rPass === password;
    });

    if (!match) {
      return NextResponse.json(
        { ok: false, message: "Invalid credentials." },
        { status: 401 }
      );
    }

    const verifiedCell = String(match?.[2] ?? "").trim().toLowerCase();
    const isVerified =
      verifiedCell === "true" || verifiedCell === "yes" || verifiedCell === "1";

    if (!isVerified) {
      return NextResponse.json(
        { ok: false, message: "Account not verified yet." },
        { status: 403 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Verification failed." },
      { status: 500 }
    );
  }
}
