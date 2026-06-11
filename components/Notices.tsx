
import React, { useState, useEffect } from 'react';
import { Notice, UserRole } from '../types';
import { Bell, Plus, Calendar, User, X, Megaphone, Save, BellRing, Sparkles } from 'lucide-react';

interface NoticesProps {
  notices: Notice[];
  setNotices: React.Dispatch<React.SetStateAction<Notice[]>>;
  role: UserRole;
}

const Notices: React.FC<NoticesProps> = ({ notices, setNotices, role }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [newNotice, setNewNotice] = useState({ title: '', content: '' });

  // Request notification permission on component mount
  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  const sendNotification = (title: string, content: string) => {
    if ("Notification" in window && Notification.permission === "granted") {
      try {
        new Notification("দায়িত্ব ফাউন্ডেশন - নতুন নোটিশ", {
          body: title,
          icon: "/favicon.ico"
        });
      } catch (err) {
        console.error("Notification failed", err);
      }
    }
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const notice: Notice = {
      id: Math.random().toString(36).substr(2, 9),
      title: newNotice.title,
      content: newNotice.content,
      date: new Date().toISOString().split('T')[0],
      author: 'অ্যাডমিন'
    };
    
    setNotices([notice, ...notices]);
    
    // Trigger the real-time notification
    sendNotification(newNotice.title, newNotice.content);
    
    setShowAdd(false);
    setNewNotice({ title: '', content: '' });
    alert('নোটিশটি সফলভাবে পাবলিশ করা হয়েছে এবং নোটিফিকেশন পাঠানো হয়েছে।');
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
         <div>
            <h1 className="text-2xl font-bold text-gray-800 tracking-tight flex items-center gap-3">
              <Bell className="text-emerald-600" size={28} /> নোটিশ বোর্ড
            </h1>
            <p className="text-sm text-gray-500 font-medium tracking-tight">গুরুত্বপূর্ণ আপডেট ও ঘোষণা সমূহ</p>
         </div>
         {role === UserRole.ADMIN && (
            <button 
              onClick={() => setShowAdd(true)}
              className="bg-emerald-600 text-white px-7 py-3.5 rounded-2xl flex items-center gap-2 hover:bg-emerald-700 hover:-translate-y-1 transition-all shadow-lg shadow-emerald-200 font-bold text-sm"
            >
              <Plus size={20} /> নতুন নোটিশ
            </button>
         )}
      </div>

      {showAdd && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-300">
           <div className="bg-white p-0 rounded-[2.5rem] border border-gray-100 shadow-2xl animate-in zoom-in duration-300 w-full max-w-md relative overflow-hidden">
             
             {/* Header - Matching New Project Modal */}
             <div className="bg-emerald-50 px-6 py-4 border-b border-emerald-100 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-200">
                    <Megaphone size={20} />
                  </div>
                  <div>
                    <h2 className="text-md font-black text-gray-800 tracking-tight leading-none">নতুন নোটিশ</h2>
                    <p className="text-[10px] text-emerald-700 font-bold uppercase tracking-widest mt-1">ঘোষণা পাবলিশ করুন</p>
                  </div>
                </div>
                <button type="button" onClick={() => setShowAdd(false)} className="p-2 text-gray-400 hover:text-red-500 transition-all hover:bg-red-50 rounded-xl">
                  <X size={24} />
                </button>
             </div>

             <div className="p-6 space-y-5">
               <form onSubmit={handleAdd} className="space-y-5">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase px-1 tracking-widest">নোটিশের শিরোনাম</label>
                    <input 
                      required 
                      placeholder="যেমন: জরুরি সভা সংক্রান্ত" 
                      value={newNotice.title}
                      onChange={e => setNewNotice({...newNotice, title: e.target.value})}
                      className="w-full bg-gray-50 border border-gray-100 px-4 py-3.5 rounded-xl font-bold text-gray-800 outline-none focus:bg-white focus:border-emerald-500 transition-all text-sm" 
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase px-1 tracking-widest">নোটিশের বিস্তারিত</label>
                    <textarea 
                      required
                      placeholder="বিস্তারিত ঘোষণাটি এখানে লিখুন..." 
                      className="w-full bg-gray-50 border border-gray-100 px-4 py-3.5 rounded-xl focus:bg-white focus:border-emerald-500 outline-none transition-all font-semibold text-gray-700 h-40 resize-none text-xs leading-relaxed"
                      value={newNotice.content}
                      onChange={e => setNewNotice({...newNotice, content: e.target.value})}
                    ></textarea>
                  </div>

                  <button 
                    type="submit" 
                    className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-black shadow-xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-3 text-base group active:scale-95"
                  >
                    <Save size={24} className="group-hover:scale-110 transition-transform" />
                    নোটিশ পাবলিশ করুন
                  </button>
               </form>
             </div>
           </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-5">
        {notices.map((notice, idx) => (
          <div key={notice.id} className="bg-white p-6 md:p-8 rounded-[2rem] border-l-8 border-emerald-500 shadow-sm hover:shadow-md transition-all duration-300 relative group animate-in slide-in-from-bottom-4" style={{ animationDelay: `${idx * 100}ms` }}>
             <div className="flex flex-col md:flex-row justify-between items-start gap-4 mb-4">
               <div>
                  <h3 className="text-xl font-black text-gray-800 tracking-tight group-hover:text-emerald-700 transition-colors">{notice.title}</h3>
                  <div className="flex items-center gap-4 mt-2">
                    <span className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
                      <Calendar size={12} className="text-emerald-500" /> {notice.date}
                    </span>
                    <span className="flex items-center gap-1.5 text-[10px] font-bold text-gray-400 uppercase tracking-widest bg-gray-50 px-3 py-1 rounded-full border border-gray-100">
                      <User size={12} className="text-emerald-500" /> {notice.author}
                    </span>
                  </div>
               </div>
               <div className="absolute top-6 right-6 text-emerald-50/50 group-hover:text-emerald-50 transition-colors">
                  <Sparkles size={48} />
               </div>
             </div>
             <p className="text-gray-600 whitespace-pre-wrap leading-relaxed font-medium text-sm border-t border-gray-50 pt-4">{notice.content}</p>
          </div>
        ))}
        
        {notices.length === 0 && (
           <div className="col-span-full py-32 text-center bg-white rounded-[3rem] border-2 border-dashed border-gray-100 flex flex-col items-center">
             <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6 text-gray-200">
               <Bell size={40} />
             </div>
             <p className="text-gray-400 font-bold text-lg tracking-tight">এখনো কোনো নোটিশ নেই।</p>
             <p className="text-gray-300 text-sm font-semibold mt-2">নতুন কোনো আপডেট আসলে এখানে দেখা যাবে</p>
           </div>
        )}
      </div>
    </div>
  );
};

export default Notices;
