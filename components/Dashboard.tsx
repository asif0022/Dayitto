
import React, { useMemo } from 'react';
import { User, Donation, Project, UserRole } from '../types';
import { BANGLA_LABELS } from '../constants';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { TrendingUp, Users, Wallet, CreditCard, Award, Activity, UserCheck, ArrowUpRight, HeartHandshake } from 'lucide-react';

interface DashboardProps {
  donations: Donation[];
  users: User[];
  projects: Project[];
  role: UserRole;
}

const Dashboard: React.FC<DashboardProps> = ({ donations, users, projects, role }) => {
  const approvedDonations = useMemo(() => donations.filter(d => d.status === 'approved'), [donations]);
  const totalFund = useMemo(() => approvedDonations.reduce((sum, d) => sum + d.amount, 0), [approvedDonations]);
  const totalSpent = useMemo(() => projects.reduce((sum, p) => sum + p.spent, 0), [projects]);
  const netBalance = totalFund - totalSpent;

  const currentMonthStr = new Date().toISOString().substring(0, 7);
  
  const participationStats = useMemo(() => {
    const totalMembers = users.length;
    const paidMembersCount = new Set(
      approvedDonations
        .filter(d => d.forMonth === currentMonthStr)
        .map(d => d.memberId)
    ).size;
    
    const percentage = totalMembers > 0 ? Math.round((paidMembersCount / totalMembers) * 100) : 0;
    
    return {
      total: totalMembers,
      paid: paidMembersCount,
      percentage: percentage
    };
  }, [users, approvedDonations, currentMonthStr]);

  const monthlyData = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const monthNames = ['জানু', 'ফেব্রু', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টে', 'অক্টো', 'নভে', 'ডিসে'];
    const currentMonthIndex = new Date().getMonth();
    
    return monthNames.slice(0, currentMonthIndex + 1).map((name, index) => {
      const monthNum = (index + 1).toString().padStart(2, '0');
      const monthTotal = approvedDonations.filter(d => {
        return d.date.startsWith(currentYear.toString()) && d.date.split('-')[1] === monthNum;
      }).reduce((sum, d) => sum + d.amount, 0);
      return { name, amount: monthTotal };
    });
  }, [approvedDonations]);

  const topContributors = useMemo(() => {
    const contributorMap: Record<string, { name: string, amount: number }> = {};
    approvedDonations.forEach(d => {
      if (!contributorMap[d.memberId]) {
        contributorMap[d.memberId] = { name: d.memberName, amount: 0 };
      }
      contributorMap[d.memberId].amount += d.amount;
    });
    return Object.values(contributorMap).sort((a, b) => b.amount - a.amount).slice(0, 3);
  }, [approvedDonations]);

  const StatCard = ({ title, value, icon: Icon, color, isAmount = true }: any) => (
    <div className="bg-white p-6 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col gap-4 group hover:shadow-xl transition-all duration-500 transform hover:-translate-y-1">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${color} text-white shadow-lg`}>
        <Icon size={28} />
      </div>
      <div>
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">{title}</p>
        <p className="text-2xl font-bold text-gray-800">
          {isAmount ? '৳' : ''}{value.toLocaleString()}{!isAmount ? ' জন' : ''}
        </p>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-10">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight">{BANGLA_LABELS.dashboard}</h1>
          <p className="text-sm text-gray-500 font-medium tracking-tight">দায়িত্ব ফাউন্ডেশন ডিজিটাল ম্যানেজমেন্ট সিস্টেম</p>
        </div>
        <div className="bg-emerald-50 px-5 py-2.5 rounded-2xl border border-emerald-100 flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
          <p className="text-xs font-bold text-emerald-800">{new Date().toLocaleDateString('bn-BD', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="মোট তহবিল" value={totalFund} icon={TrendingUp} color="bg-emerald-600" />
        <StatCard title="মোট ব্যয়" value={totalSpent} icon={CreditCard} color="bg-red-500" />
        <StatCard title="বর্তমান ব্যালেন্স" value={netBalance} icon={Wallet} color="bg-blue-600" />
        <StatCard title="মোট সদস্য" value={users.length} icon={Users} color="bg-amber-500" isAmount={false} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-10 gap-4">
             <div>
                <h3 className="text-lg font-bold text-gray-800 flex items-center gap-3">
                  <Activity size={24} className="text-emerald-500" /> অনুদান প্রবাহের ট্রেন্ড
                </h3>
                <p className="text-xs text-gray-400 mt-1 font-medium">মাসিক সংগৃহীত অনুদানের গ্রাফিক্যাল চিত্র</p>
             </div>
             <div className="bg-gray-50 p-2 rounded-xl">
                <span className="px-4 py-1.5 text-xs font-bold text-emerald-600">অর্থবছর 2024-25</span>
             </div>
          </div>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 700 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 700 }}
                  tickFormatter={(val) => `৳${val >= 1000 ? (val/1000).toFixed(1) + 'k' : val}`}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#059669', fontWeight: 800 }}
                />
                <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={4} fillOpacity={1} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-emerald-900 p-8 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden group">
            <div className="absolute -right-6 -top-6 opacity-10 group-hover:scale-125 transition-transform duration-700">
               <UserCheck size={140} />
            </div>
            
            <div className="relative z-10">
              <h4 className="text-xs font-bold text-emerald-300 uppercase tracking-widest mb-6 flex items-center gap-2">
                <UserCheck size={16} /> সদস্যদের অংশগ্রহণের হার
              </h4>
              
              <div className="flex justify-between items-end mb-4">
                <div>
                  <p className="text-4xl font-bold tracking-tight leading-none">{participationStats.percentage}%</p>
                  <p className="text-[10px] text-emerald-300 font-semibold uppercase mt-2 tracking-wider">চলতি মাসের লক্ষ্যমাত্রা</p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-semibold text-white leading-tight">অংশগ্রহণ করেছেন</p>
                  <p className="text-xl font-bold text-emerald-400 leading-none mt-1">{participationStats.paid} / {participationStats.total}</p>
                </div>
              </div>

              <div className="w-full bg-white/10 h-3 rounded-full overflow-hidden backdrop-blur-sm border border-white/5">
                 <div className="bg-emerald-400 h-full rounded-full transition-all duration-1000" style={{ width: `${participationStats.percentage}%` }}></div>
              </div>

              <div className="mt-6 flex items-center gap-2 text-[10px] font-bold text-emerald-300 bg-emerald-800/50 w-fit px-3 py-1.5 rounded-lg border border-emerald-700/50">
                <ArrowUpRight size={12} /> {participationStats.total - participationStats.paid} জন সদস্যের অনুদান এখনো অপেক্ষমান
              </div>
            </div>
          </div>

          <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
            <h3 className="text-md font-bold text-gray-800 mb-6 flex items-center gap-2">
              <Award className="text-amber-500" size={22} /> শীর্ষ অবদানকারী
            </h3>
            <div className="space-y-5">
              {topContributors.length > 0 ? topContributors.map((c, idx) => (
                <div key={idx} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-gray-50 transition-colors">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-md ${
                    idx === 0 ? 'bg-amber-100 text-amber-600' : 
                    idx === 1 ? 'bg-slate-100 text-slate-500' : 
                    'bg-orange-100 text-orange-600'
                  }`}>
                    {idx + 1}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-sm font-bold text-gray-800 truncate">{c.name}</p>
                    <p className="text-[10px] text-gray-400 font-semibold uppercase tracking-tighter">সম্মানিত সদস্য</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-sm font-bold text-gray-700">৳{c.amount.toLocaleString()}</p>
                  </div>
                </div>
              )) : (
                <p className="text-sm text-gray-400 text-center py-4 font-medium">এখনো কোনো অনুদান পাওয়া যায়নি</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between mb-8">
           <h3 className="text-lg font-bold text-gray-800 flex items-center gap-3">
             <HeartHandshake className="text-emerald-500" size={24} /> সাম্প্রতিক অনুদান (Recent Grants)
           </h3>
           <div className="h-px flex-1 bg-gray-50 mx-6"></div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {approvedDonations.length > 0 ? [...approvedDonations].reverse().slice(0, 6).map((d) => (
            <div key={d.id} className="flex items-start gap-4 p-5 bg-gray-50 rounded-3xl border border-transparent hover:bg-white hover:border-gray-100 hover:shadow-lg transition-all duration-300 group">
               <div className="bg-white p-3 rounded-2xl shadow-sm text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-colors duration-300">
                  <Wallet size={20} />
               </div>
               <div className="flex-1 overflow-hidden">
                  <p className="text-sm font-bold text-gray-800 truncate">{d.memberName}</p>
                  <p className="text-xs text-emerald-600 font-bold mt-0.5">৳{d.amount.toLocaleString()} অনুদান</p>
                  <div className="flex items-center gap-2 mt-3">
                     <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">
                        {d.forMonth ? formatMonth(d.forMonth) : 'সাধারণ'}
                     </span>
                     <div className="w-1 h-1 rounded-full bg-gray-300"></div>
                     <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">{d.paymentMethod}</span>
                     <div className="w-1 h-1 rounded-full bg-gray-300"></div>
                     <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">{d.date}</span>
                  </div>
               </div>
            </div>
          )) : (
            <div className="col-span-full py-12 text-center text-gray-400 font-medium">কোনো সাম্প্রতিক অনুদান পাওয়া যায়নি।</div>
          )}
        </div>
      </div>
    </div>
  );
};

const formatMonth = (mStr: string) => {
  const banglaMonths: Record<string, string> = {
    '01': 'জানুয়ারি', '02': 'ফেব্রুয়ারি', '03': 'মার্চ', '04': 'এপ্রিল',
    '05': 'মে', '06': 'জুন', '07': 'জুলাই', '08': 'আগস্ট',
    '09': 'সেপ্টেম্বর', '10': 'অক্টোবর', '11': 'নভেম্বর', '12': 'ডিসেম্বর'
  };
  const [year, month] = mStr.split('-');
  return `${banglaMonths[month]} ${year}`;
};

export default Dashboard;
