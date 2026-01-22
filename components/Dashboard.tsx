
import React from 'react';
import { User, Donation, Project, UserRole } from '../types';
import { BANGLA_LABELS } from '../constants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, Users, Package, Wallet } from 'lucide-react';

interface DashboardProps {
  donations: Donation[];
  users: User[];
  projects: Project[];
  role: UserRole;
}

const Dashboard: React.FC<DashboardProps> = ({ donations, users, projects, role }) => {
  const totalFund = donations
    .filter(d => d.status === 'approved')
    .reduce((sum, d) => sum + d.amount, 0);
  
  const totalSpent = projects.reduce((sum, p) => sum + p.spent, 0);
  const netBalance = totalFund - totalSpent;

  const monthlyData = [
    { month: 'জানুয়ারি', amount: 4000 },
    { month: 'ফেব্রুয়ারি', amount: 3000 },
    { month: 'মার্চ', amount: 5000 },
    { month: 'এপ্রিল', amount: 4500 },
    { month: 'মে', amount: totalFund / 10 }, // Just mock scaling
  ];

  const StatCard = ({ title, value, icon: Icon, color }: any) => (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex items-center space-x-4">
      <div className={`p-4 rounded-lg ${color}`}>
        <Icon size={24} className="text-white" />
      </div>
      <div>
        <p className="text-sm text-gray-500 font-medium">{title}</p>
        <p className="text-2xl font-bold text-gray-800">৳ {value.toLocaleString()}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">{BANGLA_LABELS.dashboard}</h1>
          <p className="text-gray-500">স্বাগতম, দায়িত্ব ফাউন্ডেশনের ড্যাশবোর্ডে</p>
        </div>
        <div className="text-right text-xs text-gray-400 uppercase tracking-wider">
          আজকের তারিখ: {new Date().toLocaleDateString('bn-BD')}
        </div>
      </header>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="মোট সংগৃহীত তহবিল" value={totalFund} icon={TrendingUp} color="bg-emerald-500" />
        <StatCard title="বর্তমান ব্যালেন্স" value={netBalance} icon={Wallet} color="bg-blue-500" />
        <StatCard title="মোট খরচ" value={totalSpent} icon={Package} color="bg-red-500" />
        <StatCard title="মোট সদস্য" value={users.length} icon={Users} color="bg-amber-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Donation Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
            <TrendingUp size={20} className="text-emerald-600" />
            মাসিক অনুদান প্রবাহ
          </h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="month" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  cursor={{ fill: '#f3f4f6' }}
                />
                <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                  {monthlyData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index === monthlyData.length - 1 ? '#059669' : '#10b981'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Project List / Recent */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold mb-4">চলমান প্রজেক্টসমূহ</h3>
          <div className="space-y-4">
            {projects.map(project => (
              <div key={project.id} className="p-4 rounded-lg bg-gray-50 border border-gray-100">
                <div className="flex justify-between items-start mb-2">
                  <h4 className="font-semibold text-gray-800">{project.title}</h4>
                  <span className={`text-[10px] px-2 py-0.5 rounded-full ${project.status === 'ongoing' ? 'bg-blue-100 text-blue-600' : 'bg-emerald-100 text-emerald-600'}`}>
                    {project.status === 'ongoing' ? 'চলমান' : 'সম্পন্ন'}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                  <div 
                    className="bg-emerald-500 h-2 rounded-full" 
                    style={{ width: `${Math.min((project.spent / project.budget) * 100, 100)}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>খরচ: ৳{project.spent}</span>
                  <span>বাজেট: ৳{project.budget}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
