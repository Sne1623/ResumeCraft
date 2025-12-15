
import React from 'react';
import { ResumeData, TemplateType } from '../types';

interface ResumePreviewProps {
  data: ResumeData;
  template: TemplateType;
}

export const ResumePreview: React.FC<ResumePreviewProps> = ({ data, template }) => {
  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    // Handle YYYY-MM
    if (dateStr.length === 7) {
        const [year, month] = dateStr.split('-');
        const date = new Date(parseInt(year), parseInt(month)-1);
        return date.toLocaleDateString('en-US', { month: '2-digit', year: 'numeric' });
    }
    return dateStr;
  };

  // --------------------------------------------------------------------------
  // MODERN TEMPLATE (Split Layout: Dark Warm Sidebar, White Main)
  // --------------------------------------------------------------------------
  const ModernTemplate = () => (
    <div className="flex h-full min-h-[297mm]">
      {/* Left Sidebar (Dark Warm Stone) */}
      <div className="w-[35%] bg-stone-900 text-stone-300 p-8 flex flex-col items-center text-center border-r border-stone-800">
          
          {data.profilePicture && (
              <div className="w-32 h-32 rounded-full border-4 border-stone-800 overflow-hidden mb-6 shadow-md shrink-0">
                  <img src={data.profilePicture} alt={data.fullName} className="w-full h-full object-cover" />
              </div>
          )}

          <div className="mb-10 w-full">
            <h1 className="text-2xl font-bold uppercase tracking-widest leading-tight mb-2 text-white">{data.fullName}</h1>
            <div className="text-orange-400 font-medium text-xs uppercase tracking-wide">{data.experience[0]?.position || 'Professional'}</div>
          </div>

          <div className="mb-10 w-full text-left">
              <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-4 border-b border-stone-700 pb-1">Contact</h3>
              <div className="space-y-3 text-sm text-stone-400">
                  {data.email && (
                      <div className="flex items-center gap-3">
                          <span className="text-orange-500">✉</span> <span className="break-all">{data.email}</span>
                      </div>
                  )}
                  {data.phone && (
                      <div className="flex items-center gap-3">
                           <span className="text-orange-500">📞</span> <span>{data.phone}</span>
                      </div>
                  )}
                  {data.location && (
                      <div className="flex items-center gap-3">
                           <span className="text-orange-500">📍</span> <span>{data.location}</span>
                      </div>
                  )}
                   {data.website && (
                      <div className="flex items-center gap-3">
                           <span className="text-orange-500">🌐</span> <span className="break-all">{data.website}</span>
                      </div>
                  )}
                  {data.linkedin && (
                      <div className="flex items-center gap-3">
                           <span className="text-orange-500">in</span> <span className="break-all">{data.linkedin.replace('https://','')}</span>
                      </div>
                  )}
              </div>
          </div>

          <div className="mb-10 flex-1 w-full text-left">
              <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-4 border-b border-stone-700 pb-1">Education</h3>
              <div className="space-y-6">
                {data.education.map((edu) => (
                    <div key={edu.id}>
                        <div className="text-white font-bold text-sm">{edu.degree}</div>
                        <div className="text-stone-400 text-xs mb-1">{edu.school}</div>
                        <div className="text-stone-500 text-xs italic">{formatDate(edu.startDate)} - {formatDate(edu.endDate)}</div>
                    </div>
                ))}
              </div>
          </div>

          {data.skills.length > 0 && (
              <div className="w-full text-left">
                  <h3 className="text-xs font-bold text-white uppercase tracking-widest mb-4 border-b border-stone-700 pb-1">Skills</h3>
                  <div className="flex flex-wrap gap-2">
                      {data.skills.map(s => (
                          <span key={s} className="text-xs bg-stone-800 text-stone-300 px-2 py-1 rounded border border-stone-700 shadow-sm">{s}</span>
                      ))}
                  </div>
              </div>
          )}
      </div>

      {/* Right Content (White with Warm Accents) */}
      <div className="w-[65%] bg-white p-10 text-stone-800">
          {data.summary && (
              <section className="mb-10">
                  <h2 className="text-sm font-bold text-orange-700 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <span className="w-2 h-2 bg-orange-600 rounded-full"></span> Profile
                  </h2>
                  <p className="text-sm leading-7 text-stone-600 text-justify">{data.summary}</p>
              </section>
          )}

          {data.experience.length > 0 && (
              <section className="mb-10">
                   <h2 className="text-sm font-bold text-orange-700 uppercase tracking-widest mb-6 flex items-center gap-2">
                       <span className="w-2 h-2 bg-orange-600 rounded-full"></span> Experience
                   </h2>
                   <div className="space-y-8">
                       {data.experience.map(exp => (
                           <div key={exp.id} className="relative border-l-2 border-stone-100 pl-4 ml-1">
                               <div className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-stone-200"></div>
                               <div className="flex justify-between items-start mb-1">
                                   <h3 className="font-bold text-lg text-stone-900">{exp.position}</h3>
                                   <span className="text-xs bg-amber-50 text-amber-800 px-2 py-1 rounded font-medium whitespace-nowrap border border-amber-100">
                                       {formatDate(exp.startDate)} - {exp.current ? 'Present' : formatDate(exp.endDate)}
                                   </span>
                               </div>
                               <div className="text-sm text-orange-600 font-semibold mb-3">{exp.company}</div>
                               <div className="text-sm leading-relaxed text-stone-600 whitespace-pre-line pl-1">{exp.description}</div>
                           </div>
                       ))}
                   </div>
              </section>
          )}

          {data.projects.length > 0 && (
              <section>
                   <h2 className="text-sm font-bold text-orange-700 uppercase tracking-widest mb-6 flex items-center gap-2">
                        <span className="w-2 h-2 bg-orange-600 rounded-full"></span> Projects
                   </h2>
                   <div className="space-y-6">
                       {data.projects.map(proj => (
                           <div key={proj.id}>
                               <div className="flex justify-between items-baseline mb-1">
                                   <h3 className="font-bold text-base text-stone-900">{proj.name}</h3>
                                   {proj.link && <a href={`https://${proj.link}`} target="_blank" className="text-xs text-orange-500 hover:underline">{proj.link}</a>}
                               </div>
                               <div className="text-sm leading-relaxed text-stone-600">{proj.description}</div>
                           </div>
                       ))}
                   </div>
              </section>
          )}
      </div>
    </div>
  );

  // --------------------------------------------------------------------------
  // CLASSIC TEMPLATE (Serif, Traditional, Warm Earthy Header)
  // --------------------------------------------------------------------------
  const ClassicTemplate = () => (
    <div className="p-12 font-serif text-stone-900 h-full bg-[#fdfbf7]">
        <header className="border-b-4 border-stone-800 pb-6 mb-8 flex items-center justify-between">
            <div className="flex-1">
                <h1 className="text-4xl font-bold uppercase mb-3 tracking-wide text-stone-900">{data.fullName}</h1>
                <div className="text-sm flex flex-wrap gap-x-4 gap-y-1 text-stone-600 italic">
                     {data.email && <span>{data.email}</span>}
                     {data.phone && <span>• {data.phone}</span>}
                     {data.location && <span>• {data.location}</span>}
                     {data.linkedin && <span>• {data.linkedin.replace('https://','')}</span>}
                </div>
            </div>
            {data.profilePicture && (
                <div className="w-24 h-24 shrink-0 ml-6 border border-stone-200 shadow-sm bg-white p-1">
                    <img src={data.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                </div>
            )}
        </header>

        {data.summary && (
            <section className="mb-8">
                 <h2 className="font-bold text-base uppercase border-b border-orange-200 text-orange-900 mb-3 pb-1 tracking-wide">Professional Summary</h2>
                 <p className="text-sm leading-6 text-justify text-stone-800">{data.summary}</p>
            </section>
        )}

        {data.experience.length > 0 && (
            <section className="mb-8">
                <h2 className="font-bold text-base uppercase border-b border-orange-200 text-orange-900 mb-4 pb-1 tracking-wide">Experience</h2>
                <div className="space-y-6">
                    {data.experience.map((exp) => (
                        <div key={exp.id}>
                            <div className="flex justify-between font-bold text-base text-stone-900">
                                <span>{exp.company}</span>
                                <span className="font-normal text-sm italic text-stone-600">{formatDate(exp.startDate)} – {exp.current ? 'Present' : formatDate(exp.endDate)}</span>
                            </div>
                            <div className="italic text-sm mb-2 font-semibold text-orange-800">{exp.position}</div>
                            <div className="text-sm leading-6 whitespace-pre-line pl-2 text-stone-700">{exp.description}</div>
                        </div>
                    ))}
                </div>
            </section>
        )}

        <div className="grid grid-cols-12 gap-8">
            <div className="col-span-8">
                {data.projects.length > 0 && (
                    <section className="mb-6">
                        <h2 className="font-bold text-base uppercase border-b border-orange-200 text-orange-900 mb-3 pb-1 tracking-wide">Projects</h2>
                        {data.projects.map(proj => (
                            <div key={proj.id} className="mb-4">
                                <div className="font-bold text-sm text-stone-900">{proj.name}</div>
                                <div className="text-sm leading-relaxed text-stone-700">{proj.description}</div>
                            </div>
                        ))}
                    </section>
                )}
            </div>
            <div className="col-span-4">
                 {data.education.length > 0 && (
                    <section className="mb-6">
                        <h2 className="font-bold text-base uppercase border-b border-orange-200 text-orange-900 mb-3 pb-1 tracking-wide">Education</h2>
                        {data.education.map(edu => (
                            <div key={edu.id} className="mb-3">
                                <div className="font-bold text-sm text-stone-900">{edu.school}</div>
                                <div className="text-sm italic text-stone-600">{edu.degree}</div>
                                <div className="text-xs text-stone-500 mt-1">{formatDate(edu.startDate)} - {formatDate(edu.endDate)}</div>
                            </div>
                        ))}
                    </section>
                )}
                 {data.skills.length > 0 && (
                    <section className="mb-6">
                        <h2 className="font-bold text-base uppercase border-b border-orange-200 text-orange-900 mb-3 pb-1 tracking-wide">Skills</h2>
                        <div className="text-sm leading-6 text-stone-800">
                            {data.skills.join(', ')}
                        </div>
                    </section>
                )}
            </div>
        </div>
    </div>
  );

  // --------------------------------------------------------------------------
  // MINIMAL TEMPLATE (Clean, Left Align, Sans, Earth Tones)
  // --------------------------------------------------------------------------
  const MinimalTemplate = () => (
      <div className="p-14 font-sans text-stone-800 h-full bg-white">
          <header className="mb-12 flex items-start gap-8">
              {data.profilePicture && (
                  <div className="w-32 h-32 rounded-full overflow-hidden shrink-0 border border-stone-100">
                      <img src={data.profilePicture} alt="Profile" className="w-full h-full object-cover" />
                  </div>
              )}
              <div className="flex-1 pt-2">
                  <h1 className="text-5xl font-light text-stone-900 mb-6 tracking-tight">{data.fullName}</h1>
                  <div className="flex flex-wrap gap-6 text-xs text-stone-500 uppercase tracking-widest border-t border-stone-200 pt-6">
                      {data.email && <div>{data.email}</div>}
                      {data.phone && <div>{data.phone}</div>}
                      {data.location && <div>{data.location}</div>}
                  </div>
              </div>
          </header>

          <div className="grid grid-cols-12 gap-12">
              {/* Left Column (Main) */}
              <div className="col-span-8">
                  {data.summary && (
                      <div className="mb-10">
                           <h3 className="text-xs font-bold uppercase tracking-widest text-orange-800/60 mb-4">Profile</h3>
                          <p className="text-sm leading-7 text-stone-600">{data.summary}</p>
                      </div>
                  )}

                  {data.experience.length > 0 && (
                      <div>
                           <h3 className="text-xs font-bold uppercase tracking-widest text-orange-800/60 mb-6">Experience</h3>
                           <div className="space-y-10">
                               {data.experience.map(exp => (
                                   <div key={exp.id}>
                                       <div className="flex justify-between items-baseline mb-1">
                                           <h4 className="font-bold text-lg text-stone-900">{exp.position}</h4>
                                       </div>
                                       <div className="text-xs text-stone-500 mb-3 uppercase tracking-wide">
                                           <span className="font-semibold text-orange-700">{exp.company}</span> <span className="mx-1 text-stone-300">/</span> {formatDate(exp.startDate)} — {exp.current ? 'Present' : formatDate(exp.endDate)}
                                       </div>
                                       <p className="text-sm leading-relaxed text-stone-600 whitespace-pre-line">{exp.description}</p>
                                   </div>
                               ))}
                           </div>
                      </div>
                  )}
              </div>

              {/* Right Column (Side) */}
              <div className="col-span-4 pt-1">
                  {data.education.length > 0 && (
                      <div className="mb-10">
                          <h3 className="text-xs font-bold uppercase tracking-widest text-orange-800/60 mb-4">Education</h3>
                          {data.education.map(edu => (
                              <div key={edu.id} className="mb-4">
                                  <div className="font-bold text-sm text-stone-900">{edu.school}</div>
                                  <div className="text-xs text-stone-600 mb-1">{edu.degree}</div>
                                  <div className="text-xs text-stone-400">{new Date(edu.startDate).getFullYear()} - {new Date(edu.endDate).getFullYear() || 'Present'}</div>
                              </div>
                          ))}
                      </div>
                  )}

                  {data.skills.length > 0 && (
                       <div>
                          <h3 className="text-xs font-bold uppercase tracking-widest text-orange-800/60 mb-4">Skills</h3>
                          <div className="flex flex-col gap-2">
                              {data.skills.map(s => <span key={s} className="text-sm text-stone-600 border-b border-stone-100 pb-1">{s}</span>)}
                          </div>
                       </div>
                  )}
                  
                  {(data.linkedin || data.website) && (
                      <div className="mt-10">
                          <h3 className="text-xs font-bold uppercase tracking-widest text-orange-800/60 mb-4">Links</h3>
                          <div className="flex flex-col gap-2 text-sm text-stone-600 truncate">
                              {data.website && <div className="hover:text-orange-600">{data.website}</div>}
                              {data.linkedin && <div className="hover:text-orange-600">{data.linkedin.replace('https://','')}</div>}
                          </div>
                      </div>
                  )}
              </div>
          </div>
      </div>
  );

  return (
    <div className="a4-paper bg-white mx-auto shadow-2xl overflow-hidden text-left">
        {template === 'modern' && <ModernTemplate />}
        {template === 'classic' && <ClassicTemplate />}
        {template === 'minimal' && <MinimalTemplate />}
    </div>
  );
};
