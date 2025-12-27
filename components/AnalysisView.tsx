
import React from 'react';
import { 
  CheckCircle2, 
  Target, 
  Award, 
  XCircle,
  Hash,
  ChevronRight,
  TrendingUp,
  Brain,
  GraduationCap,
  History,
  AlertCircle,
  HelpCircle,
  Info
} from 'lucide-react';
import { AnalysisResult } from '../types';

interface AnalysisViewProps {
  analysis: AnalysisResult;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ analysis }) => {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-emerald-600';
    if (score >= 60) return 'text-amber-600';
    return 'text-rose-600';
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return 'bg-emerald-50 border-emerald-100';
    if (score >= 60) return 'bg-amber-50 border-amber-100';
    return 'bg-rose-50 border-rose-100';
  };

  const categories = [
    { name: 'Technical Fit', score: analysis.categoryScores.technical, icon: Brain, color: 'text-indigo-600' },
    { name: 'Experience', score: analysis.categoryScores.experience, icon: History, color: 'text-emerald-600' },
    { name: 'Education', score: analysis.categoryScores.education, icon: GraduationCap, color: 'text-amber-600' },
    { name: 'Soft Skills', score: analysis.categoryScores.softSkills, icon: TrendingUp, color: 'text-rose-600' },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 animate-fadeIn pb-6">
      {/* Primary Score Column */}
      <div className={`col-span-1 p-10 rounded-[2.5rem] border ${getScoreBg(analysis.score)} shadow-lg flex flex-col items-center text-center justify-center relative overflow-hidden`}>
        <div className="absolute top-0 right-0 p-4 opacity-5">
          <Target className="w-24 h-24" />
        </div>
        
        <div className="relative mb-8">
          <svg className="w-48 h-48 transform -rotate-90">
            <circle cx="96" cy="96" r="84" stroke="currentColor" strokeWidth="14" fill="transparent" className="text-slate-200" />
            <circle
              cx="96"
              cy="96"
              r="84"
              stroke="currentColor"
              strokeWidth="14"
              fill="transparent"
              strokeDasharray={527}
              strokeDashoffset={527 - (527 * analysis.score) / 100}
              className={`${getScoreColor(analysis.score)} transition-all duration-1000 ease-out`}
              strokeLinecap="round"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className={`text-6xl font-black ${getScoreColor(analysis.score)}`}>{analysis.score}</span>
            <span className="text-[10px] uppercase font-black text-slate-400 tracking-[0.3em] mt-2">Match Index</span>
          </div>
        </div>
        
        <div className="bg-white p-5 rounded-3xl border border-slate-100 shadow-xl w-full mb-8">
          <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest block mb-2">Strategy Recommendation</span>
          <p className="text-sm font-black text-slate-900 leading-tight">
            {analysis.recommendation}
          </p>
        </div>

        <p className="text-sm text-slate-500 leading-relaxed font-medium italic px-4">
          "{analysis.summary}"
        </p>
      </div>

      {/* Categories & Insights */}
      <div className="col-span-1 md:col-span-2 space-y-8">
        {/* Dimensions */}
        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-xl">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
              <TrendingUp className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-black text-slate-900 tracking-tight">Professional Compatibility</h3>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-8">
            {categories.map((cat, idx) => (
              <div key={idx} className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <cat.icon className={`w-4 h-4 ${cat.color}`} />
                    <span className="text-sm font-bold text-slate-500 uppercase tracking-widest">{cat.name}</span>
                  </div>
                  <span className={`text-base font-black ${cat.color}`}>{cat.score}%</span>
                </div>
                <div className="w-full bg-slate-50 rounded-full h-3 overflow-hidden border border-slate-100 p-0.5">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ${cat.color.replace('text', 'bg')}`}
                    style={{ width: `${cat.score}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* AI Clarifications - NEW FEATURE */}
        {analysis.clarificationNeeded && analysis.clarificationNeeded.length > 0 && (
          <div className="bg-indigo-50 p-8 rounded-[2rem] border border-indigo-100 shadow-sm">
            <h3 className="text-sm font-black text-indigo-900 mb-5 flex items-center gap-2 uppercase tracking-widest">
              <HelpCircle className="w-5 h-5" /> Expert Clarifications Needed
            </h3>
            <div className="space-y-3">
              {analysis.clarificationNeeded.map((q, i) => (
                <div key={i} className="bg-white/80 p-4 rounded-2xl flex items-start gap-3 border border-indigo-200/50">
                  <Info className="w-4 h-4 text-indigo-500 mt-1 shrink-0" />
                  <p className="text-xs font-bold text-indigo-900">{q}</p>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[10px] text-indigo-400 font-bold uppercase tracking-widest">Tip: Adding these details will significantly boost your score.</p>
          </div>
        )}

        {/* Detailed Gap Analysis */}
        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-xl">
           <h3 className="text-sm font-black text-slate-900 mb-8 flex items-center gap-2 uppercase tracking-widest">
              <AlertCircle className="w-5 h-5 text-rose-500" /> Critical Gap Analysis
            </h3>
            <div className="space-y-4">
              {analysis.detailedGapAnalysis.map((gap, i) => (
                <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl border border-slate-50 bg-slate-50/30">
                  <div className="flex items-start gap-4">
                    <div className={`w-2 h-10 rounded-full shrink-0 ${gap.impact === 'High' ? 'bg-rose-500' : gap.impact === 'Medium' ? 'bg-amber-400' : 'bg-slate-300'}`} />
                    <div>
                      <h4 className="text-sm font-black text-slate-800">{gap.skill}</h4>
                      <p className="text-xs text-slate-500 font-medium">Impact: <span className="font-bold">{gap.impact}</span></p>
                    </div>
                  </div>
                  <div className="bg-white px-4 py-2 rounded-xl border border-slate-100 text-[10px] font-bold text-slate-600 max-w-sm">
                    <span className="text-emerald-600 block mb-1">PRO FIX:</span>
                    {gap.fix}
                  </div>
                </div>
              ))}
            </div>
        </div>
      </div>

      {/* Strategic Keywords */}
      <div className="col-span-1 md:col-span-3 bg-slate-950 text-white p-12 rounded-[3.5rem] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 opacity-5 scale-150">
          <Hash className="w-64 h-64" />
        </div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-10 relative z-10">
          <div className="max-w-xl">
            <h3 className="text-2xl font-black mb-4 flex items-center gap-3 text-indigo-400 tracking-tight">
              <Hash className="w-7 h-7" />
              Strategic Keyword DNA
            </h3>
            <p className="text-slate-400 text-base leading-relaxed font-medium">
              These semantic markers are critical for ranking high in corporate ATS algorithms. Inject these terms into your resume bullets to bypass automated filters.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            {analysis.missingKeywords.map((k, idx) => (
              <span key={idx} className="px-5 py-2.5 bg-white/5 text-indigo-300 border border-indigo-400/20 rounded-2xl text-xs font-black uppercase tracking-[0.2em] hover:bg-white/10 transition-colors">
                {k}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalysisView;
