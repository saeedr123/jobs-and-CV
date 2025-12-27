
import React, { useState, useEffect, useRef } from 'react';
import { RefreshCcw, Printer, ArrowRight, Copy, Check, Layout } from 'lucide-react';
import { rewriteResume } from '../services/geminiService';
import { RewrittenResume, UserContact } from '../types';
import ResumePreview, { TemplateType } from './ResumePreview';

interface ResumeEditorProps {
  resumeText: string;
  jd: string;
  scratchResume?: RewrittenResume | null;
  userContact?: UserContact;
}

const ResumeEditor: React.FC<ResumeEditorProps> = ({ resumeText, jd, scratchResume, userContact }) => {
  const [data, setData] = useState<RewrittenResume | null>(scratchResume || null);
  const [loading, setLoading] = useState(!scratchResume);
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'comparison' | 'document'>(scratchResume ? 'document' : 'comparison');
  const [activeTemplate, setActiveTemplate] = useState<TemplateType>('modern');
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scratchResume) {
      setData(scratchResume);
      setLoading(false);
      return;
    }
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await rewriteResume(resumeText, jd);
        setData(result);
      } catch (error) {
        console.error("Rewrite failed:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [resumeText, jd, scratchResume]);

  const handleCopy = () => {
    if (!data) return;
    const text = `${data.summary}\n\nEXPERIENCE\n${data.experience.map(e => `${e.title} @ ${e.company}\n${e.rewrittenBullets.join('\n')}`).join('\n\n')}\n\nSKILLS: ${data.skills.join(', ')}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    setViewMode('document');
    setTimeout(() => {
      window.print();
    }, 150);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[2.5rem] border border-slate-100 shadow-xl">
        <RefreshCcw className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
        <h3 className="text-xl font-black text-slate-800 tracking-tight">Optimizing Professional Narrative...</h3>
        <p className="text-sm text-slate-400 font-medium">Applying STAR methodology to your bullets.</p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="animate-fadeIn space-y-6 pb-20">
      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-xl flex flex-col lg:flex-row items-center justify-between gap-6 no-print">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600">
            <Layout className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-slate-900 tracking-tight">Tailored CV Hub</h2>
            <p className="text-sm text-slate-500 font-medium">Optimized for high-impact applications.</p>
          </div>
        </div>
        
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-1 bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
            <button onClick={() => setViewMode('comparison')} className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'comparison' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-400'}`}>Review</button>
            <button onClick={() => setViewMode('document')} className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${viewMode === 'document' ? 'bg-white text-indigo-600 shadow-md' : 'text-slate-400'}`}>Print View</button>
          </div>

          <div className="flex gap-2">
            <button onClick={handlePrint} className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-emerald-100 transition-all">
              <Printer className="w-4 h-4" /> Export PDF
            </button>
            <button onClick={handleCopy} className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-2xl font-black text-[10px] uppercase tracking-widest flex items-center gap-2 transition-all">
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied' : 'Copy Text'}
            </button>
          </div>
        </div>
      </div>

      {viewMode === 'comparison' ? (
        <div className="space-y-8 no-print">
          <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-xl">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-4">Strategic Narrative</h3>
            <div className="relative">
              <div className="absolute -left-6 top-0 bottom-0 w-1 bg-indigo-600 rounded-full" />
              <p className="text-lg font-medium text-slate-800 leading-relaxed italic pl-4">"{data.summary}"</p>
            </div>
          </div>
          
          <div className="grid grid-cols-1 gap-6">
            {data.experience.map((exp, idx) => (
              <div key={idx} className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl overflow-hidden">
                <div className="bg-slate-50/50 p-6 border-b border-slate-100 flex items-center justify-between">
                  <h4 className="font-black text-slate-900">{exp.title} <span className="text-indigo-400 mx-2">@</span> {exp.company}</h4>
                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{exp.period}</span>
                </div>
                <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-12">
                  <div className="opacity-40 grayscale group hover:grayscale-0 hover:opacity-100 transition-all">
                    <h5 className="text-[9px] font-black uppercase tracking-widest mb-4 text-slate-400">Before Analysis</h5>
                    <ul className="text-sm space-y-2 text-slate-600">{exp.bullets.map((b, i) => <li key={i} className="flex gap-2"><span>•</span> {b}</li>)}</ul>
                  </div>
                  <div>
                    <h5 className="text-[9px] font-black text-emerald-600 uppercase tracking-widest mb-4 flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> STAR Optimized
                    </h5>
                    <ul className="text-sm space-y-3 font-semibold text-slate-800">{exp.rewrittenBullets.map((b, i) => <li key={i} className="flex gap-3"><ArrowRight className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" /> {b}</li>)}</ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex justify-center gap-4 no-print">
            {(['modern', 'classic', 'minimal'] as TemplateType[]).map((t) => (
              <button
                key={t}
                onClick={() => setActiveTemplate(t)}
                className={`px-6 py-3 rounded-full text-[10px] font-black uppercase tracking-widest transition-all ${
                  activeTemplate === t 
                  ? 'bg-indigo-600 text-white shadow-xl' 
                  : 'bg-white text-slate-400 border border-slate-100 hover:bg-slate-50'
                }`}
              >
                {t} Style
              </button>
            ))}
          </div>

          <div className="bg-slate-50 p-6 sm:p-16 rounded-[4rem] border border-slate-200 shadow-inner print:bg-white print:p-0 print:border-none print:shadow-none transition-colors duration-500">
            <ResumePreview 
              ref={previewRef} 
              data={data} 
              userContact={userContact} 
              templateKey={activeTemplate} 
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeEditor;
