import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import { ensureExcelDb } from '@/lib/excelDb';

export async function GET() {
  try {
    ensureExcelDb();
    let filePath = path.join(process.cwd(), 'data', 'rosasync_database.xlsx');
    const liveFilePath = path.join(process.cwd(), 'data', 'rosasync_database_live.xlsx');

    if (fs.existsSync(liveFilePath)) {
      try {
        const liveStat = fs.statSync(liveFilePath);
        const mainStat = fs.statSync(filePath);
        if (liveStat.mtimeMs >= mainStat.mtimeMs) {
          filePath = liveFilePath;
        }
      } catch (e) {
        filePath = liveFilePath;
      }
    }

    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: 'Database file not found' }, { status: 404 });
    }

    const fileBuffer = fs.readFileSync(filePath);

    return new NextResponse(fileBuffer, {
      status: 200,
      headers: {
        'Content-Disposition': 'attachment; filename="rosasync_database.xlsx"',
        'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      }
    });
  } catch (error) {
    console.error('Download DB error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
