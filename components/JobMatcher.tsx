import React, { useState } from 'react';
import { AnalysisResult } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { Search, CheckCircle, AlertCircle, ArrowRight, Star, ArrowLeft } from 'lucide-react';

interface JobMatcherProps {
  onAnalyze: (jobDescription: string) => Promise<AnalysisResult>;
  isAnalyzing: boolean;
  onClose: () => void;
}

export const JobMatcher: React.FC<JobMatcherProps> = ({ onAnalyze, isAnalyzing, onClose }) => {
  const [jobDescription, setJobDescription] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);

  const handleAnalyze = async () => {
    if (!jobDescription.trim()) return;
    const res = await onAnalyze(jobDescription);
    setResult(res);
  };

  const scoreData = result ? [
    { name: 'Match', value: result.match_score },
    { name: 'Gap', value: 100 - result.match_score }
  ] : [];

  const COLORS = ['#ea580c', '#e7e5e4']; // Orange-600 and Stone-200

  return (
    <div className="bg-white rounded-xl shadow-lg border border-stone-200 overflow-hidden flex flex-col h-full max-h-[80vh] lg:max-h-none">
      <div className="p-4 bg-stone-50 border-b border-stone-200 flex-shrink-0 flex items-center justify-between">
        <div className="flex items-center gap-2">
            <button 
                onClick={onClose}
                className="mr-2 p-1 hover:bg-stone-200 rounded-full text-stone-600 transition-colors"
                title="Back to Editor"
            >
                <ArrowLeft size={20} />
            </button>
            <div>
                <h3 className="text-lg font-bold text-stone-800 flex items-center gap-2">
                <Search size={20} className="text-orange-600" /> ATS Check
                </h3>
                <p className="text-xs text-stone-500 hidden sm:block">Analyze resume against job description</p>
            </div>
        </div>
        <button 
            onClick={onClose}
            className="text-xs font-medium text-orange-600 hover:text-orange-700 underline"
        >
            Back to Editor
        </button>
      </div>
      
      <div className="p-6 overflow-y-auto custom-scrollbar flex-grow">
        <div className="mb-6">
          <textarea
            className="w-full p-4 border border-stone-200 rounded-lg text-sm focus:ring-2 focus:ring-orange-500 focus:border-orange-500 outline-none transition-all h-32 resize-none bg-white text-stone-800"
            placeholder="Paste job description here to check compatibility..."
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
          />
          <button
            onClick={handleAnalyze}
            disabled={isAnalyzing || !jobDescription.trim()}
            className="mt-3 w-full bg-orange-600 hover:bg-orange-700 text-white font-medium py-2 rounded-lg transition-colors flex justify-center items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isAnalyzing ? (
              <>
                <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full"></div>
                Analyzing...
              </>
            ) : (
              'Check Compatibility'
            )}
          </button>
        </div>

        {result && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-6">
            
            {/* Score & Summary Section */}
            <div className="flex flex-col sm:flex-row items-center gap-6 p-4 bg-stone-50 rounded-xl border border-stone-200">
              <div className="w-24 h-24 flex-shrink-0 relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={scoreData}
                      innerRadius={30}
                      outerRadius={40}
                      paddingAngle={0}
                      dataKey="value"
                      startAngle={90}
                      endAngle={-270}
                    >
                      {scoreData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-lg font-bold text-stone-800">{result.match_score}%</span>
                </div>
              </div>
              <div>
                <h4 className="font-bold text-stone-900 mb-1">Match Score Analysis</h4>
                <p className="text-sm text-stone-600 leading-relaxed">{result.analysis_summary}</p>
              </div>
            </div>

            {/* Keyword Analysis */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Matched */}
              <div className="bg-emerald-50/50 rounded-xl p-4 border border-emerald-100">
                <h4 className="text-sm font-semibold text-emerald-800 mb-3 flex items-center gap-2">
                  <CheckCircle size={16} className="text-emerald-600" /> Matched Keywords
                </h4>
                <div className="flex flex-wrap gap-2">
                  {result.keyword_analysis.matched_terms.length > 0 ? (
                    result.keyword_analysis.matched_terms.map((kw, i) => (
                      <span key={i} className="px-2.5 py-1 bg-white text-emerald-700 border border-emerald-200 rounded-md text-xs font-medium shadow-sm">
                        {kw}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-stone-500 italic">No significant matches found.</span>
                  )}
                </div>
              </div>

              {/* Missing */}
              <div className="bg-amber-50/50 rounded-xl p-4 border border-amber-100">
                <h4 className="text-sm font-semibold text-amber-800 mb-3 flex items-center gap-2">
                  <AlertCircle size={16} className="text-amber-600" /> Missing Critical Terms
                </h4>
                <div className="flex flex-wrap gap-2">
                  {result.keyword_analysis.missing_terms.length > 0 ? (
                    result.keyword_analysis.missing_terms.map((kw, i) => (
                      <span key={i} className="px-2.5 py-1 bg-white text-amber-700 border border-amber-200 rounded-md text-xs font-medium shadow-sm">
                        {kw}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-stone-500 italic">No critical keywords missing!</span>
                  )}
                </div>
              </div>
            </div>

            {/* Improvement Suggestions */}
            <div>
              <h4 className="text-sm font-semibold text-stone-800 mb-3 flex items-center gap-2">
                <Star size={16} className="text-orange-600" /> Impact Suggestions
              </h4>
              <ul className="space-y-3">
                {result.improvement_suggestions.map((item, i) => (
                  <li key={i} className="text-sm text-stone-600 bg-white p-4 rounded-xl border border-stone-200 shadow-sm transition-all hover:shadow-md">
                    <div className="flex items-center gap-2 mb-2">
                       <span className="bg-orange-100 text-orange-800 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wide">
                         {item.section}
                       </span>
                    </div>
                    <div className="flex gap-3">
                       <ArrowRight size={16} className="text-orange-400 flex-shrink-0 mt-0.5" />
                       <span className="leading-relaxed">{item.suggestion}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};