
import React, { useState, useMemo } from 'react';
import { Donation, UserRole, User } from '../types';
import { Check, X, Plus, CreditCard, CheckCircle, Smartphone, Hash, AlertCircle, Receipt, Coins, BarChart3, TrendingUp, TrendingDown, Info, ArrowRight, CheckCircle2 } from 'lucide-react';

interface DonationsProps {
  donations: Donation[];
  setDonations: React.Dispatch<React.SetStateAction<Donation[]>>;
  role: UserRole;
  userId: string;
  currentUser: User;
}

const Donations: React.FC<DonationsProps> = ({ donations, setDonations, role, userId, currentUser }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [showSettlementModal, setShowSettlementModal] = useState(false);
  const [method, setMethod] = useState('বিকাশ');
  const [selectedMonths, setSelectedMonths] = useState<string[]>([]);
  const [customAmount, setCustomAmount] = useState<string>('');
  const [isGeneralDonation, setIsGeneralDonation] = useState(false);
  
  // Single state for payment reference (number or txid)
  const [paymentRef, setPaymentRef] = useState('');

  // Settlement States
  const [settlementData, setSettlementData] = useState({ title: '', totalCollected: '', totalSpent: '' });

  const isAdmin = role === UserRole.ADMIN;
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
    const baseList = role === UserRole.ADMIN ? donations : donations.filter(d => d.memberId === userId || d.memberId === 'system');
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
    if (isDigital && !paymentRef.trim()) {
      alert('অনুগ্রহ করে পেমেন্ট নম্বর অথবা লেনদেন আইডি প্রদান করুন।');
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
          transactionId: paymentRef.trim() || undefined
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
          transactionId: paymentRef.trim() || undefined
        }));

    setDonations([...newEntries, ...donations]);
    setShowAddForm(false);
    setSelectedMonths([]);
    setCustomAmount('');
    setPaymentRef('');
    alert('অনুদানের আবেদন সফলভাবে সাবমিট হয়েছে।');
  };

  const handleSettlement = (e: React.FormEvent) => {
    e.preventDefault();
    
    const collected = Number(settlementData.totalCollected) || 0;
    const spent = Number(settlementData.totalSpent) || 0;
    const surplus = collected - spent;

    if (surplus <= 0) {
      alert('খরচ সংগ্রহের চেয়ে বেশি বা সমান হলে উদ্বৃত্ত জমা সম্ভব নয়।');
      return;
    }

    if (!settlementData.title.trim()) {
      alert('ক্যাম্পেইনের নাম লিখুন।');
      return;
    }

    const settlementDonation: Donation = {
      id: 'sys-' + Math.random().toString(36).substr(2, 9),
      memberId: 'system',
      memberName: `ক্যাম্পেইন উদ্বৃত্ত: ${settlementData.title}`,
      memberMobile: 'N/A',
      amount: surplus,
      date: new Date().toISOString().split('T')[0],
      status: 'approved',
      paymentMethod: 'ক্যাম্পেইন সমন্বয়',
      transactionId: `হিসাব: ${collected} জমা, ${spent} খরচ`
    };

    setDonations(prev => [settlementDonation, ...prev]);
    setShowSettlementModal(false);
    setSettlementData({ title: '', totalCollected: '', totalSpent: '' });
    
    setTimeout(() => {
      alert(`সাফল্যের সাথে ৳${surplus.toLocaleString()} মূল ফান্ডে "ক্যাম্পেইন সমন্বয়" হিসেবে যোগ করা হয়েছে।`);
    }, 100);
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

  const currentSurplus = (Number(settlementData.totalCollected) || 0) - (Number(settlementData.totalSpent) || 0);
  const isValidSettlement = currentSurplus > 0 && settlementData.title.trim() !== '';

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 tracking-tight flex items-center gap-2">
             <Receipt className="text-emerald-600" size={28} /> {role === UserRole.ADMIN ? 'অনুদান ব্যবস্থাপনা' : 'অনুদানের খতিয়ান'}
          </h1>
          <p className="text-sm text-gray-500 font-medium tracking-tight">সবগুলো পেমেন্ট অ্যাডমিন প্যানেল থেকে যাচাই করা হয়</p>
        </div>
        <div className="flex gap-2 w-full md:w-auto">
          {isAdmin && (
            <button 
              onClick={() => setShowSettlementModal(true)}
              className="flex-1 md:flex-none bg-amber-600 text-white px-5 py-3.5 rounded-2xl flex items-center justify-center gap-2 hover:bg-amber-700 transition-all shadow-lg shadow-amber-100 font-bold text-sm"
            >
              <Coins size={18} /> ক্যাম্পেইন উদ্বৃত্ত জমা
            </button>
          )}
          <button 
            onClick={() => setShowAddForm(true)}
            className="flex-1 md:flex-none bg-emerald-600 text-white px-6 py-3.5 rounded-2xl flex items-center justify-center gap-2 hover:bg-emerald-700 hover:-translate-y-1 transition-all shadow-lg shadow-emerald-200 font-bold text-sm"
          >
            <Plus size={18} /> অনুদান দিন
          </button>
        </div>
      </div>

      {/* SYMMETRICAL SETTLEMENT MODAL */}
      {showSettlementModal && isAdmin && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-300">
           <div className="bg-white p-0 rounded-[2.5rem] border border-gray-100 shadow-2xl animate-in zoom-in duration-300 w-full max-w-md relative overflow-hidden">
             
             {/* Header */}
             <div className="bg-amber-50 px-6 py-4 border-b border-amber-100 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-amber-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-amber-200">
                    <BarChart3 size={20} />
                  </div>
                  <div>
                    <h2 className="text-md font-black text-gray-800 tracking-tight leading-none">ক্যাম্পেইন উদ্বৃত্ত</h2>
                    <p className="text-[10px] text-amber-700 font-bold uppercase tracking-widest mt-1">হিসাব সমন্বয়</p>
                  </div>
                </div>
                <button type="button" onClick={() => setShowSettlementModal(false)} className="p-2 text-gray-400 hover:text-red-500 transition-all hover:bg-red-50 rounded-xl"><X size={24} /></button>
             </div>

             <div className="p-6 space-y-4">
               <form onSubmit={handleSettlement} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase px-1 tracking-widest">ক্যাম্পেইনের নাম</label>
                    <input required placeholder="যেমন: শীতবস্ত্র বিতরণ ২০২৪" value={settlementData.title} onChange={e => setSettlementData({...settlementData, title: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-4 py-3 rounded-xl font-bold text-gray-800 outline-none focus:bg-white focus:border-amber-500 transition-all text-xs" />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-emerald-600 uppercase px-1 flex items-center gap-1 tracking-tight">
                        <TrendingUp size={14} /> সংগ্রহ
                      </label>
                      <div className="relative">
                         <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-600 font-bold text-lg">৳</span>
                         <input required type="number" placeholder="0" value={settlementData.totalCollected} onChange={e => setSettlementData({...settlementData, totalCollected: e.target.value})} className="w-full bg-emerald-50 border border-emerald-100 pl-8 pr-3 py-3 rounded-xl font-black text-emerald-800 outline-none focus:bg-white focus:border-emerald-500 transition-all text-base shadow-sm" />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-red-500 uppercase px-1 flex items-center gap-1 tracking-tight">
                        <TrendingDown size={14} /> খরচ
                      </label>
                      <div className="relative">
                         <span className="absolute left-4 top-1/2 -translate-y-1/2 text-red-500 font-bold text-lg">৳</span>
                         <input required type="number" placeholder="0" value={settlementData.totalSpent} onChange={e => setSettlementData({...settlementData, totalSpent: e.target.value})} className="w-full bg-red-50 border border-red-100 pl-8 pr-3 py-3 rounded-xl font-black text-red-800 outline-none focus:bg-white focus:border-red-500 transition-all text-base shadow-sm" />
                      </div>
                    </div>
                  </div>

                  {/* PERFECTLY SYMMETRICAL SURPLUS BLOCK - VIBRANT COLOR */}
                  <div className={`py-5 px-6 rounded-2xl transition-all duration-500 flex items-center justify-between border-2 ${
                    currentSurplus > 0 
                    ? 'bg-amber-900 border-amber-800 text-white shadow-2xl' 
                    : (currentSurplus < 0 ? 'bg-red-50 text-red-500 border-red-200' : 'bg-gray-50 text-gray-400 border-gray-200')
                  }`}>
                     <div className="flex flex-col">
                       <span className="text-[9px] font-black uppercase tracking-widest opacity-60">নিট উদ্বৃত্ত পরিমাণ</span>
                       <span className="text-xl font-black tracking-tighter">৳{Math.abs(currentSurplus).toLocaleString()}</span>
                     </div>
                     <div className="flex items-center gap-2">
                       {currentSurplus > 0 ? (
                         <CheckCircle2 size={24} className="text-emerald-400" />
                       ) : currentSurplus < 0 && (
                         <AlertCircle size={24} className="text-red-500" />
                       )}
                     </div>
                  </div>

                  {/* MATCHING ACTION BUTTON */}
                  <button 
                    type="submit" 
                    disabled={!isValidSettlement} 
                    className={`w-full py-5 rounded-2xl font-black shadow-xl flex items-center justify-center gap-3 transition-all text-base active:scale-95 group relative overflow-hidden ${
                      isValidSettlement 
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700 hover:shadow-emerald-200 cursor-pointer' 
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed border border-gray-200 shadow-none'
                    }`}
                  >
                    <CheckCircle size={24} className="group-hover:scale-110 transition-transform" />
                    তহবিলে জমা নিশ্চিত করুন
                  </button>
               </form>
             </div>
           </div>
        </div>
      )}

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
                <div className="space-y-1">
                  <label className="text-[9px] font-bold text-gray-500 uppercase px-1">পেমেন্ট নম্বর/লেনদেন আইডি</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400"><Hash size={14} /></span>
                    <input 
                      type="text" 
                      value={paymentRef} 
                      onChange={e => setPaymentRef(e.target.value)} 
                      className="w-full bg-white border border-gray-200 pl-9 pr-3 py-3 rounded-xl focus:border-emerald-500 outline-none text-xs font-bold text-gray-800 shadow-sm" 
                      placeholder="যেমন: ০১৭... অথবা X8K..." 
                    />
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

      {/* History Table - Compact Design with Privacy Logic */}
      <div className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden">
        <div className="p-4 border-b flex justify-between items-center bg-gray-50/50">
           <h3 className="text-sm font-bold text-gray-800">অনুদানের ইতিহাস</h3>
           {/* Removed Target label as per user request */}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-4 py-3 font-bold text-gray-400 uppercase tracking-widest text-[9px] whitespace-nowrap">বিবরণ</th>
                {isAdmin && <th className="px-4 py-3 font-bold text-gray-400 uppercase tracking-widest text-[9px] whitespace-nowrap">সদস্য</th>}
                <th className="px-4 py-3 font-bold text-gray-400 uppercase tracking-widest text-[9px] text-center whitespace-nowrap">পরিমাণ</th>
                <th className="px-4 py-3 font-bold text-gray-400 uppercase tracking-widest text-[9px] text-center whitespace-nowrap">মাধ্যম</th>
                <th className="px-4 py-3 font-bold text-gray-400 uppercase tracking-widest text-[9px] text-center whitespace-nowrap">পেমেন্ট নম্বর/লেনদেন আইডি</th>
                <th className="px-4 py-3 font-bold text-gray-400 uppercase tracking-widest text-[9px] text-center whitespace-nowrap">অবস্থা</th>
                {isAdmin && <th className="px-4 py-3 font-bold text-gray-400 uppercase tracking-widest text-[9px] text-right whitespace-nowrap">অ্যাকশন</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {displayDonations.map((donation) => (
                <tr key={donation.id} className="hover:bg-gray-50/30 transition-colors">
                  <td className="px-4 py-2.5 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded-md text-[8px] font-black uppercase inline-block ${donation.forMonth ? 'bg-emerald-50 text-emerald-700' : (donation.paymentMethod === 'ক্যাম্পেইন সমন্বয়' ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-600')}`}>
                      {donation.paymentMethod === 'ক্যাম্পেইন সমন্বয়' 
                        ? (isAdmin ? donation.memberName : 'ক্যাম্পেইন সমন্বয়') 
                        : (donation.forMonth ? `মাসিক অনুদান (${formatMonth(donation.forMonth)})` : 'সাধারণ অনুদান')}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="px-4 py-2.5 whitespace-nowrap">
                      <span className="font-bold text-gray-800 text-[11px]">{donation.memberName}</span>
                    </td>
                  )}
                  <td className="px-4 py-2.5 font-black text-center text-gray-800 text-[12px] whitespace-nowrap">৳{donation.amount.toLocaleString()}</td>
                  <td className="px-4 py-2.5 text-center whitespace-nowrap">
                    <span className="text-[10px] font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-100/30">
                      {donation.paymentMethod}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-center whitespace-nowrap">
                    {donation.transactionId ? (
                      <span className="text-[10px] text-gray-500 font-bold bg-gray-50/50 px-2.5 py-0.5 rounded-md border border-gray-100">
                        {donation.transactionId}
                      </span>
                    ) : (
                      <span className="text-[10px] text-gray-300 font-bold">--</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-center whitespace-nowrap">
                    <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase border ${
                      donation.status === 'approved' ? 'bg-emerald-50 text-emerald-700 border-emerald-100' :
                      donation.status === 'rejected' ? 'bg-red-50 text-red-600 border-red-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                    }`}>
                      {donation.status === 'approved' ? 'অনুমোদিত' : donation.status === 'rejected' ? 'বাতিল' : 'অপেক্ষমান'}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="px-4 py-2.5 text-right whitespace-nowrap">
                      {donation.status === 'pending' && (
                        <div className="flex justify-end gap-1">
                          <button onClick={() => handleStatusUpdate(donation.id, 'approved')} className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-600 hover:text-white transition-all"><Check size={11} /></button>
                          <button onClick={() => handleStatusUpdate(donation.id, 'rejected')} className="p-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-600 hover:text-white transition-all"><X size={11} /></button>
                        </div>
                      )}
                    </td>
                  )}
                </tr>
              ))}
              {displayDonations.length === 0 && (
                <tr>
                   <td colSpan={isAdmin ? 7 : 5} className="py-20 text-center text-gray-300 font-bold text-xs">এখনো কোনো অনুদান জমা পড়েনি।</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Donations;
