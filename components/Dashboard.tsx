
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
  const isAdmin = role === UserRole.ADMIN;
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
    <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-4 group hover:shadow-md transition-all duration-300">
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${color} text-white shadow-sm shrink-0`}>
        <Icon size={20} />
      </div>
      <div className="overflow-hidden">
        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-tight mb-0.5 truncate">{title}</p>
        <p className="text-lg font-bold text-gray-800 tracking-tighter">
          {isAmount ? '৳' : ''}{value.toLocaleString()}{!isAmount ? ' জন' : ''}
        </p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6 animate-in fade-in duration-700 pb-10">
      <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl font-bold text-gray-800 tracking-tight">{BANGLA_LABELS.dashboard}</h1>
          <p className="text-xs text-gray-400 font-medium">ফাউন্ডেশনের বর্তমান আর্থিক অবস্থা</p>
        </div>
        <div className="bg-emerald-50 px-4 py-2 rounded-xl border border-emerald-100 flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></div>
          <p className="text-[10px] font-bold text-emerald-800">{new Date().toLocaleDateString('bn-BD', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="মোট তহবিল" value={totalFund} icon={TrendingUp} color="bg-emerald-600" />
        <StatCard title="মোট ব্যয়" value={totalSpent} icon={CreditCard} color="bg-red-500" />
        <StatCard title="বর্তমান ব্যালেন্স" value={netBalance} icon={Wallet} color="bg-blue-600" />
        <StatCard title="মোট সদস্য" value={users.length} icon={Users} color="bg-amber-500" isAmount={false} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
          <div className="flex justify-between items-center mb-6">
             <div>
                <h3 className="text-md font-bold text-gray-800 flex items-center gap-2">
                  <Activity size={18} className="text-emerald-500" /> অনুদান প্রবাহ {isAdmin ? '' : '(সাধারণ দৃশ্য)'}
                </h3>
             </div>
             <div className="bg-gray-50 px-3 py-1 rounded-lg">
                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">মাসিক</span>
             </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9ca3af', fontSize: 10, fontWeight: 700 }}
                  dy={10}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#9ca3af', fontSize: 10, fontWeight: 700 }}
                  tickFormatter={(val) => `৳${val >= 1000 ? (val/1000).toFixed(1) + 'k' : val}`}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', fontSize: '12px' }}
                  itemStyle={{ color: '#059669', fontWeight: 800 }}
                />
                <Area type="monotone" dataKey="amount" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorAmount)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-emerald-900 p-5 rounded-[1.8rem] text-white shadow-lg relative overflow-hidden group">
            <div className="relative z-10">
              <h4 className="text-[10px] font-bold text-emerald-300 uppercase tracking-widest mb-4 flex items-center gap-2">
                <UserCheck size={14} /> অংশগ্রহণ হার
              </h4>
              
              <div className="flex justify-between items-end mb-3">
                <div>
                  <p className="text-3xl font-bold tracking-tight">{participationStats.percentage}%</p>
                  <p className="text-[9px] text-emerald-300 font-bold uppercase mt-1">চলতি মাস</p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-emerald-400">{participationStats.paid} / {participationStats.total}</p>
                </div>
              </div>

              <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden backdrop-blur-sm">
                 <div className="bg-emerald-400 h-full rounded-full transition-all duration-1000" style={{ width: `${participationStats.percentage}%` }}></div>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-[1.8rem] border border-gray-100 shadow-sm">
            <h3 className="text-sm font-bold text-gray-800 mb-4 flex items-center gap-2">
              <Award className="text-amber-500" size={16} /> শীর্ষ অবদানকারী
            </h3>
            <div className="space-y-3">
              {topContributors.map((c, idx) => (
                <div key={idx} className="flex items-center gap-3 p-2 rounded-xl bg-gray-50/50 border border-transparent hover:bg-white hover:border-gray-100 transition-all">
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center font-bold text-[10px] ${
                    idx === 0 ? 'bg-amber-100 text-amber-600' : 
                    idx === 1 ? 'bg-slate-100 text-slate-500' : 
                    'bg-orange-100 text-orange-600'
                  }`}>
                    {idx + 1}
                  </div>
                  <div className="flex-1 overflow-hidden">
                    <p className="text-xs font-bold text-gray-800 truncate">{c.name}</p>
                  </div>
                  {isAdmin && (
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-gray-600">৳{c.amount.toLocaleString()}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm">
        <div className="flex items-center justify-between mb-6">
           <h3 className="text-md font-bold text-gray-800 flex items-center gap-2">
             <HeartHandshake className="text-emerald-500" size={20} /> সাম্প্রতিক অনুদান
           </h3>
           <span className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">সর্বশেষ ৫টি</span>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          {approvedDonations.slice(-5).reverse().map((d) => (
            <div key={d.id} className="p-3 bg-gray-50 rounded-xl border border-transparent hover:bg-white hover:border-emerald-100 transition-all">
               <p className="text-xs font-bold text-gray-800 truncate">{d.memberName}</p>
               {isAdmin && (
                 <p className="text-[11px] text-emerald-600 font-black mt-1">৳{d.amount.toLocaleString()}</p>
               )}
               <div className="flex items-center justify-between mt-2">
                  <span className="text-[8px] font-bold text-gray-400 uppercase tracking-tighter">
                    {d.forMonth ? d.forMonth.split('-')[1] + '/' + d.forMonth.split('-')[0].slice(-2) : 'GEN'}
                  </span>
                  <span className="text-[8px] font-bold text-gray-300 uppercase tracking-tighter">{d.paymentMethod}</span>
               </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
