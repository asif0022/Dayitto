
import React from 'react';
import { UserRole } from '../types';
import { BANGLA_LABELS, APP_NAME } from '../constants';
import { 
  LayoutDashboard, 
  Users, 
  HeartHandshake, 
  Wallet, 
  Briefcase, 
  Bell, 
  LogOut,
  ShieldCheck
} from 'lucide-react';

interface SidebarProps {
  role: UserRole;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
  userName: string;
}

const Sidebar: React.FC<SidebarProps> = ({ role, activeTab, setActiveTab, onLogout, userName }) => {
  const menuItems = [
    { id: 'dashboard', label: BANGLA_LABELS.dashboard, icon: LayoutDashboard, roles: [UserRole.ADMIN, UserRole.MEMBER] },
    { id: 'members', label: BANGLA_LABELS.members, icon: Users, roles: [UserRole.ADMIN] },
    { id: 'donations', label: BANGLA_LABELS.donations, icon: HeartHandshake, roles: [UserRole.ADMIN, UserRole.MEMBER] },
    { id: 'accounts', label: BANGLA_LABELS.accounts, icon: Wallet, roles: [UserRole.ADMIN, UserRole.MEMBER] },
    { id: 'projects', label: BANGLA_LABELS.projects, icon: Briefcase, roles: [UserRole.ADMIN, UserRole.MEMBER] },
    { id: 'notices', label: BANGLA_LABELS.notices, icon: Bell, roles: [UserRole.ADMIN, UserRole.MEMBER] },
  ];

  return (
    <div className="w-64 bg-emerald-800 text-white flex flex-col h-full shadow-xl z-20 transition-all duration-300">
      <div className="p-6 border-b border-emerald-700 flex items-center space-x-2">
        <div className="bg-white p-1 rounded-full text-emerald-800">
           <ShieldCheck size={28} />
        </div>
        <div>
          <h1 className="text-xl font-bold leading-tight">{APP_NAME}</h1>
          <span className="text-xs text-emerald-300 uppercase tracking-widest">Digital Office</span>
        </div>
      </div>

      <div className="p-4 bg-emerald-900/50">
        <p className="text-xs text-emerald-300 mb-1">প্রবেশ করেছেন:</p>
        <p className="text-sm font-medium truncate">{userName}</p>
        <div className="mt-1">
          <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-bold ${role === UserRole.ADMIN ? 'bg-amber-500' : 'bg-blue-500'}`}>
            {role === UserRole.ADMIN ? 'অ্যাডমিন' : 'সদস্য'}
          </span>
        </div>
      </div>

      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {menuItems.filter(item => item.roles.includes(role)).map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 ${
              activeTab === item.id 
                ? 'bg-emerald-600 shadow-inner' 
                : 'hover:bg-emerald-700'
            }`}
          >
            <item.icon size={20} className={activeTab === item.id ? 'text-white' : 'text-emerald-300'} />
            <span className="text-sm font-medium">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-4 border-t border-emerald-700">
        <button
          onClick={onLogout}
          className="w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-emerald-200 hover:bg-red-600 hover:text-white transition-all duration-200"
        >
          <LogOut size={20} />
          <span className="text-sm font-medium">{BANGLA_LABELS.logout}</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
