
import React, { useState, useMemo, useRef } from 'react';
import { User, UserRole, Donation } from '../types';
import { Search, Trash2, Edit2, UserPlus, BellRing, Camera, Check, User as UserIcon, Trophy, Medal, ShieldAlert, CheckCircle2, UserCircle } from 'lucide-react';

interface MembersProps {
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  donations: Donation[];
  role: UserRole;
  onImpersonate?: (user: User) => void;
}

const Members: React.FC<MembersProps> = ({ users, setUsers, donations, role, onImpersonate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({ name: '', mobile: '', role: UserRole.MEMBER, password: '', avatar: '' });
  const [remindersSent, setRemindersSent] = useState<Record<string, boolean>>({});
  const [successMessage, setSuccessMessage] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const isAdmin = role === UserRole.ADMIN;

  // Helper function for Bengali digits/rank
  const getRankLabel = (index: number) => {
    const banglaDigits: Record<string, string> = { '1': '১', '2': '২', '3': '৩', '4': '৪', '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯', '0': '০' };
    const num = (index + 1).toString();
    const converted = num.split('').map(d => banglaDigits[d] || d).join('');
    
    if (num === '1') return '১ম';
    if (num === '2') return '২য়';
    if (num === '3') return '৩য়';
    return converted + 'তম';
  };

  const donationTotals = useMemo(() => {
    const totals: Record<string, number> = {};
    donations.filter(d => d.status === 'approved').forEach(d => {
      totals[d.memberId] = (totals[d.memberId] || 0) + d.amount;
    });
    return totals;
  }, [donations]);

  const sortedAndFilteredUsers = useMemo(() => {
    // First, sort ALL users to get their absolute rank based on contribution
    const rankedUsers = [...users].sort((a, b) => (donationTotals[b.id] || 0) - (donationTotals[a.id] || 0));
    
    // Then filter based on search term
    return rankedUsers.filter(u => 
      u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      (isAdmin && u.mobile.includes(searchTerm))
    ).map(u => ({
      ...u,
      absoluteRank: rankedUsers.findIndex(ru => ru.id === u.id)
    }));
  }, [users, donationTotals, searchTerm, isAdmin]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;
    
    if (editingUser) {
      setUsers(users.map(u => u.id === editingUser.id ? { ...u, ...formData } : u));
      setSuccessMessage('সদস্যের তথ্য সফলভাবে আপডেট করা হয়েছে।');
      setEditingUser(null);
    } else {
      const newUser: User = {
        ...formData,
        id: Math.random().toString(36).substr(2, 9),
        joinedAt: new Date().toISOString().split('T')[0],
        status: 'active'
      };
      setUsers([...users, newUser]);
      setSuccessMessage('নতুন সদস্য সফলভাবে যোগ করা হয়েছে।');
    }
    
    setIsAdding(false);
    setFormData({ name: '', mobile: '', role: UserRole.MEMBER, password: '', avatar: '' });
    
    setTimeout(() => setSuccessMessage(''), 3000);
  };

  const handleEdit = (user: User) => {
    if (!isAdmin) return;
    setEditingUser(user);
    setFormData({ 
      name: user.name, 
      mobile: user.mobile, 
      role: user.role, 
      password: user.password || '', 
      avatar: user.avatar || '' 
    });
    setIsAdding(true);
  };

  const handleDelete = (id: string, name: string) => {
    if (!isAdmin) return;
    
    const isConfirmed = window.confirm(`সতর্কবার্তা: আপনি কি নিশ্চিত যে আপনি সদস্য "${name}"-কে তালিকা থেকে স্থায়ীভাবে মুছে ফেলতে চান?`);
    
    if (isConfirmed) {
      setUsers(prev => prev.filter(u => u.id !== id));
      setSuccessMessage(`সদস্য "${name}"-কে সফলভাবে তালিকা থেকে মুছে ফেলা হয়েছে।`);
      setTimeout(() => setSuccessMessage(''), 4000);
    }
  };

  const handleSendReminder = (user: User) => {
    if (!isAdmin) return;
    setRemindersSent({ ...remindersSent, [user.id]: true });
    alert(`${user.name}-কে মাসিক অনুদানের রিমাইন্ডার পাঠানো হয়েছে।`);
    setTimeout(() => {
      setRemindersSent(prev => ({ ...prev, [user.id]: false }));
    }, 5000);
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, avatar: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500 pb-10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-800 tracking-tight">সদস্য ও র‍্যাঙ্কিং</h1>
          <p className="text-[11px] text-gray-500 font-medium tracking-tight">অবদানের ওপর ভিত্তি করে সদস্যদের র‍্যাঙ্ক নির্ধারণ করা হয়েছে</p>
        </div>
        {isAdmin && (
          <button 
            onClick={() => { 
              setIsAdding(!isAdding); 
              setEditingUser(null); 
              setFormData({ name: '', mobile: '', role: UserRole.MEMBER, password: '', avatar: '' }); 
            }}
            className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl flex items-center justify-center gap-2 hover:bg-emerald-700 transition shadow-sm font-semibold text-xs"
          >
            <UserPlus size={16} /> নতুন সদস্য যোগ করুন
          </button>
        )}
      </div>

      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-xl flex items-center gap-3 text-emerald-700 animate-in zoom-in duration-300">
          <CheckCircle2 size={20} className="shrink-0" />
          <p className="text-[12px] font-semibold">{successMessage}</p>
        </div>
      )}

      {isAdmin && isAdding && (
        <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-gray-100 shadow-2xl animate-in zoom-in duration-300 max-w-2xl mx-auto relative z-20">
           <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex flex-col items-center gap-2">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-24 h-24 bg-emerald-50 rounded-full border-2 border-white shadow-md flex items-center justify-center overflow-hidden cursor-pointer relative group transition-transform hover:scale-105"
                >
                  {formData.avatar ? (
                    <img src={formData.avatar} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <UserIcon size={32} className="text-emerald-200" />
                  )}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition">
                    <Camera size={20} className="text-white" />
                  </div>
                </div>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleAvatarChange} />
                <span className="text-[10px] font-semibold text-emerald-600 uppercase tracking-widest cursor-pointer" onClick={() => fileInputRef.current?.click()}>
                  ছবি পরিবর্তন
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-gray-500 px-1 uppercase tracking-wider">সদস্যের নাম</label>
                  <input required placeholder="নাম লিখুন" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="bg-gray-50 border border-gray-200 p-3.5 rounded-xl w-full focus:bg-white focus:border-emerald-500 outline-none transition font-semibold text-sm text-gray-700" />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-gray-500 px-1 uppercase tracking-wider">মোবাইল নম্বর</label>
                  <input required placeholder="০১৭১১-XXXXXX" value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})} className="bg-gray-50 border border-gray-200 p-3.5 rounded-xl w-full focus:bg-white focus:border-emerald-500 outline-none transition font-semibold text-sm text-gray-700" />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-gray-500 px-1 uppercase tracking-wider">পাসওয়ার্ড/পিন</label>
                  <input required type="password" placeholder="গোপন পিন" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} className="bg-gray-50 border border-gray-200 p-3.5 rounded-xl w-full focus:bg-white focus:border-emerald-500 outline-none transition font-semibold text-sm text-gray-700" />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-gray-500 px-1 uppercase tracking-wider">পদবী (Role)</label>
                  <select value={formData.role} onChange={e => setFormData({...formData, role: e.target.value as UserRole})} className="bg-gray-50 border border-gray-200 p-3.5 rounded-xl w-full focus:bg-white focus:border-emerald-500 outline-none transition font-semibold text-sm text-gray-700">
                    <option value={UserRole.MEMBER}>সাধারণ সদস্য</option>
                    <option value={UserRole.ADMIN}>অ্যাডমিনিস্ট্রেটর</option>
                  </select>
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-4 border-t border-gray-50">
                <button type="submit" className="bg-emerald-600 text-white px-8 py-3 rounded-xl font-semibold text-sm shadow-md hover:bg-emerald-700 transition">
                  {editingUser ? 'আপডেট করুন' : 'সদস্য নিশ্চিত করুন'}
                </button>
                <button type="button" onClick={() => setIsAdding(false)} className="bg-gray-100 text-gray-500 px-6 py-3 rounded-xl font-semibold text-sm hover:bg-gray-200 transition">বাতিল</button>
              </div>
           </form>
        </div>
      )}

      <div className="relative group max-w-xl">
        <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400 group-focus-within:text-emerald-500 transition-colors">
          <Search size={18} />
        </span>
        <input 
          type="text" 
          placeholder={isAdmin ? "নাম অথবা মোবাইল নম্বর লিখে খুঁজুন..." : "সদস্যের নাম লিখে খুঁজুন..."}
          className="w-full pl-11 pr-4 py-3 bg-white border border-gray-100 rounded-xl focus:outline-none focus:border-emerald-500 shadow-sm transition-all font-semibold text-sm text-gray-700"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      {!isAdmin && (
        <div className="bg-blue-50 border border-blue-100 p-4 rounded-xl flex items-center gap-3 text-blue-700 animate-in slide-in-from-top-2">
          <ShieldAlert size={20} className="shrink-0" />
          <p className="text-[11px] font-semibold leading-relaxed">গোপনীয়তা রক্ষার জন্য সদস্যদের মোবাইল নম্বর এবং টাকার নির্দিষ্ট পরিমাণ হাইড করা হয়েছে। শুধুমাত্র র‍্যাঙ্কিং দেখা যাবে।</p>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 border-b border-gray-100">
              <tr>
                <th className="px-6 py-4 text-[10px] font-semibold text-gray-400 uppercase tracking-widest text-center">র‍্যাঙ্ক</th>
                <th className="px-6 py-4 text-[10px] font-semibold text-gray-400 uppercase tracking-widest">সদস্য তথ্য</th>
                {isAdmin && <th className="px-6 py-4 text-[10px] font-semibold text-gray-400 uppercase tracking-widest text-center">মোট অবদান</th>}
                {isAdmin && <th className="px-6 py-4 text-[10px] font-semibold text-gray-400 uppercase tracking-widest">মোবাইল</th>}
                <th className="px-6 py-4 text-[10px] font-semibold text-gray-400 uppercase tracking-widest text-center">পদবী</th>
                {isAdmin && <th className="px-6 py-4 text-[10px] font-semibold text-gray-400 uppercase tracking-widest text-right">ম্যানেজমেন্ট</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {sortedAndFilteredUsers.map((user) => {
                const totalContrib = donationTotals[user.id] || 0;
                const rank = user.absoluteRank;
                
                return (
                  <tr key={user.id} className="hover:bg-emerald-50/10 transition group">
                    <td className="px-6 py-4 text-center">
                      <div className="flex justify-center items-center">
                        {rank === 0 ? (
                          <div className="bg-amber-100 text-amber-700 p-2 rounded-lg flex items-center justify-center shadow-sm" title="প্রথম স্থান">
                            <Trophy size={16} />
                          </div>
                        ) : rank === 1 ? (
                          <div className="bg-slate-100 text-slate-600 p-2 rounded-lg flex items-center justify-center shadow-sm" title="দ্বিতীয় স্থান">
                            <Medal size={16} />
                          </div>
                        ) : rank === 2 ? (
                          <div className="bg-orange-50 text-orange-700 p-2 rounded-lg flex items-center justify-center shadow-sm" title="তৃতীয় স্থান">
                            <Medal size={16} />
                          </div>
                        ) : (
                          <span className="text-[12px] font-semibold text-gray-400">{getRankLabel(rank)}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-emerald-50 overflow-hidden flex items-center justify-center text-emerald-600 border border-emerald-100 shadow-sm shrink-0">
                          {user.avatar ? (
                            <img src={user.avatar} className="w-full h-full object-cover" />
                          ) : (
                            <UserIcon size={18} />
                          )}
                        </div>
                        <div className="overflow-hidden">
                          <div className="font-semibold text-sm text-gray-800 truncate">{user.name}</div>
                          {isAdmin && <div className="text-[9px] text-gray-400 font-semibold tracking-tight uppercase">ID: {user.id.toUpperCase()}</div>}
                        </div>
                      </div>
                    </td>
                    {isAdmin && (
                      <td className="px-6 py-4 text-center">
                        <div className="inline-block px-3 py-1 bg-emerald-50 text-emerald-700 rounded-lg text-xs font-bold border border-emerald-100 shadow-sm">
                          ৳{totalContrib.toLocaleString()}
                        </div>
                      </td>
                    )}
                    {isAdmin && (
                      <td className="px-6 py-4 text-[13px] text-gray-600 font-semibold">{user.mobile}</td>
                    )}
                    <td className="px-6 py-4 text-center">
                      <span className={`text-[9px] font-semibold px-2 py-0.5 rounded-md tracking-wider border ${
                        user.role === UserRole.ADMIN ? 'bg-amber-50 text-amber-700 border-amber-100' : 'bg-blue-50 text-blue-700 border-blue-100'
                      }`}>
                        {user.role === UserRole.ADMIN ? 'ADMIN' : 'MEMBER'}
                      </span>
                    </td>
                    {isAdmin && (
                      <td className="px-6 py-4 text-right">
                        <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          {onImpersonate && (
                            <button 
                              onClick={() => onImpersonate(user)}
                              className="p-2 bg-amber-50 text-amber-600 hover:bg-amber-600 hover:text-white rounded-lg transition-all"
                              title="সদস্য হিসেবে প্রবেশ করুন"
                            >
                              <UserCircle size={14} />
                            </button>
                          )}
                          <button 
                            onClick={() => handleSendReminder(user)}
                            className={`p-2 rounded-lg transition-all ${remindersSent[user.id] ? 'bg-emerald-100 text-emerald-600' : 'bg-gray-50 text-gray-400 hover:text-emerald-600 hover:bg-emerald-100'}`}
                            title="রিমাইন্ডার পাঠান"
                          >
                            {remindersSent[user.id] ? <Check size={14} /> : <BellRing size={14} />}
                          </button>
                          <button 
                            onClick={() => handleEdit(user)} 
                            className="p-2 bg-gray-50 text-gray-400 hover:text-blue-600 hover:bg-blue-100 rounded-lg transition-all" 
                            title="তথ্য সংশোধন"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button 
                            onClick={() => handleDelete(user.id, user.name)} 
                            className="p-2 bg-gray-50 text-gray-400 hover:text-red-600 hover:bg-red-100 rounded-lg transition-all" 
                            title="সদস্য বাতিল করুন"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {sortedAndFilteredUsers.length === 0 && (
            <div className="p-12 text-center">
              <p className="text-gray-400 font-semibold text-sm">কোনো সদস্য পাওয়া যায়নি</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Members;
