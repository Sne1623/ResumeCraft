
import React, { useState, useRef } from 'react';
import { ResumeData, AnalysisResult } from '../types';
import { Plus, Trash2, Sparkles, User, Briefcase, GraduationCap, Wrench, FileText, Target, Upload, Image as ImageIcon, X } from 'lucide-react';
import { Button } from './Button';
import { generateResumeSummary, enhanceBulletPoint, suggestSkills, analyzeJobMatch } from '../services/geminiService';

interface EditorProps {
  data: ResumeData;
  onChange: (data: ResumeData) => void;
}

type Tab = 'personal' | 'experience' | 'education' | 'skills' | 'projects' | 'job_match';

export const Editor: React.FC<EditorProps> = ({ data, onChange }) => {
  const [activeTab, setActiveTab] = useState<Tab>('experience');
  const [isGenerating, setIsGenerating] = useState(false);
  const [matchResult, setMatchResult] = useState<AnalysisResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const updateField = (section: keyof ResumeData, field: string, value: any) => {
    onChange({
      ...data,
      [section]: typeof data[section] === 'object' && !Array.isArray(data[section])
        ? { ...data[section], [field]: value }
        : value
    });
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateField('personalInfo', 'profilePicture', reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    updateField('personalInfo', 'profilePicture', undefined);
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  const handleEnhanceExperience = async (index: number) => {
    const exp = data.experience[index];
    if (!exp.description) return;
    
    setIsGenerating(true);
    try {
      const improved = await enhanceBulletPoint(exp.description);
      const newExperience = [...data.experience];
      newExperience[index] = { ...exp, description: improved };
      updateField('experience', '', newExperience);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleGenerateSummary = async () => {
    setIsGenerating(true);
    try {
      const jobTitle = data.targetRole || data.experience[0]?.position || "Professional";
      const skills = data.skills.map(s => s.name).join(', ');
      const summary = await generateResumeSummary(jobTitle, skills);
      updateField('summary', '', summary);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSuggestSkills = async () => {
    const jobTitle = data.targetRole || data.experience[0]?.position;
    if (!jobTitle) return;

    setIsGenerating(true);
    try {
      const suggested = await suggestSkills(jobTitle);
      const newSkills = [...data.skills];
      suggested.forEach(s => {
        if (!newSkills.find(sk => sk.name.toLowerCase() === s.toLowerCase())) {
          newSkills.push({ id: Math.random().toString(36).substr(2, 9), name: s, level: 'Intermediate' });
        }
      });
      updateField('skills', '', newSkills);
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleJobMatch = async () => {
      if (!data.jobDescription) return;
      setIsGenerating(true);
      setMatchResult(null);
      try {
          const result = await analyzeJobMatch(data, data.jobDescription);
          setMatchResult(result);
      } catch (e) {
          console.error(e);
      } finally {
          setIsGenerating(false);
      }
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
      { id: 'personal', label: 'Personal', icon: <User className="w-4 h-4" /> },
      { id: 'experience', label: 'Experience', icon: <Briefcase className="w-4 h-4" /> },
      { id: 'education', label: 'Education', icon: <GraduationCap className="w-4 h-4" /> },
      { id: 'skills', label: 'Skills', icon: <Wrench className="w-4 h-4" /> },
      { id: 'projects', label: 'Projects', icon: <FileText className="w-4 h-4" /> },
      { id: 'job_match', label: 'Analysis', icon: <Target className="w-4 h-4" /> },
  ];

  return (
    <div className="h-full flex flex-col bg-white">
      {/* Top Section: Target Role & Keywords */}
      <div className="px-6 pt-6 pb-2 space-y-4">
          <div className="space-y-1">
              <label className="text-[10px] font-bold text-primary uppercase tracking-wider flex items-center gap-1">
                <Target className="w-3 h-3" /> Target Role / Job Title
              </label>
              <input 
                  type="text" 
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-lg text-sm focus:bg-white focus:ring-1 focus:ring-primary focus:border-primary transition-all shadow-sm"
                  placeholder="e.g. Senior Product Manager"
                  value={data.targetRole}
                  onChange={e => updateField('targetRole', '', e.target.value)}
              />
          </div>
          <div className="space-y-1">
               <label className="text-[10px] font-bold text-primary uppercase tracking-wider flex items-center gap-1">
                 <Sparkles className="w-3 h-3" /> Industry Keywords / Jargon (Optional)
               </label>
               <input 
                  type="text" 
                  className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-lg text-sm focus:bg-white focus:ring-1 focus:ring-primary focus:border-primary transition-all shadow-sm"
                  placeholder="e.g. Agile, SEO, React, Leadership"
                  value={data.industryKeywords}
                  onChange={e => updateField('industryKeywords', '', e.target.value)}
              />
          </div>
      </div>

      {/* Tabs */}
      <div className="flex px-4 border-b border-stone-100 overflow-x-auto hide-scrollbar mt-2">
          {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-all border-b-2 ${
                    activeTab === tab.id 
                    ? 'border-primary text-primary' 
                    : 'border-transparent text-stone-500 hover:text-stone-700'
                }`}
              >
                  {tab.icon}
                  {tab.label}
              </button>
          ))}
      </div>

      {/* Content Area */}
      <div className="p-6 overflow-y-auto flex-1 custom-scrollbar bg-white">
        
        {/* Personal Info Tab */}
        {activeTab === 'personal' && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
            
            {/* Profile Picture Section */}
            <div className="p-5 border border-dashed border-stone-300 rounded-xl bg-stone-50 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-white border border-stone-200 flex items-center justify-center overflow-hidden shadow-sm">
                         {data.personalInfo.profilePicture ? (
                            <img 
                                src={data.personalInfo.profilePicture} 
                                alt="Profile" 
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <User className="w-8 h-8 text-stone-300" />
                        )}
                    </div>
                    <div>
                        <div className="text-sm font-bold text-stone-700">Profile Photo</div>
                        <div className="text-xs text-stone-500">Optional. Recommended for Modern template.</div>
                    </div>
                </div>
                
                 <div className="flex items-center gap-2">
                     <input 
                        type="file" 
                        ref={fileInputRef}
                        className="hidden" 
                        accept="image/*"
                        onChange={handleImageUpload}
                    />
                    <Button 
                        size="sm" 
                        variant="outline" 
                        onClick={() => fileInputRef.current?.click()}
                    >
                        {data.personalInfo.profilePicture ? 'Change' : 'Upload'}
                    </Button>
                    {data.personalInfo.profilePicture && (
                        <Button 
                            size="sm" 
                            variant="ghost" 
                            className="text-red-500 hover:bg-red-50"
                            onClick={handleRemoveImage}
                        >
                           <Trash2 className="w-4 h-4" />
                        </Button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1">
                 <label className="text-xs font-semibold text-stone-500 uppercase">Full Name</label>
                 <input 
                    type="text" className="w-full p-3 bg-white border border-stone-200 rounded-lg focus:ring-1 focus:ring-primary focus:border-primary" 
                    value={data.personalInfo.fullName} 
                    onChange={e => updateField('personalInfo', 'fullName', e.target.value)} 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-1">
                     <label className="text-xs font-semibold text-stone-500 uppercase">Email</label>
                     <input 
                        type="email" className="w-full p-3 bg-white border border-stone-200 rounded-lg focus:ring-1 focus:ring-primary focus:border-primary" 
                        value={data.personalInfo.email} 
                        onChange={e => updateField('personalInfo', 'email', e.target.value)} 
                    />
                 </div>
                 <div className="space-y-1">
                     <label className="text-xs font-semibold text-stone-500 uppercase">Phone</label>
                     <input 
                        type="tel" className="w-full p-3 bg-white border border-stone-200 rounded-lg focus:ring-1 focus:ring-primary focus:border-primary" 
                        value={data.personalInfo.phone} 
                        onChange={e => updateField('personalInfo', 'phone', e.target.value)} 
                    />
                 </div>
              </div>
               <div className="space-y-1">
                    <label className="text-xs font-semibold text-stone-500 uppercase">Location</label>
                    <input 
                        type="text" className="w-full p-3 bg-white border border-stone-200 rounded-lg focus:ring-1 focus:ring-primary focus:border-primary" 
                        value={data.personalInfo.location} 
                        onChange={e => updateField('personalInfo', 'location', e.target.value)} 
                    />
                </div>
               <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-1">
                     <label className="text-xs font-semibold text-stone-500 uppercase">LinkedIn</label>
                     <input 
                        type="text" className="w-full p-3 bg-white border border-stone-200 rounded-lg focus:ring-1 focus:ring-primary focus:border-primary" 
                        value={data.personalInfo.linkedin} 
                        onChange={e => updateField('personalInfo', 'linkedin', e.target.value)} 
                    />
                 </div>
                  <div className="space-y-1">
                     <label className="text-xs font-semibold text-stone-500 uppercase">Website</label>
                     <input 
                        type="text" className="w-full p-3 bg-white border border-stone-200 rounded-lg focus:ring-1 focus:ring-primary focus:border-primary" 
                        value={data.personalInfo.website} 
                        onChange={e => updateField('personalInfo', 'website', e.target.value)} 
                    />
                 </div>
               </div>
            </div>

            <div className="pt-4 border-t border-stone-100">
                 <div className="flex justify-between items-center mb-2">
                    <h3 className="text-sm font-bold text-stone-800 uppercase tracking-wide">Professional Summary</h3>
                    <Button 
                        size="sm" 
                        variant="ghost" 
                        className="text-primary hover:bg-orange-50 h-8"
                        onClick={handleGenerateSummary}
                        isLoading={isGenerating}
                        icon={<Sparkles className="w-3 h-3" />}
                    >
                        Auto-Generate
                    </Button>
                 </div>
                <textarea 
                    className="w-full p-3 bg-white border border-stone-200 rounded-lg h-32 focus:ring-1 focus:ring-primary focus:border-primary leading-relaxed text-sm"
                    value={data.summary}
                    onChange={e => updateField('summary', '', e.target.value)}
                    placeholder="Briefly describe your professional background..."
                />
            </div>
          </div>
        )}

        {/* Experience Tab */}
        {activeTab === 'experience' && (
             <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-stone-500 uppercase tracking-wider">Work History</h3>
                </div>

                {data.experience.map((exp, idx) => (
                    <div key={exp.id} className="border border-stone-200 p-5 rounded-xl bg-white shadow-sm relative group hover:border-primary/40 transition-all">
                        <button 
                            onClick={() => {
                                const newExp = data.experience.filter((_, i) => i !== idx);
                                updateField('experience', '', newExp);
                            }}
                            className="absolute top-4 right-4 text-stone-300 hover:text-red-500 transition-colors"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4 pr-8">
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-stone-500">Role / Title</label>
                                <input type="text" className="w-full p-2.5 bg-white border border-stone-200 rounded-lg focus:ring-1 focus:ring-primary focus:border-primary font-medium" value={exp.position} onChange={e => {
                                    const newExp = [...data.experience];
                                    newExp[idx].position = e.target.value;
                                    updateField('experience', '', newExp);
                                }} />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-stone-500">Company</label>
                                <input type="text" className="w-full p-2.5 bg-white border border-stone-200 rounded-lg focus:ring-1 focus:ring-primary focus:border-primary" value={exp.company} onChange={e => {
                                    const newExp = [...data.experience];
                                    newExp[idx].company = e.target.value;
                                    updateField('experience', '', newExp);
                                }} />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-stone-500">Start Date</label>
                                <input type="text" placeholder="MM/YYYY" className="w-full p-2.5 bg-white border border-stone-200 rounded-lg focus:ring-1 focus:ring-primary focus:border-primary" value={exp.startDate} onChange={e => {
                                    const newExp = [...data.experience];
                                    newExp[idx].startDate = e.target.value;
                                    updateField('experience', '', newExp);
                                }} />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-stone-500">End Date</label>
                                <div className="flex items-center gap-3">
                                     <div className="relative flex-1">
                                         {!exp.current ? (
                                            <input type="text" placeholder="MM/YYYY" className="w-full p-2.5 bg-white border border-stone-200 rounded-lg focus:ring-1 focus:ring-primary focus:border-primary" value={exp.endDate} onChange={e => {
                                                const newExp = [...data.experience];
                                                newExp[idx].endDate = e.target.value;
                                                updateField('experience', '', newExp);
                                            }} />
                                        ) : (
                                            <div className="w-full p-2.5 bg-stone-50 border border-stone-200 rounded-lg text-stone-400 italic">Present</div>
                                        )}
                                     </div>
                                     <label className="flex items-center gap-2 cursor-pointer select-none">
                                        <input type="checkbox" className="w-4 h-4 rounded border-stone-300 text-primary focus:ring-primary" checked={exp.current} onChange={e => {
                                            const newExp = [...data.experience];
                                            newExp[idx].current = e.target.checked;
                                            updateField('experience', '', newExp);
                                        }} />
                                        <span className="text-sm text-stone-600 font-medium">Current</span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <div className="relative pt-2 border-t border-stone-100">
                            <div className="flex justify-between items-center mb-2">
                                <label className="text-xs font-semibold text-stone-500">Description</label>
                                <Button 
                                    variant="ghost" 
                                    size="sm"
                                    className="text-xs h-6 px-2 text-primary hover:text-primaryHover hover:bg-orange-50"
                                    onClick={() => handleEnhanceExperience(idx)}
                                    isLoading={isGenerating}
                                    icon={<Sparkles className="w-3 h-3" />}
                                >
                                    Improve with AI
                                </Button>
                            </div>
                            <textarea 
                                className="w-full p-3 bg-white border border-stone-200 rounded-lg h-32 text-sm leading-relaxed focus:ring-1 focus:ring-primary focus:border-primary"
                                value={exp.description}
                                onChange={e => {
                                    const newExp = [...data.experience];
                                    newExp[idx].description = e.target.value;
                                    updateField('experience', '', newExp);
                                }}
                            />
                        </div>
                    </div>
                ))}

                 <Button 
                    variant="outline"
                    className="w-full py-4 border-dashed border-2 border-stone-200 hover:border-primary hover:text-primary hover:bg-orange-50"
                    onClick={() => {
                            updateField('experience', '', [
                            { id: Date.now().toString(), company: '', position: '', startDate: '', endDate: '', current: false, description: '' },
                            ...data.experience, 
                        ]);
                    }}
                    icon={<Plus className="w-4 h-4" />}
                >
                    Add Experience
                </Button>
             </div>
        )}

        {/* Education Tab */}
        {activeTab === 'education' && (
             <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                 <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-stone-500 uppercase tracking-wider">Education History</h3>
                </div>
                 {data.education.map((edu, idx) => (
                    <div key={edu.id} className="border border-stone-200 p-5 rounded-xl bg-white shadow-sm relative group hover:border-primary/40 transition-all">
                        <button 
                            onClick={() => {
                                const newEdu = data.education.filter((_, i) => i !== idx);
                                updateField('education', '', newEdu);
                            }}
                            className="absolute top-4 right-4 text-stone-300 hover:text-red-500 transition-colors"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-stone-500">School / University</label>
                                <input type="text" className="w-full p-2.5 bg-white border border-stone-200 rounded-lg focus:ring-1 focus:ring-primary focus:border-primary" value={edu.school} onChange={e => {
                                    const newEdu = [...data.education];
                                    newEdu[idx].school = e.target.value;
                                    updateField('education', '', newEdu);
                                }} />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-stone-500">Degree</label>
                                <input type="text" className="w-full p-2.5 bg-white border border-stone-200 rounded-lg focus:ring-1 focus:ring-primary focus:border-primary" value={edu.degree} onChange={e => {
                                    const newEdu = [...data.education];
                                    newEdu[idx].degree = e.target.value;
                                    updateField('education', '', newEdu);
                                }} />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-stone-500">Field of Study</label>
                                <input type="text" className="w-full p-2.5 bg-white border border-stone-200 rounded-lg focus:ring-1 focus:ring-primary focus:border-primary" value={edu.field} onChange={e => {
                                    const newEdu = [...data.education];
                                    newEdu[idx].field = e.target.value;
                                    updateField('education', '', newEdu);
                                }} />
                            </div>
                             <div className="space-y-1">
                                <label className="text-xs font-semibold text-stone-500">Graduation Date</label>
                                <input type="text" className="w-full p-2.5 bg-white border border-stone-200 rounded-lg focus:ring-1 focus:ring-primary focus:border-primary" value={edu.graduationDate} onChange={e => {
                                    const newEdu = [...data.education];
                                    newEdu[idx].graduationDate = e.target.value;
                                    updateField('education', '', newEdu);
                                }} />
                            </div>
                        </div>
                    </div>
                 ))}
                 <Button 
                    variant="outline"
                    className="w-full py-4 border-dashed border-2 border-stone-200 hover:border-primary hover:text-primary hover:bg-orange-50"
                    onClick={() => {
                            updateField('education', '', [
                            ...data.education, 
                            { id: Date.now().toString(), school: '', degree: '', field: '', graduationDate: '', description: '' }
                        ]);
                    }}
                    icon={<Plus className="w-4 h-4" />}
                >
                    Add Education
                </Button>
             </div>
        )}

         {/* Skills Tab */}
        {activeTab === 'skills' && (
             <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                 <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-stone-500 uppercase tracking-wider">Professional Skills</h3>
                     <Button 
                        size="sm" 
                        variant="ghost" 
                        className="text-primary hover:bg-orange-50"
                        onClick={handleSuggestSkills}
                        isLoading={isGenerating}
                        icon={<Sparkles className="w-4 h-4" />}
                    >
                        AI Suggest
                    </Button>
                </div>
                
                <div className="flex flex-wrap gap-2 p-4 bg-stone-50 rounded-xl border border-stone-100">
                    {data.skills.map((skill, idx) => (
                        <div key={skill.id} className="bg-white pl-3 pr-2 py-2 flex items-center gap-2 border border-stone-200 rounded-lg shadow-sm group hover:border-primary/50 transition-all">
                            <span className="text-sm font-medium text-stone-700">{skill.name}</span>
                            <button 
                                onClick={() => {
                                    const newSkills = data.skills.filter((_, i) => i !== idx);
                                    updateField('skills', '', newSkills);
                                }}
                                className="text-stone-300 hover:text-red-500 transition-colors"
                            >
                                <Trash2 className="w-3 h-3" />
                            </button>
                        </div>
                    ))}
                     <input 
                        type="text" 
                        placeholder="+ Add skill" 
                        className="bg-white px-3 py-2 border border-stone-200 border-dashed rounded-lg text-sm min-w-[120px] focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary shadow-sm"
                        onKeyDown={e => {
                            if (e.key === 'Enter') {
                                const val = e.currentTarget.value.trim();
                                if (val) {
                                    updateField('skills', '', [...data.skills, { id: Date.now().toString(), name: val, level: 'Intermediate'}]);
                                    e.currentTarget.value = '';
                                }
                            }
                        }}
                    />
                </div>
             </div>
        )}

        {/* Projects Tab */}
        {activeTab === 'projects' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-2">
                <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-stone-500 uppercase tracking-wider">Key Projects</h3>
                </div>
                {data.projects.map((proj, idx) => (
                     <div key={proj.id} className="border border-stone-200 p-5 rounded-xl bg-white shadow-sm relative group hover:border-primary/40 transition-all">
                        <button 
                            onClick={() => {
                                const newProj = data.projects.filter((_, i) => i !== idx);
                                updateField('projects', '', newProj);
                            }}
                            className="absolute top-4 right-4 text-stone-300 hover:text-red-500 transition-colors"
                        >
                            <Trash2 className="w-4 h-4" />
                        </button>
                        <div className="grid grid-cols-1 gap-4 mb-4">
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-stone-500">Project Name</label>
                                <input type="text" className="w-full p-2.5 bg-white border border-stone-200 rounded-lg focus:ring-1 focus:ring-primary focus:border-primary" value={proj.name} onChange={e => {
                                    const newProj = [...data.projects];
                                    newProj[idx].name = e.target.value;
                                    updateField('projects', '', newProj);
                                }} />
                            </div>
                             <div className="space-y-1">
                                <label className="text-xs font-semibold text-stone-500">Link / URL</label>
                                <input type="text" className="w-full p-2.5 bg-white border border-stone-200 rounded-lg focus:ring-1 focus:ring-primary focus:border-primary" value={proj.link} onChange={e => {
                                    const newProj = [...data.projects];
                                    newProj[idx].link = e.target.value;
                                    updateField('projects', '', newProj);
                                }} />
                            </div>
                            <div className="space-y-1">
                                <label className="text-xs font-semibold text-stone-500">Description</label>
                                <textarea className="w-full p-2.5 bg-white border border-stone-200 rounded-lg h-24 focus:ring-1 focus:ring-primary focus:border-primary" value={proj.description} onChange={e => {
                                    const newProj = [...data.projects];
                                    newProj[idx].description = e.target.value;
                                    updateField('projects', '', newProj);
                                }} />
                            </div>
                        </div>
                     </div>
                ))}
                <Button 
                    variant="outline"
                    className="w-full py-4 border-dashed border-2 border-stone-200 hover:border-primary hover:text-primary hover:bg-orange-50"
                    onClick={() => {
                            updateField('projects', '', [
                            ...data.projects, 
                            { id: Date.now().toString(), name: '', link: '', description: '' }
                        ]);
                    }}
                    icon={<Plus className="w-4 h-4" />}
                >
                    Add Project
                </Button>
            </div>
        )}

        {/* Job Match Tab */}
        {activeTab === 'job_match' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-2">
                <section className="space-y-4">
                     <div className="flex justify-between items-center">
                        <div>
                             <h3 className="text-lg font-bold text-stone-800">Job Description Analysis</h3>
                             <p className="text-sm text-stone-500">Paste a job description to see how well your resume matches.</p>
                        </div>
                    </div>
                     <textarea 
                        className="w-full p-4 border border-stone-200 rounded-xl h-48 text-sm focus:ring-2 focus:ring-primary focus:border-transparent leading-relaxed"
                        placeholder="Paste the Job Description text here..."
                        value={data.jobDescription || ''}
                        onChange={e => updateField('jobDescription', '', e.target.value)}
                    />
                     <Button 
                        onClick={handleJobMatch} 
                        isLoading={isGenerating}
                        disabled={!data.jobDescription}
                        className="w-full py-3"
                        icon={<Target className="w-4 h-4" />}
                    >
                        Analyze Match
                    </Button>
                    
                    {matchResult && (
                        <div className="bg-stone-50 border border-stone-200 rounded-xl p-6 mt-6 animate-in slide-in-from-bottom-2">
                             <div className="flex items-center justify-between mb-4 pb-4 border-b border-stone-200">
                                 <span className="font-bold text-stone-700">Match Score</span>
                                 <span className={`text-2xl font-black ${matchResult.score > 70 ? 'text-green-600' : 'text-orange-600'}`}>
                                     {matchResult.score}%
                                 </span>
                             </div>
                             <div className="space-y-3">
                                 <p className="text-xs font-bold text-stone-500 uppercase tracking-wider">AI Feedback</p>
                                 <ul className="space-y-2">
                                     {matchResult.feedback.map((item, i) => (
                                         <li key={i} className="flex items-start gap-2 text-sm text-stone-700">
                                             <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-primary flex-shrink-0" />
                                             {item}
                                         </li>
                                     ))}
                                 </ul>
                             </div>
                        </div>
                    )}
                </section>
            </div>
        )}

      </div>
    </div>
  );
};
