
import React, { useState } from 'react';
import { Donation, UserRole } from '../types';
import { Check, X, Plus, AlertCircle } from 'lucide-react';

interface DonationsProps {
  donations: Donation[];
  setDonations: React.Dispatch<React.SetStateAction<Donation[]>>;
  role: UserRole;
  userId: string;
}

const Donations: React.FC<DonationsProps> = ({ donations, setDonations, role, userId }) => {
  const [showAddForm, setShowAddForm] = useState(false);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('bKash');

  const handleAddDonation = (e: React.FormEvent) => {
    e.preventDefault();
    const newDonation: Donation = {
      id: Math.random().toString(36).substr(2, 9),
      memberId: userId,
      memberName: 'আমি (সদস্য)', // In a real app, this would come from user session
      amount: parseInt(amount),
      date: new Date().toISOString().split('T')[0],
      status: 'pending',
      paymentMethod: method,
    };
    setDonations([newDonation, ...donations]);
    setShowAddForm(false);
    setAmount('');
  };

  const handleStatusUpdate = (id: string, status: 'approved' | 'rejected') => {
    setDonations(donations.map(d => d.id === id ? { ...d, status } : d));
  };

  const filteredDonations = role === UserRole.ADMIN 
    ? donations 
    : donations.filter(d => d.memberId === userId);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">অনুদান ব্যবস্থাপনা</h1>
        {role === UserRole.MEMBER && (
          <button 
            onClick={() => setShowAddForm(true)}
            className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-emerald-700 transition"
          >
            <Plus size={18} /> নতুন অনুদান পাঠান
          </button>
        )}
      </div>

      {showAddForm && (
        <div className="bg-white p-6 rounded-xl border border-emerald-100 shadow-sm animate-in slide-in-from-top duration-300">
          <form onSubmit={handleAddDonation} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">টাকার পরিমাণ</label>
              <input 
                type="number" 
                required 
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full border p-2 rounded-lg" 
                placeholder="৫০০" 
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">পেমেন্ট মেথড</label>
              <select 
                value={method}
                onChange={(e) => setMethod(e.target.value)}
                className="w-full border p-2 rounded-lg"
              >
                <option value="bKash">বিকাশ (bKash)</option>
                <option value="Nagad">নগদ (Nagad)</option>
                <option value="Bank">ব্যাংক ট্রান্সফার</option>
              </select>
            </div>
            <div className="flex items-end space-x-2">
              <button type="submit" className="flex-1 bg-emerald-600 text-white py-2 rounded-lg font-bold">পাঠান</button>
              <button onClick={() => setShowAddForm(false)} className="flex-1 bg-gray-200 py-2 rounded-lg font-bold">বাতিল</button>
            </div>
          </form>
          <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
            <AlertCircle size={12} /> অ্যাডমিন ভেরিফাই করার পর এটি ব্যালেন্সে যোগ হবে
          </p>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border overflow-hidden">
        <table className="w-full text-left">
          <thead className="bg-gray-50 border-b">
            <tr>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">সদস্য</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">পরিমাণ</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">তারিখ</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">পদ্ধতি</th>
              <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">অবস্থা</th>
              {role === UserRole.ADMIN && <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase">অ্যাকশন</th>}
            </tr>
          </thead>
          <tbody className="divide-y">
            {filteredDonations.map((donation) => (
              <tr key={donation.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4">
                  <div className="font-medium">{donation.memberName}</div>
                </td>
                <td className="px-6 py-4">৳{donation.amount}</td>
                <td className="px-6 py-4 text-sm text-gray-500">{donation.date}</td>
                <td className="px-6 py-4">
                   <span className="text-xs font-medium px-2 py-1 bg-gray-100 rounded-md">{donation.paymentMethod}</span>
                </td>
                <td className="px-6 py-4">
                  <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                    donation.status === 'approved' ? 'bg-emerald-100 text-emerald-700' :
                    donation.status === 'rejected' ? 'bg-red-100 text-red-700' :
                    'bg-amber-100 text-amber-700'
                  }`}>
                    {donation.status === 'approved' ? 'অনুমোদিত' : 
                     donation.status === 'rejected' ? 'প্রত্যাখ্যাত' : 'অপেক্ষমান'}
                  </span>
                </td>
                {role === UserRole.ADMIN && (
                  <td className="px-6 py-4">
                    {donation.status === 'pending' && (
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => handleStatusUpdate(donation.id, 'approved')}
                          className="p-1.5 bg-emerald-100 text-emerald-600 rounded-md hover:bg-emerald-600 hover:text-white transition"
                          title="Approve"
                        >
                          <Check size={16} />
                        </button>
                        <button 
                          onClick={() => handleStatusUpdate(donation.id, 'rejected')}
                          className="p-1.5 bg-red-100 text-red-600 rounded-md hover:bg-red-600 hover:text-white transition"
                          title="Reject"
                        >
                          <X size={16} />
                        </button>
                      </div>
                    )}
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
        {filteredDonations.length === 0 && (
          <div className="p-8 text-center text-gray-500">কোনো তথ্য পাওয়া যায়নি।</div>
        )}
      </div>
    </div>
  );
};

export default Donations;
