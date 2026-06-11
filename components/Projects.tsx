
import React, { useState, useMemo } from 'react';
import { Project, UserRole } from '../types';
import { Briefcase, Plus, Edit2, X, Save, FileText, CheckCircle2, Sparkles, Receipt, Calculator } from 'lucide-react';

interface ProjectsProps {
  projects: Project[];
  setProjects: React.Dispatch<React.SetStateAction<Project[]>>;
  role: UserRole;
}

const Projects: React.FC<ProjectsProps> = ({ projects, setProjects, role }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingProj, setEditingProj] = useState<Project | null>(null);
  const [formData, setFormData] = useState({ 
    title: '', 
    spent: '', 
    description: '', 
    status: 'completed' as 'ongoing' | 'completed' 
  });

  const sortedProjects = useMemo(() => {
    return [...projects].sort((a, b) => new Date(b.date || '').getTime() - new Date(a.date || '').getTime());
  }, [projects]);

  const handleOpenForm = (project: Project | null = null) => {
    if (project) {
      setEditingProj(project);
      setFormData({ 
        title: project.title, 
        spent: project.spent.toString(), 
        description: project.description,
        status: project.status
      });
    } else {
      setEditingProj(null);
      setFormData({ title: '', spent: '', description: '', status: 'completed' });
    }
    setShowForm(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const projectData: Project = {
      id: editingProj ? editingProj.id : Math.random().toString(36).substr(2, 9),
      title: formData.title,
      description: formData.description,
      spent: parseInt(formData.spent) || 0,
      date: editingProj ? editingProj.date : new Date().toISOString().split('T')[0],
      status: 'completed'
    };

    if (editingProj) {
      setProjects(projects.map(p => p.id === editingProj.id ? projectData : p));
      alert('প্রজেক্টের তথ্য সফলভাবে সংশোধন করা হয়েছে।');
    } else {
      setProjects([projectData, ...projects]);
      alert('নতুন প্রজেক্টের তথ্য সংরক্ষিত হয়েছে।');
    }
    setShowForm(false);
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-700 pb-10">
       <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
         <div>
            <h1 className="text-2xl font-bold text-gray-800 tracking-tight flex items-center gap-3">
              <Briefcase className="text-emerald-600" size={28} /> প্রজেক্ট ও কার্যক্রম
            </h1>
            <p className="text-sm text-gray-500 font-medium tracking-tight">ভুল হলে যেকোনো সময় প্রজেক্টের তথ্য সংশোধন করতে পারবেন</p>
         </div>
         {role === UserRole.ADMIN && (
            <button 
              onClick={() => handleOpenForm()}
              className="bg-emerald-600 text-white px-7 py-3.5 rounded-2xl flex items-center gap-2 hover:bg-emerald-700 hover:-translate-y-1 transition-all shadow-lg shadow-emerald-200 font-bold text-sm"
            >
              <Plus size={20} /> নতুন প্রজেক্ট
            </button>
         )}
      </div>

      {showForm && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in duration-300">
           <div className="bg-white p-0 rounded-[2.5rem] border border-gray-100 shadow-2xl animate-in zoom-in duration-300 w-full max-w-md relative overflow-hidden">
             
             {/* Header Section - Symmetrical with Surplus modal */}
             <div className="bg-emerald-50 px-6 py-4 border-b border-emerald-100 flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-emerald-600 text-white rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-200">
                    <FileText size={20} />
                  </div>
                  <div>
                    <h2 className="text-md font-black text-gray-800 tracking-tight leading-none">
                      {editingProj ? 'সংশোধন' : 'নতুন প্রজেক্ট'}
                    </h2>
                    <p className="text-[10px] text-emerald-700 font-bold uppercase tracking-widest mt-1">প্রজেক্ট ইনপুট</p>
                  </div>
                </div>
                <button type="button" onClick={() => setShowForm(false)} className="p-2 text-gray-400 hover:text-red-500 transition-all hover:bg-red-50 rounded-xl">
                  <X size={24} />
                </button>
             </div>

             <div className="p-6 space-y-5">
               <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase px-1 tracking-widest">প্রজেক্টের নাম</label>
                    <input 
                      required 
                      placeholder="যেমন: শীতবস্ত্র বিতরণ ২০২৪" 
                      value={formData.title} 
                      onChange={e => setFormData({...formData, title: e.target.value})} 
                      className="w-full bg-gray-50 border border-gray-100 px-4 py-3 rounded-xl font-bold text-gray-800 outline-none focus:bg-white focus:border-emerald-500 transition-all text-sm" 
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-emerald-600 uppercase px-1 tracking-tight">প্রজেক্ট ব্যয়</label>
                      <div className="relative">
                         <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-600 font-bold text-lg">৳</span>
                         <input 
                           required 
                           type="number" 
                           placeholder="0" 
                           value={formData.spent} 
                           onChange={e => setFormData({...formData, spent: e.target.value})} 
                           className="w-full bg-emerald-50 border border-emerald-100 pl-8 pr-3 py-3 rounded-xl font-black text-emerald-800 outline-none focus:bg-white focus:border-emerald-500 transition-all text-base shadow-sm" 
                         />
                      </div>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase px-1 tracking-tight">অবস্থা</label>
                      <div className="w-full bg-gray-50 border border-gray-100 px-4 py-3.5 rounded-xl font-bold text-emerald-600 flex items-center gap-2 text-xs shadow-sm">
                        <CheckCircle2 size={16} /> সম্পন্ন
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-gray-400 uppercase px-1 tracking-widest">প্রজেক্ট বর্ণনা</label>
                    <textarea 
                      required 
                      placeholder="বিস্তারিত বর্ণনা দিন..." 
                      value={formData.description} 
                      onChange={e => setFormData({...formData, description: e.target.value})} 
                      className="w-full bg-gray-50 border border-gray-100 px-4 py-3 rounded-xl focus:bg-white focus:border-emerald-500 outline-none transition-all font-semibold text-gray-700 h-24 resize-none text-xs"
                    ></textarea>
                  </div>

                  <button 
                    type="submit" 
                    className="w-full py-5 bg-emerald-600 text-white rounded-2xl font-black shadow-xl hover:bg-emerald-700 transition-all flex items-center justify-center gap-3 text-base group active:scale-95"
                  >
                    <Save size={24} className="group-hover:scale-110 transition-transform" />
                    {editingProj ? 'সংশোধন নিশ্চিত করুন' : 'প্রজেক্ট নিশ্চিত করুন'}
                  </button>
               </form>
             </div>
           </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {sortedProjects.map(proj => (
          <div key={proj.id} className="bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden flex flex-col group hover:shadow-xl transition-all duration-500 hover:-translate-y-2 relative">
            <div className="h-1.5 w-full bg-emerald-500"></div>
            <div className="p-8 flex-1 flex flex-col">
              <div className="flex justify-between items-start mb-6">
                <div className="p-4 rounded-2xl bg-emerald-50 text-emerald-600 shadow-sm border border-emerald-100">
                  <Briefcase size={28} />
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="text-[10px] font-bold px-4 py-1.5 rounded-full bg-emerald-600 text-white shadow-md shadow-emerald-100">
                    সম্পন্ন
                  </span>
                  <span className="text-[10px] text-gray-400 font-semibold mt-1">{proj.date}</span>
                </div>
              </div>

              <div className="flex-1">
                <h3 className="text-xl font-bold text-gray-800 mb-4 tracking-tight group-hover:text-emerald-700 transition-colors leading-tight">{proj.title}</h3>
                <p className="text-gray-500 text-sm font-medium line-clamp-4 leading-relaxed mb-6">{proj.description}</p>
              </div>
              
              <div className="mt-auto pt-6 border-t border-gray-50">
                <div className="flex justify-between items-end">
                   <div>
                     <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mb-1">প্রজেক্ট ব্যয়</p>
                     <p className="text-3xl font-bold text-gray-800 tracking-tighter">৳{proj.spent.toLocaleString()}</p>
                   </div>
                   {role === UserRole.ADMIN && (
                      <button 
                        onClick={() => handleOpenForm(proj)} 
                        className="flex items-center gap-2 px-4 py-3 text-emerald-600 bg-emerald-50 hover:bg-emerald-100 rounded-2xl transition-all border border-emerald-100 font-bold text-xs"
                        title="তথ্য সংশোধন করুন"
                      >
                        <Edit2 size={16} /> সংশোধন
                      </button>
                   )}
                </div>
              </div>
            </div>
          </div>
        ))}
        {sortedProjects.length === 0 && (
           <div className="col-span-full py-32 text-center bg-white rounded-[3rem] border-2 border-dashed border-gray-100 flex flex-col items-center">
             <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6 text-gray-200">
               <Briefcase size={40} />
             </div>
             <p className="text-gray-400 font-bold text-lg tracking-tight">এখনো কোনো প্রজেক্ট রেকর্ড করা হয়নি।</p>
             <p className="text-gray-300 text-sm font-semibold mt-2">নতুন প্রজেক্ট শুরু করতে ওপরের বাটনে ক্লিক করুন</p>
           </div>
        )}
      </div>
    </div>
  );
};

export default Projects;
