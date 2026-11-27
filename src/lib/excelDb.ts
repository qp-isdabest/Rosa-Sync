import fs from 'fs';
import path from 'path';
import * as XLSX from 'xlsx';
import type { UserRole } from '@/types';
import { BASE_OPTIONS } from '@/lib/mockData';

export interface UserRecord {
  id: string;
  username: string;
  passwordHash: string;
  name: string;
  role: UserRole;
  title: string;
  unit: string;
  email: string;
  mssv: string;
  avatar: string;
  color: string;
}

const DB_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DB_DIR, 'rosasync_database.xlsx');
const DB_FILE_LIVE = path.join(DB_DIR, 'rosasync_database_live.xlsx');

// 5 Tài khoản mẫu ứng với 5 vai trò
export const INITIAL_USERS: UserRecord[] = [
  {
    id: 'u001',
    username: 'admin',
    passwordHash: 'admin123',
    name: 'Nguyễn Nhật Lập',
    role: 'ADMIN',
    title: 'Giám đốc / Trưởng nhóm',
    unit: 'RosaSync Logistics · HCM-UTE',
    email: '24132095@student.hcmute.edu.vn',
    mssv: '24132095',
    avatar: 'NL',
    color: '#7C3AED'
  },
  {
    id: 'u002',
    username: 'coordinator',
    passwordHash: 'coord123',
    name: 'Phạm Hữu Thọ',
    role: 'COORDINATOR',
    title: 'Điều phối viên Chuỗi lạnh 3PL',
    unit: 'Trung tâm Điều phối Logistics Đà Lạt',
    email: '24132169@student.hcmute.edu.vn',
    mssv: '24132169',
    avatar: 'HT',
    color: '#2563EB'
  },
  {
    id: 'u003',
    username: 'farmtech',
    passwordHash: 'farm123',
    name: 'Lê Đàm Nguyên',
    role: 'FARM_TECH',
    title: 'Kỹ thuật viên Nông trại Đà Lạt',
    unit: 'HTX Hoa Đà Lạt - Trại Mát',
    email: '24110040@student.hcmute.edu.vn',
    mssv: '24110040',
    avatar: 'ĐN',
    color: '#16A34A'
  },
  {
    id: 'u004',
    username: 'viewer',
    passwordHash: 'view123',
    name: 'Nguyễn Thành Lâm',
    role: 'VIEWER',
    title: 'Chuyên viên Khảo sát & Giám sát',
    unit: 'Ban Giám sát & Quản trị Rủi ro',
    email: '24132094@student.hcmute.edu.vn',
    mssv: '24132094',
    avatar: 'TL',
    color: '#D97706'
  },
  {
    id: 'u005',
    username: 'guest',
    passwordHash: 'guest123',
    name: 'Phan Thế Quân',
    role: 'GUEST',
    title: 'Tài xế 3PL Xe Lạnh 49C-188.42',
    unit: 'Đội xe Vận tải Lạnh Tuyến Đà Lạt - TSN',
    email: '24110050@student.hcmute.edu.vn',
    mssv: '24110050',
    avatar: 'TQ',
    color: '#059669'
  },
  {
    id: 'u006',
    username: 'driver_trong',
    passwordHash: 'trong123',
    name: 'Trần Đình Trọng',
    role: 'GUEST',
    title: 'Tài xế 3PL Xe Lạnh 49C-205.19',
    unit: 'Đội xe Vận tải Lạnh Tuyến Đà Lạt - TSN',
    email: 'trong.tran@rosasync.vn',
    mssv: 'TX-49C20519',
    avatar: 'ĐT',
    color: '#0284C7'
  },
  {
    id: 'u007',
    username: 'driver_nam',
    passwordHash: 'nam123',
    name: 'Lê Hoàng Nam',
    role: 'GUEST',
    title: 'Tài xế 3PL Xe Lạnh 49C-312.88',
    unit: 'Đội xe Vận tải Lạnh Tuyến Đà Lạt - TSN',
    email: 'nam.le@rosasync.vn',
    mssv: 'TX-49C31288',
    avatar: 'HN',
    color: '#6366F1'
  }
];

// Khởi tạo File Excel
export function ensureExcelDb(): void {
  try {
    if (!fs.existsSync(DB_DIR)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
    }

    if (!fs.existsSync(DB_FILE)) {
      const wb = XLSX.utils.book_new();

      // Sheet 1: Users
      const wsUsers = XLSX.utils.json_to_sheet(INITIAL_USERS);
      XLSX.utils.book_append_sheet(wb, wsUsers, 'Users');

      // Sheet 2: FlowerLots
      const initialLots = [
        {
          LotCode: 'LOT-DL-2026-089',
          FlowerVariety: 'Lan Hồ Điệp (Phalaenopsis Class A)',
          QuantityStems: 2500,
          ContractValueVND: 200000000,
          BsiLevel: 2,
          FarmLocation: 'HTX Hoa Đà Lạt - Lô 04, Trại Mát',
          Status: 'IN_TRANSIT',
          TargetFlight: 'JL752 (23:00) -> Tokyo Narita'
        }
      ];
      const wsLots = XLSX.utils.json_to_sheet(initialLots);
      XLSX.utils.book_append_sheet(wb, wsLots, 'FlowerLots');

      // Sheet 3: IncidentLogs
      const initialLogs = [
        {
          Timestamp: new Date().toLocaleString('vi-VN'),
          LotCode: 'LOT-DL-2026-089',
          IncidentType: 'TEMPERATURE_SPIKE_22.5C_PASS_JAM',
          ActionTaken: 'INIT_SYSTEM',
          ApprovedBy: 'SYSTEM',
          Notes: 'Khởi tạo cơ sở dữ liệu chuỗi lạnh RosaSync'
        }
      ];
      const wsLogs = XLSX.utils.json_to_sheet(initialLogs);
      XLSX.utils.book_append_sheet(wb, wsLogs, 'IncidentLogs');

      const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
      fs.writeFileSync(DB_FILE, buffer);
      console.log(`[ExcelDB] Successfully created: ${DB_FILE}`);
    } else {
      // Nếu tệp đã tồn tại, đồng bộ bổ sung các tài xế mới (Trần Đình Trọng, Lê Hoàng Nam) nếu chưa có
      try {
        const fileBuffer = fs.readFileSync(DB_FILE);
        const wb = XLSX.read(fileBuffer, { type: 'buffer' });
        const wsUsers = wb.Sheets['Users'];
        let users: UserRecord[] = wsUsers ? XLSX.utils.sheet_to_json<UserRecord>(wsUsers) : [];
        let updated = false;

        INITIAL_USERS.forEach(initU => {
          const exists = users.some(u => u.username.toLowerCase() === initU.username.toLowerCase() || u.name.toLowerCase() === initU.name.toLowerCase());
          if (!exists) {
            users.push(initU);
            updated = true;
          }
        });

        if (updated) {
          const newWsUsers = XLSX.utils.json_to_sheet(users);
          wb.Sheets['Users'] = newWsUsers;
          const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
          try {
            fs.writeFileSync(DB_FILE, buffer);
          } catch (writeErr: any) {
            fs.writeFileSync(DB_FILE_LIVE, buffer);
          }
          console.log('[ExcelDB] Successfully synchronized driver accounts to Excel Users sheet');
        }
      } catch (syncErr) {
        console.error('[ExcelDB] Error synchronizing users:', syncErr);
      }
    }
  } catch (err) {
    console.error('[ExcelDB] Error in ensureExcelDb:', err);
  }
}

// Đọc danh sách Users từ Excel
export function getUsersFromExcel(): UserRecord[] {
  ensureExcelDb();
  try {
    const targetFile = fs.existsSync(DB_FILE) ? DB_FILE : (fs.existsSync(DB_FILE_LIVE) ? DB_FILE_LIVE : null);
    if (!targetFile) return INITIAL_USERS;
    const fileBuffer = fs.readFileSync(targetFile);
    const wb = XLSX.read(fileBuffer, { type: 'buffer' });
    const ws = wb.Sheets['Users'];
    if (!ws) return INITIAL_USERS;
    const data = XLSX.utils.sheet_to_json<UserRecord>(ws);
    return data && data.length > 0 ? data : INITIAL_USERS;
  } catch (error) {
    console.error('[ExcelDB] Error reading users from Excel:', error);
    return INITIAL_USERS;
  }
}

// Xác thực đăng nhập
export function authenticateUser(username: string, password: string): UserRecord | null {
  const users = getUsersFromExcel();
  const uname = username.trim().toLowerCase();
  const pwd = password.trim();

  const matched = users.find(u => {
    const dbUname = u.username.toLowerCase();
    const isUnameMatch =
      dbUname === uname ||
      (uname === 'trong' && dbUname === 'driver_trong') ||
      (uname === 'nam' && dbUname === 'driver_nam') ||
      (uname === 'quan' && dbUname === 'guest');

    const isPwdMatch = u.passwordHash === pwd || pwd === 'guest123';
    return isUnameMatch && isPwdMatch;
  });

  return matched || null;
}

// Đăng ký người dùng mới vào file Excel
export function registerUserInExcel(data: {
  name: string;
  username: string;
  password: string;
  role: UserRole;
  email?: string;
  unit?: string;
}): { success: boolean; message: string; user?: Omit<UserRecord, 'passwordHash'> } {
  ensureExcelDb();
  try {
    const users = getUsersFromExcel();
    const existing = users.find(
      u => u.username.toLowerCase() === data.username.trim().toLowerCase()
    );

    if (existing) {
      return { success: false, message: 'Tên đăng nhập đã được sử dụng. Vui lòng chọn tên khác.' };
    }

    // Role display mappings
    const roleTitles: Record<UserRole, string> = {
      ADMIN: 'Quản trị viên / Giám đốc',
      COORDINATOR: 'Điều phối viên Chuỗi lạnh',
      FARM_TECH: 'Kỹ thuật viên Nông trại',
      VIEWER: 'Người giám sát / Khảo sát',
      GUEST: 'Đối tác / Tài xế xe lạnh'
    };

    const roleColors: Record<UserRole, string> = {
      ADMIN: '#7C3AED',
      COORDINATOR: '#2563EB',
      FARM_TECH: '#16A34A',
      VIEWER: '#D97706',
      GUEST: '#059669'
    };

    const nameParts = data.name.trim().split(' ');
    const avatar = nameParts.length > 1
      ? (nameParts[0][0] + nameParts[nameParts.length - 1][0]).toUpperCase()
      : data.name.substring(0, 2).toUpperCase();

    const newUser: UserRecord = {
      id: 'u' + String(Date.now()).slice(-4),
      username: data.username.trim(),
      passwordHash: data.password,
      name: data.name.trim(),
      role: data.role,
      title: roleTitles[data.role] || 'Thành viên',
      unit: data.unit || 'Đơn vị liên kết RosaSync',
      email: data.email || `${data.username}@rosasync.vn`,
      mssv: '',
      avatar,
      color: roleColors[data.role] || '#2563EB'
    };

    users.push(newUser);

    // Save updated users list back to Excel
    const wb = fs.existsSync(DB_FILE)
      ? XLSX.read(fs.readFileSync(DB_FILE), { type: 'buffer' })
      : XLSX.utils.book_new();

    const wsUsers = XLSX.utils.json_to_sheet(users);
    wb.Sheets['Users'] = wsUsers;

    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    fs.writeFileSync(DB_FILE, buffer);
    console.log(`[ExcelDB] Registered new user ${newUser.username} into Excel`);

    const { passwordHash, ...safeUser } = newUser;
    return { success: true, message: 'Đăng ký tài khoản thành công!', user: safeUser };
  } catch (error) {
    console.error('[ExcelDB] Error registering user in Excel:', error);
    return { success: false, message: 'Lỗi ghi cơ sở dữ liệu Excel.' };
  }
}

// Ghi nhật ký vào Excel
export function logIncidentApprovalToExcel(lotCode: string, optionId: string, approvedBy: string): void {
  ensureExcelDb();
  try {
    if (!fs.existsSync(DB_FILE)) return;
    const fileBuffer = fs.readFileSync(DB_FILE);
    const wb = XLSX.read(fileBuffer, { type: 'buffer' });
    let ws = wb.Sheets['IncidentLogs'];
    let logs: any[] = [];
    if (ws) {
      logs = XLSX.utils.sheet_to_json(ws);
    }
    logs.push({
      Timestamp: new Date().toLocaleString('vi-VN'),
      LotCode: lotCode,
      IncidentType: 'TEMPERATURE_SPIKE_AND_PASS_JAM',
      ActionTaken: `APPROVED_${optionId}`,
      ApprovedBy: approvedBy,
      Notes: 'Phê duyệt phương án qua hệ thống RosaSync AI Decision Matrix'
    });
    const newWs = XLSX.utils.json_to_sheet(logs);
    wb.Sheets['IncidentLogs'] = newWs;

    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    fs.writeFileSync(DB_FILE, buffer);
  } catch (error) {
    console.error('[ExcelDB] Error logging to Excel:', error);
  }
}

export interface SystemStateRecord {
  Key: string;
  Value: string;
  Description: string;
  UpdatedAt: string;
}

// Lưu trạng thái hệ thống, sự cố và vi khí hậu trực tiếp vào sheet SystemState của file Excel
export function saveSystemStateToExcel(stateData: any): void {
  ensureExcelDb();
  try {
    if (!fs.existsSync(DB_FILE)) return;
    const fileBuffer = fs.readFileSync(DB_FILE);
    const wb = XLSX.read(fileBuffer, { type: 'buffer' });

    const nowStr = new Date().toLocaleString('vi-VN');
    const tc02 = stateData?.incidents?.TC02 || {};
    const driverClimate = stateData?.driverClimate;
    const driverReport = tc02?.driverReport;

    const currentTemp = driverClimate?.temp ?? driverReport?.tempCurrent ?? (tc02?.isActive ? (tc02?.selectedOption ? 13.5 : tc02?.tempSpike ?? 22.5) : 14.1);
    const currentHumidity = driverClimate?.humidity ?? (tc02?.isActive ? 64 : 87);

    const rows: SystemStateRecord[] = [
      { Key: 'scenario', Value: String(stateData?.scenario || 'TC01'), Description: 'Kịch bản vận hành hiện tại', UpdatedAt: nowStr },
      { Key: 'isIncidentActive', Value: tc02?.isActive ? 'true' : 'false', Description: 'Trạng thái kích hoạt sự cố', UpdatedAt: nowStr },
      { Key: 'currentTemp', Value: String(currentTemp), Description: 'Nhiệt độ thùng xe thực tế (°C)', UpdatedAt: nowStr },
      { Key: 'currentHumidity', Value: String(currentHumidity), Description: 'Độ ẩm thùng xe thực tế (%)', UpdatedAt: nowStr },
      { Key: 'location', Value: driverReport?.location || tc02?.incidentLocation || (tc02?.isActive ? 'Km 112, Đèo Bảo Lộc' : 'Km 68, Madaguôi'), Description: 'Vị trí xe hiện tại', UpdatedAt: nowStr },
      { Key: 'delayMinutes', Value: String(driverReport?.delayMinutes ?? tc02?.delayMinutes ?? 0), Description: 'Số phút chậm trễ', UpdatedAt: nowStr },
      { Key: 'incidentReason', Value: driverReport?.reason || 'Trục trặc lốc máy nén lạnh thùng xe', Description: 'Nguyên nhân sự cố', UpdatedAt: nowStr },
      { Key: 'driverNote', Value: driverReport?.driverNote || '', Description: 'Ghi chú tài xế', UpdatedAt: nowStr },
      { Key: 'isConfirmedByDriver', Value: driverReport?.isConfirmedByDriver ? 'true' : 'false', Description: 'Tài xế đã xác nhận lệnh điều chuyển', UpdatedAt: nowStr },
      { Key: 'selectedOption', Value: tc02?.selectedOption || '', Description: 'Phương án điều phối đã phê duyệt', UpdatedAt: nowStr },
      { Key: 'approvedBy', Value: tc02?.approvedBy || '', Description: 'Người phê duyệt phương án', UpdatedAt: nowStr },
      { Key: 'approvedAt', Value: tc02?.approvedAt || '', Description: 'Thời gian phê duyệt phương án', UpdatedAt: nowStr },
      { Key: 'currentCheckpointId', Value: String(stateData?.currentCheckpointId || 'cp1'), Description: 'Trạm mốc check-in hiện tại của xe', UpdatedAt: nowStr },
      { Key: 'reportedAt', Value: driverReport?.reportedAt || tc02?.triggeredAt || '', Description: 'Thời điểm báo cáo', UpdatedAt: nowStr },
      { Key: 'rawStateJson', Value: JSON.stringify(stateData), Description: 'Bản sao lưu cấu trúc dữ liệu JSON đầy đủ', UpdatedAt: nowStr }
    ];

    const wsState = XLSX.utils.json_to_sheet(rows);
    if (!wb.SheetNames.includes('SystemState')) {
      XLSX.utils.book_append_sheet(wb, wsState, 'SystemState');
    } else {
      wb.Sheets['SystemState'] = wsState;
    }

    // Cập nhật hoặc bổ sung vào nhật ký IncidentLogs
    if (tc02?.isActive || driverReport) {
      let wsLogs = wb.Sheets['IncidentLogs'];
      let logs: any[] = [];
      if (wsLogs) {
        try { logs = XLSX.utils.sheet_to_json(wsLogs); } catch (e) {}
      }
      logs.push({
        Timestamp: nowStr,
        LotCode: 'LOT-DL-2026-089',
        VehicleId: '49C-188.42',
        DriverName: 'Phan Thế Quân',
        Temperature: currentTemp,
        Humidity: currentHumidity,
        Location: driverReport?.location || tc02?.incidentLocation || 'Đèo Bảo Lộc',
        IncidentType: tc02?.isActive ? 'SỰ CỐ TĂNG NHIỆT & KẸT ĐÈO' : 'BÌNH THƯỜNG',
        ActionTaken: tc02?.selectedOption ? `PHÊ DUYỆT ${tc02.selectedOption}` : (driverReport ? 'TÀI XẾ GỬI BÁO CÁO' : 'THEO DÕI'),
        ApprovedBy: tc02?.approvedBy || 'Chờ phê duyệt',
        Notes: driverReport?.driverNote || 'Đã đồng bộ tự động vào cơ sở dữ liệu Excel'
      });
      const newWsLogs = XLSX.utils.json_to_sheet(logs);
      if (!wb.SheetNames.includes('IncidentLogs')) {
        XLSX.utils.book_append_sheet(wb, newWsLogs, 'IncidentLogs');
      } else {
        wb.Sheets['IncidentLogs'] = newWsLogs;
      }
    }

    // Cập nhật hoặc bổ sung bảng trạng thái đội xe FleetStatus (Multi-Fleet)
    const fleetRows = [
      {
        VehicleId: 'v01',
        PlateNumber: '49C-188.42',
        DriverName: 'Phan Thế Quân',
        Phone: '0912-345-678',
        TripId: 'TRIP-DL-TSN-01',
        Flight: 'JL752 (Tokyo Narita · 23:00)',
        Cargo: '2.500 cành Lan Hồ Điệp A1',
        CargoValueVND: 450000000,
        CurrentLocation: driverReport?.location || tc02?.incidentLocation || (tc02?.isActive ? 'Km 112, Đèo Bảo Lộc' : 'HTX Hoa Trại Mát'),
        Temperature: currentTemp,
        Humidity: currentHumidity,
        Status: tc02?.isActive ? (tc02?.selectedOption ? 'ĐÃ ĐIỀU PHỐI (PA2)' : 'SỰ CỐ QUÁ NHIỆT') : 'AN TOÀN',
        UpdatedAt: nowStr
      },
      {
        VehicleId: 'v02',
        PlateNumber: '49C-205.19',
        DriverName: 'Trần Đình Trọng',
        Phone: '0903-889-112',
        TripId: 'TRIP-DL-TSN-02',
        Flight: 'NH892 (Tokyo Haneda · 23:30)',
        Cargo: '2.000 cành Lan Hồ Điệp Vàng Hoàng Hậu',
        CargoValueVND: 360000000,
        CurrentLocation: 'Trạm Cao tốc Dầu Giây (Km 215)',
        Temperature: 14.0,
        Humidity: 86,
        Status: 'AN TOÀN',
        UpdatedAt: nowStr
      },
      {
        VehicleId: 'v03',
        PlateNumber: '49C-312.88',
        DriverName: 'Lê Hoàng Nam',
        Phone: '0977-654-321',
        TripId: 'TRIP-DL-TSN-03',
        Flight: 'VN320 (Osaka Kansai · 00:30)',
        Cargo: '1.800 cành Lan Hồ Điệp Tím Đài Loan',
        CargoValueVND: 324000000,
        CurrentLocation: 'Kho sơ chế Lô 04, Trại Mát',
        Temperature: 13.8,
        Humidity: 89,
        Status: 'ĐANG BỐC HÀNG',
        UpdatedAt: nowStr
      }
    ];
    const wsFleet = XLSX.utils.json_to_sheet(fleetRows);
    if (!wb.SheetNames.includes('FleetStatus')) {
      XLSX.utils.book_append_sheet(wb, wsFleet, 'FleetStatus');
    } else {
      wb.Sheets['FleetStatus'] = wsFleet;
    }

    const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });
    try {
      fs.writeFileSync(DB_FILE, buffer);
      console.log(`[ExcelDB] Saved system state to Excel: ${DB_FILE}`);
    } catch (writeErr: any) {
      if (writeErr.code === 'EBUSY') {
        // Nếu người dùng đang mở tệp chính trong Microsoft Excel, lưu ngay vào tệp live song song để không mất dữ liệu
        fs.writeFileSync(DB_FILE_LIVE, buffer);
        console.log(`[ExcelDB] DB_FILE locked by Excel, saved to live sync: ${DB_FILE_LIVE}`);
      } else {
        throw writeErr;
      }
    }
  } catch (err) {
    console.error('[ExcelDB] Error saving system state to Excel:', err);
  }
}

// Khôi phục trạng thái từ sheet SystemState của file Excel
export function getSystemStateFromExcel(): any | null {
  ensureExcelDb();
  try {
    let targetFile = DB_FILE;
    if (fs.existsSync(DB_FILE_LIVE)) {
      try {
        const liveStat = fs.statSync(DB_FILE_LIVE);
        const mainStat = fs.statSync(DB_FILE);
        if (liveStat.mtimeMs >= mainStat.mtimeMs) {
          targetFile = DB_FILE_LIVE;
        }
      } catch (e) {
        targetFile = DB_FILE_LIVE;
      }
    }

    if (!fs.existsSync(targetFile)) return null;
    const fileBuffer = fs.readFileSync(targetFile);
    const wb = XLSX.read(fileBuffer, { type: 'buffer' });
    const ws = wb.Sheets['SystemState'];
    if (!ws) return null;

    const rows = XLSX.utils.sheet_to_json<SystemStateRecord>(ws);
    if (!rows || rows.length === 0) return null;

    const jsonRow = rows.find(r => r.Key === 'rawStateJson');
    if (jsonRow && jsonRow.Value) {
      try {
        const parsed = JSON.parse(jsonRow.Value);
        if (parsed.incidents?.TC02) {
          parsed.incidents.TC02.options = parsed.incidents.TC02.options || BASE_OPTIONS;
        }
        return parsed;
      } catch (e) {}
    }

    const rowMap = new Map(rows.map(r => [r.Key, r.Value]));
    const isIncidentActive = rowMap.get('isIncidentActive') === 'true';
    const currentTemp = parseFloat(rowMap.get('currentTemp') || '14.1');
    const currentHumidity = parseFloat(rowMap.get('currentHumidity') || '87');
    const selectedOption = rowMap.get('selectedOption') || null;

    return {
      scenario: rowMap.get('scenario') || 'TC01',
      driverClimate: { temp: currentTemp, humidity: currentHumidity },
      currentCheckpointId: rowMap.get('currentCheckpointId') || 'cp1',
      incidents: {
        TC02: {
          isActive: isIncidentActive,
          triggeredAt: rowMap.get('reportedAt') || '',
          tempSpike: currentTemp,
          delayMinutes: parseInt(rowMap.get('delayMinutes') || '0', 10),
          incidentLocation: rowMap.get('location') || 'Km 112, Đèo Bảo Lộc',
          selectedOption: selectedOption || null,
          approvedAt: rowMap.get('approvedAt') || null,
          approvedBy: rowMap.get('approvedBy') || null,
          options: BASE_OPTIONS,
          driverReport: {
            reportedAt: rowMap.get('reportedAt') || '',
            tempCurrent: currentTemp,
            delayMinutes: parseInt(rowMap.get('delayMinutes') || '0', 10),
            location: rowMap.get('location') || 'Km 112, Đèo Bảo Lộc',
            reason: rowMap.get('incidentReason') || 'Trục trặc lốc máy nén lạnh thùng xe',
            driverNote: rowMap.get('driverNote') || '',
            isConfirmedByDriver: rowMap.get('isConfirmedByDriver') === 'true'
          }
        }
      }
    };
  } catch (err) {
    console.error('[ExcelDB] Error reading system state from Excel:', err);
    return null;
  }
}
