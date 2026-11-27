'use client';
import dynamic from 'next/dynamic';
import TopNav from '@/components/TopNav';
import LoginPage from '@/components/LoginPage';
import { useApp } from '@/context/AppContext';

const FarmApp = dynamic(() => import('@/components/FarmApp'), { ssr: false });
const ControlTower = dynamic(() => import('@/components/ControlTower'), { ssr: false });
const IncidentRoom = dynamic(() => import('@/components/IncidentRoom'), { ssr: false });
const GuestPortal = dynamic(() => import('@/components/GuestPortal'), { ssr: false });
const SurveyorDashboard = dynamic(() => import('@/components/SurveyorDashboard'), { ssr: false });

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

  // 2. Phân quyền chuyên viên khảo sát & giám sát: Cổng Dữ Liệu & Giám Sát
  if (currentUser?.role === 'VIEWER') {
    return (
      <main className="min-h-screen bg-[#070b14] pb-12">
        <SurveyorDashboard />
      </main>
    );
  }

  // 3. Phân quyền Kỹ thuật viên nông trại: Chỉ thấy RosaFarm
  if (currentUser?.role === 'FARM_TECH') {
    return (
      <main className="min-h-screen bg-[#070b14] pb-12">
        <FarmApp />
      </main>
    );
  }

  // 4. Phân quyền Điều phối viên Chuỗi Lạnh (COORDINATOR): KHÔNG có RosaFarm và Cổng Khảo Sát Giám Sát
  if (currentUser?.role === 'COORDINATOR') {
    return (
      <main className="min-h-screen bg-[#070b14] pb-12">
        {activePage === 'incident' ? <IncidentRoom /> : <ControlTower />}
      </main>
    );
  }

  // 5. Quản trị viên (ADMIN): Toàn quyền truy cập
  return (
    <main className="min-h-screen bg-[#070b14] pb-12">
      {activePage === 'farm' && <FarmApp />}
      {activePage === 'tower' && <ControlTower />}
      {activePage === 'incident' && <IncidentRoom />}
      {activePage === 'viewer' && <SurveyorDashboard />}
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
