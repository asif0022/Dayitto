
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
  ShieldCheck,
  UserCircle,
  Megaphone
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
    { id: 'profile', label: 'আমার প্রোফাইল', icon: UserCircle, roles: [UserRole.ADMIN, UserRole.MEMBER] },
    { id: 'donations', label: BANGLA_LABELS.donations, icon: HeartHandshake, roles: [UserRole.ADMIN, UserRole.MEMBER] },
    { id: 'campaigns', label: BANGLA_LABELS.campaigns, icon: Megaphone, roles: [UserRole.ADMIN, UserRole.MEMBER] },
    { id: 'projects', label: BANGLA_LABELS.projects, icon: Briefcase, roles: [UserRole.ADMIN, UserRole.MEMBER] },
    { id: 'accounts', label: BANGLA_LABELS.accounts, icon: Wallet, roles: [UserRole.ADMIN, UserRole.MEMBER] },
    { id: 'notices', label: BANGLA_LABELS.notices, icon: Bell, roles: [UserRole.ADMIN, UserRole.MEMBER] },
    { id: 'members', label: BANGLA_LABELS.members, icon: Users, roles: [UserRole.ADMIN, UserRole.MEMBER] },
  ];

  return (
    <div className="h-full bg-emerald-800 text-white flex flex-col shadow-2xl z-30 transition-all duration-300 w-20 md:w-64">
      <div className="p-4 md:p-6 border-b border-emerald-700/50 flex items-center justify-center md:justify-start gap-3">
        <div className="bg-white p-2 rounded-2xl text-emerald-800 shadow-lg shrink-0">
           <ShieldCheck size={24} className="md:w-7 md:h-7" />
        </div>
        <div className="hidden md:block overflow-hidden">
          <h1 className="text-lg font-bold leading-tight truncate">{APP_NAME}</h1>
          <span className="text-[10px] text-emerald-300 uppercase tracking-widest font-bold">অভ্যন্তরীণ সিস্টেম</span>
        </div>
      </div>

      <div className="hidden md:block p-5 bg-emerald-900/30 mx-4 my-4 rounded-2xl border border-emerald-700/30">
        <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider mb-1">সক্রিয় সদস্য</p>
        <p className="text-sm font-semibold truncate text-gray-100">{userName}</p>
        <div className="mt-2">
          <span className={`px-2 py-0.5 rounded-lg text-[10px] uppercase font-bold tracking-tighter ${role === UserRole.ADMIN ? 'bg-amber-50 text-amber-950' : 'bg-blue-50 text-blue-50'}`}>
            {role === UserRole.ADMIN ? 'অ্যাডমিনিস্ট্রেটর' : 'সাধারণ সদস্য'}
          </span>
        </div>
      </div>

      <nav className="flex-1 py-6 px-3 space-y-2 overflow-y-auto scrollbar-hide">
        {menuItems.filter(item => item.roles.includes(role)).map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            title={item.label}
            className={`w-full flex items-center justify-center md:justify-start gap-4 px-3 py-4 md:py-3.5 rounded-2xl transition-all duration-300 group ${
              activeTab === item.id 
                ? 'bg-white text-emerald-800 shadow-xl shadow-emerald-900/20 scale-[1.02]' 
                : 'text-emerald-100 hover:bg-emerald-700/50'
            }`}
          >
            <item.icon size={22} className={`shrink-0 transition-transform duration-300 ${activeTab === item.id ? 'scale-110' : 'group-hover:scale-110'}`} />
            <span className="hidden md:block text-sm font-semibold tracking-tight">{item.label}</span>
          </button>
        ))}
      </nav>

      <div className="p-3 border-t border-emerald-700/50">
        <button
          onClick={onLogout}
          title={BANGLA_LABELS.logout}
          className="w-full flex items-center justify-center md:justify-start gap-4 px-3 py-4 md:py-3.5 rounded-2xl text-emerald-300 hover:bg-red-600 hover:text-white transition-all duration-300 group"
        >
          <LogOut size={22} className="shrink-0 transition-transform group-hover:translate-x-1" />
          <span className="hidden md:block text-sm font-semibold">{BANGLA_LABELS.logout}</span>
        </button>
      </div>
    </div>
  );
};

export default Sidebar;
