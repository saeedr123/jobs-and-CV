
import React, { useState, useEffect } from 'react';
import { FileSearch, Copy, Check, RefreshCcw, Sparkles, Printer } from 'lucide-react';
import { generateCoverLetter } from '../services/geminiService';
import { CoverLetter, UserContact } from '../types';

interface CoverLetterGeneratorProps {
  resumeText: string;
  jd: string;
  userContact?: UserContact;
}

const CoverLetterGenerator: React.FC<CoverLetterGeneratorProps> = ({ resumeText, jd, userContact }) => {
  const [data, setData] = useState<CoverLetter | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await generateCoverLetter(resumeText, jd);
        setData(result);
      } catch (error) {
        console.error("Cover letter generation failed:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [resumeText, jd]);

  const handleCopy = () => {
    if (!data) return;
    navigator.clipboard.writeText(data.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-200">
        <RefreshCcw className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
        <h3 className="text-xl font-bold text-slate-800">Drafting Letter...</h3>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="animate-fadeIn space-y-6 pb-20">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between print:hidden">
        <div>
          <h2 className="text-xl font-bold text-slate-800">Tailored Correspondence</h2>
          <p className="text-sm text-slate-500">Business formal narrative for your application.</p>
        </div>
        <div className="flex gap-2">
           <button onClick={() => window.print()} className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-xl font-semibold transition-colors">
            <Printer className="w-4 h-4" /> Export PDF
          </button>
          <button onClick={handleCopy} className="bg-slate-900 text-white px-5 py-2.5 rounded-xl font-semibold transition-colors">
            {copied ? 'Copied' : 'Copy Text'}
          </button>
        </div>
      </div>

      <div className="bg-white p-[4rem] rounded-2xl border border-slate-100 shadow-2xl max-w-[800px] mx-auto print:shadow-none print:border-none print:p-0">
        <div className="mb-12 space-y-1">
          <p className="text-sm font-black text-slate-900 uppercase tracking-widest">{userContact?.fullName || '[YOUR NAME]'}</p>
          <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">{userContact?.location || '[YOUR LOCATION]'}</p>
          <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">{userContact?.email || '[YOUR CONTACT]'}</p>
        </div>

        <div className="mb-10">
          <p className="text-[12px] font-black text-slate-900 uppercase tracking-widest">{new Date().toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>

        <div className="whitespace-pre-wrap text-slate-800 leading-relaxed font-serif text-[14px]">
          {data.content}
        </div>

        <div className="mt-16 pt-12 border-t border-slate-50 text-center print:hidden">
          <p className="text-[10px] text-slate-300 uppercase font-black tracking-widest italic">
            Note: Placeholders like [Hiring Manager Name] should be updated before submission.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CoverLetterGenerator;
