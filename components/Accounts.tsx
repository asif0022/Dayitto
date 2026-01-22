
import React from 'react';
import { Donation, Project } from '../types';
import { FileText, Download, Printer } from 'lucide-react';

interface AccountsProps {
  donations: Donation[];
  projects: Project[];
}

const Accounts: React.FC<AccountsProps> = ({ donations, projects }) => {
  const approvedDonations = donations.filter(d => d.status === 'approved');
  const totalIncome = approvedDonations.reduce((sum, d) => sum + d.amount, 0);
  const totalExpense = projects.reduce((sum, p) => sum + p.spent, 0);
  const balance = totalIncome - totalExpense;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
         <h1 className="text-2xl font-bold text-gray-800">আয়-ব্যয়ের হিসাব</h1>
         <div className="flex gap-2">
            <button className="bg-white border text-gray-600 px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-gray-50 transition">
              <Printer size={18} /> প্রিন্ট
            </button>
            <button className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-emerald-700 transition shadow-sm">
              <Download size={18} /> রিপোর্ট ডাউনলোড
            </button>
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="bg-emerald-50 border border-emerald-100 p-6 rounded-2xl">
            <p className="text-emerald-600 text-sm font-bold uppercase mb-1">মোট আয় (অনুমোদিত)</p>
            <h2 className="text-3xl font-bold text-emerald-800">৳ {totalIncome.toLocaleString()}</h2>
         </div>
         <div className="bg-red-50 border border-red-100 p-6 rounded-2xl">
            <p className="text-red-600 text-sm font-bold uppercase mb-1">মোট খরচ (প্রজেক্ট)</p>
            <h2 className="text-3xl font-bold text-red-800">৳ {totalExpense.toLocaleString()}</h2>
         </div>
         <div className={`p-6 rounded-2xl border ${balance >= 0 ? 'bg-blue-50 border-blue-100' : 'bg-amber-50 border-amber-100'}`}>
            <p className={`${balance >= 0 ? 'text-blue-600' : 'text-amber-600'} text-sm font-bold uppercase mb-1 font-hindi`}>বর্তমান অবশিষ্ট তহবিল</p>
            <h2 className={`text-3xl font-bold ${balance >= 0 ? 'text-blue-800' : 'text-amber-800'}`}>৳ {balance.toLocaleString()}</h2>
         </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 bg-gray-50 border-b flex items-center gap-2">
           <FileText size={20} className="text-gray-400" />
           <span className="font-bold text-gray-700">সাম্প্রতিক লেনদেন সমূহ</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50">
              <tr>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500">বিবরণ</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500">ধরণ</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500">পরিমাণ</th>
                <th className="px-6 py-3 text-xs font-semibold text-gray-500">তারিখ</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {approvedDonations.map(d => (
                <tr key={d.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4">{d.memberName} থেকে অনুদান প্রাপ্তি</td>
                  <td className="px-6 py-4"><span className="text-emerald-600 font-bold text-xs">+ আয়</span></td>
                  <td className="px-6 py-4 font-semibold">৳{d.amount}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">{d.date}</td>
                </tr>
              ))}
              {projects.filter(p => p.spent > 0).map(p => (
                <tr key={p.id} className="hover:bg-gray-50 transition">
                  <td className="px-6 py-4">{p.title} বাবদ খরচ</td>
                  <td className="px-6 py-4"><span className="text-red-600 font-bold text-xs">- ব্যয়</span></td>
                  <td className="px-6 py-4 font-semibold text-red-600">৳{p.spent}</td>
                  <td className="px-6 py-4 text-sm text-gray-500">চলতি প্রজেক্ট</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Accounts;
