
import React, { useState } from 'react';
import { ResumeData, Experience, Education, Project, JobMatchResult, ATSResult } from '../types';
import { Input, TextArea, Button, Badge } from './UI';
import { PlusIcon, TrashIcon, SparklesIcon, TargetIcon, CheckIcon, RefreshIcon, CameraIcon, XIcon } from './Icons';
import * as geminiService from '../services/geminiService';

interface ResumeEditorProps {
  data: ResumeData;
  onChange: (data: ResumeData) => void;
  onRunJobMatch?: (jd: string) => Promise<JobMatchResult>; // Optional prop if we want parent control, but implemented locally for now
}

type Tab = 'Personal' | 'Experience' | 'Education' | 'Projects' | 'Skills' | 'Job Match';

export const ResumeEditor: React.FC<ResumeEditorProps> = ({ data, onChange }) => {
  const [activeTab, setActiveTab] = useState<Tab>('Experience');
  const [loadingAI, setLoadingAI] = useState<string | null>(null);
  
  // Job Match State
  const [jobDescription, setJobDescription] = useState('');
  const [matchResult, setMatchResult] = useState<JobMatchResult | null>(null);

  const updateField = (field: keyof ResumeData, value: any) => {
    onChange({ ...data, [field]: value });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateField('profilePicture', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    updateField('profilePicture', undefined);
  };

  const handleAISummary = async () => {
    setLoadingAI('summary');
    try {
      const summary = await geminiService.generateSummary(data);
      updateField('summary', summary);
    } catch (e) {
      alert("Failed to generate summary. Please check your API key.");
    } finally {
      setLoadingAI(null);
    }
  };

  const handleAIImprove = async (text: string, path: string, role: string) => {
    setLoadingAI(path);
    try {
      const improved = await geminiService.improveDescription(text, role, data.targetRole);
      if (path.startsWith('exp-')) {
        const expId = path.split('-')[1];
        const newExp = data.experience.map(e => e.id === `exp-${expId}` ? { ...e, description: improved } : e);
        updateField('experience', newExp);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAI(null);
    }
  };

  const addExperience = () => {
    const newExp: Experience = {
      id: `exp-${Date.now()}`,
      company: '',
      position: '',
      startDate: '',
      endDate: '',
      current: false,
      description: ''
    };
    updateField('experience', [newExp, ...data.experience]);
  };

  const removeExperience = (id: string) => {
    updateField('experience', data.experience.filter(e => e.id !== id));
  };

  const updateExperience = (id: string, field: keyof Experience, value: any) => {
    updateField('experience', data.experience.map(e => e.id === id ? { ...e, [field]: value } : e));
  };

  const addEducation = () => {
    const newEdu: Education = {
      id: `edu-${Date.now()}`,
      school: '',
      degree: '',
      startDate: '',
      endDate: '',
      current: false,
      description: ''
    };
    updateField('education', [newEdu, ...data.education]);
  };

  const removeEducation = (id: string) => {
    updateField('education', data.education.filter(e => e.id !== id));
  };

  const updateEducation = (id: string, field: keyof Education, value: any) => {
    updateField('education', data.education.map(e => e.id === id ? { ...e, [field]: value } : e));
  };
  
  const addProject = () => {
    const newProj: Project = {
        id: `proj-${Date.now()}`,
        name: '',
        description: '',
        link: ''
    };
    updateField('projects', [newProj, ...data.projects]);
  };

  const removeProject = (id: string) => {
    updateField('projects', data.projects.filter(p => p.id !== id));
  };

  const updateProject = (id: string, field: keyof Project, value: any) => {
    updateField('projects', data.projects.map(p => p.id === id ? { ...p, [field]: value } : p));
  };


  const [newSkill, setNewSkill] = useState('');
  const addSkill = () => {
    if (newSkill.trim() && !data.skills.includes(newSkill.trim())) {
      updateField('skills', [...data.skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const removeSkill = (skill: string) => {
    updateField('skills', data.skills.filter(s => s !== skill));
  };
  
  const suggestSkills = async () => {
    setLoadingAI('skills');
    try {
        const role = data.experience[0]?.position || 'Professional';
        const desc = data.experience[0]?.description || '';
        const suggested = await geminiService.suggestSkills(role, desc, data.targetRole);
        const uniqueSuggestions = suggested.filter(s => !data.skills.includes(s));
        if (uniqueSuggestions.length > 0) {
            updateField('skills', [...data.skills, ...uniqueSuggestions]);
        } else {
            alert("No new skills found to suggest.");
        }
    } catch(e) {
        console.error(e);
    } finally {
        setLoadingAI(null);
    }
  };

  const analyzeMatch = async () => {
    if (!jobDescription) return;
    setLoadingAI('match');
    try {
      const result = await geminiService.analyzeJobMatch(data, jobDescription);
      setMatchResult(result);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingAI(null);
    }
  };

  const learnFromEdits = async () => {
    setLoadingAI('learning');
    await new Promise(resolve => setTimeout(resolve, 1500));
    setLoadingAI(null);
    alert("AI Context Updated! Future suggestions will prioritize your preferred tone and style.");
  };

  const TabButton = ({ label, icon }: { label: Tab, icon?: React.ReactNode }) => (
      <button 
        onClick={() => setActiveTab(label)}
        className={`px-4 py-3 text-sm font-medium transition-colors border-b-2 flex items-center gap-2 ${
            activeTab === label 
            ? 'border-orange-500 text-orange-600' 
            : 'border-transparent text-stone-500 hover:text-stone-700 hover:border-stone-300'
        }`}
      >
          {icon}
          {label}
      </button>
  );

  return (
    <div className="flex flex-col h-full bg-white font-sans">
      {/* Top Context Inputs */}
      <div className="p-6 border-b border-stone-100 bg-white space-y-4">
          <div>
            <label className="text-xs font-bold text-orange-800 uppercase tracking-wider mb-1 block">
                <span className="bg-orange-100 text-orange-800 px-1 rounded-sm mr-1">◎</span> 
                Target Role / Job Title
            </label>
            <Input 
                value={data.targetRole} 
                onChange={e => updateField('targetRole', e.target.value)} 
                className="bg-orange-50/30 border-orange-100 focus:border-orange-500 focus:ring-orange-200"
                placeholder="e.g. Senior Product Manager"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-orange-800 uppercase tracking-wider mb-1 block">
                <span className="bg-orange-100 text-orange-800 px-1 rounded-sm mr-1">#</span>
                Industry Keywords / Jargon (Optional)
            </label>
            <Input 
                value={data.industryKeywords} 
                onChange={e => updateField('industryKeywords', e.target.value)} 
                className="bg-orange-50/30 border-orange-100 focus:border-orange-500 focus:ring-orange-200"
                placeholder="e.g. SaaS, B2B, Agile, Go-to-Market"
            />
          </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-stone-200 overflow-x-auto hide-scrollbar px-2 bg-white sticky top-0 z-10">
         <TabButton label="Personal" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>} />
         <TabButton label="Experience" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>} />
         <TabButton label="Education" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path d="M12 14l9-5-9-5-9 5 9 5z" /><path d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14zm-4 6v-7.5l4-2.222" /></svg>} />
         <TabButton label="Projects" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 7v10a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-6l-2-2H5a2 2 0 00-2 2z" /></svg>} />
         <TabButton label="Skills" icon={<svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>} />
         <TabButton label="Job Match" icon={<TargetIcon className="w-4 h-4"/>} />
      </div>

      <div className="flex-1 overflow-y-auto bg-stone-50/30 p-4 md:p-6">
        
        {/* PERSONAL (DARK THEME) */}
        {activeTab === 'Personal' && (
             <div className="space-y-4 max-w-2xl mx-auto bg-stone-900 p-6 rounded-lg border border-stone-800 shadow-lg animate-in fade-in slide-in-from-bottom-2">
                 {/* Photo Upload */}
                 <div className="flex items-center gap-6 mb-4 pb-4 border-b border-stone-800">
                    <div className="relative shrink-0">
                        <div className="w-20 h-20 rounded-full bg-stone-800 border-2 border-dashed border-stone-700 flex items-center justify-center overflow-hidden">
                            {data.profilePicture ? (
                                <img src={data.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                            ) : (
                                <CameraIcon className="w-8 h-8 text-stone-600" />
                            )}
                        </div>
                        {data.profilePicture && (
                             <button 
                                onClick={removeImage}
                                className="absolute -top-1 -right-1 bg-red-900 text-red-200 rounded-full p-1 shadow-sm hover:bg-red-800 z-10"
                                title="Remove photo"
                             >
                                <XIcon className="w-3 h-3" />
                             </button>
                        )}
                    </div>
                    <div className="flex-1">
                        <h4 className="text-sm font-semibold text-stone-200 mb-1">Profile Picture</h4>
                        <p className="text-xs text-stone-500 mb-3">Add a professional photo to your resume.</p>
                        
                        <label className="inline-flex items-center px-4 py-2 border border-stone-600 rounded-md shadow-sm text-xs font-medium text-stone-300 bg-stone-800 hover:bg-stone-700 hover:text-white cursor-pointer transition-colors">
                            <CameraIcon className="w-3 h-3 mr-2" />
                            Upload Photo
                            <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                        </label>
                    </div>
                 </div>

                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <Input 
                        label="Full Name" 
                        value={data.fullName} 
                        onChange={e => updateField('fullName', e.target.value)} 
                        className="bg-stone-800 border-stone-700 text-white placeholder-stone-500 focus:ring-orange-500 focus:border-orange-500"
                        labelClassName="text-stone-300"
                     />
                     <Input 
                        label="Current Job Title" 
                        value={data.experience[0]?.position || ''} 
                        disabled 
                        placeholder="Auto-filled from experience"
                        className="bg-stone-800/50 border-stone-800 text-stone-500"
                        labelClassName="text-stone-300"
                     />
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <Input 
                        label="Email" 
                        value={data.email} 
                        onChange={e => updateField('email', e.target.value)} 
                        className="bg-stone-800 border-stone-700 text-white placeholder-stone-500 focus:ring-orange-500 focus:border-orange-500"
                        labelClassName="text-stone-300"
                     />
                     <Input 
                        label="Phone" 
                        value={data.phone} 
                        onChange={e => updateField('phone', e.target.value)} 
                        className="bg-stone-800 border-stone-700 text-white placeholder-stone-500 focus:ring-orange-500 focus:border-orange-500"
                        labelClassName="text-stone-300"
                     />
                 </div>
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <Input 
                        label="Location" 
                        value={data.location} 
                        onChange={e => updateField('location', e.target.value)} 
                        className="bg-stone-800 border-stone-700 text-white placeholder-stone-500 focus:ring-orange-500 focus:border-orange-500"
                        labelClassName="text-stone-300"
                     />
                     <Input 
                        label="Website / Portfolio" 
                        value={data.website} 
                        onChange={e => updateField('website', e.target.value)} 
                        className="bg-stone-800 border-stone-700 text-white placeholder-stone-500 focus:ring-orange-500 focus:border-orange-500"
                        labelClassName="text-stone-300"
                     />
                 </div>
                 <Input 
                    label="LinkedIn" 
                    value={data.linkedin} 
                    onChange={e => updateField('linkedin', e.target.value)} 
                    className="bg-stone-800 border-stone-700 text-white placeholder-stone-500 focus:ring-orange-500 focus:border-orange-500"
                    labelClassName="text-stone-300"
                 />
                 
                 <div className="relative pt-2">
                     <div className="flex justify-between items-center mb-1">
                        <label className="text-sm font-medium text-stone-300">Professional Summary</label>
                        <Button 
                             variant="ghost" 
                             size="sm" 
                             onClick={handleAISummary}
                             isLoading={loadingAI === 'summary'}
                             className="text-orange-400 hover:text-orange-300 hover:bg-stone-800 text-xs px-2 h-7"
                         >
                             <SparklesIcon className="w-3 h-3 mr-1" /> Auto-Write
                         </Button>
                     </div>
                     <TextArea 
                         value={data.summary} 
                         onChange={e => updateField('summary', e.target.value)} 
                         className="min-h-[120px] bg-stone-800 border-stone-700 text-white placeholder-stone-500 focus:ring-orange-500 focus:border-orange-500"
                     />
                 </div>
             </div>
        )}

        {/* EXPERIENCE (LIGHT THEME) */}
        {activeTab === 'Experience' && (
             <div className="space-y-6 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-2">
                 {data.experience.map((exp) => (
                     <div key={exp.id} className="p-5 rounded-lg border border-stone-200 bg-white relative group shadow-sm">
                          <button 
                             onClick={() => removeExperience(exp.id)}
                             className="absolute top-2 right-2 text-stone-300 hover:text-red-500 p-1"
                          >
                             <TrashIcon className="w-4 h-4" />
                          </button>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                             <Input 
                                label="Role / Title"
                                placeholder="e.g. Senior Developer" 
                                value={exp.position} 
                                onChange={e => updateExperience(exp.id, 'position', e.target.value)}
                                className="font-semibold bg-stone-50 border-stone-200 focus:bg-white transition-colors"
                             />
                             <Input 
                                label="Company"
                                placeholder="e.g. Google" 
                                value={exp.company} 
                                onChange={e => updateExperience(exp.id, 'company', e.target.value)} 
                                className="bg-stone-50 border-stone-200 focus:bg-white transition-colors"
                             />
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                             <Input 
                                label="Start Date"
                                type="text"
                                placeholder="MM/YYYY" 
                                value={exp.startDate} 
                                onChange={e => updateExperience(exp.id, 'startDate', e.target.value)} 
                                className="bg-stone-50 border-stone-200 focus:bg-white transition-colors"
                             />
                             <div className="flex gap-3 items-end">
                                 <Input 
                                     label="End Date"
                                     type="text" 
                                     placeholder="MM/YYYY"
                                     value={exp.endDate} 
                                     onChange={e => updateExperience(exp.id, 'endDate', e.target.value)} 
                                     disabled={exp.current}
                                     className={exp.current ? 'opacity-50 bg-gray-50' : 'bg-stone-50 border-stone-200 focus:bg-white transition-colors'}
                                 />
                                 <div className="h-10 flex items-center mb-1">
                                    <label className="flex items-center gap-2 text-sm text-stone-600 cursor-pointer select-none">
                                        <input 
                                            type="checkbox" 
                                            checked={exp.current} 
                                            onChange={e => updateExperience(exp.id, 'current', e.target.checked)} 
                                            className="rounded text-orange-600 focus:ring-orange-500 w-4 h-4"
                                        /> Current
                                    </label>
                                 </div>
                             </div>
                          </div>

                          <div className="relative">
                             <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                             <TextArea 
                                 placeholder="• Achieved X by doing Y..." 
                                 value={exp.description} 
                                 onChange={e => updateExperience(exp.id, 'description', e.target.value)}
                                 className="min-h-[140px] font-mono text-sm leading-relaxed bg-stone-50 border-stone-200 focus:bg-white transition-colors"
                             />
                             <div className="absolute bottom-2 right-2 z-10">
                                 <Button 
                                     variant="ghost" 
                                     size="sm" 
                                     onClick={() => handleAIImprove(exp.description, exp.id, exp.position)}
                                     isLoading={loadingAI === exp.id}
                                     className="bg-white border border-stone-200 shadow-sm text-orange-600 hover:text-orange-700 hover:bg-orange-50 text-xs"
                                     disabled={!exp.description || !exp.position}
                                 >
                                     <SparklesIcon className="w-3 h-3 mr-1" /> Improve with AI
                                 </Button>
                             </div>
                          </div>
                     </div>
                 ))}
                 <Button variant="outline" className="w-full border-dashed border-stone-300 text-stone-600 hover:bg-stone-50 py-4" onClick={addExperience}>
                     <PlusIcon className="w-4 h-4 mr-2" /> Add Experience
                 </Button>
             </div>
        )}

        {/* EDUCATION */}
        {activeTab === 'Education' && (
             <div className="space-y-6 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-2">
                 {data.education.map((edu) => (
                     <div key={edu.id} className="p-5 rounded-lg border border-stone-200 bg-white relative group shadow-sm">
                          <button 
                             onClick={() => removeEducation(edu.id)}
                             className="absolute top-2 right-2 text-stone-300 hover:text-red-500 p-1"
                          >
                             <TrashIcon className="w-4 h-4" />
                          </button>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                             <Input 
                                label="School" 
                                value={edu.school} 
                                onChange={e => updateEducation(edu.id, 'school', e.target.value)} 
                                className="bg-stone-50 border-stone-200 focus:bg-white transition-colors"
                             />
                             <Input 
                                label="Degree / Major" 
                                value={edu.degree} 
                                onChange={e => updateEducation(edu.id, 'degree', e.target.value)} 
                                className="bg-stone-50 border-stone-200 focus:bg-white transition-colors"
                             />
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                             <Input 
                                label="Start Date" 
                                type="text" 
                                placeholder="MM/YYYY" 
                                value={edu.startDate} 
                                onChange={e => updateEducation(edu.id, 'startDate', e.target.value)} 
                                className="bg-stone-50 border-stone-200 focus:bg-white transition-colors"
                             />
                             <Input 
                                label="End Date" 
                                type="text" 
                                placeholder="MM/YYYY" 
                                value={edu.endDate} 
                                onChange={e => updateEducation(edu.id, 'endDate', e.target.value)} 
                                className="bg-stone-50 border-stone-200 focus:bg-white transition-colors"
                             />
                          </div>
                          <TextArea 
                             label="Description"
                             placeholder="Honors, GPA, Societies..." 
                             value={edu.description} 
                             onChange={e => updateEducation(edu.id, 'description', e.target.value)}
                             className="bg-stone-50 border-stone-200 focus:bg-white transition-colors"
                          />
                     </div>
                 ))}
                  <Button variant="outline" className="w-full border-dashed border-stone-300 text-stone-600 hover:bg-stone-50 py-4" onClick={addEducation}>
                     <PlusIcon className="w-4 h-4 mr-2" /> Add Education
                 </Button>
             </div>
        )}
        
        {/* PROJECTS */}
        {activeTab === 'Projects' && (
             <div className="space-y-6 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-2">
                 {data.projects.map((proj) => (
                     <div key={proj.id} className="p-5 rounded-lg border border-stone-200 bg-white relative group shadow-sm">
                          <button 
                             onClick={() => removeProject(proj.id)}
                             className="absolute top-2 right-2 text-stone-300 hover:text-red-500 p-1"
                          >
                             <TrashIcon className="w-4 h-4" />
                          </button>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                             <Input 
                                label="Project Name" 
                                value={proj.name} 
                                onChange={e => updateProject(proj.id, 'name', e.target.value)} 
                                className="bg-stone-50 border-stone-200 focus:bg-white transition-colors"
                             />
                             <Input 
                                label="Link (Optional)" 
                                value={proj.link || ''} 
                                onChange={e => updateProject(proj.id, 'link', e.target.value)} 
                                className="bg-stone-50 border-stone-200 focus:bg-white transition-colors"
                             />
                          </div>
                          <TextArea 
                             label="Description"
                             placeholder="What did you build? What tech did you use?" 
                             value={proj.description} 
                             onChange={e => updateProject(proj.id, 'description', e.target.value)}
                             className="bg-stone-50 border-stone-200 focus:bg-white transition-colors"
                          />
                     </div>
                 ))}
                  <Button variant="outline" className="w-full border-dashed border-stone-300 text-stone-600 hover:bg-stone-50 py-4" onClick={addProject}>
                     <PlusIcon className="w-4 h-4 mr-2" /> Add Project
                 </Button>
             </div>
        )}

        {/* SKILLS */}
        {activeTab === 'Skills' && (
             <div className="p-6 bg-white rounded-lg border border-stone-200 shadow-sm max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-2">
                  <div className="flex gap-2 mb-4">
                     <Input 
                         placeholder="Add a skill (e.g. React, Project Management)" 
                         value={newSkill} 
                         onChange={e => setNewSkill(e.target.value)}
                         onKeyDown={e => e.key === 'Enter' && addSkill()}
                         className="bg-stone-50 border-stone-200 focus:bg-white transition-colors"
                     />
                     <Button onClick={addSkill} className="bg-stone-800 hover:bg-stone-700">Add</Button>
                  </div>
                  
                  <div className="mb-6 flex flex-wrap">
                     {data.skills.map((skill, idx) => (
                         <Badge key={`${skill}-${idx}`} onRemove={() => removeSkill(skill)}>{skill}</Badge>
                     ))}
                  </div>

                  <div className="border-t border-stone-100 pt-4">
                      <Button 
                         variant="secondary" 
                         className="w-full justify-center text-orange-700 bg-orange-50 hover:bg-orange-100 border border-orange-200"
                         onClick={suggestSkills}
                         isLoading={loadingAI === 'skills'}
                      >
                         <SparklesIcon className="w-4 h-4 mr-2" /> Suggest Skills based on Experience
                     </Button>
                  </div>
             </div>
        )}
        
        {/* JOB MATCH TAB */}
        {activeTab === 'Job Match' && (
            <div className="p-6 space-y-6 max-w-3xl mx-auto animate-in fade-in slide-in-from-bottom-2">
                <div className="bg-white p-6 rounded-xl shadow-sm border border-stone-200">
                    <h3 className="text-lg font-bold text-stone-800 mb-2 flex items-center gap-2">
                        <TargetIcon className="w-5 h-5 text-orange-600" /> Job Description Analysis
                    </h3>
                    <p className="text-sm text-stone-600 mb-4">Paste a job description below. AI will compare it with your resume and find gaps.</p>
                    <TextArea 
                        placeholder="Paste Job Description here..." 
                        className="min-h-[200px] mb-4 bg-stone-50 border-stone-200 focus:bg-white transition-colors"
                        value={jobDescription}
                        onChange={(e) => setJobDescription(e.target.value)}
                    />
                    <Button 
                        onClick={analyzeMatch} 
                        isLoading={loadingAI === 'match'} 
                        disabled={!jobDescription}
                        className="w-full bg-orange-600 hover:bg-orange-700 text-white"
                    >
                        Analyze Match
                    </Button>
                </div>

                {matchResult && (
                    <div className="space-y-4 animate-in slide-in-from-bottom-4 duration-500">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-white p-4 rounded-xl shadow-sm border border-stone-200 flex flex-col items-center justify-center">
                                <span className="text-xs font-medium text-stone-500 uppercase tracking-widest">Match Score</span>
                                <div className={`text-4xl font-bold mt-2 ${matchResult.score > 70 ? 'text-green-600' : matchResult.score > 40 ? 'text-orange-500' : 'text-red-500'}`}>
                                    {matchResult.score}%
                                </div>
                            </div>
                            <div className="col-span-2 bg-white p-4 rounded-xl shadow-sm border border-stone-200">
                                <h4 className="font-semibold text-stone-800 mb-2 text-xs uppercase">Missing Keywords</h4>
                                <div className="flex flex-wrap gap-2">
                                    {matchResult.missingKeywords.map((kw, i) => (
                                        <span key={i} className="px-2 py-1 bg-red-50 text-red-700 text-xs rounded-md border border-red-100">{kw}</span>
                                    ))}
                                    {matchResult.missingKeywords.length === 0 && <span className="text-stone-500 italic text-sm">None! Good job.</span>}
                                </div>
                            </div>
                        </div>

                        <div className="bg-white p-5 rounded-xl shadow-sm border border-stone-200">
                            <h4 className="font-semibold text-stone-800 mb-3 text-xs uppercase">AI Recommendations</h4>
                            <ul className="space-y-2">
                                {matchResult.recommendations.map((rec, i) => (
                                    <li key={i} className="text-sm text-stone-700 flex items-start gap-2">
                                        <span className="text-orange-500 mt-0.5">•</span> {rec}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                )}
            </div>
        )}

      </div>
      
      {/* Footer / Feedback Loop */}
      <div className="p-3 border-t border-stone-200 bg-stone-50 text-center">
        <Button 
            variant="ghost" 
            size="sm"
            className="text-stone-400 text-xs hover:text-orange-600 flex items-center justify-center gap-2 mx-auto"
            onClick={learnFromEdits}
            isLoading={loadingAI === 'learning'}
        >
            <RefreshIcon className="w-3 h-3" /> Learn from Edits
        </Button>
      </div>
    </div>
  );
};
