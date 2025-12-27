
import React, { useState, useEffect } from 'react';
import { Code, Copy, Check, RefreshCcw, Database } from 'lucide-react';
import { parseCV } from '../services/geminiService';
import { ParsedCV } from '../types';

interface CVParserProps {
  resumeText: string;
}

const CVParser: React.FC<CVParserProps> = ({ resumeText }) => {
  const [data, setData] = useState<ParsedCV | null>(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const result = await parseCV(resumeText);
        setData(result);
      } catch (error) {
        console.error("Extraction failed:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [resumeText]);

  const handleCopy = () => {
    if (!data) return;
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl border border-slate-200">
        <RefreshCcw className="w-12 h-12 text-indigo-600 animate-spin mb-4" />
        <h3 className="text-xl font-bold text-slate-800">Extracting Structured Data...</h3>
        <p className="text-slate-500">Mapping unstructured text to a standardized JSON schema.</p>
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="animate-fadeIn space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-lg flex items-center justify-center">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-800">CV Data Extraction</h2>
            <p className="text-sm text-slate-500">Clean, machine-readable format for HR systems and ATS.</p>
          </div>
        </div>
        <button 
          onClick={handleCopy}
          className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl hover:bg-slate-800 transition-all font-semibold shadow-md active:scale-95"
        >
          {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          {copied ? 'JSON Copied' : 'Copy JSON'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
            <h3 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Summary</h3>
            <div className="space-y-4">
              <div>
                <span className="block text-xs font-semibold text-slate-400">Full Name</span>
                <p className="text-slate-800 font-medium">{data.personalInfo.fullName}</p>
              </div>
              <div>
                <span className="block text-xs font-semibold text-slate-400">Experience</span>
                <p className="text-slate-800 font-medium">{data.experience.length} Roles Identified</p>
              </div>
              <div>
                <span className="block text-xs font-semibold text-slate-400">Education</span>
                <p className="text-slate-800 font-medium">{data.education.length} Institutions Identified</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-slate-900 rounded-2xl overflow-hidden shadow-2xl">
            <div className="bg-slate-800 px-4 py-2 border-b border-slate-700 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-rose-500"></div>
                <div className="w-3 h-3 rounded-full bg-amber-500"></div>
                <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
                <span className="ml-2 text-xs font-mono text-slate-400 uppercase tracking-widest">cv_extract.json</span>
              </div>
            </div>
            <div className="p-6 max-h-[600px] overflow-auto custom-scrollbar">
              <pre className="text-indigo-300 font-mono text-sm leading-relaxed">
                {JSON.stringify(data, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      </div>
      
      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 8px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #1e293b;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #334155;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #475569;
        }
      `}</style>
    </div>
  );
};

export default CVParser;
