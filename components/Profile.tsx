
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
    // Only count if current date has reached start date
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
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col gap-1">
        <h1 className="text-3xl font-black text-gray-800 flex items-center gap-3">
          <UserCircle className="text-emerald-600" size={36} /> আমার প্রোফাইল
        </h1>
        <p className="text-gray-500 font-medium">ব্যক্তিগত তথ্য এবং অবদানের সংক্ষিপ্ত বিবরণ</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        <div className="lg:col-span-8">
          <div className="bg-white p-8 md:p-10 rounded-[2.5rem] border border-gray-100 shadow-sm">
            <h3 className="text-xl font-bold text-gray-800 mb-8 flex items-center gap-2">
              প্রোফাইল আপডেট
              <div className="h-1 flex-1 bg-gray-50 rounded-full ml-4"></div>
            </h3>
            
            {success && (
              <div className="mb-8 bg-emerald-50 text-emerald-700 p-4 rounded-2xl text-sm font-bold border border-emerald-100 animate-in zoom-in duration-300 flex items-center gap-2">
                <CheckCircle2 size={18} />
                {success}
              </div>
            )}

            <form onSubmit={handleUpdate} className="space-y-10">
              <div className="flex flex-col items-center gap-4">
                <div onClick={() => fileInputRef.current?.click()} className="w-32 h-32 bg-emerald-50 rounded-full border-4 border-white shadow-xl flex items-center justify-center overflow-hidden cursor-pointer relative group transition-transform hover:scale-105 duration-300">
                  {avatar ? <img src={avatar} alt="Profile" className="w-full h-full object-cover" /> : <UserIcon size={48} className="text-emerald-200" />}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-all duration-300"><Camera size={28} className="text-white" /></div>
                </div>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleAvatarChange} />
                <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest bg-emerald-50 px-4 py-2 rounded-full border border-emerald-100">ছবি পরিবর্তন করুন</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">পূর্ণ নাম</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400"><UserCircle size={20} /></span>
                    <input type="text" value={name} onChange={e => setName(e.target.value)} required className="w-full bg-gray-50 border-2 border-transparent pl-12 pr-5 py-4 rounded-2xl focus:bg-white focus:border-emerald-500 outline-none transition-all font-bold text-gray-700 shadow-inner" placeholder="নাম লিখুন" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">মোবাইল নম্বর</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400"><Smartphone size={20} /></span>
                    <input type="text" value={mobile} onChange={e => setMobile(e.target.value)} required className="w-full bg-gray-50 border-2 border-transparent pl-12 pr-5 py-4 rounded-2xl focus:bg-white focus:border-emerald-500 outline-none transition-all font-bold text-gray-700 shadow-inner" placeholder="০১৭১১-XXXXXX" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">গ্রামের নাম</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400"><MapPin size={20} /></span>
                    <input type="text" value={village} onChange={e => setVillage(e.target.value)} className="w-full bg-gray-50 border-2 border-transparent pl-12 pr-5 py-4 rounded-2xl focus:bg-white focus:border-emerald-500 outline-none transition-all font-bold text-gray-700 shadow-inner" placeholder="আপনার গ্রামের নাম লিখুন" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase tracking-widest px-1">মাসিক টার্গেট</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-5 flex items-center text-emerald-600 font-bold text-lg">৳</span>
                    <input type="number" value={monthlyTarget} onChange={e => setMonthlyTarget(e.target.value)} required className="w-full bg-gray-50 border-2 border-transparent pl-12 pr-5 py-4 rounded-2xl focus:bg-white focus:border-emerald-500 outline-none transition-all font-sans font-black text-xl text-emerald-700 shadow-inner" placeholder="৫০০" />
                  </div>
                </div>
              </div>

              <div className="pt-10 border-t border-gray-50 flex justify-end">
                <button type="submit" className="w-full md:w-auto bg-emerald-600 text-white px-12 py-5 rounded-2xl font-black shadow-xl shadow-emerald-200 hover:bg-emerald-700 hover:-translate-y-1 transition-all flex items-center justify-center gap-3 active:translate-y-0 tracking-wider">
                  <Save size={24} /> আপডেট নিশ্চিত করুন
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="lg:col-span-4 space-y-6">
          <div className="bg-emerald-900 p-8 rounded-[2.5rem] text-white shadow-xl shadow-emerald-900/10 relative overflow-hidden group">
            <div className="absolute -right-4 -top-4 opacity-10 group-hover:scale-125 transition-transform duration-1000 text-white">
               <Trophy size={140} />
            </div>
            
            <div className="relative z-10 space-y-6">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <h4 className="text-[10px] font-bold text-emerald-300 uppercase tracking-widest flex items-center gap-2">
                    <History size={14} /> আজীবন অনুদান
                  </h4>
                  <p className="text-4xl font-black font-sans tracking-tight">৳{myLifetime.toLocaleString()}</p>
                </div>
                
                <div className="bg-white/10 backdrop-blur-md border border-white/20 p-3 rounded-2xl flex flex-col items-center">
                  <span className="text-[8px] font-bold uppercase tracking-tighter mb-1 opacity-60">র‍্যাঙ্কিং</span>
                  <span className="text-xl font-black leading-none">{getRankSuffix(myRank)}</span>
                </div>
              </div>

              <div className="h-px bg-white/10 w-full"></div>
              
              <div className="flex items-center gap-3 bg-emerald-800/50 p-3 rounded-2xl border border-emerald-700/50">
                <div className="w-8 h-8 rounded-xl bg-emerald-400/20 flex items-center justify-center text-emerald-400">
                  <Star size={16} className="fill-current" />
                </div>
                <div className="flex-1">
                   <p className="text-[10px] font-bold text-emerald-300 uppercase leading-none mb-1">পারফরম্যান্স</p>
                   <p className="text-[11px] font-bold text-white">সংগঠনের {totalMembers} জন সদস্যের মধ্যে অবস্থান</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
             <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col gap-4 group hover:border-red-100 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    <AlertCircle size={14} className="text-red-500" /> বকেয়া পরিমাণ (Due)
                  </span>
                </div>
                <div className="flex items-end justify-between">
                  <span className="text-2xl font-black text-red-600 font-sans">৳{stats.totalDue.toLocaleString()}</span>
                  <div className="p-2 bg-red-50 text-red-600 rounded-xl">
                    <Wallet size={20} />
                  </div>
                </div>
                <p className="text-[9px] text-gray-400 font-bold italic">জানুয়ারি ২০২৬ থেকে বর্তমান পর্যন্ত</p>
             </div>

             <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col gap-4 group hover:border-amber-100 transition-colors">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-2">
                    <Clock size={14} className="text-amber-500" /> অপেক্ষমান অনুদান
                  </span>
                </div>
                <div className="flex items-end justify-between">
                  <span className="text-2xl font-black text-amber-600 font-sans">৳{stats.pending.toLocaleString()}</span>
                  <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
                    <History size={20} />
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
