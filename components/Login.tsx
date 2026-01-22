
import React, { useState } from 'react';
import { Lock, Smartphone, ShieldCheck } from 'lucide-react';
import { APP_NAME } from '../constants';

interface LoginProps {
  onLogin: (mobile: string, pass: string) => boolean;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mobile || !password) {
      setError('মোবাইল নম্বর এবং পাসওয়ার্ড দিন');
      return;
    }
    const success = onLogin(mobile, password);
    if (!success) {
      setError('ভুল মোবাইল নম্বর অথবা পাসওয়ার্ড');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-2xl overflow-hidden">
        <div className="bg-emerald-700 p-8 text-white text-center">
          <div className="inline-block p-3 bg-white rounded-full text-emerald-700 mb-4">
            <ShieldCheck size={40} />
          </div>
          <h2 className="text-3xl font-bold">{APP_NAME}</h2>
          <p className="mt-2 text-emerald-100">সদস্য লগইন প্যানেল</p>
        </div>
        
        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center font-medium border border-red-100">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">মোবাইল নম্বর</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                <Smartphone size={18} />
              </span>
              <input
                type="text"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                placeholder="017xxxxxxxx"
                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition duration-200"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">পাসওয়ার্ড</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                <Lock size={18} />
              </span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="********"
                className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition duration-200"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full bg-emerald-600 text-white py-3 px-4 rounded-lg font-bold hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500 transition duration-200 shadow-lg"
          >
            প্রবেশ করুন
          </button>

          <p className="text-center text-xs text-gray-400 mt-6 uppercase tracking-widest">
            © দায়িত্ব ফাউন্ডেশন - ২০২৪
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
