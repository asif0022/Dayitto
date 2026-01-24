
import React, { useState, useMemo } from 'react';
import { Campaign, UserRole, Donation, User } from '../types';
import { Megaphone, Plus, X, Save, HeartHandshake, Sparkles, Hash, Wallet, Smartphone, Info } from 'lucide-react';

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
  const [selectedCampaign, setSelectedCampaign] = useState<Campaign | null>(null);

  // Campaign Create Form State
  const [campaignData, setCampaignData] = useState({ title: '', description: '' });

  // Participation Form State
  const [participationData, setParticipationData] = useState({
    amount: '',
    method: 'বিকাশ',
    info: '' 
  });

  const campaignStats = useMemo(() => {
    return campaigns.map(camp => {
      const raised = donations
        .filter(d => d.campaignId === camp.id && d.status === 'approved')
        .reduce((sum, d) => sum + d.amount, 0);
      return { ...camp, raisedAmount: raised };
    });
  }, [campaigns, donations]);

  const handleCreateCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    const newCamp: Campaign = {
      id: Math.random().toString(36).substr(2, 9),
      title: campaignData.title,
      description: campaignData.description,
      raisedAmount: 0,
      status: 'active',
      date: new Date().toISOString().split('T')[0]
    };
    setCampaigns([newCamp, ...campaigns]);
    setShowAddForm(false);
    setCampaignData({ title: '', description: '' });
    alert('নতুন ক্যাম্পেইন সফলভাবে চালু করা হয়েছে।');
  };

  const handleParticipate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCampaign) return;

    const isCash = participationData.method === 'নগদ-টাকা';

    const newDonation: Donation = {
      id: Math.random().toString(36).substr(2, 9),
      memberId: currentUser.id,
      memberName: currentUser.name,
      memberMobile: currentUser.mobile,
      amount: parseInt(participationData.amount) || 0,
      date: new Date().toISOString().split('T')[0],
      status: 'pending',
      paymentMethod: participationData.method,
      campaignId: selectedCampaign.id,
      transactionId: isCash ? 'ক্যাশ পেমেন্ট' : participationData.info
    };

    setDonations([newDonation, ...donations]);
    setShowParticipationForm(false);
    setParticipationData({ amount: '', method: 'বিকাশ', info: '' });
    alert('ক্যাম্পেইনে আপনার অনুদানের আবেদন সফলভাবে গ্রহণ করা হয়েছে। অ্যাডমিন অনুমোদনের পর এটি ক্যাম্পেইনের মোট সংগ্রহে যুক্ত হবে।');
  };

  const toggleStatus = (id: string) => {
    setCampaigns(campaigns.map(c => c.id === id ? { ...c, status: c.status === 'active' ? 'closed' : 'active' } : c));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-700 pb-10">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
         <div>
            <h1 className="text-xl font-bold text-gray-800 tracking-tight flex items-center gap-2">
              <Megaphone className="text-emerald-600" size={24} /> বিশেষ ক্যাম্পেইন
            </h1>
            <p className="text-[11px] text-gray-500 font-medium tracking-tight">আপনার সামান্য অবদান বড় পরিবর্তন আনতে পারে</p>
         </div>
         {role === UserRole.ADMIN && (
            <button 
              onClick={() => setShowAddForm(true)}
              className="bg-emerald-600 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 hover:bg-emerald-700 transition-all shadow-md font-bold text-xs"
            >
              <Plus size={16} /> নতুন ক্যাম্পেইন
            </button>
         )}
      </div>

      {showAddForm && (
        <div className="bg-white p-6 md:p-8 rounded-[2rem] border border-gray-100 shadow-2xl animate-in zoom-in duration-300 max-w-xl mx-auto relative z-40">
           <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                <Megaphone size={20} className="text-emerald-600" /> নতুন ক্যাম্পেইন শুরু
              </h2>
              <button onClick={() => setShowAddForm(false)} className="p-2 bg-gray-50 text-gray-400 hover:text-red-500 rounded-xl transition-all">
                <X size={18} />
              </button>
           </div>
           
           <form onSubmit={handleCreateCampaign} className="space-y-5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 px-1">ক্যাম্পেইনের নাম</label>
                <input required placeholder="নাম লিখুন..." value={campaignData.title} onChange={e => setCampaignData({...campaignData, title: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-4 py-3 rounded-xl focus:bg-white focus:border-emerald-500 outline-none transition-all font-semibold text-gray-800 text-sm" />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-gray-600 px-1">বিস্তারিত বর্ণনা</label>
                <textarea required placeholder="বর্ণনা দিন..." value={campaignData.description} onChange={e => setCampaignData({...campaignData, description: e.target.value})} className="w-full bg-gray-50 border border-gray-200 px-4 py-3 rounded-xl focus:bg-white focus:border-emerald-500 outline-none transition-all font-medium text-gray-700 h-32 resize-none text-sm"></textarea>
              </div>
              <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 text-md">
                <Save size={18} /> ক্যাম্পেইন লঞ্চ করুন
              </button>
           </form>
        </div>
      )}

      {showParticipationForm && selectedCampaign && (
        <div className="bg-white p-6 md:p-10 rounded-[2.5rem] border border-gray-100 shadow-2xl animate-in zoom-in duration-300 max-w-md mx-auto relative z-40">
           <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                <HeartHandshake className="text-emerald-600" size={24} /> অংশগ্রহণ ফরম
              </h2>
              <button onClick={() => setShowParticipationForm(false)} className="p-2 bg-gray-50 text-gray-400 hover:text-red-500 rounded-xl transition-all">
                <X size={20} />
              </button>
           </div>

           <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 mb-6">
              <h3 className="text-md font-bold text-emerald-900">{selectedCampaign.title}</h3>
           </div>
           
           <form onSubmit={handleParticipate} className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-gray-500 px-1">সদস্যের নাম</label>
                  <div className="w-full bg-gray-50 px-4 py-3 rounded-xl font-semibold text-gray-500 border border-gray-100 text-sm">{currentUser.name}</div>
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-semibold text-gray-500 px-1">মোবাইল</label>
                  <div className="w-full bg-gray-50 px-4 py-3 rounded-xl font-semibold text-gray-500 border border-gray-100 text-sm">{currentUser.mobile}</div>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-gray-600 px-1">অনুদান পরিমাণ (৳)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-emerald-600 font-bold text-lg">৳</span>
                  <input required type="number" value={participationData.amount} onChange={e => setParticipationData({...participationData, amount: e.target.value})} placeholder="0" className="w-full bg-gray-50 border border-gray-200 pl-10 pr-4 py-3.5 rounded-xl focus:bg-white focus:border-emerald-500 outline-none transition-all font-semibold text-gray-800 text-lg" />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-gray-600 px-1">পেমেন্ট মাধ্যম</label>
                <div className="grid grid-cols-2 gap-2">
                  {['বিকাশ', 'নগদ', 'রকেট', 'নগদ-টাকা'].map(m => (
                    <button key={m} type="button" onClick={() => setParticipationData({...participationData, method: m})} className={`py-2.5 rounded-xl border-2 font-semibold text-xs transition-all ${participationData.method === m ? 'border-emerald-600 bg-emerald-50 text-emerald-700' : 'border-transparent bg-gray-100 text-gray-400'}`}>
                      {m}
                    </button>
                  ))}
                </div>
              </div>

              {participationData.method !== 'নগদ-টাকা' && (
                <div className="space-y-1 animate-in slide-in-from-top-2 duration-300">
                  <label className="text-[11px] font-semibold text-gray-600 px-1">লেনদেন আইডি / মোবাইল নম্বর</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-gray-400"><Hash size={16} /></span>
                    <input required placeholder="ID বা নম্বর দিন" value={participationData.info} onChange={e => setParticipationData({...participationData, info: e.target.value})} className="w-full bg-gray-50 border border-gray-200 pl-10 pr-4 py-3.5 rounded-xl focus:bg-white focus:border-emerald-500 outline-none transition-all font-semibold text-gray-800 text-sm" />
                  </div>
                </div>
              )}

              <button type="submit" className="w-full bg-emerald-600 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-emerald-700 transition-all flex items-center justify-center gap-2 text-md">
                <Sparkles size={20} /> অনুদান নিশ্চিত করুন
              </button>
           </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {campaignStats.map(camp => (
          <div key={camp.id} className="bg-white rounded-[1.5rem] border border-gray-100 shadow-sm overflow-hidden flex flex-col group hover:shadow-md transition-all duration-300 relative">
            <div className={`h-1 w-full ${camp.status === 'active' ? 'bg-emerald-500' : 'bg-gray-300'}`}></div>
            <div className="p-5 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-2.5 rounded-xl border ${camp.status === 'active' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-gray-50 text-gray-400 border-gray-100'}`}>
                  <Megaphone size={18} />
                </div>
                <span className={`text-[8px] font-bold px-2 py-1 rounded-md text-white ${camp.status === 'active' ? 'bg-emerald-600' : 'bg-gray-400'}`}>
                  {camp.status === 'active' ? 'সক্রিয়' : 'বন্ধ'}
                </span>
              </div>

              <div className="flex-1">
                <h3 className="text-sm font-bold text-gray-800 mb-2 leading-snug">{camp.title}</h3>
                <p className="text-gray-500 text-[11px] font-medium line-clamp-3 leading-relaxed mb-4">{camp.description}</p>
              </div>
              
              <div className="mt-auto pt-4 border-t border-gray-50">
                {role === UserRole.ADMIN ? (
                   <div className="mb-4">
                      <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mb-0.5">মোট সংগ্রহ (অ্যাডমিন ভিউ)</p>
                      <p className="text-xl font-bold text-emerald-700 tracking-tighter">৳{camp.raisedAmount.toLocaleString()}</p>
                   </div>
                ) : (
                   <div className="mb-4 flex items-center gap-2 text-emerald-600 bg-emerald-50 px-3 py-2 rounded-lg border border-emerald-100">
                      <Info size={12} />
                      <p className="text-[10px] font-bold">অংশগ্রহণের জন্য নিচে ক্লিক করুন</p>
                   </div>
                )}

                <div className="flex gap-2">
                  {camp.status === 'active' && (
                    <button 
                      onClick={() => { setSelectedCampaign(camp); setShowParticipationForm(true); }}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 bg-emerald-600 text-white rounded-xl font-bold text-xs hover:bg-emerald-700 transition-all shadow-sm"
                    >
                      <HeartHandshake size={14} /> অংশগ্রহণ
                    </button>
                  )}
                  {role === UserRole.ADMIN && (
                    <button 
                      onClick={() => toggleStatus(camp.id)}
                      className="p-2.5 rounded-xl border border-gray-100 text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all"
                      title={camp.status === 'active' ? 'বন্ধ করুন' : 'চালু করুন'}
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}

        {campaignStats.length === 0 && (
           <div className="col-span-full py-20 text-center bg-white rounded-[2rem] border-2 border-dashed border-gray-100 flex flex-col items-center">
             <Megaphone size={32} className="text-gray-200 mb-3" />
             <p className="text-gray-400 font-bold text-sm">কোনো ক্যাম্পেইন পাওয়া যায়নি</p>
           </div>
        )}
      </div>

      <div className="bg-emerald-900 p-6 rounded-[2rem] text-white shadow-lg relative overflow-hidden">
         <div className="absolute right-0 top-0 p-6 opacity-5 rotate-12">
            <Wallet size={80} />
         </div>
         <div className="relative z-10 flex items-center gap-5">
            <div className="bg-white/10 p-3 rounded-2xl border border-white/20 hidden sm:block">
               <Smartphone size={24} className="text-emerald-300" />
            </div>
            <div>
               <h4 className="text-sm font-bold mb-1">পেমেন্ট সংক্রান্ত নির্দেশিকা</h4>
               <p className="text-emerald-200 font-medium text-[10px] leading-relaxed max-w-lg">
                  বিকাশ, নগদ বা রকেট পেমেন্টের ক্ষেত্রে ট্রানজেকশন আইডি দিন। ক্যাশ পেমেন্টের ক্ষেত্রে কোনো আইডি প্রয়োজন নেই, শুধু পেমেন্ট মাধ্যম 'নগদ-টাকা' সিলেক্ট করুন।
               </p>
            </div>
         </div>
      </div>
    </div>
  );
};

export default Campaigns;
