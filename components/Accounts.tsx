
import React, { useMemo } from 'react';
import { Donation, Project, Campaign } from '../types';
import { FileText, Download, Printer, PieChart, ArrowUpCircle, ArrowDownCircle, History } from 'lucide-react';

interface AccountsProps {
  donations: Donation[];
  projects: Project[];
  campaigns?: Campaign[]; // Optional, added to resolve campaign names if needed
}

const Accounts: React.FC<AccountsProps> = ({ donations, projects, campaigns = [] }) => {
  const approvedDonations = donations.filter(d => d.status === 'approved');
  const totalIncome = approvedDonations.reduce((sum, d) => sum + d.amount, 0);
  const totalExpense = projects.reduce((sum, p) => sum + p.spent, 0);
  const balance = totalIncome - totalExpense;

  const allTransactions = useMemo(() => {
    const income = approvedDonations.map(d => {
      let desc = `${d.memberName} থেকে অনুদান`;
      let info = d.forMonth ? formatMonth(d.forMonth) : 'সাধারণ অনুদান';
      
      if (d.campaignId) {
        const campaign = campaigns.find(c => c.id === d.campaignId);
        desc = `ক্যাম্পেইন: ${campaign?.title || 'বিশেষ তহবিল'}`;
        info = `${d.memberName} এর অংশগ্রহণ`;
      }

      return {
        id: d.id,
        description: desc,
        type: 'income' as const,
        amount: d.amount,
        date: d.date,
        method: d.paymentMethod,
        info: info
      };
    });

    const expense = projects.filter(p => p.spent > 0).map(p => ({
      id: p.id,
      description: `প্রজেক্ট: ${p.title}`,
      type: 'expense' as const,
      amount: p.spent,
      date: p.date || new Date().toISOString().split('T')[0], 
      method: 'ফাউন্ডেশন তহবিল',
      info: 'প্রজেক্ট ব্যয়'
    }));

    return [...income, ...expense].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [approvedDonations, projects, campaigns]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 print:hidden">
         <div>
            <h1 className="text-2xl font-bold text-gray-800 tracking-tight flex items-center gap-2">
              <PieChart className="text-emerald-600" size={28} /> আয়-ব্যয়ের চূড়ান্ত হিসাব
            </h1>
            <p className="text-sm text-gray-500 font-medium">সবগুলো প্রজেক্টের খরচ স্বয়ংক্রিয়ভাবে সমন্বয় করা হয়েছে</p>
         </div>
         <div className="flex gap-3">
            <button onClick={handlePrint} className="bg-white border border-gray-100 text-gray-700 px-6 py-3 rounded-2xl flex items-center gap-2 hover:bg-gray-50 transition shadow-sm font-semibold text-sm">
              <Printer size={18} /> প্রিন্ট (Print)
            </button>
            <button onClick={handlePrint} className="bg-emerald-600 text-white px-6 py-3 rounded-2xl flex items-center gap-2 hover:bg-emerald-700 hover:-translate-y-1 transition-all shadow-lg shadow-emerald-200 font-bold text-sm">
              <Download size={18} /> রিপোর্ট ডাউনলোড
            </button>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 print:grid-cols-3">
         <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm transition-all hover:border-emerald-200">
            <div className="flex justify-between items-start mb-4">
               <div className="w-11 h-11 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                  <ArrowUpCircle size={24} />
               </div>
               <span className="text-[10px] font-bold text-emerald-600 uppercase bg-emerald-50 px-3 py-1 rounded-full">সর্বমোট আয়</span>
            </div>
            <h2 className="text-3xl font-bold text-gray-800">৳{totalIncome.toLocaleString()}</h2>
            <p className="text-[10px] text-gray-400 font-bold mt-2 uppercase tracking-widest">অনুমোদিত অনুদান থেকে</p>
         </div>

         <div className="bg-white p-8 rounded-[2.5rem] border border-gray-100 shadow-sm transition-all hover:border-red-200">
            <div className="flex justify-between items-start mb-4">
               <div className="w-11 h-11 bg-red-50 text-red-600 rounded-2xl flex items-center justify-center">
                  <ArrowDownCircle size={24} />
               </div>
               <span className="text-[10px] font-bold text-red-600 uppercase bg-red-50 px-3 py-1 rounded-full">সর্বমোট ব্যয়</span>
            </div>
            <h2 className="text-3xl font-bold text-gray-800">৳{totalExpense.toLocaleString()}</h2>
            <p className="text-[10px] text-gray-400 font-bold mt-2 uppercase tracking-widest">প্রজেক্ট ও কার্যক্রম বাবদ</p>
         </div>

         <div className="bg-emerald-900 p-8 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden group">
            <div className="relative z-10">
               <div className="flex justify-between items-start mb-4">
                  <div className="w-11 h-11 bg-white/10 text-emerald-300 rounded-2xl flex items-center justify-center border border-white/10">
                     <History size={24} />
                  </div>
                  <span className="text-[10px] font-bold text-emerald-200 uppercase bg-white/10 px-3 py-1 rounded-full border border-white/10">ব্যালেন্স</span>
               </div>
               <h2 className="text-3xl font-bold">৳{balance.toLocaleString()}</h2>
               <p className="text-[10px] text-emerald-300 font-bold mt-2 uppercase tracking-widest">বর্তমান ফান্ডের পরিমাণ</p>
            </div>
         </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden print:border-none print:shadow-none">
        <div className="p-8 border-b flex justify-between items-center bg-gray-50/30 print:hidden">
           <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-600 rounded-2xl text-white">
                <History size={20} />
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800">লেনদেন লেজার</h3>
                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">সর্বশেষ লেনদেনগুলো সবার উপরে</p>
              </div>
           </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-8 py-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">তারিখ</th>
                <th className="px-8 py-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">বিবরণ</th>
                <th className="px-8 py-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">ধরণ</th>
                <th className="px-8 py-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-right">পরিমাণ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {allTransactions.map((tx, idx) => (
                <tr key={`${tx.id}-${idx}`} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-8 py-6">
                    <span className="text-sm font-semibold text-gray-800">{tx.date}</span>
                  </td>
                  <td className="px-8 py-6">
                    <div>
                      <p className="text-sm font-bold text-gray-800">{tx.description}</p>
                      <p className="text-[10px] text-gray-500 font-semibold uppercase mt-1">
                        {tx.method} • <span className="text-emerald-700">{tx.info}</span>
                      </p>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-center">
                    <span className={`text-[10px] font-bold px-3 py-1.5 rounded-full uppercase border ${
                      tx.type === 'income' ? 'bg-emerald-50 text-emerald-800 border-emerald-100' : 'bg-red-50 text-red-700 border-red-100'
                    }`}>
                      {tx.type === 'income' ? 'আয়' : 'ব্যয়'}
                    </span>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <p className={`text-md font-bold ${tx.type === 'income' ? 'text-gray-800' : 'text-red-600'}`}>
                      {tx.type === 'income' ? '' : '-' }৳{tx.amount.toLocaleString()}
                    </p>
                  </td>
                </tr>
              ))}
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
