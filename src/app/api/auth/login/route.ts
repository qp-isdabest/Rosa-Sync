import { NextResponse } from 'next/server';
import { authenticateUser } from '@/lib/excelDb';

export async function POST(request: Request) {
  try {
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { success: false, message: 'Vui lòng nhập tên đăng nhập và mật khẩu.' },
        { status: 400 }
      );
    }

    const user = authenticateUser(username, password);

    if (!user) {
      return NextResponse.json(
        { success: false, message: 'Tên đăng nhập hoặc mật khẩu không chính xác.' },
        { status: 401 }
      );
    }

    // Trả về thông tin user (ẩn passwordHash)
    const { passwordHash, ...safeUser } = user;

    return NextResponse.json({
      success: true,
      message: 'Đăng nhập thành công!',
      user: safeUser
    });
  } catch (error) {
    console.error('Login API error:', error);
    return NextResponse.json(
      { success: false, message: 'Đã xảy ra lỗi máy chủ nội bộ.' },
      { status: 500 }
    );
  }
}
