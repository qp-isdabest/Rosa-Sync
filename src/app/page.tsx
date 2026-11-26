'use client';
import dynamic from 'next/dynamic';
import TopNav from '@/components/TopNav';
import LoginPage from '@/components/LoginPage';
import { useApp } from '@/context/AppContext';

const FarmApp = dynamic(() => import('@/components/FarmApp'), { ssr: false });
const ControlTower = dynamic(() => import('@/components/ControlTower'), { ssr: false });
const IncidentRoom = dynamic(() => import('@/components/IncidentRoom'), { ssr: false });
const GuestPortal = dynamic(() => import('@/components/GuestPortal'), { ssr: false });

function MainContent() {
  const { activePage, currentUser } = useApp();

  // 1. Phân quyền tài xế xe lạnh 3PL: Chỉ thấy duy nhất Cổng Tài Xế
  if (currentUser?.role === 'GUEST') {
    return (
      <main className="min-h-screen bg-[#070b14] pb-12">
        <GuestPortal />
      </main>
    );
  }

  // 2. Phân quyền nội bộ doanh nghiệp (Admin, Điều phối, Kỹ thuật viên):
  // Admin đưa ra chỉ đạo / phê duyệt phương án, KHÔNG THỂ tự xác nhận thay cho tài xế
  return (
    <main className="min-h-screen bg-[#070b14] pb-12">
      {activePage === 'farm' && <FarmApp />}
      {activePage === 'tower' && <ControlTower />}
      {activePage === 'incident' && <IncidentRoom />}
      {activePage === 'guest' && <ControlTower />}
    </main>
  );
}

export default function Home() {
  const { isAuthenticated } = useApp();

  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <>
      <TopNav />
      <MainContent />
    </>
  );
}
