
import React, { useState, useMemo } from 'react';
import { Campaign, UserRole, Donation, User } from '../types';
import { Megaphone, Plus, X, HeartHandshake, Hash, Users, Check, Calendar, Target, Clock, Copy, CreditCard, Banknote, ShieldCheck, Wallet, AlertCircle, Coins, Calculator, ArrowRightCircle } from 'lucide-react';

interface CampaignsProps {
  campaigns: Campaign[];
  setCampaigns: React.Dispatch<React.SetStateAction<Campaign[]>>;
  role: UserRole;
  donations: Donation[];
  setDonations: React.Dispatch<React.SetStateAction<Donation[]>>;
  currentUser: User;
}

const Campaigns: React.FC<CampaignsProps> = ({ campaigns, setCampaigns, role, donations, setDonations, currentUser }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [showParticipationForm, setShowParticipationForm] = useState(false);
  const [showSettlementModal, setShowSettlementModal] = useState(false);
  const [showParticipantsModal, setShowParticipantsModal] = useState<string | null>(null);
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);
  const [isExternalDonation, setIsExternalDonation] = useState(false);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  // Settlement States
  const [settlementData, setSettlementData] = useState({ title: '', totalCollected: '', totalSpent: '' });

  // Form States
  const [campaignData, setCampaignData] = useState({ title: '', description: '', endDate: '', bkash: '', nagad: '', rocket: '' });
  const [participationData, setParticipationData] = useState({
    amount: '',
    method: 'বিকাশ',
    paymentInfo: '', 
    externalName: '',
    externalMobile: ''
  });

  const isAdmin = role === UserRole.ADMIN;
  const now = new Date();

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const campaignStats = useMemo(() => {
    return campaigns.map(camp => {
      const campaignDonations = donations.filter(d => d.campaignId === camp.id && d.status === 'approved');
      const raised = campaignDonations.reduce((sum, d) => sum + d.amount, 0);
      const participantCount = new Set(campaignDonations.map(d => d.memberId || d.memberMobile)).size;
      
      const deadline = new Date(camp.endDate);
      const isExpired = isNaN(deadline.getTime()) ? false : now > deadline;
      const status = isExpired ? 'closed' : camp.status;

      return { ...camp, raisedAmount: raised, participantCount, effectiveStatus: status };
    });
  }, [campaigns, donations, now]);

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdmin) return;

    const newCamp: Campaign = {
      id: Math.random().toString(36).substr(2, 9),
      title: campaignData.title,
      description: campaignData.description,
      raisedAmount: 0,
      status: 'active',
      date: new Date().toISOString().split('T')[0],
      endDate: campaignData.endDate,
      bkash: campaignData.bkash,
      nagad: campaignData.nagad,
      rocket: campaignData.rocket
    };
    setCampaigns(prev => [newCamp, ...prev]);
    setShowAddForm(false);
    setCampaignData({ title: '', description: '', endDate: '', bkash: '', nagad: '', rocket: '' });
  };

  const handleParticipate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaign) return;

    const amount = parseInt(participationData.amount) || 0;
    const info = participationData.paymentInfo.trim();
    const isCash = participationData.method === 'নগদ-টাকা';

    if (amount <= 0) {
      alert('অনুগ্রহ করে সঠিক পরিমাণ লিখুন।');
      return;
    }

    if (!isCash && !info) {
      alert('অনুগ্রহ করে পেমেন্ট নম্বর অথবা ট্রানজেকশন আইডি প্রদান করুন।');
      return;
    }

    const newDonation: Donation = {
      id: Math.random().toString(36).substr(2, 9),
      memberId: isExternalDonation ? `ext-${Date.now()}` : currentUser.id,
      memberName: isExternalDonation ? participationData.externalName : currentUser.name,
      memberMobile: isExternalDonation ? participationData.externalMobile : currentUser.mobile,
      amount: amount,
      date: new Date().toISOString().split('T')[0],
      status: isAdmin ? 'approved' : 'pending', 
      paymentMethod: participationData.method,
      campaignId: selectedCampaign.id,
      senderMobile: (!isCash && /^(\+88)?01[3-9]\d{8}$/.test(info)) ? info : undefined,
      transactionId: !isCash ? info : 'Cash Payment'
    };

    setDonations(prev => [newDonation, ...prev]);
    setShowParticipationForm(false);
    setParticipationData({ amount: '', method: 'বিকাশ', paymentInfo: '', externalName: '', externalMobile: '' });
    
    if (!isAdmin) {
      alert('আপনার অনুদান জমা হয়েছে। অ্যাডমিন পেমেন্ট ভেরিফাই করলে তা দাতা তালিকায় অনুমোদিত হবে।');
    }
  };

  const handleSettlement = (e: React.FormEvent) => {
    e.preventDefault();
    const collected = parseInt(settlementData.totalCollected) || 0;
    const spent = parseInt(settlementData.totalSpent) || 0;
    const surplus = collected - spent;

    if (surplus <= 0) {
      alert('খরচ সংগ্রহের চেয়ে বেশি বা সমান হলে উদ্বৃত্ত জমা সম্ভব নয়।');
      return;
    }

    const settlementDonation: Donation = {
      id: Math.random().toString(36).substr(2, 9),
      memberId: 'system',
      memberName: `ক্যাম্পেইন উদ্বৃত্ত: ${settlementData.title}`,
      memberMobile: 'N/A',
      amount: surplus,
      date: new Date().toISOString().split('T')[0],
      status: 'approved',
      paymentMethod: 'ক্যাম্পেইন সমন্বয়',
      transactionId: `Settlement: ${spent} Spent from ${collected}`
    };

    setDonations(prev => [settlementDonation, ...prev]);
    setShowSettlementModal(false);
    setSettlementData({ title: '', totalCollected: '', totalSpent: '' });
    alert(`সাফল্যের সাথে ৳${surplus.toLocaleString()} মূল ফান্ডে যোগ করা হয়েছে।`);
  };

  const handleUpdateStatus = (donationId: string, status: 'approved' | 'rejected') => {
    if (!isAdmin) return;
    setDonations(prev => prev.map(d => d.id === donationId ? { ...d, status } : d));
  };

  const getParticipantsForCampaign = (campaignId: string | null) => {
    if (!campaignId) return [];
    return donations.filter(d => d.campaignId === campaignId);
  };

  const formatDateBn = (dateStr: string) => {
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? "নির্ধারিত নেই" : d.toLocaleDateString('bn-BD', { day: 'numeric', month: 'short' });
  };

  const currentSurplus = (parseInt(settlementData.totalCollected) || 0) - (parseInt(settlementData.totalSpent) || 0);

  return (
    <div className="space-y-6 pb-10 px-2 animate-in fade-in duration-700">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
         <div>
           <h1 className="text-2xl font-bold text-gray-800 tracking-tight flex items-center gap-2">
             <Megaphone className="text-emerald-600" size={28} /> বিশেষ ক্যাম্পেইন সমূহ
           </h1>
         </div>
         {isAdmin && (
            <div className="flex flex-wrap gap-2 w-full md:w-auto">
               <button onClick={() => setShowSettlementModal(true)} className="flex-1 md:flex-none bg-amber-600 text-white px-5 py-2.5 rounded-xl flex items-center justify-center gap-2 hover:bg-amber-700 transition shadow-md font-bold text-sm">
                  <Coins size={18} /> উদ্বৃত্ত জমা দিন
               </button>
               <button onClick={() => setShowAddForm(true)} className="flex-1 md:flex-none bg-emerald-600 text-white px-5 py-2.5 rounded-xl flex items-center justify-center gap-2 hover:bg-emerald-700 transition shadow-md font-bold text-sm">
                  <Plus size={18} /> নতুন ক্যাম্পেইন
               </button>
            </div>
         )}
      </div>

      {/* Campaign Settlement Modal (Surplus Deposit) */}
      {showSettlementModal && isAdmin && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
           <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-2xl animate-in zoom-in duration-300 w-full max-w-md relative overflow-hidden">
             <div className="absolute top-0 right-0 -mr-16 -mt-16 w-48 h-48 bg-amber-50 rounded-full blur-3xl opacity-50"></div>
             
             <div className="flex justify-between items-center mb-6 relative z-10">
                <div className="flex flex-col">
                  <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2"><Calculator className="text-amber-600" size={22} /> ক্যাম্পেইন উদ্বৃত্ত জমা</h2>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">ক্যাম্পেইন শেষে বেঁচে যাওয়া টাকা মূল ফান্ডে যোগ করুন</p>
                </div>
                <button onClick={() => setShowSettlementModal(false)} className="p-2 bg-gray-50 text-gray-400 hover:text-red-500 rounded-xl transition-all"><X size={20} /></button>
             </div>

             <form onSubmit={handleSettlement} className="space-y-5 relative z-10">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">ক্যাম্পেইনের নাম</label>
                  <input required placeholder="যেমন: শীতবস্ত্র বিতরণ ২০২৪" value={settlementData.title} onChange={e => setSettlementData({...settlementData, title: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-4 py-3 rounded-xl font-bold text-sm outline-none focus:bg-white focus:border-amber-500 transition-all" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">মোট সংগ্রহ (৳)</label>
                    <input required type="number" placeholder="0" value={settlementData.totalCollected} onChange={e => setSettlementData({...settlementData, totalCollected: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-4 py-3 rounded-xl font-bold text-emerald-700 outline-none focus:bg-white focus:border-emerald-500 transition-all" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">মোট খরচ (৳)</label>
                    <input required type="number" placeholder="0" value={settlementData.totalSpent} onChange={e => setSettlementData({...settlementData, totalSpent: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-4 py-3 rounded-xl font-bold text-red-600 outline-none focus:bg-white focus:border-red-500 transition-all" />
                  </div>
                </div>

                <div className={`p-5 rounded-2xl flex flex-col items-center justify-center transition-all ${currentSurplus > 0 ? 'bg-amber-900 text-white shadow-xl' : 'bg-gray-100 text-gray-400'}`}>
                   <p className="text-[10px] font-bold uppercase tracking-[0.2em] mb-1">নিট উদ্বৃত্ত পরিমাণ</p>
                   <h4 className="text-3xl font-black tracking-tighter">৳{currentSurplus > 0 ? currentSurplus.toLocaleString() : '0'}</h4>
                   {currentSurplus > 0 && (
                     <div className="mt-2 flex items-center gap-1.5 px-3 py-1 bg-amber-400/20 rounded-full text-[9px] font-bold uppercase tracking-tighter">
                        <ArrowRightCircle size={12} /> মূল ফান্ডে ট্রান্সফারযোগ্য
                     </div>
                   )}
                </div>

                <button type="submit" disabled={currentSurplus <= 0} className={`w-full py-4 rounded-2xl font-bold shadow-xl flex items-center justify-center gap-3 transition-all text-sm group active:scale-95 ${currentSurplus > 0 ? 'bg-amber-600 text-white hover:bg-amber-700' : 'bg-gray-200 text-gray-400 cursor-not-allowed'}`}>
                  <Check size={20} className="group-hover:scale-110 transition-transform" />
                  হিসাব সমন্বয় করে জমা দিন
                </button>
             </form>
           </div>
        </div>
      )}

      {/* Existing Campaign Forms (Create/Participate) */}
      {showAddForm && isAdmin && (
        <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-2xl animate-in zoom-in duration-300 max-w-2xl mx-auto relative z-40">
           <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">নতুন ক্যাম্পেইন সেটআপ</h2>
              <button onClick={() => setShowAddForm(false)} className="p-2 text-gray-400 hover:text-red-500 transition-all"><X size={24} /></button>
           </div>
           <form onSubmit={handleCreateCampaign} className="space-y-4">
              <input required placeholder="ক্যাম্পেইন নাম" value={campaignData.title} onChange={e => setCampaignData({...campaignData, title: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-5 py-3 rounded-xl outline-none font-bold text-md text-gray-900 focus:bg-white focus:border-emerald-500 transition-all" />
              <textarea required placeholder="বিস্তারিত বর্ণনা..." value={campaignData.description} onChange={e => setCampaignData({...campaignData, description: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-5 py-3 rounded-xl outline-none h-24 text-sm text-gray-800 focus:bg-white focus:border-emerald-500 transition-all"></textarea>
              
              <div className="space-y-2">
                <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">পেমেন্ট নম্বর (সদস্যদের দেখানোর জন্য)</p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input placeholder="বিকাশ নম্বর" value={campaignData.bkash} onChange={e => setCampaignData({...campaignData, bkash: e.target.value})} className="bg-emerald-50 border border-emerald-100 px-4 py-2.5 rounded-xl text-xs font-bold text-emerald-800 outline-none focus:bg-white" />
                  <input placeholder="নগদ নম্বর" value={campaignData.nagad} onChange={e => setCampaignData({...campaignData, nagad: e.target.value})} className="bg-orange-50 border border-orange-100 px-4 py-2.5 rounded-xl text-xs font-bold text-orange-800 outline-none focus:bg-white" />
                  <input placeholder="রকেট নম্বর" value={campaignData.rocket} onChange={e => setCampaignData({...campaignData, rocket: e.target.value})} className="bg-indigo-50 border border-indigo-100 px-4 py-2.5 rounded-xl text-xs font-bold text-indigo-800 outline-none focus:bg-white" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-1">শেষ হওয়ার সময় (Deadline)</label>
                <input required type="datetime-local" value={campaignData.endDate} onChange={e => setCampaignData({...campaignData, endDate: e.target.value})} className="w-full bg-gray-100 border border-gray-100 px-5 py-3 rounded-xl outline-none font-bold text-gray-800 focus:bg-white" />
              </div>
              <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold shadow-lg text-md hover:bg-emerald-700 transition-all">ক্যাম্পেইন নিশ্চিত করুন</button>
           </form>
        </div>
      )}

      {showParticipationForm && selectedCampaign && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
          <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-2xl animate-in zoom-in duration-300 w-full max-w-sm relative">
             <div className="flex justify-between items-center mb-5">
                <div className="flex flex-col">
                  <h2 className="text-md font-bold text-gray-800 flex items-center gap-2"><Wallet className="text-emerald-600" size={18} /> অনুদান দিন</h2>
                  <p className="text-[10px] text-gray-400 font-bold truncate max-w-[200px]">{selectedCampaign.title}</p>
                </div>
                <button onClick={() => setShowParticipationForm(false)} className="p-2 bg-gray-50 text-gray-400 hover:text-red-500 rounded-xl transition-all"><X size={20} /></button>
             </div>

             <form onSubmit={handleParticipate} className="space-y-5">
                {isAdmin && (
                  <div className="flex gap-2 bg-gray-100 p-1 rounded-xl">
                    <button type="button" onClick={() => setIsExternalDonation(false)} className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition-all ${!isExternalDonation ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-400'}`}>সদস্য</button>
                    <button type="button" onClick={() => setIsExternalDonation(true)} className={`flex-1 py-1.5 rounded-lg text-[10px] font-bold transition-all ${isExternalDonation ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-400'}`}>বাইরের দাতা</button>
                  </div>
                )}

                {isExternalDonation && (
                  <div className="grid grid-cols-2 gap-2">
                    <input required placeholder="দাতার নাম" value={participationData.externalName} onChange={e => setParticipationData({...participationData, externalName: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-4 py-2.5 rounded-xl text-[10px] font-bold focus:bg-white outline-none" />
                    <input required placeholder="মোবাইল নম্বর" value={participationData.externalMobile} onChange={e => setParticipationData({...participationData, externalMobile: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-4 py-2.5 rounded-xl text-[10px] font-bold focus:bg-white outline-none" />
                  </div>
                )}

                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-600 font-bold text-lg">৳</span>
                  <input required type="number" value={participationData.amount} onChange={e => setParticipationData({...participationData, amount: e.target.value})} placeholder="পরিমাণ" className="w-full bg-emerald-50/50 border-2 border-emerald-100 pl-10 pr-4 py-3 rounded-2xl focus:bg-white focus:border-emerald-500 outline-none font-bold text-emerald-800 text-2xl transition-all" />
                </div>

                <div className="space-y-2">
                  <p className="text-[10px] font-bold text-gray-400 px-1 uppercase tracking-widest">পেমেন্ট মাধ্যম</p>
                  <div className="grid grid-cols-2 gap-2">
                    {['বিকাশ', 'নগদ', 'রকেট', 'নগদ-টাকা'].map(m => (
                      <button key={m} type="button" onClick={() => setParticipationData({...participationData, method: m})} className={`py-2 rounded-xl border-2 font-bold text-[10px] transition-all ${participationData.method === m ? 'border-emerald-600 bg-emerald-600 text-white shadow-md' : 'bg-gray-50 text-gray-500 border-transparent hover:bg-gray-100'}`}>
                        {m === 'নগদ-টাকা' ? 'নগদ টাকা (Cash)' : m}
                      </button>
                    ))}
                  </div>
                </div>

                {participationData.method !== 'নগদ-টাকা' && (
                  <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                    <div className="relative">
                      <Hash size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input placeholder="মোবাইল অথবা লেনদেন আইডি" value={participationData.paymentInfo} onChange={e => setParticipationData({...participationData, paymentInfo: e.target.value})} className="w-full bg-gray-50 border border-gray-200 pl-10 pr-4 py-3 rounded-xl text-[10px] font-bold outline-none focus:bg-white focus:border-emerald-500" />
                    </div>
                  </div>
                )}

                <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-2xl font-bold shadow-xl flex items-center justify-center gap-3 hover:bg-emerald-700 transition-all text-sm group active:scale-95">
                  <HeartHandshake size={20} className="group-hover:scale-110 transition-transform" />
                  দান নিশ্চিত করুন
                </button>
             </form>
          </div>
        </div>
      )}

      {/* Admin: Verification Modal (Donor List) */}
      {showParticipantsModal && isAdmin && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-300">
           <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
              <div className="p-5 bg-emerald-900 text-white flex justify-between items-center">
                 <h3 className="font-bold text-md flex items-center gap-2"><ShieldCheck size={20} /> পেমেন্ট ভেরিফিকেশন ও দাতা তালিকা</h3>
                 <button onClick={() => setShowParticipantsModal(null)} className="p-2 hover:bg-white/10 rounded-xl transition-all"><X size={32} /></button>
              </div>
              <div className="max-h-[50vh] overflow-y-auto p-6 space-y-3 bg-gray-50">
                 {getParticipantsForCampaign(showParticipantsModal).map((p) => (
                   <div key={p.id} className="flex items-center justify-between p-4 bg-white rounded-2xl border border-gray-100 shadow-sm gap-4 group">
                      <div className="flex-1 min-w-0">
                         <p className="font-bold text-gray-800 text-sm truncate">{p.memberName}</p>
                         <div className="flex items-center gap-2 mt-1">
                           <span className="text-[9px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded uppercase border border-emerald-100">{p.paymentMethod}</span>
                           <span className="text-[9px] font-bold text-gray-400 truncate">ID/Mob: {p.transactionId || p.senderMobile || 'N/A'}</span>
                         </div>
                      </div>
                      <div className="text-right flex items-center gap-3">
                         <p className="text-md font-bold text-emerald-800">৳{p.amount.toLocaleString()}</p>
                         {p.status === 'pending' ? (
                           <div className="flex gap-2">
                              <button onClick={() => handleUpdateStatus(p.id, 'approved')} className="p-2 bg-emerald-600 text-white rounded-xl shadow-md hover:scale-105 transition-transform" title="অনুমোদন করুন"><Check size={16} /></button>
                              <button onClick={() => handleUpdateStatus(p.id, 'rejected')} className="p-2 bg-red-50 text-red-600 rounded-xl border border-red-100 shadow-md hover:scale-105 transition-transform" title="বাতিল করুন"><X size={16} /></button>
                           </div>
                         ) : (
                           <span className={`text-[10px] font-bold px-3 py-1 rounded-lg ${p.status === 'approved' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-red-50 text-red-600 border border-red-100'}`}>
                             {p.status === 'approved' ? 'অনুমোদিত' : 'বাতিল'}
                           </span>
                         )}
                      </div>
                   </div>
                 ))}
                 {getParticipantsForCampaign(showParticipantsModal).length === 0 && (
                   <div className="py-20 text-center text-gray-300 font-bold">এখনো কোনো অনুদান জমা পড়েনি</div>
                 )}
              </div>
              <div className="p-6 bg-white border-t flex justify-between items-center">
                 <div>
                    <p className="text-[10px] text-gray-400 font-bold uppercase mb-1">মোট অনুমোদিত সংগ্রহ</p>
                    <p className="text-2xl font-bold text-emerald-900 tracking-tight">৳{getParticipantsForCampaign(showParticipantsModal).filter(p => p.status === 'approved').reduce((s, p) => s + p.amount, 0).toLocaleString()}</p>
                 </div>
                 <button onClick={() => setShowParticipantsModal(null)} className="px-8 py-3 bg-gray-900 text-white rounded-xl font-bold text-xs uppercase tracking-widest">বন্ধ করুন</button>
              </div>
           </div>
        </div>
      )}

      {/* Campaign Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {campaignStats.map(camp => (
          <div key={camp.id} className={`bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden flex flex-col group hover:shadow-xl transition-all duration-500 relative ${camp.effectiveStatus === 'closed' ? 'opacity-85 grayscale-[0.2]' : ''}`}>
            <div className={`h-2 w-full ${camp.effectiveStatus === 'active' ? 'bg-emerald-500 animate-pulse' : 'bg-gray-300'}`}></div>
            
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-4 rounded-2xl ${camp.effectiveStatus === 'active' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100 shadow-sm' : 'bg-gray-50 text-gray-400'}`}>
                  <Megaphone size={28} />
                </div>
                <span className={`text-[10px] font-bold px-4 py-1.5 rounded-full uppercase tracking-widest ${camp.effectiveStatus === 'active' ? 'bg-emerald-600 text-white shadow-md' : 'bg-gray-400 text-white'}`}>
                  {camp.effectiveStatus === 'active' ? 'সক্রিয়' : 'বন্ধ'}
                </span>
              </div>

              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-1 leading-tight uppercase tracking-tight">{camp.title}</h3>
                <p className="text-gray-400 text-xs font-medium mb-4 line-clamp-2 leading-relaxed">{camp.description}</p>
                
                {(camp.bkash || camp.nagad || camp.rocket) && (
                  <div className="mb-4 bg-gray-50 p-3 rounded-2xl space-y-2 border border-gray-100">
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1"><Banknote size={10} /> পেমেন্ট নম্বর (ক্লিক করুন)</p>
                    <div className="flex flex-wrap gap-2">
                      {camp.bkash && (
                        <button onClick={() => handleCopy(camp.bkash!)} className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-bold transition-all border ${copiedText === camp.bkash ? 'bg-emerald-600 text-white border-emerald-600 scale-95' : 'bg-white text-emerald-700 border-gray-200 hover:border-emerald-300'}`}>
                          বিকাশ: {camp.bkash} <Copy size={10} />
                        </button>
                      )}
                      {camp.nagad && (
                        <button onClick={() => handleCopy(camp.nagad!)} className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-bold transition-all border ${copiedText === camp.nagad ? 'bg-orange-600 text-white border-orange-600 scale-95' : 'bg-white text-orange-700 border-gray-200 hover:border-orange-300'}`}>
                          নগদ: {camp.nagad} <Copy size={10} />
                        </button>
                      )}
                      {camp.rocket && (
                        <button onClick={() => handleCopy(camp.rocket!)} className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-[10px] font-bold transition-all border ${copiedText === camp.rocket ? 'bg-indigo-600 text-white border-indigo-600 scale-95' : 'bg-white text-indigo-700 border-gray-200 hover:border-indigo-300'}`}>
                          রকেট: {camp.rocket} <Copy size={10} />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                   <div className="bg-gray-50/50 p-4 rounded-[1.5rem] border border-gray-100 shadow-sm">
                      <p className="text-[10px] text-gray-400 font-bold uppercase mb-1 tracking-widest">অংশগ্রহণকারী</p>
                      <p className="text-lg font-bold text-gray-800 flex items-center gap-2"><Users size={16} className="text-emerald-500" /> {camp.participantCount} জন</p>
                   </div>
                   
                   {isAdmin ? (
                     <div className="bg-emerald-50/50 p-4 rounded-[1.5rem] border border-emerald-100 shadow-sm">
                        <p className="text-[10px] text-gray-400 font-bold uppercase mb-1 tracking-widest">সংগৃহীত ফান্ড</p>
                        <p className="text-lg font-bold text-emerald-700 tracking-tighter">৳{camp.raisedAmount.toLocaleString()}</p>
                     </div>
                   ) : (
                     <div className="bg-blue-50/50 p-4 rounded-[1.5rem] border border-blue-100 shadow-sm overflow-hidden">
                        <p className="text-[10px] text-gray-400 font-bold uppercase mb-1 tracking-widest">শেষ তারিখ</p>
                        <p className="text-[11px] font-bold text-blue-700 mt-1 truncate">{formatDateBn(camp.endDate)}</p>
                     </div>
                   )}
                </div>

                <div className="pt-4 border-t border-gray-100 flex flex-col gap-3">
                   <div className="flex items-center justify-between text-[9px] font-bold text-gray-400 px-1 uppercase tracking-widest">
                      <div className="flex items-center gap-1.5"><Calendar size={12} /> শুরু: {camp.date}</div>
                      <div className={`flex items-center gap-1.5 ${camp.effectiveStatus === 'active' ? 'text-red-400 animate-pulse' : 'text-gray-400'}`}>
                         <Clock size={12} /> শেষ: {formatDateBn(camp.endDate)}
                      </div>
                   </div>

                  {isAdmin && (
                    <button onClick={() => setShowParticipantsModal(camp.id)} className="w-full py-3 bg-gray-900 text-white rounded-2xl font-bold text-xs hover:bg-black transition-all flex items-center justify-center gap-2.5 uppercase tracking-widest shadow-md">
                      <Target size={14} /> পেমেন্ট ভেরিফাই ও দাতা তালিকা
                    </button>
                  )}
                  
                  {camp.effectiveStatus === 'active' ? (
                    <button onClick={() => { setSelectedCampaign(camp); setShowParticipationForm(true); }} className="w-full py-4 bg-emerald-600 text-white rounded-2xl font-bold text-sm hover:bg-emerald-700 shadow-lg flex items-center justify-center gap-3 transition-all hover:scale-[1.02] active:scale-95">
                      <HeartHandshake size={20} /> এই ক্যাম্পেইনে দান করুন
                    </button>
                  ) : (
                    <div className="w-full py-4 bg-gray-100 text-gray-400 rounded-2xl font-bold text-xs flex items-center justify-center gap-3 uppercase border border-dashed border-gray-200 cursor-not-allowed">
                      ক্যাম্পেইন সমাপ্ত
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {campaignStats.length === 0 && (
           <div className="col-span-full py-24 text-center bg-white rounded-[3rem] border-4 border-dashed border-gray-50 flex flex-col items-center">
              <Megaphone size={64} className="text-gray-100 mb-6" />
              <p className="text-gray-400 font-bold text-lg">বর্তমানে কোনো সক্রিয় ক্যাম্পেইন নেই</p>
           </div>
        )}
      </div>
    </div>
  );
};

export default Campaigns;
