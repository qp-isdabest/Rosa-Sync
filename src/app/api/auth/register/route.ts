import { NextResponse } from 'next/server';
import { registerUserInExcel } from '@/lib/excelDb';
import type { UserRole } from '@/types';

export async function POST(request: Request) {
  try {
    const { name, username, password, role, email, unit } = await request.json();

    if (!name || !username || !password || !role) {
      return NextResponse.json(
        { success: false, message: 'Vui lòng điền đầy đủ các thông tin bắt buộc.' },
        { status: 400 }
      );
    }

    if (password.length < 4) {
      return NextResponse.json(
        { success: false, message: 'Mật khẩu phải chứa ít nhất 4 ký tự.' },
        { status: 400 }
      );
    }

    const validRoles: UserRole[] = ['ADMIN', 'COORDINATOR', 'FARM_TECH', 'VIEWER', 'GUEST'];
    if (!validRoles.includes(role)) {
      return NextResponse.json(
        { success: false, message: 'Vai trò người dùng không hợp lệ.' },
        { status: 400 }
      );
    }

    const result = registerUserInExcel({
      name,
      username,
      password,
      role,
      email,
      unit
    });

    if (!result.success) {
      return NextResponse.json(
        { success: false, message: result.message },
        { status: 409 }
      );
    }

    return NextResponse.json({
      success: true,
      message: result.message,
      user: result.user
    });
  } catch (error) {
    console.error('Register API error:', error);
    return NextResponse.json(
      { success: false, message: 'Đã xảy ra lỗi máy chủ nội bộ.' },
      { status: 500 }
    );
  }
}
