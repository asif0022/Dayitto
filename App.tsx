
import React, { useState, useEffect, useMemo } from 'react';
import { User, UserRole, Donation, Project, Notice } from './types';
import { initialUsers, initialDonations, initialProjects, initialNotices } from './services/mockData';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Members from './components/Members';
import Donations from './components/Donations';
import Projects from './components/Projects';
import Accounts from './components/Accounts';
import Notices from './components/Notices';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(initialUsers);
  const [donations, setDonations] = useState<Donation[]>(initialDonations);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [notices, setNotices] = useState<Notice[]>(initialNotices);
  const [activeTab, setActiveTab] = useState<string>('dashboard');

  // Persistence logic (simple localStorage)
  useEffect(() => {
    const savedUser = localStorage.getItem('dayitto_user');
    if (savedUser) {
      setCurrentUser(JSON.parse(savedUser));
    }
  }, []);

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
    localStorage.removeItem('dayitto_user');
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Sidebar - Persistent Navigation */}
      <Sidebar 
        role={currentUser.role} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={handleLogout}
        userName={currentUser.name}
      />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="max-w-7xl mx-auto">
          {activeTab === 'dashboard' && (
            <Dashboard 
              donations={donations} 
              users={users} 
              projects={projects} 
              role={currentUser.role} 
            />
          )}
          {activeTab === 'members' && currentUser.role === UserRole.ADMIN && (
            <Members users={users} setUsers={setUsers} />
          )}
          {activeTab === 'donations' && (
            <Donations 
              donations={donations} 
              setDonations={setDonations} 
              role={currentUser.role} 
              userId={currentUser.id}
            />
          )}
          {activeTab === 'projects' && (
            <Projects projects={projects} setProjects={setProjects} role={currentUser.role} />
          )}
          {activeTab === 'accounts' && (
            <Accounts donations={donations} projects={projects} />
          )}
          {activeTab === 'notices' && (
            <Notices notices={notices} setNotices={setNotices} role={currentUser.role} />
          )}
        </div>
      </main>
    </div>
  );
};

export default App;
