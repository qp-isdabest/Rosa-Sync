'use client';
import React from 'react';
import Image from 'next/image';
import { useApp } from '@/context/AppContext';
import type { UserRole } from '@/types';
import {
  Radio, Flower2, AlertTriangle, Truck, Info, LogOut,
  ShieldCheck, Bell, Database
} from 'lucide-react';

const NAV_PAGES = [
  { key: 'tower' as const, label: 'Control Tower', icon: Radio, roles: ['ADMIN','COORDINATOR'] as UserRole[] },
  { key: 'farm' as const, label: 'RosaFarm', icon: Flower2, roles: ['ADMIN','FARM_TECH'] as UserRole[] },
  { key: 'incident' as const, label: 'Phòng Sự Cố AI', icon: AlertTriangle, roles: ['ADMIN','COORDINATOR'] as UserRole[] },
  { key: 'viewer' as const, label: 'Cổng Khảo Sát & Giám Sát', icon: Database, roles: ['VIEWER','ADMIN'] as UserRole[] },
  { key: 'guest' as const, label: 'Cổng Tài Xế 3PL', icon: Truck, roles: ['GUEST'] as UserRole[] },
];

export default function TopNav() {
  const { currentUser, activePage, setPage, logout, incident } = useApp();

  if (!currentUser) return null;

  const isIncidentActive = incident.isActive;
  const allowedPages = NAV_PAGES.filter(p => p.roles.includes(currentUser.role));

  return (
    <header className="sticky top-0 z-50 bg-[#070b14]/95 backdrop-blur-xl border-b border-slate-800/80 shadow-2xl">
      {/* Incident Alert Strip if incident is active and unapproved */}
      {isIncidentActive && !incident.selectedOption && (
        <div className="bg-gradient-to-r from-red-600 via-rose-600 to-red-600 text-white text-xs py-2 px-4 font-semibold text-center flex items-center justify-center gap-2 shadow-inner animate-fadeIn">
          <span className="w-2 h-2 rounded-full bg-white animate-ping" />
          <span>🚨 BÁO CÁO TỪ TÀI XẾ XE 49C-188.42: Tăng nhiệt {incident.driverReport?.tempCurrent ?? incident.tempSpike ?? 22.5}°C tại {incident.driverReport?.location || incident.incidentLocation || 'Đèo Bảo Lộc'} (Trễ +{incident.driverReport?.delayMinutes ?? incident.delayMinutes ?? 45}p) — Nguy cơ trễ Cut-off 20:00</span>
          <button
            onClick={() => setPage('incident')}
            className="ml-2 bg-white/20 hover:bg-white/30 text-white px-3 py-0.5 rounded-full text-xs font-black transition-all underline"
          >
            Admin Xử Lý Ngay →
          </button>
        </div>
      )}

      {incident.selectedOption && (
        <div className="bg-emerald-600/90 text-white text-xs py-1.5 px-4 font-medium text-center flex items-center justify-center gap-2 animate-fadeIn">
          <span>✔ Lệnh điều phối Phương án {incident.selectedOption} đã được Admin {incident.approvedBy} phê duyệt lúc {incident.approvedAt} — Bảo toàn 82% giá trị (Đã đồng bộ xuống tài xế)</span>
        </div>
      )}

      <div className="max-w-screen-2xl mx-auto px-4 md:px-6 h-16 flex items-center justify-between gap-4">
        {/* Official Brand Logo */}
        <div
          className="flex items-center gap-3 cursor-pointer select-none"
          onClick={() => setPage(allowedPages[0]?.key || 'tower')}
        >
          <div className="w-10 h-10 rounded-2xl bg-slate-900 border border-cyan-500/30 p-0.5 shadow-lg shadow-cyan-500/10 flex items-center justify-center overflow-hidden flex-shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo.png"
              alt="RosaSync Logo"
              className="w-full h-full object-cover rounded-xl"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black text-white text-base tracking-tight">RosaSync</span>
              <span className="text-[10px] bg-emerald-500/10 text-emerald-400 font-bold px-1.5 py-0.5 rounded border border-emerald-500/20">
                LIVE
              </span>
            </div>
            <p className="text-[10px] text-slate-400 hidden sm:block">Cold Chain Logistics AI Platform</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="hidden lg:flex items-center gap-1.5">
          {allowedPages.map(p => {
            const Icon = p.icon;
            const isActive = activePage === p.key;
            const isAlert = p.key === 'incident' && isIncidentActive && !incident.selectedOption;
            return (
              <button
                key={p.key}
                onClick={() => setPage(p.key)}
                className={`relative flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600/20 to-indigo-600/20 text-white border border-blue-500/40 shadow-sm'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-400'}`} />
                <span>{p.label}</span>
                {isAlert && (
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Authenticated User Profile & Logout */}
        <div className="flex items-center gap-3">
          {/* User Profile Card */}
          <div className="flex items-center gap-2.5 px-3 py-1.5 rounded-2xl bg-slate-900/90 border border-slate-800 shadow-md">
            <div
              className="w-7 h-7 rounded-xl flex items-center justify-center text-white text-xs font-black shadow-inner flex-shrink-0"
              style={{ backgroundColor: currentUser.color }}
            >
              {currentUser.avatar}
            </div>
            <div className="text-left hidden md:block">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-white text-xs leading-none truncate max-w-36">
                  {currentUser.name}
                </span>
                <span className="text-[9px] font-mono font-bold bg-slate-800 text-cyan-300 px-1 py-0.2 rounded border border-slate-700">
                  {currentUser.role}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 truncate max-w-44 mt-0.5">{currentUser.title}</p>
            </div>
          </div>

          {/* Logout Button */}
          <button
            onClick={logout}
            title="Đăng xuất khỏi hệ thống"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 hover:bg-red-950/60 border border-slate-800 hover:border-red-800/60 text-slate-400 hover:text-red-300 text-xs font-bold transition-all shadow-sm"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Đăng Xuất</span>
          </button>
        </div>
      </div>

      {/* Mobile Navigation Bar */}
      <div className="lg:hidden flex items-center justify-around py-2 bg-[#090d18] border-t border-slate-800/80 px-2 overflow-x-auto">
        {allowedPages.map(p => {
          const Icon = p.icon;
          const isActive = activePage === p.key;
          return (
            <button
              key={p.key}
              onClick={() => setPage(p.key)}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl text-[10px] font-bold ${
                isActive ? 'text-blue-400' : 'text-slate-400'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{p.label.split(' ')[0]}</span>
            </button>
          );
        })}
      </div>
    </header>
  );
}
