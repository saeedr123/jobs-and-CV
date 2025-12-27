
import React, { useState, useEffect } from 'react';
import { BookOpen, Briefcase, ListChecks, Hash, Info, RefreshCcw, LayoutGrid, Sparkles } from 'lucide-react';
import { parseJD } from '../services/geminiService';
import { ParsedJD } from '../types';

interface JDParserProps {
  jobDescription: string;
}

const JDParser: React.FC<JDParserProps> = ({ jobDescription }) => {
  const [data, setData] = useState<ParsedJD | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await parseJD(jobDescription);
        setData(result);
      } catch (error) {
        console.error("JD Extraction failed:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [jobDescription]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-200">
        <RefreshCcw className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
        <h3 className="text-xl font-bold text-slate-800">Analyzing Job Description...</h3>
        <p className="text-slate-500">Extracting requirements, skills, and ATS keywords.</p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="animate-fadeIn space-y-6">
      {/* Header Info */}
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-xl flex items-center justify-center shrink-0">
              <Briefcase className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{data.title}</h2>
              <p className="text-slate-500 font-medium">{data.company} • {data.location}</p>
            </div>
          </div>
          <div className="bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg text-sm font-bold border border-indigo-100 flex items-center gap-2">
            <Info className="w-4 h-4" />
            {data.experienceLevel}
          </div>
        </div>
        <p className="text-slate-600 leading-relaxed italic border-l-4 border-indigo-200 pl-4 py-1">
          {data.summary}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Required Skills */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <ListChecks className="w-6 h-6 text-emerald-500" />
            <h3 className="text-xl font-bold text-slate-800">Must-Have Skills</h3>
          </div>
          <div className="grid grid-cols-1 gap-3">
            {data.requiredSkills.map((skill, idx) => (
              <div key={idx} className="flex items-center gap-3 p-3 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-100">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"></span>
                <span className="text-sm font-semibold">{skill}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Preferred Skills */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            {/* Fix: Sparkles is now correctly imported */}
            <Sparkles className="w-6 h-6 text-amber-500" />
            <h3 className="text-xl font-bold text-slate-800">Preferred / Bonus Skills</h3>
          </div>
          <div className="flex flex-wrap gap-2">
            {data.preferredSkills.map((skill, idx) => (
              <span key={idx} className="px-4 py-2 bg-amber-50 text-amber-700 rounded-lg text-sm font-medium border border-amber-100">
                {skill}
              </span>
            ))}
          </div>
        </div>

        {/* ATS Keywords Cloud */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm lg:col-span-2">
          <div className="flex items-center gap-2 mb-6">
            <Hash className="w-6 h-6 text-indigo-500" />
            <h3 className="text-xl font-bold text-slate-800">ATS Ranking Keywords</h3>
          </div>
          <p className="text-sm text-slate-500 mb-6">Ensure these exact terms appear in your resume to rank higher in screening algorithms.</p>
          <div className="flex flex-wrap gap-3">
            {data.atsKeywords.map((keyword, idx) => (
              <span 
                key={idx} 
                className="px-4 py-2 bg-slate-900 text-white rounded-full text-xs font-bold hover:bg-indigo-600 transition-colors cursor-default shadow-sm"
              >
                {keyword}
              </span>
            ))}
          </div>
        </div>

        {/* Key Responsibilities */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm lg:col-span-2">
          <div className="flex items-center gap-2 mb-6">
            <LayoutGrid className="w-6 h-6 text-slate-600" />
            <h3 className="text-xl font-bold text-slate-800">Critical Responsibilities</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {data.responsibilities.map((item, idx) => (
              <div key={idx} className="flex items-start gap-3 p-4 rounded-xl border border-slate-100 bg-slate-50/50">
                <div className="mt-1 w-5 h-5 bg-white text-slate-400 border border-slate-200 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0">
                  {idx + 1}
                </div>
                <span className="text-sm text-slate-700 leading-snug">{item}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default JDParser;
