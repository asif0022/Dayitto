
import React, { useState } from 'react';
import { Project, UserRole } from '../types';
import { Target, Layers, Plus } from 'lucide-react';

interface ProjectsProps {
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  role: UserRole;
}

const Projects: React.FC<ProjectsProps> = ({ projects, setProjects, role }) => {
  const [showAdd, setShowAdd] = useState(false);
  const [newProj, setNewProj] = useState({ title: '', budget: '', description: '' });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const project: Project = {
      id: Math.random().toString(36).substr(2, 9),
      title: newProj.title,
      description: newProj.description,
      budget: parseInt(newProj.budget),
      spent: 0,
      status: 'ongoing'
    };
    setProjects([project, ...projects]);
    setShowAdd(false);
    setNewProj({ title: '', budget: '', description: '' });
  };

  return (
    <div className="space-y-6">
       <div className="flex justify-between items-center">
         <h1 className="text-2xl font-bold text-gray-800">প্রজেক্ট ও ক্যাম্পেইন</h1>
         {role === UserRole.ADMIN && (
            <button 
              onClick={() => setShowAdd(!showAdd)}
              className="bg-emerald-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-emerald-700 transition shadow-sm"
            >
              <Plus size={18} /> নতুন প্রজেক্ট শুরু করুন
            </button>
         )}
      </div>

      {showAdd && (
        <div className="bg-white p-6 rounded-xl border-2 border-emerald-100 shadow-md animate-in slide-in-from-top duration-300">
           <form onSubmit={handleAdd} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input 
                  required 
                  placeholder="প্রজেক্টের নাম" 
                  value={newProj.title}
                  onChange={e => setNewProj({...newProj, title: e.target.value})}
                  className="border p-3 rounded-lg w-full" 
                />
                <input 
                  required 
                  type="number"
                  placeholder="বাজেট (৳)" 
                  value={newProj.budget}
                  onChange={e => setNewProj({...newProj, budget: e.target.value})}
                  className="border p-3 rounded-lg w-full" 
                />
              </div>
              <textarea 
                placeholder="প্রজেক্টের বর্ণনা..." 
                className="w-full border p-3 rounded-lg h-24"
                value={newProj.description}
                onChange={e => setNewProj({...newProj, description: e.target.value})}
              ></textarea>
              <div className="flex justify-end gap-2">
                <button type="submit" className="bg-emerald-600 text-white px-8 py-2 rounded-lg font-bold">তৈরি করুন</button>
                <button type="button" onClick={() => setShowAdd(false)} className="bg-gray-100 px-8 py-2 rounded-lg">বাতিল</button>
              </div>
           </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {projects.map(proj => (
          <div key={proj.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden flex flex-col">
            <div className={`h-2 w-full ${proj.status === 'ongoing' ? 'bg-blue-500' : 'bg-emerald-500'}`}></div>
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-4">
                <div className="bg-emerald-50 text-emerald-700 p-3 rounded-xl">
                  <Target size={24} />
                </div>
                <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md ${proj.status === 'ongoing' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'}`}>
                  {proj.status === 'ongoing' ? 'চলমান' : 'সম্পন্ন'}
                </span>
              </div>
              <h3 className="text-xl font-bold text-gray-800 mb-2">{proj.title}</h3>
              <p className="text-gray-500 text-sm line-clamp-2 mb-6">{proj.description}</p>
              
              <div className="mt-auto space-y-4">
                <div className="flex justify-between items-end">
                   <div>
                     <p className="text-xs text-gray-400">মোট বাজেট</p>
                     <p className="text-lg font-bold text-gray-700">৳ {proj.budget.toLocaleString()}</p>
                   </div>
                   <div className="text-right">
                     <p className="text-xs text-gray-400">ব্যয় হয়েছে</p>
                     <p className={`text-lg font-bold ${proj.spent > proj.budget ? 'text-red-600' : 'text-emerald-600'}`}>৳ {proj.spent.toLocaleString()}</p>
                   </div>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                   <div 
                    className={`h-full transition-all duration-500 ${proj.spent > proj.budget ? 'bg-red-500' : 'bg-emerald-500'}`}
                    style={{ width: `${Math.min((proj.spent / proj.budget) * 100, 100)}%` }}
                   ></div>
                </div>
                <button className="w-full py-2 bg-gray-50 hover:bg-emerald-50 text-gray-600 hover:text-emerald-700 font-bold rounded-lg transition border border-gray-100">
                  বিস্তারিত দেখুন
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Projects;
