import React, { useState, useEffect } from 'react';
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
import Profile from './components/Profile';
import Campaigns from './components/Campaigns';
import { LogOut, ShieldAlert } from 'lucide-react';

// Firebase Imports
import { db, auth } from './services/firebase';
import { signInAnonymously } from 'firebase/auth';
import { collection, doc, setDoc, deleteDoc, onSnapshot, getDocs } from 'firebase/firestore';

const App: React.FC = () => {
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('dayitto_users');
    return saved ? JSON.parse(saved) : initialUsers;
  });

  const [donations, setDonations] = useState<Donation[]>(() => {
    const saved = localStorage.getItem('dayitto_donations');
    return saved ? JSON.parse(saved) : initialDonations;
  });

  const [projects, setProjects] = useState<Project[]>(() => {
    const saved = localStorage.getItem('dayitto_projects');
    return saved ? JSON.parse(saved) : initialProjects;
  });

  const [notices, setNotices] = useState<Notice[]>(() => {
    const saved = localStorage.getItem('dayitto_notices');
    return saved ? JSON.parse(saved) : initialNotices;
  });

  const [campaigns, setCampaigns] = useState<any[]>(() => {
    const saved = localStorage.getItem('dayitto_campaigns');
    return saved ? JSON.parse(saved) : [];
  });

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('dayitto_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [originalAdmin, setOriginalAdmin] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isFirebaseReady, setIsFirebaseReady] = useState(false);

  // Seeding Helper
  const seedDatabase = async () => {
    try {
      const usersSnap = await getDocs(collection(db, 'users'));
      if (usersSnap.empty) {
        console.log('Seeding initial data into Firestore...');
        // Seed Users
        for (const user of initialUsers) {
          await setDoc(doc(db, 'users', user.id), user);
        }
        // Seed Projects
        for (const p of initialProjects) {
          await setDoc(doc(db, 'projects', p.id), p);
        }
        // Seed Donations
        for (const d of initialDonations) {
          await setDoc(doc(db, 'donations', d.id), d);
        }
        // Seed Notices
        for (const n of initialNotices) {
          await setDoc(doc(db, 'notices', n.id), n);
        }
        console.log('Firestore Database successfully seeded!');
      }
    } catch (err) {
      console.error('Failed to seed database:', err);
    }
  };

  // Firebase Auth & Real-Time Sync on Mount
  useEffect(() => {
    let unsubscribeUsers: () => void;
    let unsubscribeDonations: () => void;
    let unsubscribeProjects: () => void;
    let unsubscribeNotices: () => void;
    let unsubscribeCampaigns: () => void;

    signInAnonymously(auth)
      .then(async (userCredential) => {
        console.log("Firebase Auth signed in anonymously:", userCredential.user.uid);
        setIsFirebaseReady(true);

        // Seed if first run
        await seedDatabase();

        // Subscribe to Users
        unsubscribeUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
          const userList: User[] = [];
          snapshot.forEach((docSnap) => {
            userList.push(docSnap.data() as User);
          });
          if (userList.length > 0) {
            setUsers(userList);
          }
        }, (error) => {
          console.error("Error listening to users collection:", error);
        });

        // Subscribe to Donations
        unsubscribeDonations = onSnapshot(collection(db, 'donations'), (snapshot) => {
          const donationList: Donation[] = [];
          snapshot.forEach((docSnap) => {
            donationList.push(docSnap.data() as Donation);
          });
          setDonations(donationList);
        }, (error) => {
          console.error("Error listening to donations collection:", error);
        });

        // Subscribe to Projects
        unsubscribeProjects = onSnapshot(collection(db, 'projects'), (snapshot) => {
          const projectList: Project[] = [];
          snapshot.forEach((docSnap) => {
            projectList.push(docSnap.data() as Project);
          });
          setProjects(projectList);
        }, (error) => {
          console.error("Error listening to projects collection:", error);
        });

        // Subscribe to Notices
        unsubscribeNotices = onSnapshot(collection(db, 'notices'), (snapshot) => {
          const noticeList: Notice[] = [];
          snapshot.forEach((docSnap) => {
            noticeList.push(docSnap.data() as Notice);
          });
          setNotices(noticeList);
        }, (error) => {
          console.error("Error listening to notices collection:", error);
        });

        // Subscribe to Campaigns
        unsubscribeCampaigns = onSnapshot(collection(db, 'campaigns'), (snapshot) => {
          const campaignList: any[] = [];
          snapshot.forEach((docSnap) => {
            campaignList.push(docSnap.data());
          });
          setCampaigns(campaignList);
        }, (error) => {
          console.error("Error listening to campaigns collection:", error);
        });
      })
      .catch((error) => {
        console.error("Error with Firebase Auth or initialization:", error);
      });

    return () => {
      if (unsubscribeUsers) unsubscribeUsers();
      if (unsubscribeDonations) unsubscribeDonations();
      if (unsubscribeProjects) unsubscribeProjects();
      if (unsubscribeNotices) unsubscribeNotices();
      if (unsubscribeCampaigns) unsubscribeCampaigns();
    };
  }, []);

  // Sync to local storage for persistence backup
  useEffect(() => {
    localStorage.setItem('dayitto_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('dayitto_donations', JSON.stringify(donations));
  }, [donations]);

  useEffect(() => {
    localStorage.setItem('dayitto_projects', JSON.stringify(projects));
  }, [projects]);

  useEffect(() => {
    localStorage.setItem('dayitto_notices', JSON.stringify(notices));
  }, [notices]);

  useEffect(() => {
    localStorage.setItem('dayitto_campaigns', JSON.stringify(campaigns));
  }, [campaigns]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('dayitto_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('dayitto_current_user');
    }
  }, [currentUser]);

  // Sync state mutations directly to Firestore (with local state updating optimistically)
  const syncUsers = async (value: React.SetStateAction<User[]>) => {
    let nextState: User[];
    if (typeof value === 'function') {
      nextState = (value as Function)(users);
    } else {
      nextState = value;
    }
    setUsers(nextState);

    try {
      for (const item of nextState) {
        const existingItem = users.find(u => u.id === item.id);
        if (!existingItem || JSON.stringify(existingItem) !== JSON.stringify(item)) {
          await setDoc(doc(db, 'users', item.id), item);
        }
      }
      for (const item of users) {
        if (!nextState.find(u => u.id === item.id)) {
          await deleteDoc(doc(db, 'users', item.id));
        }
      }
    } catch (e) {
      console.error("Firestore sync users error: ", e);
    }
  };

  const syncDonations = async (value: React.SetStateAction<Donation[]>) => {
    let nextState: Donation[];
    if (typeof value === 'function') {
      nextState = (value as Function)(donations);
    } else {
      nextState = value;
    }
    setDonations(nextState);

    try {
      for (const item of nextState) {
        const existingItem = donations.find(d => d.id === item.id);
        if (!existingItem || JSON.stringify(existingItem) !== JSON.stringify(item)) {
          await setDoc(doc(db, 'donations', item.id), item);
        }
      }
      for (const item of donations) {
        if (!nextState.find(d => d.id === item.id)) {
          await deleteDoc(doc(db, 'donations', item.id));
        }
      }
    } catch (e) {
      console.error("Firestore sync donations error: ", e);
    }
  };

  const syncProjects = async (value: React.SetStateAction<Project[]>) => {
    let nextState: Project[];
    if (typeof value === 'function') {
      nextState = (value as Function)(projects);
    } else {
      nextState = value;
    }
    setProjects(nextState);

    try {
      for (const item of nextState) {
        const existingItem = projects.find(p => p.id === item.id);
        if (!existingItem || JSON.stringify(existingItem) !== JSON.stringify(item)) {
          await setDoc(doc(db, 'projects', item.id), item);
        }
      }
      for (const item of projects) {
        if (!nextState.find(p => p.id === item.id)) {
          await deleteDoc(doc(db, 'projects', item.id));
        }
      }
    } catch (e) {
      console.error("Firestore sync projects error: ", e);
    }
  };

  const syncNotices = async (value: React.SetStateAction<Notice[]>) => {
    let nextState: Notice[];
    if (typeof value === 'function') {
      nextState = (value as Function)(notices);
    } else {
      nextState = value;
    }
    setNotices(nextState);

    try {
      for (const item of nextState) {
        const existingItem = notices.find(n => n.id === item.id);
        if (!existingItem || JSON.stringify(existingItem) !== JSON.stringify(item)) {
          await setDoc(doc(db, 'notices', item.id), item);
        }
      }
      for (const item of notices) {
        if (!nextState.find(n => n.id === item.id)) {
          await deleteDoc(doc(db, 'notices', item.id));
        }
      }
    } catch (e) {
      console.error("Firestore sync notices error: ", e);
    }
  };

  const syncCampaigns = async (value: React.SetStateAction<any[]>) => {
    let nextState: any[];
    if (typeof value === 'function') {
      nextState = (value as Function)(campaigns);
    } else {
      nextState = value;
    }
    setCampaigns(nextState);

    try {
      for (const item of nextState) {
        const existingItem = campaigns.find(c => c.id === item.id);
        if (!existingItem || JSON.stringify(existingItem) !== JSON.stringify(item)) {
          await setDoc(doc(db, 'campaigns', item.id), item);
        }
      }
      for (const item of campaigns) {
        if (!nextState.find(c => c.id === item.id)) {
          await deleteDoc(doc(db, 'campaigns', item.id));
        }
      }
    } catch (e) {
      console.error("Firestore sync campaigns error: ", e);
    }
  };

  const handleLogin = (mobile: string, pass: string) => {
    const user = users.find(u => u.mobile === mobile && u.password === pass);
    if (user) {
      setCurrentUser(user);
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setOriginalAdmin(null);
    localStorage.removeItem('dayitto_current_user');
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

  const effectiveRole = currentUser.role;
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

      <main className="flex-1 overflow-y-auto scroll-smooth flex flex-col relative">
        {isImpersonating && (
          <div className="bg-amber-600 text-white px-6 py-3 flex items-center justify-between shadow-lg sticky top-0 z-50 animate-in slide-in-from-top duration-500">
            <div className="flex items-center gap-3">
              <ShieldAlert size={20} className="animate-pulse" />
              <div className="text-sm font-bold tracking-tight">
                সদস্য <span className="underline decoration-2 underline-offset-4 decoration-amber-200">"{currentUser.name}"</span> মোডে আছেন
              </div>
            </div>
            <button onClick={stopImpersonating} className="bg-white text-amber-700 px-4 py-1.5 rounded-lg font-black text-xs hover:bg-amber-50 transition-all flex items-center gap-2">
              <LogOut size={14} /> এডমিন মোড
            </button>
          </div>
        )}

        <div className="p-4 md:p-10 max-w-7xl mx-auto w-full">
          {!isFirebaseReady && (
            <div className="mb-6 bg-blue-50 text-blue-700 px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping"></span>
              ফায়ারবেস ডাটাবেজের সাথে সংযোগ স্থাপন করা হচ্ছে...
            </div>
          )}

          <div className="animate-in fade-in slide-in-from-right-4 duration-500">
            {activeTab === 'dashboard' && (
              <Dashboard donations={donations} users={users} projects={projects} role={effectiveRole} />
            )}
            {activeTab === 'profile' && (
              <Profile currentUser={currentUser} setCurrentUser={setCurrentUser} users={users} setUsers={syncUsers} donations={donations} />
            )}
            {activeTab === 'members' && (
              <Members users={users} setUsers={syncUsers} donations={donations} role={effectiveRole} currentUserId={originalAdmin ? originalAdmin.id : currentUser.id} onImpersonate={handleImpersonate} />
            )}
            {activeTab === 'donations' && (
              <Donations donations={donations} setDonations={syncDonations} role={effectiveRole} userId={currentUser.id} currentUser={currentUser} />
            )}
            {activeTab === 'projects' && (
              <Projects projects={projects} setProjects={syncProjects} role={effectiveRole} />
            )}
            {activeTab === 'accounts' && (
              <Accounts donations={donations} projects={projects} role={effectiveRole} />
            )}
            {activeTab === 'notices' && (
              <Notices notices={notices} setNotices={syncNotices} role={effectiveRole} />
            )}
            {activeTab === 'campaigns' && (
              <Campaigns campaigns={campaigns} setCampaigns={syncCampaigns} role={effectiveRole} donations={donations} setDonations={syncDonations} currentUser={currentUser} />
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default App;
