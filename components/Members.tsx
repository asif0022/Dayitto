
import React, { useState } from 'react';
import { User, UserRole } from '../types';
import { Plus, Search, Trash2, Edit2, UserPlus } from 'lucide-react';

interface MembersProps {
  users: User[];
  setUsers: React.Dispatch<React.SetStateAction<User[]>>;
}

const Members: React.FC<MembersProps> = ({ users, setUsers }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [formData, setFormData] = useState({ name: '', mobile: '', role: UserRole.MEMBER, password: '' });

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.mobile.includes(searchTerm)
  );

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    const newUser: User = {
      ...formData,
      id: Math.random().toString(36).substr(2, 9),
      joinedAt: new Date().toISOString().split('T')[0],
      status: 'active'
    };
    setUsers([...users, newUser]);
    setIsAdding(false);
    setFormData({ name: '', mobile: '', role: UserRole.MEMBER, password: '' });
  };

  const deleteMember = (id: string) => {
    if (window.confirm('আপনি কি নিশ্চিত যে আপনি এই সদস্যকে মুছে ফেলতে চান?')) {
      setUsers(users.filter(u => u.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">সদস্য তালিকা</h1>
          <p className="text-sm text-gray-500">ফাউন্ডেশনের সকল অনুমোদিত সদস্যের তথ্য</p>
        </div>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center justify-center gap-2 hover:bg-emerald-700 transition shadow-sm"
        >
          <UserPlus size={18} /> নতুন সদস্য যোগ করুন
        </button>
      </div>

      {isAdding && (
        <div className="bg-white p-6 rounded-xl border-2 border-emerald-100 shadow-lg animate-in zoom-in duration-200">
           <form onSubmit={handleAddMember} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input 
                required 
                placeholder="সদস্যের নাম" 
                value={formData.name}
                onChange={e => setFormData({...formData, name: e.target.value})}
                className="border p-3 rounded-lg focus:ring-2 focus:ring-emerald-500" 
              />
              <input 
                required 
                placeholder="মোবাইল নম্বর" 
                value={formData.mobile}
                onChange={e => setFormData({...formData, mobile: e.target.value})}
                className="border p-3 rounded-lg focus:ring-2 focus:ring-emerald-500" 
              />
              <input 
                required 
                type="password"
                placeholder="পাসওয়ার্ড" 
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})}
                className="border p-3 rounded-lg focus:ring-2 focus:ring-emerald-500" 
              />
              <select 
                value={formData.role}
                onChange={e => setFormData({...formData, role: e.target.value as UserRole})}
                className="border p-3 rounded-lg focus:ring-2 focus:ring-emerald-500"
              >
                <option value={UserRole.MEMBER}>সদস্য (Member)</option>
                <option value={UserRole.ADMIN}>অ্যাডমিন (Admin)</option>
              </select>
              <div className="md:col-span-2 flex gap-2 justify-end">
                <button type="submit" className="bg-emerald-600 text-white px-8 py-3 rounded-lg font-bold">সেভ করুন</button>
                <button type="button" onClick={() => setIsAdding(false)} className="bg-gray-100 text-gray-600 px-8 py-3 rounded-lg font-bold">বাতিল</button>
              </div>
           </form>
        </div>
      )}

      <div className="relative">
        <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
          <Search size={18} />
        </span>
        <input 
          type="text" 
          placeholder="নাম বা মোবাইল দিয়ে খুঁজুন..." 
          className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredUsers.map(user => (
          <div key={user.id} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all group">
            <div className="flex justify-between items-start">
              <div className="flex items-center space-x-4">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold text-lg">
                  {user.name[0]}
                </div>
                <div>
                  <h3 className="font-bold text-gray-800">{user.name}</h3>
                  <p className="text-sm text-gray-500">{user.mobile}</p>
                </div>
              </div>
              <div className="flex flex-col items-end space-y-2">
                <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded-full ${user.role === UserRole.ADMIN ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                  {user.role}
                </span>
                <div className="flex opacity-0 group-hover:opacity-100 transition-opacity space-x-1">
                   <button className="p-1.5 text-gray-400 hover:text-blue-600"><Edit2 size={14} /></button>
                   <button onClick={() => deleteMember(user.id)} className="p-1.5 text-gray-400 hover:text-red-600"><Trash2 size={14} /></button>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t flex justify-between text-xs text-gray-400">
               <span>যোগদান: {user.joinedAt}</span>
               <span className="flex items-center gap-1">
                 <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div> সক্রিয়
               </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Members;
