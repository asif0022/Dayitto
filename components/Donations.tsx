
import React, { useState, useMemo } from 'react';
import { Donation, UserRole, User } from '../types';
import { Check, X, Plus, CreditCard, CheckCircle, Smartphone, Hash, AlertCircle, Receipt } from 'lucide-react';

interface DonationsProps {
  donations: Donation[];
  setDonations: React.Dispatch<React.SetStateAction<Donation[]>>;
  role: UserRole;
  userId: string;
  currentUser: User;
}

const Donations: React.FC<DonationsProps> = ({ donations, setDonations, role, userId, currentUser }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [method, setMethod] = useState('বিকাশ');
  const [selectedMonths, setSelectedMonths] = useState<string[]>([]);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [isGeneralDonation, setIsGeneralDonation] = useState(false);
  const [senderMobile, setSenderMobile] = useState('');
  const [transactionId, setTransactionId] = useState('');

  const ORG_START_DATE = new Date('2025-12-01');

  const banglaMonths: Record<string, string> = {
    '01': 'জানুয়ারি', '02': 'ফেব্রুয়ারি', '03': 'মার্চ', '04': 'এপ্রিল',
    '05': 'মে', '06': 'জুন', '07': 'জুলাই', '08': 'আগস্ট',
    '09': 'সেপ্টেম্বর', '10': 'অক্টোবর', '11': 'নভেম্বর', '12': 'ডিসেম্বর'
  };

  const formatMonth = (mStr?: string) => {
    if (!mStr) return 'সাধারণ অনুদান';
    const [year, month] = mStr.split('-');
    return `${banglaMonths[month]} ${year}`;
  };

  const displayDonations = useMemo(() => {
    const baseList = role === UserRole.ADMIN ? donations : donations.filter(d => d.memberId === userId);
    return [...baseList].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [donations, role, userId]);

  const totalSelectedAmount = useMemo(() => {
    if (isGeneralDonation) return parseInt(customAmount) || 0;
    return selectedMonths.length * (currentUser.monthlyTarget || 0);
  }, [selectedMonths, isGeneralDonation, customAmount, currentUser.monthlyTarget]);

  const toggleMonth = (month: string) => {
    setSelectedMonths(prev => 
      prev.includes(month) ? prev.filter(m => m !== month) : [...prev, month]
    );
  };

  const handleAddDonation = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isGeneralDonation && selectedMonths.length === 0) {
      alert('দয়া করে বকেয়া মাস সিলেক্ট করুন।');
      return;
    }

    const isDigital = ['বিকাশ', 'নগদ-অ্যাপ', 'রকেট'].includes(method);
    if (isDigital && !senderMobile.trim() && !transactionId.trim()) {
      alert('অনুগ্রহ করে পেমেন্ট নম্বর অথবা লেনদেন আইডি—যেকোনো একটি প্রদান করুন।');
      return;
    }

    const newEntries: Donation[] = isGeneralDonation 
      ? [{
          id: Math.random().toString(36).substr(2, 9),
          memberId: userId,
          memberName: currentUser.name, 
          memberMobile: currentUser.mobile,
          amount: totalSelectedAmount,
          date: new Date().toISOString().split('T')[0],
          status: 'pending',
          paymentMethod: method,
          senderMobile: senderMobile.trim() || undefined,
          transactionId: transactionId.trim() || undefined
        }]
      : selectedMonths.map(month => ({
          id: Math.random().toString(36).substr(2, 9),
          memberId: userId,
          memberName: currentUser.name, 
          memberMobile: currentUser.mobile,
          amount: currentUser.monthlyTarget || 0,
          date: new Date().toISOString().split('T')[0],
          status: 'pending',
          paymentMethod: method,
          forMonth: month,
          senderMobile: senderMobile.trim() || undefined,
          transactionId: transactionId.trim() || undefined
        }));

    setDonations([...newEntries, ...donations]);
    setShowAddForm(false);
    setSelectedMonths([]);
    setCustomAmount('');
    setSenderMobile('');
    setTransactionId('');
    alert('অনুদানের আবেদন সফলভাবে সাবমিট হয়েছে।');
  };

  const handleStatusUpdate = (id: string, status: 'approved' | 'rejected') => {
    setDonations(donations.map(d => d.id === id ? { ...d, status } : d));
  };

  const unpaidMonths = useMemo(() => {
    const userJoinedDate = new Date(currentUser.joinedAt);
    const startDate = userJoinedDate > ORG_START_DATE ? userJoinedDate : ORG_START_DATE;
    const currentDate = new Date();
    if (currentDate < startDate) return [];
    const totalMonths = (currentDate.getFullYear() - startDate.getFullYear()) * 12 + (currentDate.getMonth() - startDate.getMonth()) + 1;
    const paidMonthStrings = new Set(donations.filter(d => d.memberId === userId && d.status === 'approved' && d.forMonth).map(d => d.forMonth));
    const pendingMonthStrings = new Set(donations.filter(d => d.memberId === userId && d.status === 'pending' && d.forMonth).map(d => d.forMonth));
    const unpaid: string[] = [];
    for (let i = 0; i < totalMonths; i++) {
      const d = new Date(startDate.getFullYear(), startDate.getMonth() + i, 1);
      const monthStr = d.toISOString().substring(0, 7);
      if (!paidMonthStrings.has(monthStr) && !pendingMonthStrings.has(monthStr)) unpaid.push(monthStr);
    }
    return unpaid;
  }, [donations, userId, currentUser]);

  return (
    <div className="space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight flex items-center gap-2">
             <Receipt className="text-emerald-600" size={28} /> {role === UserRole.ADMIN ? 'অনুদান ব্যবস্থাপনা' : 'অনুদানের খতিয়ান'}
          </h1>
          <p className="text-sm text-gray-500 font-medium tracking-tight">সবগুলো পেমেন্ট অ্যাডমিন প্যানেল থেকে যাচাই করা হয়</p>
        </div>
        <button 
          onClick={() => setShowAddForm(true)}
          className="bg-emerald-600 text-white px-6 py-3.5 rounded-2xl flex items-center gap-2 hover:bg-emerald-700 hover:-translate-y-1 transition-all shadow-lg shadow-emerald-200 font-bold text-sm"
        >
          <Plus size={18} /> অনুদান প্রদান করুন
        </button>
      </div>

      {showAddForm && (
        <div className="bg-white p-6 md:p-8 rounded-[2.5rem] border border-gray-100 shadow-2xl animate-in zoom-in duration-300 max-w-lg mx-auto relative z-40">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <div className="p-2 bg-emerald-50 rounded-xl text-emerald-600"><CreditCard size={18} /></div>
              অনুদান জমা দিন
            </h2>
            <button onClick={() => setShowAddForm(false)} className="p-2 bg-gray-50 text-gray-400 hover:text-red-500 rounded-xl transition-all">
              <X size={20} />
            </button>
          </div>

          <form onSubmit={handleAddDonation} className="space-y-6">
            <div className="flex items-center gap-2 bg-gray-50 p-1 rounded-xl w-fit">
              <button type="button" onClick={() => setIsGeneralDonation(false)} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${!isGeneralDonation ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-400'}`}>বকেয়া মাস</button>
              <button type="button" onClick={() => setIsGeneralDonation(true)} className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${isGeneralDonation ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-400'}`}>সাধারণ অনুদান</button>
            </div>

            {!isGeneralDonation ? (
              <div className="grid grid-cols-2 gap-3">
                {unpaidMonths.length > 0 ? unpaidMonths.map(month => (
                  <button key={month} type="button" onClick={() => toggleMonth(month)} className={`py-3 px-3 rounded-xl border-2 text-[10px] font-bold transition-all flex items-center justify-between ${selectedMonths.includes(month) ? 'border-emerald-600 bg-emerald-50 text-emerald-700' : 'border-transparent bg-gray-50 text-gray-400'}`}>
                    {formatMonth(month)}
                    {selectedMonths.includes(month) && <Check size={14} className="text-emerald-600" />}
                  </button>
                )) : <p className="col-span-full py-4 text-center text-xs font-bold text-emerald-600 bg-emerald-50 rounded-xl border border-emerald-100">সব মাস পরিশোধিত! ✨</p>}
              </div>
            ) : (
              <div className="relative group">
                 <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-emerald-600 font-bold text-xl">৳</span>
                 <input type="number" value={customAmount} onChange={(e) => setCustomAmount(e.target.value)} className="w-full bg-gray-50 border border-gray-100 pl-10 pr-4 py-4 rounded-2xl focus:bg-white focus:border-emerald-500 outline-none text-2xl font-bold text-gray-800 transition-all shadow-sm" placeholder="0" />
              </div>
            )}

            <div className="space-y-4">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">পেমেন্ট মাধ্যম নির্বাচন করুন</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['বিকাশ', 'নগদ-অ্যাপ', 'রকেট', 'নগদ-টাকা'].map(m => (
                  <button key={m} type="button" onClick={() => setMethod(m)} className={`py-3 rounded-xl border-2 font-bold text-[10px] transition-all ${method === m ? 'border-emerald-600 bg-emerald-600 text-white shadow-lg' : 'border-transparent bg-gray-100 text-gray-700'}`}>
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {(['বিকাশ', 'নগদ-অ্যাপ', 'রকেট'].includes(method)) && (
              <div className="bg-emerald-50/50 p-5 rounded-2xl border border-emerald-100 space-y-4">
                <div className="flex items-start gap-2 text-emerald-900">
                  <AlertCircle size={16} className="shrink-0 mt-0.5 text-emerald-600" />
                  <p className="text-[10px] font-bold leading-tight">আপনার পেমেন্ট নম্বর অথবা লেনদেন আইডি—যেকোনো একটি দিন</p>
                </div>
                <div className="grid grid-cols-1 gap-3">
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-gray-500 uppercase px-1">পেমেন্ট নম্বর</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400"><Smartphone size={14} /></span>
                      <input type="text" value={senderMobile} onChange={e => setSenderMobile(e.target.value)} className="w-full bg-white border border-gray-200 pl-9 pr-3 py-2.5 rounded-xl focus:border-emerald-500 outline-none text-xs font-semibold" placeholder="017XXXXXXXX" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-bold text-gray-500 uppercase px-1">লেনদেন আইডি</label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400"><Hash size={14} /></span>
                      <input type="text" value={transactionId} onChange={e => setTransactionId(e.target.value)} className="w-full bg-white border border-gray-200 pl-9 pr-3 py-2.5 rounded-xl focus:border-emerald-500 outline-none text-xs font-semibold uppercase" placeholder="X8K9L2M" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-emerald-900 p-5 rounded-2xl text-white flex justify-between items-center shadow-lg">
              <div>
                <p className="text-[9px] font-bold text-emerald-300 uppercase tracking-widest leading-none">মোট পরিমাণ</p>
                <p className="text-xl font-bold mt-1">৳{totalSelectedAmount.toLocaleString()}</p>
              </div>
              <button type="submit" className="bg-white text-emerald-900 px-6 py-3 rounded-xl font-bold text-xs hover:bg-emerald-50 transition-all flex items-center gap-2">
                <CheckCircle size={16} /> নিশ্চিত করুন
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-6 border-b flex justify-between items-center bg-gray-50/50">
           <h3 className="text-md font-bold text-gray-800">অনুদানের ইতিহাস</h3>
           <div className="px-3 py-1 bg-emerald-50 rounded-lg text-[9px] font-bold text-emerald-700 uppercase tracking-widest">টার্গেট: ৳{currentUser.monthlyTarget || 0}</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 py-5 font-bold text-gray-400 uppercase tracking-widest">বিবরণ</th>
                {role === UserRole.ADMIN && <th className="px-6 py-5 font-bold text-gray-400 uppercase tracking-widest">সদস্য</th>}
                <th className="px-6 py-5 font-bold text-gray-400 uppercase tracking-widest text-center">পরিমাণ</th>
                <th className="px-6 py-5 font-bold text-gray-400 uppercase tracking-widest text-center">মাধ্যম ও আইডি</th>
                <th className="px-6 py-5 font-bold text-gray-400 uppercase tracking-widest text-center">অবস্থা</th>
                {role === UserRole.ADMIN && <th className="px-6 py-5 font-bold text-gray-400 uppercase tracking-widest text-right">অ্যাকশন</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {displayDonations.map((donation) => (
                <tr key={donation.id} className="hover:bg-gray-50/30 transition-colors">
                  <td className="px-6 py-5">
                    <span className={`px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase ${donation.forMonth ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>
                      {formatMonth(donation.forMonth)}
                    </span>
                  </td>
                  {role === UserRole.ADMIN && <td className="px-6 py-5 font-bold text-gray-800">{donation.memberName}</td>}
                  <td className="px-6 py-5 font-bold text-center text-gray-800">৳{donation.amount.toLocaleString()}</td>
                  <td className="px-6 py-5 text-center">
                     <div className="flex flex-col gap-0.5">
                        <span className="text-[10px] font-bold text-emerald-800">{donation.paymentMethod}</span>
                        {donation.transactionId && <span className="text-[8px] text-gray-400 font-bold uppercase">আইডি: {donation.transactionId}</span>}
                     </div>
                  </td>
                  <td className="px-6 py-5 text-center">
                    <span className={`text-[9px] font-bold px-3 py-1.5 rounded-full uppercase border ${
                      donation.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                      donation.status === 'rejected' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                    }`}>
                      {donation.status === 'approved' ? 'অনুমোদিত' : donation.status === 'rejected' ? 'বাতিল' : 'অপেক্ষমান'}
                    </span>
                  </td>
                  {role === UserRole.ADMIN && (
                    <td className="px-6 py-5 text-right">
                      {donation.status === 'pending' && (
                        <div className="flex justify-end gap-2">
                          <button onClick={() => handleStatusUpdate(donation.id, 'approved')} className="p-2 bg-emerald-50 text-emerald-600 rounded-xl hover:bg-emerald-600 hover:text-white transition-all"><Check size={16} /></button>
                          <button onClick={() => handleStatusUpdate(donation.id, 'rejected')} className="p-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-600 hover:text-white transition-all"><X size={16} /></button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Donations;
