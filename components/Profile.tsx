
import React, { useState, useMemo, useRef } from 'react';
import { User, Donation } from '../types';
import { UserCircle, Save, History, Wallet, AlertCircle, Camera, Smartphone, Calendar, User as UserIcon, Lock, MapPin, CheckCircle2, Clock, Trophy, Medal, Star } from 'lucide-react';

interface ProfileProps {
  currentUser: User;
  setCurrentUser: (user: User) => void;
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
  donations: Donation[];
}

const Profile: React.FC<ProfileProps> = ({ currentUser, setCurrentUser, users, setUsers, donations }) => {
  const [name, setName] = useState(currentUser.name);
  const [mobile, setMobile] = useState(currentUser.mobile);
  const [monthlyTarget, setMonthlyTarget] = useState(currentUser.monthlyTarget?.toString() || '');
  const [village, setVillage] = useState(currentUser.village || '');
  const [avatar, setAvatar] = useState(currentUser.avatar || '');
  const [success, setSuccess] = useState('');
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Constants - New Start Date January 2026
  const ORG_START_DATE = new Date('2026-01-01');

  const { myLifetime, stats, myRank, totalMembers } = useMemo(() => {
    const approvedAll = donations.filter(d => d.status === 'approved');
    const memberTotals: Record<string, number> = {};
    
    users.forEach(u => memberTotals[u.id] = 0);
    approvedAll.forEach(d => {
      memberTotals[d.memberId] = (memberTotals[d.memberId] || 0) + d.amount;
    });

    const sortedUserIds = Object.keys(memberTotals).sort((a, b) => memberTotals[b] - memberTotals[a]);
    const currentRank = sortedUserIds.indexOf(currentUser.id) + 1;

    const userDonations = donations.filter(d => d.memberId === currentUser.id);
    const approved = userDonations.filter(d => d.status === 'approved');
    const pending = userDonations.filter(d => d.status === 'pending');
    
    const myTotal = approved.reduce((sum, d) => sum + d.amount, 0);

    // Dues Calculation starting from Jan 2026
    const userJoinedDate = new Date(currentUser.joinedAt);
    const startDate = userJoinedDate > ORG_START_DATE ? userJoinedDate : ORG_START_DATE;
    const currentDate = new Date();
    
    const totalMonthsSinceStart = (currentDate.getFullYear() - startDate.getFullYear()) * 12 + (currentDate.getMonth() - startDate.getMonth()) + 1;
    const paidMonths = new Set(approved.filter(d => d.forMonth).map(d => d.forMonth));
    const pendingMonths = new Set(pending.filter(d => d.forMonth).map(d => d.forMonth));
    
    let unpaidCount = 0;
    if (currentDate >= ORG_START_DATE) {
        for (let i = 0; i < totalMonthsSinceStart; i++) {
          const d = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
          const monthStr = d.toISOString().substring(0, 7);
          if (!paidMonths.has(monthStr) && !pendingMonths.has(monthStr)) unpaidCount++;
        }
    }

    return { 
      myLifetime: myTotal, 
      myRank: currentRank,
      totalMembers: users.length,
      stats: {
        totalDue: unpaidCount * (currentUser.monthlyTarget || 0),
        pending: pending.reduce((sum, d) => sum + d.amount, 0)
      }
    };
  }, [donations, currentUser, users, ORG_START_DATE]);

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setAvatar(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedUser: User = {
      ...currentUser,
      name,
      mobile,
      village,
      avatar,
      monthlyTarget: parseInt(monthlyTarget) || 0
    };
    
    setCurrentUser(updatedUser);
    setUsers(users.map(u => u.id === currentUser.id ? updatedUser : u));
    localStorage.setItem('dayitto_user', JSON.stringify(updatedUser));
    
    setSuccess('আপনার প্রোফাইল তথ্য সফলভাবে আপডেট করা হয়েছে!');
    setTimeout(() => setSuccess(''), 3000);
  };

  const getRankSuffix = (rank: number) => {
    const banglaDigits: Record<string, string> = { '1': '১ম', '2': '২য়', '3': '৩য়', '4': '৪র্থ', '5': '৫ম', '6': '৬ষ্ঠ', '7': '৭ম', '8': '৮ম', '9': '৯ম', '0': '০' };
    const rankStr = rank.toString();
    if (rank === 1) return '১ম';
    if (rank === 2) return '২য়';
    if (rank === 3) return '৩য়';
    return rankStr.split('').map(d => banglaDigits[d] || d).join('') + 'তম';
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700">
      <header className="flex flex-col gap-1 px-1">
        <h1 className="text-2xl font-black text-gray-800 flex items-center gap-2">
          <UserCircle className="text-emerald-600" size={30} /> আমার প্রোফাইল
        </h1>
        <p className="text-xs text-gray-500 font-medium">তথ্য সংশোধন ও অবদানের সংক্ষিপ্ত বিবরণ</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Form Section */}
        <div className="lg:col-span-8">
          <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-gray-100 shadow-sm relative overflow-hidden">
            {/* Subtle background decoration */}
            <div className="absolute top-0 right-0 -mt-10 -mr-10 w-40 h-40 bg-emerald-50 rounded-full blur-3xl opacity-50"></div>
            
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6 mb-8 relative z-10">
              <div className="relative group shrink-0">
                <div onClick={() => fileInputRef.current?.click()} className="w-24 h-24 bg-emerald-50 rounded-2xl border-2 border-white shadow-md flex items-center justify-center overflow-hidden cursor-pointer relative transition-transform hover:scale-105 duration-300">
                  {avatar ? <img src={avatar} alt="Profile" className="w-full h-full object-cover" /> : <UserIcon size={36} className="text-emerald-200" />}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-300">
                    <Camera size={20} className="text-white" />
                  </div>
                </div>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleAvatarChange} />
                <div className="absolute -bottom-2 -right-2 bg-emerald-600 text-white p-1.5 rounded-lg shadow-lg border-2 border-white">
                  <Camera size={12} />
                </div>
              </div>

              <div className="flex-1 text-center md:text-left pt-2">
                <h3 className="text-lg font-bold text-gray-800">{currentUser.name}</h3>
                <p className="text-xs text-gray-400 font-bold uppercase tracking-widest mt-1">ID: {currentUser.id.toUpperCase()}</p>
                {success && (
                  <div className="mt-3 bg-emerald-50 text-emerald-700 px-4 py-1.5 rounded-full text-[10px] font-bold border border-emerald-100 animate-in slide-in-from-left duration-300 flex items-center gap-1.5 w-fit">
                    <CheckCircle2 size={12} /> {success}
                  </div>
                )}
              </div>
            </div>

            <form onSubmit={handleUpdate} className="space-y-5 relative z-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] px-1">পূর্ণ নাম</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400"><UserCircle size={16} /></span>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full bg-gray-50/50 border border-gray-100 pl-10 pr-4 py-3 rounded-xl focus:bg-white focus:border-emerald-500 outline-none transition-all font-bold text-sm text-gray-700" placeholder="নাম" />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] px-1">মোবাইল নম্বর</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400"><Smartphone size={16} /></span>
                    <input type="text" value={mobile} onChange={e => setMobile(e.target.value)} required className="w-full bg-gray-50/50 border border-gray-100 pl-10 pr-4 py-3 rounded-xl focus:bg-white focus:border-emerald-500 outline-none transition-all font-bold text-sm text-gray-700" placeholder="০১৭১১-XXXXXX" />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.15em] px-1">গ্রামের নাম</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-400"><MapPin size={16} /></span>
                    <input type="text" value={village} onChange={e => setVillage(e.target.value)} className="w-full bg-gray-50/50 border border-gray-100 pl-10 pr-4 py-3 rounded-xl focus:bg-white focus:border-emerald-500 outline-none transition-all font-bold text-sm text-gray-700" placeholder="গ্রাম" />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-emerald-600 uppercase tracking-[0.15em] px-1">মাসিক অনুদান টার্গেট</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-emerald-600 font-bold text-md">৳</span>
                    <input type="number" value={monthlyTarget} onChange={e => setMonthlyTarget(e.target.value)} required className="w-full bg-emerald-50/30 border border-emerald-100 pl-10 pr-4 py-3 rounded-xl focus:bg-white focus:border-emerald-500 outline-none transition-all font-black text-lg text-emerald-700" placeholder="৫০০" />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-50">
                <button type="submit" className="w-full md:w-auto float-right bg-emerald-600 text-white px-8 py-3.5 rounded-xl font-bold text-sm shadow-lg shadow-emerald-100 hover:bg-emerald-700 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 active:translate-y-0">
                  <Save size={18} /> প্রোফাইল আপডেট করুন
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Stats Section */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-emerald-900 p-6 rounded-[2rem] text-white shadow-xl relative overflow-hidden group">
            <div className="absolute -right-2 -top-2 opacity-10 group-hover:scale-110 transition-transform duration-700 text-white">
               <Trophy size={100} />
            </div>
            
            <div className="relative z-10 space-y-4">
              <div className="flex justify-between items-start">
                <div className="space-y-0.5">
                  <h4 className="text-[9px] font-bold text-emerald-300 uppercase tracking-widest flex items-center gap-1.5">
                    <History size={12} /> আজীবন অনুদান
                  </h4>
                  <p className="text-2xl font-black tracking-tight">৳{myLifetime.toLocaleString()}</p>
                </div>
                
                <div className="bg-white/10 backdrop-blur-md border border-white/20 p-2.5 rounded-xl flex flex-col items-center min-w-[60px]">
                  <span className="text-[7px] font-bold uppercase tracking-tighter mb-0.5 opacity-60">র‍্যাঙ্কিং</span>
                  <span className="text-lg font-black leading-none">{getRankSuffix(myRank)}</span>
                </div>
              </div>

              <div className="h-px bg-white/10 w-full"></div>
              
              <div className="flex items-center gap-2.5 bg-emerald-800/50 p-2.5 rounded-xl border border-emerald-700/50">
                <div className="w-7 h-7 rounded-lg bg-emerald-400/20 flex items-center justify-center text-emerald-400">
                  <Star size={14} className="fill-current" />
                </div>
                <div className="flex-1">
                   <p className="text-[8px] font-bold text-emerald-300 uppercase leading-none mb-0.5">পারফরম্যান্স</p>
                   <p className="text-[10px] font-bold text-white leading-tight">সংগঠনের {totalMembers} জনের মধ্যে অবস্থান</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
             <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-3 group hover:border-red-100 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                    <AlertCircle size={12} className="text-red-500" /> বকেয়া পরিমাণ
                  </span>
                </div>
                <div className="flex items-end justify-between">
                  <span className="text-xl font-black text-red-600">৳{stats.totalDue.toLocaleString()}</span>
                  <div className="p-2 bg-red-50 text-red-600 rounded-lg">
                    <Wallet size={16} />
                  </div>
                </div>
                <p className="text-[8px] text-gray-400 font-bold italic">জানুয়ারি ২০২৬ থেকে বর্তমান</p>
             </div>

             <div className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm flex flex-col gap-3 group hover:border-amber-100 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Clock size={12} className="text-amber-500" /> অপেক্ষমান অনুদান
                  </span>
                </div>
                <div className="flex items-end justify-between">
                  <span className="text-xl font-black text-amber-600">৳{stats.pending.toLocaleString()}</span>
                  <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                    <History size={16} />
                  </div>
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
