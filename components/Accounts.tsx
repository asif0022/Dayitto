
import React, { useState, useMemo } from 'react';
import { Donation, Project, UserRole } from '../types';
import { Download, Printer, PieChart, ArrowUpCircle, ArrowDownCircle, History, CalendarDays, Wallet2, Layers, Briefcase, TrendingUp, ChevronRight, Coins } from 'lucide-react';

interface AccountsProps {
  donations: Donation[];
  projects: Project[];
  role: UserRole;
}

const Accounts: React.FC<AccountsProps> = ({ donations, projects, role }) => {
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().substring(0, 7));
  const isAdmin = role === UserRole.ADMIN;

  const approvedDonations = donations.filter(d => d.status === 'approved');
  
  // Overall Totals
  const totalIncome = approvedDonations.reduce((sum, d) => sum + d.amount, 0);
  const totalExpense = projects.reduce((sum, p) => sum + p.spent, 0);
  const overallBalance = totalIncome - totalExpense;

  // Monthly Calculations
  const monthlyStats = useMemo(() => {
    // Corrected Logic: Filter by the date money was actually received (d.date)
    const monthlyIncome = approvedDonations.filter(d => d.date.startsWith(selectedMonth));

    const monthlyRegular = monthlyIncome.filter(d => d.forMonth).reduce((sum, d) => sum + d.amount, 0);
    const monthlyCampaignSurplus = monthlyIncome.filter(d => d.paymentMethod === 'ক্যাম্পেইন সমন্বয়').reduce((sum, d) => sum + d.amount, 0);
    const monthlyGeneral = monthlyIncome.filter(d => !d.forMonth && d.paymentMethod !== 'ক্যাম্পেইন সমন্বয়').reduce((sum, d) => sum + d.amount, 0);
    
    const totalMonthlyIncome = monthlyRegular + monthlyGeneral + monthlyCampaignSurplus;

    const monthlyExpenseList = projects.filter(p => p.date && p.date.startsWith(selectedMonth));
    const totalMonthlyExpense = monthlyExpenseList.reduce((sum, p) => sum + p.spent, 0);

    const monthlySurplus = totalMonthlyIncome - totalMonthlyExpense;

    return {
      regular: monthlyRegular,
      general: monthlyGeneral,
      campaignSurplus: monthlyCampaignSurplus,
      totalIncome: totalMonthlyIncome,
      totalExpense: totalMonthlyExpense,
      surplus: monthlySurplus,
      expenseList: monthlyExpenseList
    };
  }, [approvedDonations, projects, selectedMonth]);

  const allTransactions = useMemo(() => {
    // Show transactions for the selected month in the ledger
    const monthlyIncome = approvedDonations.filter(d => d.date.startsWith(selectedMonth));
    const donationIncomes = monthlyIncome.map(d => {
      const isSettlement = d.paymentMethod === 'ক্যাম্পেইন সমন্বয়';
      
      let description = '';
      if (isAdmin) {
        description = isSettlement ? d.memberName : `${d.memberName} থেকে অনুদান`;
      } else {
        // Privacy logic for members
        if (isSettlement) {
           description = 'ক্যাম্পেইন সমন্বয় (উদ্বৃত্ত)';
        } else {
           description = d.forMonth ? 'সদস্যের মাসিক অনুদান' : 'সদস্যের সাধারণ অনুদান';
        }
      }

      return {
        id: d.id,
        description: description,
        type: 'income' as const,
        amount: d.amount,
        date: d.date,
        method: d.paymentMethod,
        info: d.forMonth ? formatMonth(d.forMonth) : 'সাধারণ অনুদান'
      };
    });

    const expenses = projects.filter(p => p.date && p.date.startsWith(selectedMonth) && p.spent > 0).map(p => ({
      id: p.id,
      description: `প্রজেক্ট ব্যয়: ${p.title}`,
      type: 'expense' as const,
      amount: p.spent,
      date: p.date, 
      method: 'ফাউন্ডেশন তহবিল',
      info: 'কার্যক্রম খরচ'
    }));

    // Sorting by date (Newest First)
    return [...donationIncomes, ...expenses]
      .sort((a, b) => {
        const dateCompare = new Date(b.date).getTime() - new Date(a.date).getTime();
        if (dateCompare !== 0) return dateCompare;
        return b.id.localeCompare(a.id);
      });
  }, [approvedDonations, projects, isAdmin, selectedMonth]);

  const handlePrint = () => window.print();

  return (
    <div className="space-y-5 animate-in fade-in duration-700 pb-10">
      {/* Overall Stats Cards */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden px-2">
         <div>
            <h1 className="text-lg font-bold text-gray-800 tracking-tight flex items-center gap-2">
              <PieChart className="text-emerald-600" size={20} /> আর্থিক হিসাব-নিকাশ
            </h1>
         </div>
         <div className="flex gap-2">
            <button onClick={handlePrint} className="bg-white border border-gray-100 text-gray-500 px-3 py-1.5 rounded-xl flex items-center gap-1.5 hover:bg-gray-50 transition shadow-sm font-bold text-[9px] uppercase tracking-wider">
              <Printer size={12} /> প্রিন্ট
            </button>
            <button className="bg-emerald-600 text-white px-3 py-1.5 rounded-xl flex items-center gap-1.5 hover:bg-emerald-700 transition shadow-md font-bold text-[9px] uppercase tracking-wider">
              <Download size={12} /> রিপোর্ট
            </button>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
         <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between group">
            <div className="flex items-center gap-3">
               <div className="w-8 h-8 bg-emerald-50 text-emerald-600 rounded-lg flex items-center justify-center shrink-0"><ArrowUpCircle size={18} /></div>
               <div>
                  <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">মোট আয়</p>
                  <h2 className="text-md font-black text-gray-800 tracking-tighter">৳{totalIncome.toLocaleString()}</h2>
               </div>
            </div>
            <ChevronRight size={14} className="text-gray-200 group-hover:text-emerald-300 transition-colors" />
         </div>

         <div className="bg-white p-4 rounded-2xl border border-gray-100 shadow-sm flex items-center justify-between group">
            <div className="flex items-center gap-3">
               <div className="w-8 h-8 bg-red-50 text-red-600 rounded-lg flex items-center justify-center shrink-0"><ArrowDownCircle size={18} /></div>
               <div>
                  <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">মোট ব্যয়</p>
                  <h2 className="text-md font-black text-gray-800 tracking-tighter">৳{totalExpense.toLocaleString()}</h2>
               </div>
            </div>
            <ChevronRight size={14} className="text-gray-200 group-hover:text-red-300 transition-colors" />
         </div>

         <div className="bg-emerald-900 p-4 rounded-2xl text-white shadow-lg flex items-center justify-between group">
            <div className="flex items-center gap-3">
               <div className="w-8 h-8 bg-white/10 text-emerald-300 rounded-lg flex items-center justify-center shrink-0"><History size={18} /></div>
               <div>
                  <p className="text-[8px] font-bold text-emerald-300 uppercase tracking-widest opacity-70">বর্তমান ব্যালেন্স</p>
                  <h2 className="text-md font-black tracking-tighter">৳{overallBalance.toLocaleString()}</h2>
               </div>
            </div>
            <Wallet2 size={16} className="text-emerald-700" />
         </div>
      </div>

      {/* Monthly Summary Section */}
      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden border-t-4 border-t-emerald-600">
         <div className="px-5 py-4 border-b bg-gray-50/30 flex justify-between items-center">
            <div className="flex items-center gap-2">
               <CalendarDays size={16} className="text-emerald-600" />
               <span className="text-xs font-bold text-gray-700 tracking-tight">মাসিক বিবরণী: <span className="text-emerald-700 ml-1">{formatMonth(selectedMonth)}</span></span>
            </div>
            <div className="bg-white p-1 rounded-lg shadow-sm border border-gray-100">
               <input 
                  type="month" 
                  value={selectedMonth} 
                  onChange={(e) => setSelectedMonth(e.target.value)} 
                  className="bg-transparent border-none outline-none font-bold text-[10px] text-emerald-800 px-2 py-0.5 cursor-pointer"
               />
            </div>
         </div>

         <div className="p-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
               <div className="lg:col-span-8">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
                     <div className="bg-gray-50/50 px-4 py-3 rounded-xl border border-gray-100/50">
                        <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mb-1">মাসিক অনুদান</p>
                        <h5 className="text-sm font-black text-gray-800">৳{monthlyStats.regular.toLocaleString()}</h5>
                     </div>
                     <div className="bg-gray-50/50 px-4 py-3 rounded-xl border border-gray-100/50">
                        <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest mb-1">সাধারণ অনুদান</p>
                        <h5 className="text-sm font-black text-gray-800">৳{monthlyStats.general.toLocaleString()}</h5>
                     </div>
                     <div className="bg-gray-50/50 px-4 py-3 rounded-xl border border-gray-100/50">
                        <p className="text-[8px] font-bold text-emerald-600 uppercase tracking-widest mb-1">ক্যাম্পেইন উদ্বৃত্ত</p>
                        <h5 className="text-sm font-black text-emerald-800">৳{monthlyStats.campaignSurplus.toLocaleString()}</h5>
                     </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-3">
                     <div className="w-full sm:flex-1 bg-emerald-50 px-4 py-3 rounded-xl border border-emerald-100 flex justify-between items-center">
                        <span className="text-[9px] font-bold text-emerald-800 uppercase tracking-tighter">মোট মাসিক আয়</span>
                        <span className="text-md font-black text-emerald-900">৳{monthlyStats.totalIncome.toLocaleString()}</span>
                     </div>
                     <div className="w-full sm:flex-1 bg-red-50 px-4 py-3 rounded-xl border border-red-50 flex justify-between items-center">
                        <span className="text-[9px] font-bold text-red-800 uppercase tracking-tighter">মোট মাসিক ব্যয়</span>
                        <span className="text-md font-black text-red-900">৳{monthlyStats.totalExpense.toLocaleString()}</span>
                     </div>
                  </div>
               </div>

               <div className="lg:col-span-4">
                  <div className={`h-full flex flex-col justify-center items-center rounded-2xl p-5 border-2 shadow-sm transition-all duration-500 ${
                     monthlyStats.surplus >= 0 
                        ? 'bg-emerald-900 border-emerald-800 text-white' 
                        : 'bg-red-900 border-red-800 text-white shadow-xl'
                  }`}>
                     <p className="text-[8px] font-bold uppercase tracking-[0.2em] opacity-60 mb-1">নিট মাসিক উদ্বৃত্ত</p>
                     <h4 className="text-2xl font-black tracking-tighter">৳{monthlyStats.surplus.toLocaleString()}</h4>
                     <div className={`mt-3 flex items-center gap-1.5 px-3 py-1 rounded-full text-[8px] font-bold uppercase tracking-tight ${
                        monthlyStats.surplus >= 0 ? 'bg-emerald-400/20 text-emerald-400' : 'bg-red-400/20 text-red-400'
                     }`}>
                        {monthlyStats.surplus >= 0 ? <TrendingUp size={10} /> : <ArrowDownCircle size={10} />}
                        {monthlyStats.surplus >= 0 ? 'SURPLUS' : 'DEFICIT'}
                     </div>
                  </div>
               </div>
            </div>
         </div>
      </div>

      {/* Transaction Ledger Table - Filtered by Selected Month */}
      <div className="bg-white rounded-[2rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b bg-gray-50/50 flex justify-between items-center">
           <h3 className="text-sm font-bold text-gray-700 flex items-center gap-2">
              <Layers size={18} className="text-emerald-600" /> লেনদেন লেজার ({formatMonth(selectedMonth)})
           </h3>
           <span className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.2em]">মাসিক বিবরণ</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/30 border-b border-gray-100">
              <tr>
                <th className="px-8 py-5 font-bold text-gray-400 uppercase tracking-widest text-[11px]">তারিখ ও বিবরণ</th>
                <th className="px-8 py-5 font-bold text-gray-400 uppercase tracking-widest text-right text-[11px]">পরিমাণ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {allTransactions.map((tx, idx) => (
                <tr key={`${tx.id}-${idx}`} className="hover:bg-emerald-50/20 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-5">
                       <span className="text-[11px] font-black text-gray-300 w-20 shrink-0 group-hover:text-emerald-500 transition-colors">{tx.date}</span>
                       <div>
                          <p className="text-sm font-bold text-gray-800 leading-tight mb-1">{tx.description}</p>
                          <p className="text-[10px] text-gray-400 uppercase font-black tracking-wider flex items-center gap-1.5 opacity-80">
                            <span className="w-1.5 h-1.5 rounded-full bg-gray-200"></span> {tx.method} • {tx.info}
                          </p>
                       </div>
                    </div>
                  </td>
                  <td className={`px-8 py-5 text-right font-black text-base tracking-tighter ${tx.type === 'income' ? 'text-emerald-600' : 'text-red-600'}`}>
                    <div className="flex items-center justify-end gap-1.5">
                       <span className="opacity-60">{tx.type === 'income' ? '+' : '-' }</span>৳{tx.amount.toLocaleString()}
                    </div>
                  </td>
                </tr>
              ))}
              {allTransactions.length === 0 && (
                <tr>
                  <td colSpan={2} className="px-8 py-20 text-center text-gray-400 font-black uppercase tracking-widest opacity-30">এই মাসে কোনো লেনদেন নেই</td>
                </tr>
              )}
            </tbody>
          </table>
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

export default Accounts;
