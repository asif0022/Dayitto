
import React, { useState, useEffect } from 'react';
import { User, UserRole, Donation, Project, Notice, Campaign } from './types';
import { initialUsers, initialDonations, initialProjects, initialNotices } from './services/mockData';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Members from './components/Members';
import Donations from './components/Donations';
import Projects from './components/Projects';
import Campaigns from './components/Campaigns';
import Accounts from './components/Accounts';
import Notices from './components/Notices';
import Profile from './components/Profile';
import { LogOut, ShieldAlert } from 'lucide-react';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [originalAdmin, setOriginalAdmin] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [donations, setDonations] = useState<Donation[]>(initialDonations);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [notices, setNotices] = useState<Notice[]>(initialNotices);
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  useEffect(() => {
    const savedUser = localStorage.getItem('dayitto_user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      const latestUser = users.find(u => u.id === parsedUser.id);
      setCurrentUser(latestUser || parsedUser);
    }
  }, [users]);

  const handleLogin = (mobile: string, pass: string) => {
    const user = users.find(u => u.mobile === mobile && u.password === pass);
    if (user) {
      setCurrentUser(user);
      localStorage.setItem('dayitto_user', JSON.stringify(user));
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setOriginalAdmin(null);
    localStorage.removeItem('dayitto_user');
  };

  const handleImpersonate = (user: User) => {
    if (currentUser?.role === UserRole.ADMIN) {
      setOriginalAdmin(currentUser);
      setCurrentUser(user);
      setActiveTab('dashboard');
    }
  };

  const stopImpersonating = () => {
    if (originalAdmin) {
      setCurrentUser(originalAdmin);
      setOriginalAdmin(null);
      setActiveTab('members');
    }
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  // Determine the effective role for UI permissions
  // Even if an admin is impersonating, we use the member's identity for calculations
  // but keep the tab list relevant to the member profile.
  const isImpersonating = !!originalAdmin;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar 
        role={currentUser.role} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={handleLogout}
        userName={currentUser.name}
      />

      <main className="flex-1 overflow-y-auto scroll-smooth flex flex-col">
        {isImpersonating && (
          <div className="bg-amber-600 text-white px-6 py-3 flex items-center justify-between shadow-lg sticky top-0 z-50 animate-in slide-in-from-top duration-500">
            <div className="flex items-center gap-3">
              <ShieldAlert size={20} className="animate-pulse" />
              <div className="text-sm font-bold tracking-tight">
                আপনি বর্তমানে সদস্য <span className="underline decoration-2 underline-offset-4 decoration-amber-200">"{currentUser.name}"</span> হিসেবে লগইন অবস্থায় আছেন।
              </div>
            </div>
            <button 
              onClick={stopImpersonating}
              className="bg-white text-amber-700 px-4 py-1.5 rounded-lg font-black text-xs hover:bg-amber-50 transition-all flex items-center gap-2"
            >
              <LogOut size={14} /> এডমিন মোডে ফিরে যান
            </button>
          </div>
        )}

        <div className="p-4 md:p-10 max-w-7xl mx-auto w-full">
          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            {activeTab === 'dashboard' && (
              <Dashboard 
                donations={donations} 
                users={users} 
                projects={projects} 
                role={currentUser.role} 
              />
            )}
            {activeTab === 'profile' && (
              <Profile 
                currentUser={currentUser} 
                setCurrentUser={setCurrentUser}
                users={users}
                setUsers={setUsers}
                donations={donations}
              />
            )}
            {activeTab === 'members' && (
              <Members 
                users={users} 
                setUsers={setUsers} 
                donations={donations} 
                role={isImpersonating ? UserRole.ADMIN : currentUser.role}
                onImpersonate={handleImpersonate}
              />
            )}
            {activeTab === 'donations' && (
              <Donations 
                donations={donations} 
                setDonations={setDonations} 
                role={currentUser.role} 
                userId={currentUser.id}
                currentUser={currentUser}
              />
            )}
            {activeTab === 'campaigns' && (
              <Campaigns 
                campaigns={campaigns} 
                setCampaigns={setCampaigns} 
                role={currentUser.role} 
                donations={donations}
                setDonations={setDonations}
                currentUser={currentUser}
              />
            )}
            {activeTab === 'projects' && (
              <Projects projects={projects} setProjects={setProjects} role={currentUser.role} />
            )}
            {activeTab === 'accounts' && (
              <Accounts donations={donations} projects={projects} campaigns={campaigns} />
            )}
            {activeTab === 'notices' && (
              <Notices notices={notices} setNotices={setNotices} role={currentUser.role} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
