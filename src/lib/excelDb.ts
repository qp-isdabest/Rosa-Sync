import fs from 'fs';
import path from 'path';
import * as XLSX from 'xlsx';
import type { UserRole } from '@/types';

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
    title: 'Tài xế 3PL Xe Lạnh DL-79B',
    unit: 'Đội xe Vận tải Lạnh Tuyến Đà Lạt - TSN',
    email: '24110050@student.hcmute.edu.vn',
    mssv: '24110050',
    avatar: 'TQ',
    color: '#059669'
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
    }
  } catch (err) {
    console.error('[ExcelDB] Error in ensureExcelDb:', err);
  }
}

// Đọc danh sách Users từ Excel
export function getUsersFromExcel(): UserRecord[] {
  ensureExcelDb();
  try {
    if (!fs.existsSync(DB_FILE)) return INITIAL_USERS;
    const fileBuffer = fs.readFileSync(DB_FILE);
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
  const matched = users.find(
    u => u.username.toLowerCase() === username.trim().toLowerCase() && u.passwordHash === password
  );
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
