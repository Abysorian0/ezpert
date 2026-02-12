
import React from 'react';
import { Page, User } from '../types';

interface SidebarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  user: User | null;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPage, setCurrentPage, user }) => {
  const menuItems = [
    { id: Page.Home, label: 'Feed', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { id: Page.Articles, label: 'Articles', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
    { id: Page.Consultations, label: 'Consultations', icon: 'M17 8h2a2 2 0 012 2v6a2 2 0 01-2 2h-2v4l-4-4H9a1.994 1.994 0 01-1.414-.586m0 0L11 14h4a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2v4l.586-.586z' },
    { id: Page.Profile, label: 'My Profile', icon: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z' },
    { id: Page.Pricing, label: 'Pricing Plans', icon: 'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
  ];

  const canAccessAdmin = user?.role === 'admin' || user?.role === 'contributor';

  return (
    <aside className="w-64 fixed h-full bg-white border-r border-slate-200 py-8 px-4 flex flex-col z-20 shadow-sm">
      <div className="flex items-center space-x-3 mb-10 px-2 cursor-pointer group" onClick={() => setCurrentPage(Page.Home)}>
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-black text-xl group-hover:scale-105 transition-transform">EC</div>
        <h1 className="text-xl font-extrabold tracking-tight text-slate-800">ExpertConnect</h1>
      </div>

      <nav className="flex-1 space-y-1">
        <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Main Menu</p>
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentPage(item.id)}
            className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all ${
              currentPage === item.id 
              ? 'bg-indigo-50 text-indigo-700 font-semibold shadow-sm' 
              : 'text-slate-500 hover:bg-slate-50'
            }`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon} />
            </svg>
            <span className="text-sm">{item.label}</span>
          </button>
        ))}

        {canAccessAdmin && (
          <div className="pt-6">
            <p className="px-3 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">Management</p>
            <button
              onClick={() => setCurrentPage(Page.Admin)}
              className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-xl transition-all ${
                currentPage === Page.Admin 
                ? 'bg-rose-50 text-rose-700 font-semibold shadow-sm' 
                : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span className="text-sm">{user?.role === 'admin' ? 'Admin Dashboard' : 'Contributor Hub'}</span>
            </button>
          </div>
        )}
      </nav>

      <div className="mt-auto space-y-1 pt-4 border-t border-slate-100">
        <button onClick={() => setCurrentPage(Page.About)} className={`w-full text-left px-3 py-2 text-xs font-medium ${currentPage === Page.About ? 'text-indigo-600' : 'text-slate-400 hover:text-indigo-600'}`}>About Us</button>
        <button onClick={() => setCurrentPage(Page.Terms)} className={`w-full text-left px-3 py-2 text-xs font-medium ${currentPage === Page.Terms ? 'text-indigo-600' : 'text-slate-400 hover:text-indigo-600'}`}>Terms & Conditions</button>
      </div>
    </aside>
  );
};
