
import React from 'react';
import { ResumeData } from '../types';
import { Mail, Phone, MapPin, Globe, ExternalLink, Linkedin } from 'lucide-react';

interface PreviewProps {
  data: ResumeData;
  scale?: number;
}

const ContactItem: React.FC<{ icon: React.ReactNode; text: string; link?: string; className?: string }> = ({ icon, text, link, className = "" }) => {
    if (!text) return null;
    return (
        <div className={`flex items-center gap-2 ${className}`}>
            <span className="opacity-70 flex-shrink-0">{icon}</span>
            {link ? (
                <a href={link} target="_blank" rel="noopener noreferrer" className="hover:underline truncate">{text}</a>
            ) : (
                <span className="truncate">{text}</span>
            )}
        </div>
    );
};

const ModernTemplate: React.FC<{ data: ResumeData }> = ({ data }) => (
    <div className="flex h-full min-h-[297mm]">
      {/* Sidebar - Dark */}
      <div className="w-[34%] bg-stone-900 text-stone-100 p-8 flex flex-col gap-8 print:w-[34%] print:bg-stone-900">
        <div className="space-y-6 text-center">
             {/* Picture */}
            {data.personalInfo.profilePicture && (
                <div className="w-36 h-36 mx-auto rounded-full overflow-hidden border-4 border-stone-800 shadow-xl relative z-10">
                    <img src={data.personalInfo.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                </div>
            )}
            
            {/* Name & Title */}
            <div>
                <h1 className="text-2xl font-bold tracking-tight text-white mb-2 uppercase leading-tight break-words">{data.personalInfo.fullName}</h1>
                <p className="text-primary font-medium text-sm uppercase tracking-wider">{data.targetRole || 'Professional Role'}</p>
            </div>
        </div>

        {/* Contact */}
        <div className="space-y-3 text-sm text-stone-300">
             <h2 className="text-xs font-bold uppercase tracking-widest text-stone-500 border-b border-stone-800 pb-2 mb-4">Contact</h2>
             <ContactItem icon={<Mail className="w-4 h-4" />} text={data.personalInfo.email} link={`mailto:${data.personalInfo.email}`} />
             <ContactItem icon={<Phone className="w-4 h-4" />} text={data.personalInfo.phone} />
             <ContactItem icon={<MapPin className="w-4 h-4" />} text={data.personalInfo.location} />
             <ContactItem icon={<Globe className="w-4 h-4" />} text={data.personalInfo.website} link={data.personalInfo.website?.includes('http') ? data.personalInfo.website : `https://${data.personalInfo.website}`} />
             <ContactItem icon={<Linkedin className="w-4 h-4" />} text={data.personalInfo.linkedin} />
        </div>

        {/* Education (Sidebar) */}
        {data.education.length > 0 && (
            <div className="space-y-5">
                <h2 className="text-xs font-bold uppercase tracking-widest text-stone-500 border-b border-stone-800 pb-2">Education</h2>
                {data.education.map((edu) => (
                    <div key={edu.id} className="text-sm">
                        <div className="font-bold text-white text-base">{edu.school}</div>
                        <div className="text-stone-300 italic">{edu.degree}</div>
                        <div className="text-stone-400">{edu.field}</div>
                        <div className="text-xs text-primary mt-1">{edu.graduationDate}</div>
                    </div>
                ))}
            </div>
        )}

        {/* Skills (Sidebar) */}
        {data.skills.length > 0 && (
            <div className="space-y-4">
                <h2 className="text-xs font-bold uppercase tracking-widest text-stone-500 border-b border-stone-800 pb-2">Skills</h2>
                <div className="flex flex-wrap gap-2">
                    {data.skills.map((skill) => (
                        <span key={skill.id} className="bg-stone-800 px-3 py-1.5 rounded text-xs text-stone-300 font-medium">
                            {skill.name}
                        </span>
                    ))}
                </div>
            </div>
        )}
      </div>

      {/* Main Content - White */}
      <div className="flex-1 bg-white p-10 text-stone-800 flex flex-col gap-8 print:bg-white print:p-8">
          {/* Summary */}
          {data.summary && (
              <section>
                  <h2 className="text-sm font-bold uppercase tracking-widest text-primary mb-4">Profile</h2>
                  <p className="text-sm leading-7 text-stone-600 border-l-4 border-stone-100 pl-4">{data.summary}</p>
              </section>
          )}

          {/* Experience */}
           {data.experience.length > 0 && (
              <section>
                  <h2 className="text-sm font-bold uppercase tracking-widest text-primary mb-6">Experience</h2>
                  <div className="space-y-8 relative before:absolute before:left-[7px] before:top-2 before:bottom-0 before:w-0.5 before:bg-stone-100">
                      {data.experience.map((exp) => (
                          <div key={exp.id} className="relative pl-8">
                              {/* Timeline dot */}
                              <div className="absolute left-0 top-1.5 w-4 h-4 rounded-full border-4 border-white bg-primary shadow-sm"></div>
                              
                              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline mb-1">
                                  <h3 className="font-bold text-lg text-stone-900">{exp.position}</h3>
                                  <span className="text-xs font-bold text-stone-400 bg-stone-50 px-2 py-1 rounded">
                                      {exp.startDate} – {exp.current ? 'Present' : exp.endDate}
                                  </span>
                              </div>
                              <div className="text-stone-500 font-medium mb-3">{exp.company}</div>
                              <p className="text-sm leading-relaxed text-stone-600 whitespace-pre-wrap">{exp.description}</p>
                          </div>
                      ))}
                  </div>
              </section>
          )}

          {/* Projects */}
          {data.projects.length > 0 && (
              <section>
                  <h2 className="text-sm font-bold uppercase tracking-widest text-primary mb-6">Projects</h2>
                  <div className="grid grid-cols-1 gap-4">
                      {data.projects.map((proj) => (
                          <div key={proj.id} className="bg-stone-50 p-5 rounded-lg border border-stone-100 hover:border-primary/20 transition-colors">
                              <div className="flex justify-between items-center mb-2">
                                  <h3 className="font-bold text-stone-900">{proj.name}</h3>
                                  {proj.link && (
                                    <a href={`https://${proj.link}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-xs text-primary hover:underline">
                                        {proj.link} <ExternalLink className="w-3 h-3" />
                                    </a>
                                  )}
                              </div>
                              <p className="text-sm text-stone-600 leading-relaxed">{proj.description}</p>
                          </div>
                      ))}
                  </div>
              </section>
          )}
      </div>
    </div>
);

const ClassicTemplate: React.FC<{ data: ResumeData }> = ({ data }) => (
    <div className="p-12 print:p-10 font-serif text-stone-900">
        <div className="flex items-center justify-between border-b-2 border-stone-900 pb-6 mb-8 gap-8">
             <div className="flex-1">
                <h1 className="text-4xl font-bold mb-3 uppercase tracking-widest">{data.personalInfo.fullName}</h1>
                <p className="text-lg italic text-stone-600 mb-4">{data.targetRole}</p>
                <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm text-stone-600 font-sans">
                    {data.personalInfo.email && <span className="flex items-center gap-1"><Mail className="w-3 h-3"/> {data.personalInfo.email}</span>}
                    {data.personalInfo.phone && <span className="flex items-center gap-1"><Phone className="w-3 h-3"/> {data.personalInfo.phone}</span>}
                    {data.personalInfo.location && <span className="flex items-center gap-1"><MapPin className="w-3 h-3"/> {data.personalInfo.location}</span>}
                </div>
             </div>
             {data.personalInfo.profilePicture && (
                <div className="w-32 h-32 rounded-lg overflow-hidden border border-stone-200 shadow-sm flex-shrink-0">
                     <img src={data.personalInfo.profilePicture} alt="Profile" className="w-full h-full object-cover grayscale" />
                </div>
             )}
        </div>

        {data.summary && (
            <div className="mb-8 max-w-3xl">
                <p className="leading-relaxed text-stone-800">{data.summary}</p>
            </div>
        )}

        {data.experience.length > 0 && (
            <div className="mb-8">
                <h2 className="text-lg font-bold uppercase border-b border-stone-400 mb-5 pb-1 tracking-wide">Experience</h2>
                {data.experience.map(exp => (
                    <div key={exp.id} className="mb-6 last:mb-0">
                        <div className="flex justify-between font-bold text-lg">
                            <span>{exp.company}</span>
                            <span className="text-base font-normal font-sans text-stone-600">{exp.startDate} – {exp.current ? 'Present' : exp.endDate}</span>
                        </div>
                        <div className="italic text-stone-700 mb-2">{exp.position}</div>
                        <p className="text-sm whitespace-pre-line leading-relaxed">{exp.description}</p>
                    </div>
                ))}
            </div>
        )}

        <div className="grid grid-cols-2 gap-10">
             {data.education.length > 0 && (
                <div>
                     <h2 className="text-lg font-bold uppercase border-b border-stone-400 mb-5 pb-1 tracking-wide">Education</h2>
                     {data.education.map(edu => (
                         <div key={edu.id} className="mb-4">
                             <div className="font-bold">{edu.school}</div>
                             <div>{edu.degree}</div>
                             <div className="text-stone-600 text-sm">{edu.field}</div>
                             <div className="text-sm italic mt-1 text-stone-500 font-sans">{edu.graduationDate}</div>
                         </div>
                     ))}
                </div>
             )}
             
             {data.skills.length > 0 && (
                 <div>
                      <h2 className="text-lg font-bold uppercase border-b border-stone-400 mb-5 pb-1 tracking-wide">Skills</h2>
                      <div className="text-sm leading-7 font-sans">
                        {data.skills.map(s => s.name).join(' • ')}
                      </div>
                 </div>
             )}
        </div>
    </div>
);

const MinimalTemplate: React.FC<{ data: ResumeData }> = ({ data }) => (
    <div className="p-12 print:p-10 text-stone-800 font-sans">
        <header className="mb-12 flex items-start gap-10">
            {data.personalInfo.profilePicture && (
                 <div className="w-28 h-28 rounded-2xl overflow-hidden flex-shrink-0 bg-stone-100 shadow-inner">
                    <img src={data.personalInfo.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                 </div>
            )}
            <div className="flex-1">
                <h1 className="text-5xl font-light tracking-tight mb-3">{data.personalInfo.fullName}</h1>
                <p className="text-xl text-stone-400 font-light mb-6">{data.targetRole}</p>
                
                <div className="flex flex-wrap gap-6 text-sm text-stone-500">
                    {data.personalInfo.email && <span>{data.personalInfo.email}</span>}
                    {data.personalInfo.phone && <span>{data.personalInfo.phone}</span>}
                    {data.personalInfo.linkedin && <span>{data.personalInfo.linkedin}</span>}
                    {data.personalInfo.location && <span>{data.personalInfo.location}</span>}
                </div>
            </div>
        </header>

        <div className="grid grid-cols-12 gap-12">
            <div className="col-span-8 space-y-10">
                 {data.summary && (
                    <section>
                         <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 mb-3">About</h3>
                         <p className="text-sm leading-7 text-stone-600">{data.summary}</p>
                    </section>
                )}

                {data.experience.length > 0 && (
                    <section>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 mb-6">Work Experience</h3>
                        <div className="space-y-8">
                            {data.experience.map(exp => (
                                <div key={exp.id}>
                                    <div className="flex justify-between items-baseline mb-1">
                                        <div className="font-semibold text-lg">{exp.position}</div>
                                        <div className="text-stone-400 text-xs font-medium">{exp.startDate} - {exp.current ? 'Present' : exp.endDate}</div>
                                    </div>
                                    <div className="text-primary text-sm mb-3 font-medium">{exp.company}</div>
                                    <p className="text-sm text-stone-600 whitespace-pre-wrap leading-relaxed">{exp.description}</p>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </div>

            <div className="col-span-4 space-y-10">
                 {data.education.length > 0 && (
                    <section>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 mb-4">Education</h3>
                         {data.education.map(edu => (
                             <div key={edu.id} className="mb-4">
                                 <div className="font-medium">{edu.school}</div>
                                 <div className="text-sm text-stone-600">{edu.degree}</div>
                                 <div className="text-xs text-stone-400 mt-1">{edu.graduationDate}</div>
                             </div>
                         ))}
                    </section>
                 )}

                 {data.skills.length > 0 && (
                    <section>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 mb-4">Expertise</h3>
                        <div className="flex flex-col gap-2">
                            {data.skills.map(skill => (
                                <div key={skill.id} className="text-sm text-stone-600 pb-2 border-b border-stone-100 last:border-0">{skill.name}</div>
                            ))}
                        </div>
                    </section>
                 )}
                 
                 {data.projects.length > 0 && (
                     <section>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-stone-900 mb-4">Projects</h3>
                         {data.projects.map(proj => (
                             <div key={proj.id} className="mb-4">
                                 <div className="font-medium text-sm">{proj.name}</div>
                                 <div className="text-xs text-stone-500 line-clamp-2">{proj.description}</div>
                             </div>
                         ))}
                     </section>
                 )}
            </div>
        </div>
    </div>
);

export const Preview: React.FC<PreviewProps> = ({ data, scale = 1 }) => {
  const getTemplate = () => {
      switch (data.template) {
          case 'classic': return <ClassicTemplate data={data} />;
          case 'minimal': return <MinimalTemplate data={data} />;
          case 'modern': 
          default: return <ModernTemplate data={data} />;
      }
  };

  return (
    <div 
      id="resume-preview"
      className="bg-white shadow-2xl print:shadow-none mx-auto print:mx-0 overflow-hidden text-stone-800 transition-all duration-300 origin-top"
      style={{ 
        width: '210mm', 
        minHeight: '297mm',
        transform: `scale(${scale})`,
      }}
    >
      {getTemplate()}
    </div>
  );
};
