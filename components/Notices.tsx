
import React, { useState } from 'react';
import { Notice, UserRole } from '../types';
import { Bell, Plus, Calendar, User } from 'lucide-react';

interface NoticesProps {
  notices: Notice[];
  setNotices: React.Dispatch<React.SetStateAction<Notice[]>>;
  role: UserRole;
}

const Notices: React.FC<NoticesProps> = ({ notices, setNotices, role }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [newNotice, setNewNotice] = useState({ title: '', content: '' });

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
    setShowAdd(false);
    setNewNotice({ title: '', content: '' });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
         <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
           <Bell className="text-emerald-600" /> নোটিশ বোর্ড
         </h1>
         {role === UserRole.ADMIN && (
            <button 
              onClick={() => setShowAdd(!showAdd)}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-emerald-700 transition shadow-sm"
            >
              <Plus size={18} /> নতুন নোটিশ দিন
            </button>
         )}
      </div>

      {showAdd && (
        <div className="bg-white p-6 rounded-xl border border-emerald-100 shadow-md animate-in slide-in-from-top duration-300">
           <form onSubmit={handleAdd} className="space-y-4">
              <input 
                required 
                placeholder="নোটিশের শিরোনাম" 
                value={newNotice.title}
                onChange={e => setNewNotice({...newNotice, title: e.target.value})}
                className="w-full border p-3 rounded-lg font-bold" 
              />
              <textarea 
                required
                placeholder="নোটিশের বিস্তারিত..." 
                className="w-full border p-3 rounded-lg h-32"
                value={newNotice.content}
                onChange={e => setNewNotice({...newNotice, content: e.target.value})}
              ></textarea>
              <div className="flex justify-end gap-2">
                <button type="submit" className="bg-emerald-600 text-white px-8 py-2 rounded-lg font-bold shadow-md">প্রকাশ করুন</button>
                <button type="button" onClick={() => setShowAdd(false)} className="bg-gray-100 px-8 py-2 rounded-lg">বাতিল</button>
              </div>
           </form>
        </div>
      )}

      <div className="space-y-4">
        {notices.map(notice => (
          <div key={notice.id} className="bg-white p-6 rounded-xl border-l-4 border-emerald-500 shadow-sm hover:shadow-md transition">
             <div className="flex justify-between items-start mb-2">
               <h3 className="text-xl font-bold text-gray-800">{notice.title}</h3>
               <div className="flex items-center text-xs text-gray-400 gap-3">
                 <span className="flex items-center gap-1"><Calendar size={12} /> {notice.date}</span>
                 <span className="flex items-center gap-1"><User size={12} /> {notice.author}</span>
               </div>
             </div>
             <p className="text-gray-600 whitespace-pre-wrap leading-relaxed">{notice.content}</p>
          </div>
        ))}
        {notices.length === 0 && (
           <div className="bg-white p-12 text-center text-gray-400 border rounded-xl">
             কোনো নোটিশ পাওয়া যায়নি।
           </div>
        )}
      </div>
    </div>
  );
};

export default Notices;
