'use client';
import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import type { UserRole, SimScenario, IncidentOption, CurrentUser, FlowerLot, BackwardSchedule, IoTTelemetry, RosaClockState, IncidentState, DriverIncidentInput, RouteCheckpoint, FleetVehicle, VehicleStatusType } from '@/types';
import { MOCK_USERS, MOCK_LOT, MASTER_FLOWER_LOTS, MOCK_SCHEDULE, IOT_BY_SCENARIO, ROSA_CLOCK_BY_SCENARIO, INCIDENT_BY_SCENARIO, BASE_OPTIONS, FLEET_VEHICLES } from '@/lib/mockData';
import { INITIAL_CHECKPOINTS } from '@/lib/checkpoints';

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
  allLots: FlowerLot[];
  selectedLotId: string;
  setSelectedLotId: (id: string) => void;
  schedule: BackwardSchedule;
  iot: IoTTelemetry;
  rosaClock: RosaClockState;
  incident: IncidentState;
  activePage: 'farm' | 'tower' | 'incident' | 'guest' | 'viewer';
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
  updateContainerClimate: (temp: number, humidity: number, targetVehicleId?: string) => Promise<void>;
  checkpoints: RouteCheckpoint[];
  activeCheckpoint: RouteCheckpoint;
  checkInCheckpoint: (checkpointId: string) => Promise<void>;
  fleet: FleetVehicle[];
  selectedVehicleId: string;
  setSelectedVehicleId: (id: string) => void;
  activeVehicle: FleetVehicle;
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

  // Quản lý việc chọn lô hoa kiểm định (Multi-Lot Directory)
  const [selectedLotId, setSelectedLotIdState] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('rosasync_selected_lot_id');
        if (saved) return saved;
      } catch (e) {}
    }
    return 'lot089';
  });

  const setSelectedLotId = useCallback((id: string) => {
    setSelectedLotIdState(id);
    try {
      localStorage.setItem('rosasync_selected_lot_id', id);
    } catch (e) {}
  }, []);

  const activeLot = useMemo(() => {
    return MASTER_FLOWER_LOTS.find(l => l.id === selectedLotId) || MASTER_FLOWER_LOTS[0];
  }, [selectedLotId]);

  // Thông số nhiệt độ & độ ẩm thùng xe của cả 3 xe do tài xế trực tiếp điều chỉnh
  const [driverClimates, setDriverClimates] = useState<Record<string, { temp: number; humidity: number }>>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('rosasync_driver_climates');
        if (saved) return JSON.parse(saved);
        const legacy = localStorage.getItem('rosasync_driver_climate');
        if (legacy) {
          const parsed = JSON.parse(legacy);
          return {
            v01: parsed,
            v02: { temp: 14.0, humidity: 86 },
            v03: { temp: 13.8, humidity: 89 }
          };
        }
      } catch (e) {}
    }
    return {
      v01: { temp: 14.1, humidity: 87 },
      v02: { temp: 14.0, humidity: 86 },
      v03: { temp: 13.8, humidity: 89 }
    };
  });

  // Quản lý trạm mốc check-in QL20 của xe lạnh 3PL
  const [currentCheckpointId, setCurrentCheckpointId] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('rosasync_checkpoint_id');
        if (saved) return saved;
      } catch (e) {}
    }
    return 'cp1';
  });

  // Quản lý xe đang được chọn kiểm tra trong đội xe chuyên dụng (Multi-Fleet)
  const [selectedVehicleId, setSelectedVehicleId] = useState<string>('v01');

  // 1. Khôi phục phiên đăng nhập trên mount & thiết lập listener
  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('rosasync_user');
      if (savedUser) {
        const parsed = JSON.parse(savedUser);
        setCurrentUser(parsed);
        setIsAuthenticated(true);
        if (parsed.role === 'FARM_TECH') setActivePage('farm');
        else if (parsed.role === 'GUEST') {
          setActivePage('guest');
          if (parsed.name?.includes('Trọng') || parsed.username?.includes('trong')) {
            setSelectedVehicleId('v02');
          } else if (parsed.name?.includes('Nam') || parsed.username?.includes('nam')) {
            setSelectedVehicleId('v03');
          } else {
            setSelectedVehicleId('v01');
          }
        }
        else if (parsed.role === 'VIEWER') setActivePage('viewer');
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
        const savedClimates = localStorage.getItem('rosasync_driver_climates');
        if (savedClimates) setDriverClimates(JSON.parse(savedClimates));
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
          if (json.data.driverClimates) {
            const serverClimates = json.data.driverClimates;
            setDriverClimates(prev => {
              if (JSON.stringify(prev) !== JSON.stringify(serverClimates)) {
                try { localStorage.setItem('rosasync_driver_climates', JSON.stringify(serverClimates)); } catch (e) {}
                return serverClimates;
              }
              return prev;
            });
          } else if (json.data.driverClimate) {
            const dClimate = json.data.driverClimate as { temp: number; humidity: number };
            setDriverClimates(prev => {
              const updated = { ...prev, v01: dClimate };
              if (JSON.stringify(prev.v01) !== JSON.stringify(dClimate)) {
                try { localStorage.setItem('rosasync_driver_climates', JSON.stringify(updated)); } catch (e) {}
                return updated;
              }
              return prev;
            });
          }
          if (json.data.currentCheckpointId) {
            setCurrentCheckpointId(json.data.currentCheckpointId);
            try { localStorage.setItem('rosasync_checkpoint_id', json.data.currentCheckpointId); } catch (e) {}
          }
        }
      } catch (e) {
        // bỏ qua lỗi mạng tạm thời - KHÔNG reset client state
      }
    };

    syncWithServer();
    const timer = setInterval(syncWithServer, 1500);

    return () => {
      isSubscribed = false;
      clearInterval(timer);
    };
  }, []);

  const syncToServer = async (
    sc: SimScenario,
    inc: Record<SimScenario, IncidentState>,
    climatesMap?: Record<string, { temp: number; humidity: number }>,
    cpId?: string
  ) => {
    try {
      const payloadClimates = climatesMap !== undefined ? climatesMap : driverClimates;
      const payloadCpId = cpId !== undefined ? cpId : currentCheckpointId;
      await fetch('/api/incident/state', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenario: sc,
          incidents: inc,
          driverClimates: payloadClimates,
          driverClimate: payloadClimates.v01 || null,
          currentCheckpointId: payloadCpId
        })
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
          if (data.user.name?.includes('Trọng') || data.user.username?.includes('trong')) {
            setSelectedVehicleId('v02');
          } else if (data.user.name?.includes('Nam') || data.user.username?.includes('nam')) {
            setSelectedVehicleId('v03');
          } else {
            setSelectedVehicleId('v01');
          }
        } else if (data.user.role === 'VIEWER') {
          setActivePage('viewer');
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
        else if (data.user.role === 'VIEWER') setActivePage('viewer');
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
        syncToServer(scenario, next, driverClimates);
      } catch (e) {}
      return next;
    });
  }, [currentUser, scenario, driverClimates]);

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
          vehicleId: '49C-188.42',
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
          vehicleId: '49C-188.42',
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
    const updatedClimates = {
      ...driverClimates,
      v01: { temp, humidity: 64 }
    };
    setDriverClimates(updatedClimates);

    try {
      localStorage.setItem(SCENARIO_STORAGE_KEY, 'TC02');
      localStorage.setItem(INCIDENTS_STORAGE_KEY, JSON.stringify(nextIncidents));
      localStorage.setItem('rosasync_driver_climates', JSON.stringify(updatedClimates));
      localStorage.setItem('rosasync_driver_climate', JSON.stringify({ temp, humidity: 64 }));
      window.dispatchEvent(new Event('rosasync_sync'));
      await syncToServer('TC02', nextIncidents, updatedClimates);
      // Kích hoạt AI Decision Engine phân tích chuyên sâu các phương án thực tế
      generateAiIncidentOptions(typeof input === 'object' ? input : { driverNote: note, tempCurrent: temp, delayMinutes: delay, location, reason });
    } catch (e) {
      console.error('Storage sync error:', e);
    }
  }, [incidents, driverClimates, generateAiIncidentOptions]);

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
    const resetClimates = {
      v01: { temp: 14.1, humidity: 87 },
      v02: { temp: 14.0, humidity: 86 },
      v03: { temp: 13.8, humidity: 89 }
    };
    setDriverClimates(resetClimates);
    setCurrentCheckpointId('cp1');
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
      localStorage.setItem('rosasync_driver_climates', JSON.stringify(resetClimates));
      localStorage.setItem('rosasync_checkpoint_id', 'cp1');
      window.dispatchEvent(new Event('rosasync_sync'));
      await syncToServer('TC01', nextIncidents, resetClimates, 'cp1');
    } catch (e) {}
  }, []);

  // Xác định kịch bản đang hoạt động: nếu TC02 đang có sự cố kích hoạt thì ưu tiên TC02
  const activeScenario: SimScenario = incidents.TC02?.isActive ? 'TC02' : scenario;
  const baseIot = IOT_BY_SCENARIO[activeScenario];
  const rosaClock = ROSA_CLOCK_BY_SCENARIO[activeScenario];
  const rawIncident = incidents[activeScenario] || incidents.TC01;
  const incident: IncidentState = useMemo(() => ({
    ...rawIncident,
    options: rawIncident?.options && rawIncident.options.length > 0 ? rawIncident.options : BASE_OPTIONS
  }), [rawIncident]);

  // Cập nhật thông số nhiệt độ & độ ẩm thùng xe từ tài xế
  const updateContainerClimate = useCallback(async (temp: number, humidity: number, targetVehicleId?: string) => {
    const vid = targetVehicleId || selectedVehicleId;
    const updatedClimates = {
      ...driverClimates,
      [vid]: { temp, humidity }
    };
    setDriverClimates(updatedClimates);
    try {
      localStorage.setItem('rosasync_driver_climates', JSON.stringify(updatedClimates));
      localStorage.setItem('rosasync_driver_climate', JSON.stringify({ temp, humidity }));
      window.dispatchEvent(new Event('rosasync_sync'));
      await syncToServer(activeScenario, incidents, updatedClimates, currentCheckpointId);
    } catch (e) {}
  }, [driverClimates, selectedVehicleId, activeScenario, incidents, currentCheckpointId]);

  // Tính toán trạng thái các trạm mốc hành trình QL20 theo từng xe trong đội
  const computedCheckpoints = useMemo(() => {
    let targetId = currentCheckpointId;
    if (selectedVehicleId === 'v02') {
      targetId = 'cp8'; // Xe 02 đang ở Dầu Giây
    } else if (selectedVehicleId === 'v03') {
      targetId = 'cp1'; // Xe 03 đang ở Trại Mát
    } else {
      const isIncident = incidents.TC02?.isActive;
      const isApproved = !!incidents.TC02?.selectedOption;
      if (isIncident) {
        targetId = isApproved ? 'cp7' : 'cp6';
      }
    }

    const targetIndex = INITIAL_CHECKPOINTS.findIndex(cp => cp.id === targetId);
    const activeIndex = targetIndex >= 0 ? targetIndex : 0; // Mặc định cp1: Trại Mát, Đà Lạt

    return INITIAL_CHECKPOINTS.map((cp, idx) => {
      const isCurrent = idx === activeIndex;
      const isPassed = idx < activeIndex;

      let sub = cp.sub;
      if (selectedVehicleId === 'v01') {
        const isIncident = incidents.TC02?.isActive;
        const isApproved = !!incidents.TC02?.selectedOption;
        if (cp.id === 'cp6' && isIncident && !isApproved) {
          sub = '🚨 ĐANG DỪNG SỰ CỐ: Km 112 Tắc đèo';
        } else if (cp.id === 'cp7' && isApproved) {
          sub = '✔ ĐANG BÙ LẠNH CẤP TỐC (PA2)';
        }
      } else if (selectedVehicleId === 'v02' && cp.id === 'cp8') {
        sub = '🟢 ĐÚNG TIẾN ĐỘ: Chuẩn bị vào cao tốc';
      } else if (selectedVehicleId === 'v03' && cp.id === 'cp1') {
        sub = '🔵 ĐANG BỐC XẾP: Niêm phong cách nhiệt';
      }

      return {
        ...cp,
        sub,
        isCurrent,
        isPassed
      };
    });
  }, [currentCheckpointId, selectedVehicleId, incidents.TC02?.isActive, incidents.TC02?.selectedOption]);

  const activeCheckpoint = useMemo(() => {
    return computedCheckpoints.find(cp => cp.isCurrent) || computedCheckpoints[0];
  }, [computedCheckpoints]);

  // Hành động check-in trạm mốc tiếp theo từ tài xế
  const checkInCheckpoint = useCallback(async (checkpointId: string) => {
    setCurrentCheckpointId(checkpointId);
    try {
      localStorage.setItem('rosasync_checkpoint_id', checkpointId);
      window.dispatchEvent(new Event('rosasync_sync'));
      await syncToServer(activeScenario, incidents, driverClimates, checkpointId);
    } catch (e) {}
  }, [activeScenario, incidents, driverClimates]);

  // Hợp nhất thông số thùng xe do tài xế điều chỉnh trực tiếp
  const iot = useMemo(() => {
    if (selectedVehicleId === 'v02') {
      const vClimate = driverClimates.v02 || { temp: 14.0, humidity: 86 };
      return {
        ...baseIot,
        vehicleId: '49C-205.19',
        driverName: 'Trần Đình Trọng (SĐT: 0903-889-112)',
        locationName: 'Trạm Cao tốc Dầu Giây (Km 215)',
        tempCurrent: vClimate.temp,
        humidityCurrent: vClimate.humidity,
        vehicleSpeed: 72,
        transitDelayMinutes: 0,
        estimatedArrivalTime: '18:40'
      };
    }
    if (selectedVehicleId === 'v03') {
      const vClimate = driverClimates.v03 || { temp: 13.8, humidity: 89 };
      return {
        ...baseIot,
        vehicleId: '49C-312.88',
        driverName: 'Lê Hoàng Nam (SĐT: 0977-654-321)',
        locationName: 'Kho sơ chế Lô 04, Trại Mát, TP. Đà Lạt',
        tempCurrent: vClimate.temp,
        humidityCurrent: vClimate.humidity,
        vehicleSpeed: 0,
        transitDelayMinutes: 0,
        estimatedArrivalTime: '21:00'
      };
    }

    const reportedTemp = incidents.TC02?.driverReport?.tempCurrent;
    const v01Climate = driverClimates.v01;
    const currentTemp = v01Climate ? v01Climate.temp : (reportedTemp ?? baseIot.tempCurrent);
    const currentHumidity = v01Climate ? v01Climate.humidity : baseIot.humidityCurrent;

    return {
      ...baseIot,
      vehicleId: '49C-188.42',
      driverName: 'Phan Thế Quân (SĐT: 0912-345-678)',
      tempCurrent: currentTemp,
      humidityCurrent: currentHumidity
    };
  }, [baseIot, selectedVehicleId, incidents.TC02?.driverReport?.tempCurrent, driverClimates]);

  // Quản lý trạng thái đa đội xe (Multi-Fleet) đồng bộ thời gian thực
  const fleet: FleetVehicle[] = useMemo(() => {
    const isIncident = incidents.TC02?.isActive;
    const isApproved = !!incidents.TC02?.selectedOption;
    const v01Temp = driverClimates.v01?.temp ?? (incidents.TC02?.driverReport?.tempCurrent ?? (isIncident ? (isApproved ? 13.5 : incidents.TC02?.tempSpike ?? 22.5) : 14.1));
    const v01Hum = driverClimates.v01?.humidity ?? (isIncident ? 64 : 87);
    const delayMinutes = incidents.TC02?.driverReport?.delayMinutes ?? (isIncident ? incidents.TC02?.delayMinutes ?? 45 : 0);
    const v01Status: VehicleStatusType = isIncident ? (isApproved ? 'safe' : 'incident') : 'safe';

    return FLEET_VEHICLES.map(v => {
      if (v.id === 'v01') {
        return {
          ...v,
          tempCurrent: v01Temp,
          humidityCurrent: v01Hum,
          delayMinutes: delayMinutes,
          status: v01Status,
          currentCheckpointId: activeCheckpoint.id,
          currentLocationName: isIncident ? (incidents.TC02?.driverReport?.location || incidents.TC02?.incidentLocation || 'Km 112, Đèo Bảo Lộc') : activeCheckpoint.name,
          notes: isIncident
            ? (isApproved ? `✔ Đã áp dụng ${incidents.TC02.selectedOption} · Bù lạnh cấp tốc` : '🚨 Báo động quá nhiệt thùng xe')
            : `${activeCheckpoint.name} · Vận hành ổn định`
        };
      }
      if (v.id === 'v02') {
        return {
          ...v,
          tempCurrent: driverClimates.v02?.temp ?? 14.0,
          humidityCurrent: driverClimates.v02?.humidity ?? 86
        };
      }
      if (v.id === 'v03') {
        return {
          ...v,
          tempCurrent: driverClimates.v03?.temp ?? 13.8,
          humidityCurrent: driverClimates.v03?.humidity ?? 89
        };
      }
      return v;
    });
  }, [incidents.TC02?.isActive, incidents.TC02?.selectedOption, incidents.TC02?.driverReport, incidents.TC02?.incidentLocation, incidents.TC02?.delayMinutes, incidents.TC02?.tempSpike, driverClimates, activeCheckpoint]);

  const activeVehicle: FleetVehicle = useMemo(() => {
    return fleet.find(v => v.id === selectedVehicleId) || fleet[0];
  }, [fleet, selectedVehicleId]);

  return (
    <AppContext.Provider value={{
      isAuthenticated,
      currentUser,
      scenario: activeScenario,
      lot: activeLot,
      allLots: MASTER_FLOWER_LOTS,
      selectedLotId,
      setSelectedLotId,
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
      confirmDriverOrder,
      updateContainerClimate,
      checkpoints: computedCheckpoints,
      activeCheckpoint,
      checkInCheckpoint,
      fleet,
      selectedVehicleId,
      setSelectedVehicleId,
      activeVehicle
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
