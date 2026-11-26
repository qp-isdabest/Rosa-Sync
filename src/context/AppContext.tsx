'use client';
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { UserRole, SimScenario, IncidentOption, CurrentUser, FlowerLot, BackwardSchedule, IoTTelemetry, RosaClockState, IncidentState, DriverIncidentInput } from '@/types';
import { MOCK_USERS, MOCK_LOT, MOCK_SCHEDULE, IOT_BY_SCENARIO, ROSA_CLOCK_BY_SCENARIO, INCIDENT_BY_SCENARIO, BASE_OPTIONS } from '@/lib/mockData';

const SCENARIO_STORAGE_KEY = 'rosasync_scenario';
const INCIDENTS_STORAGE_KEY = 'rosasync_incidents';

interface RegisterData {
  name: string;
  username: string;
  password: string;
  role: UserRole;
  email?: string;
  unit?: string;
}

interface AppState {
  isAuthenticated: boolean;
  currentUser: CurrentUser | null;
  scenario: SimScenario;
  lot: FlowerLot;
  schedule: BackwardSchedule;
  iot: IoTTelemetry;
  rosaClock: RosaClockState;
  incident: IncidentState;
  activePage: 'farm' | 'tower' | 'incident' | 'guest';
  isAiAnalyzing: boolean;
  login: (username: string, pass: string) => Promise<{ success: boolean; message: string }>;
  register: (data: RegisterData) => Promise<{ success: boolean; message: string }>;
  logout: () => void;
  setScenario: (s: SimScenario) => void;
  setPage: (p: AppState['activePage']) => void;
  approveIncident: (option: IncidentOption) => void;
  triggerIncident: () => void;
  resetIncident: () => void;
  reportDriverIncident: (input?: string | DriverIncidentInput) => Promise<void>;
  generateAiIncidentOptions: (overrideInput?: DriverIncidentInput) => Promise<void>;
  confirmDriverOrder: () => void;
}

const AppContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);

  // Khởi tạo kịch bản từ localStorage nếu có
  const [scenario, setScenarioState] = useState<SimScenario>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(SCENARIO_STORAGE_KEY) as SimScenario | null;
        if (saved) return saved;
      } catch (e) {}
    }
    return 'TC01';
  });

  const [activePage, setActivePage] = useState<AppState['activePage']>('tower');
  const [isAiAnalyzing, setIsAiAnalyzing] = useState(false);

  // Khởi tạo sự cố từ localStorage nếu có
  const [incidents, setIncidents] = useState<Record<SimScenario, IncidentState>>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem(INCIDENTS_STORAGE_KEY);
        if (saved) return JSON.parse(saved);
      } catch (e) {}
    }
    return { ...INCIDENT_BY_SCENARIO };
  });

  // 1. Khôi phục phiên đăng nhập trên mount & thiết lập listener
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('rosasync_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        setCurrentUser(parsed);
        setIsAuthenticated(true);
        if (parsed.role === 'FARM_TECH') setActivePage('farm');
        else if (parsed.role === 'GUEST') setActivePage('guest');
        else setActivePage('tower');
      }
    } catch (e) {
      console.error('Session load error:', e);
    }

    const handleSync = () => {
      try {
        const sc = localStorage.getItem(SCENARIO_STORAGE_KEY) as SimScenario | null;
        if (sc) setScenarioState(sc);
        const inc = localStorage.getItem(INCIDENTS_STORAGE_KEY);
        if (inc) setIncidents(JSON.parse(inc));
      } catch (err) {
        console.error('Sync error:', err);
      }
    };

    window.addEventListener('storage', handleSync);
    window.addEventListener('rosasync_sync', handleSync);

    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('rosasync_sync', handleSync);
    };
  }, []);

  // 2. Định kỳ 1.5 giây đồng bộ trạng thái từ API Server để đảm bảo thời gian thực giữa các tab & thiết bị
  useEffect(() => {
    let isSubscribed = true;

    const syncWithServer = async () => {
      try {
        const res = await fetch('/api/incident/state', { cache: 'no-store' });
        const json = await res.json();
        if (isSubscribed && json.success && json.data) {
          const s = json.data.scenario as SimScenario;
          const inc = json.data.incidents as Record<SimScenario, IncidentState>;
          if (s) {
            setScenarioState(prev => (prev !== s ? s : prev));
            try { localStorage.setItem(SCENARIO_STORAGE_KEY, s); } catch (e) {}
          }
          if (inc) {
            setIncidents(prev => {
              if (JSON.stringify(prev) !== JSON.stringify(inc)) {
                try { localStorage.setItem(INCIDENTS_STORAGE_KEY, JSON.stringify(inc)); } catch (e) {}
                return inc;
              }
              return prev;
            });
          }
        }
      } catch (e) {
        // bỏ qua lỗi mạng tạm thời
      }
    };

    syncWithServer();
    const timer = setInterval(syncWithServer, 1500);

    return () => {
      isSubscribed = false;
      clearInterval(timer);
    };
  }, []);

  const syncToServer = async (sc: SimScenario, inc: Record<SimScenario, IncidentState>) => {
    try {
      await fetch('/api/incident/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenario: sc, incidents: inc })
      });
    } catch (e) {
      console.warn('Sync to server error:', e);
    }
  };

  const login = useCallback(async (username: string, pass: string) => {
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password: pass })
      });
      const data = await res.json();

      if (data.success && data.user) {
        setCurrentUser(data.user);
        setIsAuthenticated(true);
        localStorage.setItem('rosasync_user', JSON.stringify(data.user));

        // Kiểm tra trạng thái sự cố mới nhất từ máy chủ
        let hasActiveIncident = false;
        try {
          const sRes = await fetch('/api/incident/state', { cache: 'no-store' });
          const sData = await sRes.json();
          if (sData.success && sData.data) {
            if (sData.data.scenario) {
              setScenarioState(sData.data.scenario);
              localStorage.setItem(SCENARIO_STORAGE_KEY, sData.data.scenario);
            }
            if (sData.data.incidents) {
              setIncidents(sData.data.incidents);
              localStorage.setItem(INCIDENTS_STORAGE_KEY, JSON.stringify(sData.data.incidents));
              if (sData.data.incidents.TC02?.isActive) {
                hasActiveIncident = true;
              }
            }
            if (sData.data.scenario === 'TC02') {
              hasActiveIncident = true;
            }
          }
        } catch (e) {}

        if (data.user.role === 'FARM_TECH') {
          setActivePage('farm');
        } else if (data.user.role === 'GUEST') {
          setActivePage('guest');
        } else {
          // Đối với ADMIN và COORDINATOR: nếu đang có sự cố thì chuyển thẳng vào phòng xử lý sự cố!
          if (hasActiveIncident) {
            setActivePage('incident');
          } else {
            setActivePage('tower');
          }
        }

        return { success: true, message: data.message };
      } else {
        return { success: false, message: data.message || 'Đăng nhập không thành công.' };
      }
    } catch (err) {
      console.error('Login error:', err);
      return { success: false, message: 'Không thể kết nối tới cơ sở dữ liệu xác thực.' };
    }
  }, []);

  const register = useCallback(async (formData: RegisterData) => {
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();

      if (data.success && data.user) {
        setCurrentUser(data.user);
        setIsAuthenticated(true);
        localStorage.setItem('rosasync_user', JSON.stringify(data.user));

        if (data.user.role === 'FARM_TECH') setActivePage('farm');
        else if (data.user.role === 'GUEST') setActivePage('guest');
        else setActivePage('tower');

        return { success: true, message: data.message };
      } else {
        return { success: false, message: data.message || 'Đăng ký không thành công.' };
      }
    } catch (err) {
      console.error('Register error:', err);
      return { success: false, message: 'Lỗi kết nối máy chủ.' };
    }
  }, []);

  const logout = useCallback(() => {
    setCurrentUser(null);
    setIsAuthenticated(false);
    localStorage.removeItem('rosasync_user');
    setActivePage('tower');
  }, []);

  const setScenario = useCallback((s: SimScenario) => {
    setScenarioState(s);
    try {
      localStorage.setItem(SCENARIO_STORAGE_KEY, s);
      window.dispatchEvent(new Event('rosasync_sync'));
      syncToServer(s, incidents);
    } catch (e) {}
  }, [incidents]);

  const setPage = useCallback((p: AppState['activePage']) => {
    setActivePage(p);
  }, []);

  // PHÊ DUYỆT SỰ CỐ TỪ ADMIN
  const approveIncident = useCallback((option: IncidentOption) => {
    const timeStr = new Date().toLocaleTimeString('vi-VN');
    setIncidents(prev => {
      const next = {
        ...prev,
        TC02: {
          ...prev.TC02,
          selectedOption: option,
          approvedAt: timeStr,
          approvedBy: currentUser?.name || 'Nguyễn Nhật Lập (Giám đốc)'
        }
      };
      try {
        localStorage.setItem(INCIDENTS_STORAGE_KEY, JSON.stringify(next));
        window.dispatchEvent(new Event('rosasync_sync'));
        syncToServer(scenario, next);
      } catch (e) {}
      return next;
    });
  }, [currentUser, scenario]);

  // DIỄN TẬP KÍCH HOẠT SỰ CỐ TRỰC TIẾP TỪ ADMIN
  const triggerIncident = useCallback(() => {
    const timeStr = new Date().toLocaleTimeString('vi-VN');
    setScenarioState('TC02');
    const nextIncidents: Record<SimScenario, IncidentState> = {
      ...incidents,
      TC02: {
        ...(incidents.TC02 || INCIDENT_BY_SCENARIO.TC02),
        isActive: true,
        triggeredAt: timeStr,
        tempSpike: 22.5,
        delayMinutes: 45,
        incidentLocation: 'Km 112, Đèo Bảo Lộc',
        selectedOption: null,
        approvedAt: null,
        approvedBy: null,
        options: BASE_OPTIONS,
        driverReport: {
          reportedAt: timeStr,
          driverName: 'Phan Thế Quân (Tài xế 3PL)',
          vehicleId: 'DL-79B',
          location: 'Km 112, Đèo Bảo Lộc — Điểm sạt lở',
          tempCurrent: 22.5,
          delayMinutes: 45,
          reason: 'Trục trặc lốc máy nén lạnh thùng xe + Kẹt xe sạt lở đèo Bảo Lộc',
          driverNote: 'Xe bị tắc cứng trên đèo Bảo Lộc, máy lạnh gặp sự cố nhiệt độ thùng tăng lên 22.5°C, nguy cơ trễ Cut-off 20:00!',
          isConfirmedByDriver: false
        }
      }
    };
    setIncidents(nextIncidents);
    try {
      localStorage.setItem(SCENARIO_STORAGE_KEY, 'TC02');
      localStorage.setItem(INCIDENTS_STORAGE_KEY, JSON.stringify(nextIncidents));
      window.dispatchEvent(new Event('rosasync_sync'));
      syncToServer('TC02', nextIncidents);
    } catch (e) {}
  }, [incidents]);

  // TỰ ĐỘNG GỌI AI DECISION ENGINE ĐỂ SINH 3 PHƯƠNG ÁN THỰC TẾ
  const generateAiIncidentOptions = useCallback(async (overrideInput?: DriverIncidentInput) => {
    setIsAiAnalyzing(true);
    try {
      const currentTC02 = incidents.TC02;
      const payloadIncident = {
        tempSpike: overrideInput?.tempCurrent ?? currentTC02?.driverReport?.tempCurrent ?? currentTC02?.tempSpike ?? 22.5,
        delayMinutes: overrideInput?.delayMinutes ?? currentTC02?.driverReport?.delayMinutes ?? currentTC02?.delayMinutes ?? 45,
        incidentLocation: overrideInput?.location || currentTC02?.driverReport?.location || currentTC02?.incidentLocation || 'Km 112, Đèo Bảo Lộc',
        reason: overrideInput?.reason || currentTC02?.driverReport?.reason || 'Trục trặc lốc máy nén lạnh thùng xe + Kẹt xe sạt lở đèo Bảo Lộc',
        driverNote: overrideInput?.driverNote || currentTC02?.driverReport?.driverNote || 'Xe bị tắc cứng trên đèo Bảo Lộc, máy lạnh gặp sự cố nhiệt độ thùng tăng lên 22.5°C!'
      };

      const res = await fetch('/api/ai/incident-decision', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          incident: payloadIncident,
          lot: MOCK_LOT
        })
      });

      const resData = await res.json();
      if (resData.success && resData.data?.options) {
        setIncidents(prev => {
          const next = {
            ...prev,
            TC02: {
              ...prev.TC02,
              options: resData.data.options,
              aiAnalysisSummary: resData.data.aiAnalysisSummary,
              aiAnalysisTimeSeconds: resData.data.analysisTimeSeconds,
              aiSource: resData.data.source
            }
          };
          try {
            localStorage.setItem(INCIDENTS_STORAGE_KEY, JSON.stringify(next));
            window.dispatchEvent(new Event('rosasync_sync'));
            syncToServer('TC02', next);
          } catch (e) {}
          return next;
        });
      }
    } catch (err) {
      console.warn('generateAiIncidentOptions error:', err);
    } finally {
      setIsAiAnalyzing(false);
    }
  }, [incidents]);

  // TÀI XẾ BÁO CÁO SỰ CỐ -> ĐỒNG BỘ LẬP TỨC CHO ADMIN
  const reportDriverIncident = useCallback(async (input?: string | DriverIncidentInput) => {
    const timeStr = new Date().toLocaleTimeString('vi-VN');
    setScenarioState('TC02');

    const note = typeof input === 'string' ? input : input?.driverNote;
    const location = typeof input === 'object' && input?.location ? input.location : 'Km 112, Đèo Bảo Lộc — Điểm sạt lở';
    const temp = typeof input === 'object' && typeof input?.tempCurrent === 'number' ? input.tempCurrent : 22.5;
    const delay = typeof input === 'object' && typeof input?.delayMinutes === 'number' ? input.delayMinutes : 45;
    const reason = typeof input === 'object' && input?.reason ? input.reason : 'Trục trặc lốc máy nén lạnh thùng xe + Kẹt xe sạt lở đèo Bảo Lộc';

    const nextIncidents: Record<SimScenario, IncidentState> = {
      ...incidents,
      TC02: {
        ...(incidents.TC02 || INCIDENT_BY_SCENARIO.TC02),
        isActive: true,
        triggeredAt: timeStr,
        tempSpike: temp,
        delayMinutes: delay,
        incidentLocation: location,
        selectedOption: null,
        approvedAt: null,
        approvedBy: null,
        options: BASE_OPTIONS,
        driverReport: {
          reportedAt: timeStr,
          driverName: 'Phan Thế Quân (Tài xế 3PL)',
          vehicleId: 'DL-79B',
          location: location,
          tempCurrent: temp,
          delayMinutes: delay,
          reason: reason,
          driverNote: note || 'Xe bị tắc cứng trên đèo Bảo Lộc, máy lạnh gặp sự cố nhiệt độ thùng tăng lên 22.5°C, nguy cơ trễ Cut-off 20:00!',
          isConfirmedByDriver: false
        }
      }
    };

    setIncidents(nextIncidents);

    try {
      localStorage.setItem(SCENARIO_STORAGE_KEY, 'TC02');
      localStorage.setItem(INCIDENTS_STORAGE_KEY, JSON.stringify(nextIncidents));
      window.dispatchEvent(new Event('rosasync_sync'));
      await syncToServer('TC02', nextIncidents);
      // Kích hoạt AI Decision Engine phân tích chuyên sâu các phương án thực tế
      generateAiIncidentOptions(typeof input === 'object' ? input : { driverNote: note, tempCurrent: temp, delayMinutes: delay, location, reason });
    } catch (e) {
      console.error('Storage sync error:', e);
    }
  }, [incidents, generateAiIncidentOptions]);

  const confirmDriverOrder = useCallback(() => {
    setIncidents(prev => {
      const next = {
        ...prev,
        TC02: {
          ...prev.TC02,
          driverReport: prev.TC02.driverReport
            ? { ...prev.TC02.driverReport, isConfirmedByDriver: true }
            : null
        }
      };
      try {
        localStorage.setItem(INCIDENTS_STORAGE_KEY, JSON.stringify(next));
        window.dispatchEvent(new Event('rosasync_sync'));
        syncToServer(scenario, next);
      } catch (e) {}
      return next;
    });
  }, [scenario]);

  const resetIncident = useCallback(async () => {
    setScenarioState('TC01');
    const nextIncidents: Record<SimScenario, IncidentState> = {
      ...INCIDENT_BY_SCENARIO,
      TC01: { ...INCIDENT_BY_SCENARIO.TC01, isActive: false },
      TC02: {
        ...INCIDENT_BY_SCENARIO.TC02,
        isActive: false,
        triggeredAt: '',
        selectedOption: null,
        approvedAt: null,
        approvedBy: null,
        driverReport: null
      },
      TC03: { ...INCIDENT_BY_SCENARIO.TC03, isActive: false }
    };
    setIncidents(nextIncidents);
    try {
      localStorage.setItem(SCENARIO_STORAGE_KEY, 'TC01');
      localStorage.setItem(INCIDENTS_STORAGE_KEY, JSON.stringify(nextIncidents));
      window.dispatchEvent(new Event('rosasync_sync'));
      await syncToServer('TC01', nextIncidents);
    } catch (e) {}
  }, []);

  // Xác định kịch bản đang hoạt động: nếu TC02 đang có sự cố kích hoạt thì ưu tiên TC02
  const activeScenario: SimScenario = incidents.TC02?.isActive ? 'TC02' : scenario;
  const iot = IOT_BY_SCENARIO[activeScenario];
  const rosaClock = ROSA_CLOCK_BY_SCENARIO[activeScenario];
  const incident = incidents[activeScenario] || incidents.TC01;

  return (
    <AppContext.Provider value={{
      isAuthenticated,
      currentUser,
      scenario: activeScenario,
      lot: MOCK_LOT,
      schedule: MOCK_SCHEDULE,
      iot,
      rosaClock,
      incident,
      activePage,
      isAiAnalyzing,
      login,
      register,
      logout,
      setScenario,
      setPage,
      approveIncident,
      triggerIncident,
      resetIncident,
      reportDriverIncident,
      generateAiIncidentOptions,
      confirmDriverOrder
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
