import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { saveSystemStateToExcel, getSystemStateFromExcel } from '@/lib/excelDb';

const STATE_FILE = path.join(process.cwd(), 'data', 'incident_state.json');

export async function GET() {
  try {
    // 1. Khôi phục từ file Excel trước
    const excelState = getSystemStateFromExcel();
    if (excelState) {
      return NextResponse.json({ success: true, data: excelState, source: 'excel' });
    }

    // 2. Dự phòng file JSON
    if (fs.existsSync(STATE_FILE)) {
      const content = fs.readFileSync(STATE_FILE, 'utf-8');
      return NextResponse.json({ success: true, data: JSON.parse(content), source: 'json' });
    }
    return NextResponse.json({ success: true, data: null });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // 1. Lưu trực tiếp vào file Excel rosasync_database.xlsx
    saveSystemStateToExcel(body);

    // 2. Dự phòng file JSON
    const dataDir = path.join(process.cwd(), 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(STATE_FILE, JSON.stringify(body, null, 2), 'utf-8');

    return NextResponse.json({ success: true, message: 'Đã lưu trạng thái sự cố và vi khí hậu vào file Excel.' });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 500 });
  }
}
