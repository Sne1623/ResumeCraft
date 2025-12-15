
import React, { useState, useEffect } from 'react';
import { ResumeData, TemplateType, ATSResult } from './types';
import { INITIAL_RESUME_STATE } from './constants';
import { ResumeEditor } from './components/ResumeEditor';
import { ResumePreview } from './components/ResumePreview';
import { DownloadIcon, FileTextIcon, LayoutIcon, SparklesIcon, CheckIcon, WandIcon } from './components/Icons';
import { Button } from './components/UI';
import * as geminiService from './services/geminiService';

// Documentation Component
const Documentation = ({ onClose }: { onClose: () => void }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
        <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[85vh] overflow-y-auto p-8">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">System Documentation</h2>
                <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>
            
            <div className="space-y-6">
                <section>
                    <h3 className="text-lg font-bold text-orange-600 mb-2">Architecture & Workflow</h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                        ResumeCraft is a client-side React application powered by the Google Gemini API.
                        It uses a structured data model (JSON) to maintain resume state, which is dynamically rendered into different templates.
                        <br/><br/>
                        <strong>AI Workflow:</strong>
                        <ul className="list-disc pl-5 mt-2 space-y-1">
                            <li>User inputs data or pastes a job description.</li>
                            <li>Context (Target Role, Keywords) is injected into Gemini Prompts.</li>
                            <li>Gemini Flash 2.5 processes the request and returns structured text or JSON.</li>
                            <li>The app updates the state or displays analysis results immediately.</li>
                        </ul>
                    </p>
                </section>

                <section>
                    <h3 className="text-lg font-bold text-orange-600 mb-2">Features</h3>
                    <ul className="list-disc pl-5 text-sm text-gray-600 space-y-1">
                        <li><strong>Smart Content Gen:</strong> Auto-writes summaries and improves bullet points.</li>
                        <li><strong>Job Match Analysis:</strong> Scores resume against JD and finds gaps.</li>
                        <li><strong>ATS Scanner:</strong> Checks for formatting and keyword issues.</li>
                        <li><strong>Real-time Preview:</strong> Instant feedback on design changes.</li>
                    </ul>
                </section>

                <section>
                    <h3 className="text-lg font-bold text-orange-600 mb-2">Limitations</h3>
                    <p className="text-sm text-gray-600">
                        • <strong>PDF Export:</strong> Relies on the browser's print-to-pdf engine. For best results, use Chrome/Edge on Desktop.<br/>
                        • <strong>DOCX Export:</strong> Currently generates an HTML-based Word document due to browser limitations. Complex formatting may vary in Word.
                    </p>
                </section>
            </div>

            <div className="mt-8 flex justify-end">
                <Button onClick={onClose} className="bg-gray-100 text-gray-800 hover:bg-gray-200">Close Docs</Button>
            </div>
        </div>
    </div>
);

// ATS Result Modal
const ATSModal = ({ result, onClose }: { result: ATSResult, onClose: () => void }) => (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm animate-in fade-in">
        <div className="bg-white rounded-xl shadow-2xl max-w-lg w-full p-6">
             <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
                 <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                     <CheckIcon className="w-5 h-5 text-orange-600" /> ATS Scan Results
                 </h2>
                 <div className="flex flex-col items-end">
                     <span className="text-xs text-gray-500 uppercase">Score</span>
                     <span className={`text-2xl font-bold ${result.score > 80 ? 'text-green-600' : 'text-orange-600'}`}>{result.score}/100</span>
                 </div>
             </div>
             
             <div className="mb-6">
                 <div className="text-sm font-semibold text-gray-700 mb-2">Verdict: <span className="font-normal">{result.verdict}</span></div>
                 <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
                     {result.issues.map((issue, i) => (
                         <div key={i} className="flex gap-3 text-sm text-gray-600 bg-red-50 p-3 rounded-md border border-red-100">
                             <span className="text-red-500 shrink-0">⚠️</span>
                             {issue}
                         </div>
                     ))}
                     {result.issues.length === 0 && (
                        <div className="text-green-600 text-sm flex gap-2 p-3 bg-green-50 rounded-md"><CheckIcon className="w-4 h-4"/> No critical issues found!</div>
                     )}
                 </div>
             </div>

             <div className="flex justify-end">
                 <Button onClick={onClose}>Done</Button>
             </div>
        </div>
    </div>
);

const App = () => {
  const [resumeData, setResumeData] = useState<ResumeData>(() => {
    const saved = localStorage.getItem('resumeData');
    return saved ? JSON.parse(saved) : INITIAL_RESUME_STATE;
  });

  const [template, setTemplate] = useState<TemplateType>('modern');
  const [showDocs, setShowDocs] = useState(false);
  const [showExportMenu, setShowExportMenu] = useState(false);
  
  // ATS State
  const [isScanning, setIsScanning] = useState(false);
  const [atsResult, setAtsResult] = useState<ATSResult | null>(null);

  useEffect(() => {
    localStorage.setItem('resumeData', JSON.stringify(resumeData));
  }, [resumeData]);
  
  const handlePrint = () => {
    window.print();
    setShowExportMenu(false);
  };

  const handleExportHTML = () => {
    const resumeHTML = document.querySelector('.a4-paper')?.outerHTML;
    if (!resumeHTML) return;
    
    const blob = new Blob([`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${resumeData.fullName} - Resume</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <style>@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Merriweather:wght@300;400;700&display=swap');</style>
      </head>
      <body class="bg-white p-0 m-0">${resumeHTML}</body>
      </html>
    `], { type: 'text/html' });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Resume-${resumeData.fullName.replace(/\s+/g, '_')}.html`;
    a.click();
    setShowExportMenu(false);
  };

  const handleExportDOCX = () => {
      const resumeHTML = document.querySelector('.a4-paper')?.outerHTML;
      const preHtml = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'><title>Resume</title></head><body>";
      const postHtml = "</body></html>";
      const html = preHtml+resumeHTML+postHtml;

      const blob = new Blob(['\ufeff', html], {
          type: 'application/msword'
      });
      
      const url = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(html);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `Resume-${resumeData.fullName.replace(/\s+/g, '_')}.doc`;
      a.click();
      setShowExportMenu(false);
  };
  
  const handleATSCheck = async () => {
      setIsScanning(true);
      try {
          const result = await geminiService.checkATS(resumeData);
          setAtsResult(result);
      } catch (e) {
          alert("ATS Scan failed. Please check API key.");
      } finally {
          setIsScanning(false);
      }
  };

  return (
    <div className="min-h-screen flex flex-col h-screen font-sans text-stone-800 bg-stone-100">
      {showDocs && <Documentation onClose={() => setShowDocs(false)} />}
      {atsResult && <ATSModal result={atsResult} onClose={() => setAtsResult(null)} />}

      {/* Navbar */}
      <nav className="bg-white border-b border-stone-200 px-6 h-16 flex justify-between items-center shadow-sm z-30 no-print sticky top-0">
        <div className="flex items-center gap-3">
          <div className="bg-orange-600 text-white p-1.5 rounded-lg shadow-sm">
             <LayoutIcon className="w-5 h-5" />
          </div>
          <span className="text-xl font-bold text-stone-800 tracking-tight">ResumeCraft</span>
        </div>

        {/* Template Selector */}
        <div className="hidden md:flex items-center bg-stone-50 rounded-lg p-1 border border-stone-200">
             {(['modern', 'classic', 'minimal'] as TemplateType[]).map((t) => (
                 <button
                    key={t}
                    onClick={() => setTemplate(t)}
                    className={`px-4 py-1.5 text-xs font-semibold rounded-md capitalize transition-all ${template === t ? 'bg-white text-orange-600 shadow-sm ring-1 ring-black/5' : 'text-stone-500 hover:text-stone-700'}`}
                 >
                    {t}
                 </button>
             ))}
        </div>

        <div className="flex gap-3 items-center">
            <button 
                onClick={handleATSCheck} 
                disabled={isScanning}
                className="text-stone-500 hover:text-stone-800 text-xs font-semibold flex flex-col items-center leading-none gap-1 px-2"
            >
                {isScanning ? <span className="animate-spin">⌛</span> : <CheckIcon className="w-4 h-4" />}
                ATS Check
            </button>
            
            <button 
                onClick={() => setShowDocs(true)} 
                className="text-stone-500 hover:text-stone-800 text-xs font-semibold flex flex-col items-center leading-none gap-1 px-2 border-l border-stone-200"
            >
                <FileTextIcon className="w-4 h-4" />
                Docs
            </button>

            <div className="relative ml-2">
                <Button onClick={() => setShowExportMenu(!showExportMenu)} variant="primary" className="bg-red-600 hover:bg-red-700 border-none text-white shadow-md font-semibold px-6">
                    <DownloadIcon className="w-4 h-4 mr-2" /> Export
                    <svg className={`w-4 h-4 ml-2 transition-transform ${showExportMenu ? 'rotate-180' : ''}`} viewBox="0 0 20 20" fill="currentColor"><path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                </Button>
                
                {showExportMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-stone-100 py-1 z-50 animate-in fade-in zoom-in-95 duration-200">
                        <button onClick={handlePrint} className="w-full text-left px-4 py-3 text-sm text-stone-700 hover:bg-stone-50 flex items-center gap-2">
                            <FileTextIcon className="w-4 h-4 text-stone-400" /> PDF (Print)
                        </button>
                         <button onClick={handleExportHTML} className="w-full text-left px-4 py-3 text-sm text-stone-700 hover:bg-stone-50 flex items-center gap-2 border-t border-stone-50">
                            <LayoutIcon className="w-4 h-4 text-stone-400" /> HTML Web
                        </button>
                         <button onClick={handleExportDOCX} className="w-full text-left px-4 py-3 text-sm text-stone-700 hover:bg-stone-50 flex items-center gap-2 border-t border-stone-50">
                            <FileTextIcon className="w-4 h-4 text-stone-400" /> MS Word (Doc)
                        </button>
                    </div>
                )}
            </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden flex flex-col md:flex-row">
        
        {/* Left: Editor (White Bg) */}
        <div className="w-full md:w-1/2 lg:w-[45%] bg-white border-r border-stone-200 overflow-hidden h-full no-print relative z-10 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
            <ResumeEditor data={resumeData} onChange={setResumeData} />
        </div>

        {/* Right: Preview (Gray Bg) */}
        <div className="w-full md:w-1/2 lg:w-[55%] bg-stone-100 p-4 md:p-8 overflow-y-auto h-full flex justify-center items-start">
            <div className="preview-container shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] transition-transform duration-300 transform scale-[0.5] md:scale-[0.6] lg:scale-[0.7] xl:scale-[0.85] origin-top bg-white">
                <ResumePreview data={resumeData} template={template} />
            </div>
        </div>
      </main>
      
      {/* Mobile Preview Toggle */}
      <div className="md:hidden fixed bottom-6 right-6 z-50 no-print">
          <Button className="rounded-full shadow-lg h-14 w-14 p-0 flex items-center justify-center bg-orange-600 text-white" onClick={() => {
              const previewEl = document.querySelector('.a4-paper');
              previewEl?.scrollIntoView({ behavior: 'smooth' });
          }}>
              <LayoutIcon className="w-6 h-6" />
          </Button>
      </div>
    </div>
  );
};

export default App;
