import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { saveSystemStateToExcel, getSystemStateFromExcel } from '@/lib/excelDb';

// In-memory cache cho môi trường Serverless (Vercel) để đồng bộ thời gian thực giữa các tài khoản
declare global {
  // eslint-disable-next-line no-var
  var __ROSASYNC_SERVER_STATE__: any;
}

const STATE_FILE = path.join(process.cwd(), 'data', 'incident_state.json');

export async function GET() {
  try {
    // 1. Kiểm tra cache trong bộ nhớ Serverless trước (cập nhật mới nhất giữa các request)
    if (globalThis.__ROSASYNC_SERVER_STATE__) {
      return NextResponse.json({
        success: true,
        data: globalThis.__ROSASYNC_SERVER_STATE__,
        source: 'memory'
      });
    }

    // 2. Khôi phục từ file Excel nếu đang chạy trên localhost / Node server
    try {
      const excelState = getSystemStateFromExcel();
      if (excelState) {
        globalThis.__ROSASYNC_SERVER_STATE__ = excelState;
        return NextResponse.json({ success: true, data: excelState, source: 'excel' });
      }
    } catch {
      // Bỏ qua lỗi đọc Excel trên môi trường serverless
    }

    // 3. Dự phòng file JSON
    try {
      if (fs.existsSync(STATE_FILE)) {
        const content = fs.readFileSync(STATE_FILE, 'utf-8');
        const parsed = JSON.parse(content);
        globalThis.__ROSASYNC_SERVER_STATE__ = parsed;
        return NextResponse.json({ success: true, data: parsed, source: 'json' });
      }
    } catch {
      // Bỏ qua lỗi đọc file trên serverless
    }

    return NextResponse.json({ success: true, data: null });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 200 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // 1. Cập nhật ngay vào cache bộ nhớ toàn cục (đảm bảo hoạt động trơn tru trên Vercel)
    globalThis.__ROSASYNC_SERVER_STATE__ = {
      ...(globalThis.__ROSASYNC_SERVER_STATE__ || {}),
      ...body,
      updatedAt: new Date().toISOString()
    };

    // 2. Thử lưu vào Excel (nếu filesystem cho phép ghi)
    try {
      saveSystemStateToExcel(body);
    } catch (e) {
      console.warn('Excel write skipped (Vercel serverless read-only environment):', e);
    }

    // 3. Thử lưu vào JSON (nếu filesystem cho phép ghi)
    try {
      const dataDir = path.join(process.cwd(), 'data');
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      fs.writeFileSync(STATE_FILE, JSON.stringify(globalThis.__ROSASYNC_SERVER_STATE__, null, 2), 'utf-8');
    } catch (e) {
      console.warn('JSON write skipped (Vercel serverless read-only environment):', e);
    }

    return NextResponse.json({
      success: true,
      message: 'Đã lưu trạng thái sự cố và vi khí hậu thành công.',
      data: globalThis.__ROSASYNC_SERVER_STATE__
    });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err.message }, { status: 200 });
  }
}
