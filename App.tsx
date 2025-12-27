
import React, { useState, useRef } from 'react';
import { 
  CheckCircle2, 
  RefreshCcw,
  BookOpen,
  Upload,
  Type as TypeIcon,
  X,
  File as FileIcon,
  FileText,
  Linkedin,
  UserPlus,
  Download,
  Printer,
  Mail,
  Phone,
  ArrowLeft
} from 'lucide-react';
import mammoth from 'mammoth';
import { analyzeResume, parseCV, parseJD, generateCVFromJD } from './services/geminiService';
import { AnalysisResult, ParsedCV, ParsedJD, FormData as FormDataType, RewrittenResume, UserContact } from './types';

// Components
import Header from './components/Header';
import AnalysisView from './components/AnalysisView';
import ResumeEditor from './components/ResumeEditor';
import CoverLetterGenerator from './components/CoverLetterGenerator';
import JDParser from './components/JDParser';

type WorkflowStep = 'cv_input' | 'user_info' | 'jd_input' | 'match_results' | 'optimization';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExport: (type: 'cv' | 'cl') => void;
  userContact: UserContact;
  setUserContact: React.Dispatch<React.SetStateAction<UserContact>>;
}

const ExportModal: React.FC<ExportModalProps> = ({ 
  isOpen, 
  onClose, 
  onExport, 
  userContact, 
  setUserContact 
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fadeIn no-print">
      <div className="bg-white w-full max-w-md rounded-[2.5rem] p-8 shadow-2xl transform transition-all relative border border-slate-100">
        <button onClick={onClose} className="absolute top-6 right-6 text-slate-400 hover:text-slate-900 transition-colors">
          <X className="w-6 h-6" />
        </button>

        <div className="text-center space-y-2 mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-50 rounded-2xl mb-4">
            <Printer className="text-indigo-600 w-8 h-8" />
          </div>
          <h3 className="text-2xl font-black text-slate-900 tracking-tight">Export Documents</h3>
          <p className="text-sm text-slate-500 font-medium leading-relaxed">
            Verify contact details for the header before exporting.
          </p>
        </div>

        <div className="space-y-4 mb-8">
          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2 mb-2 block">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="email" 
                placeholder="name@example.com"
                className="w-full pl-11 pr-4 py-4 rounded-2xl border-2 border-slate-50 focus:border-indigo-600 outline-none transition-all font-medium text-sm"
                value={userContact.email}
                onChange={(e) => setUserContact({ ...userContact, email: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-2 mb-2 block">Phone Number</label>
            <div className="relative">
              <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="tel" 
                placeholder="+1 (555) 000-0000"
                className="w-full pl-11 pr-4 py-4 rounded-2xl border-2 border-slate-50 focus:border-indigo-600 outline-none transition-all font-medium text-sm"
                value={userContact.phone}
                onChange={(e) => setUserContact({ ...userContact, phone: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={() => onExport('cv')}
            className="flex flex-col items-center gap-2 p-4 rounded-2xl border-2 border-slate-50 hover:border-indigo-600 hover:bg-indigo-50 transition-all group"
          >
            <FileText className="w-6 h-6 text-slate-400 group-hover:text-indigo-600" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">Print CV</span>
          </button>
          <button 
            onClick={() => onExport('cl')}
            className="flex flex-col items-center gap-2 p-4 rounded-2xl border-2 border-slate-50 hover:border-indigo-600 hover:bg-indigo-50 transition-all group"
          >
            <BookOpen className="w-6 h-6 text-slate-400 group-hover:text-indigo-600" />
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-900">Print Letter</span>
          </button>
        </div>

        <button 
          onClick={onClose}
          className="w-full mt-6 text-[10px] font-black uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

const App: React.FC = () => {
  const [step, setStep] = useState<WorkflowStep>('cv_input');
  const [formData, setFormData] = useState<FormDataType>({ resumeText: '', jobDescription: '' });
  const [showDebug, setShowDebug] = useState(false);
  const [isCreatingFromScratch, setIsCreatingFromScratch] = useState(false);
  
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [jdFile, setJdFile] = useState<File | null>(null);
  const [jdUrl, setJdUrl] = useState('');
  const [jdInputMode, setJdInputMode] = useState<'text' | 'file' | 'link'>('text');
  
  const [userContact, setUserContact] = useState<UserContact>({ fullName: '', email: '', phone: '', location: '', briefBio: '' });
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState('');
  
  const [parsedCV, setParsedCV] = useState<ParsedCV | null>(null);
  const [parsedJD, setParsedJD] = useState<ParsedJD | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [scratchResume, setScratchResume] = useState<RewrittenResume | null>(null);
  
  const [activeTab, setActiveTab] = useState<'analysis' | 'jd-parser' | 'rewrite' | 'cover-letter' | 'parser'>('analysis');

  const cvFileInputRef = useRef<HTMLInputElement>(null);
  const jdFileInputRef = useRef<HTMLInputElement>(null);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = (error) => reject(error);
    });
  };

  const handleFileChange = async (file: File, type: 'cv' | 'jd') => {
    const ext = file.name.split('.').pop()?.toLowerCase();
    if (ext === 'docx') {
      try {
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        if (type === 'cv') { setFormData(p => ({ ...p, resumeText: result.value })); setCvFile(null); }
        else { setFormData(p => ({ ...p, jobDescription: result.value })); setJdFile(null); }
      } catch (err) { alert("Docx parsing failed."); }
    } else if (ext === 'pdf') {
      if (type === 'cv') setCvFile(file); else setJdFile(file);
    }
  };

  const handleCVSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLoadingMessage('Parsing candidate profile...');
    try {
      let input: string | { data: string; mimeType: string };
      if (cvFile) {
        const base64 = await fileToBase64(cvFile);
        input = { data: base64, mimeType: 'application/pdf' };
      } else {
        if (!formData.resumeText) throw new Error("Resume content is required.");
        input = formData.resumeText;
      }
      const cv = await parseCV(input);
      setParsedCV(cv);
      setUserContact(prev => ({
        ...prev,
        fullName: cv.personalInfo.fullName,
        email: cv.personalInfo.email,
        phone: cv.personalInfo.phone,
        location: cv.personalInfo.location
      }));
      setStep('jd_input');
    } catch (error: any) {
      alert(error.message || "CV process failed.");
    } finally {
      setLoading(false);
    }
  };

  const startFromScratch = () => {
    setIsCreatingFromScratch(true);
    setStep('user_info');
  };

  const handleJDSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setLoadingMessage('Analyzing Job Requirements...');
    
    try {
      let input: string | { data: string; mimeType: string };
      if (jdInputMode === 'link' && jdUrl) { input = jdUrl; }
      else if (jdInputMode === 'file' && jdFile) {
        const base64 = await fileToBase64(jdFile);
        input = { data: base64, mimeType: jdFile.type };
      } else {
        if (!formData.jobDescription) throw new Error("JD is required.");
        input = formData.jobDescription;
      }

      const jdResult = await parseJD(input);
      setParsedJD(jdResult);

      if (isCreatingFromScratch) {
        setLoadingMessage('Architecting your new professional assets...');
        const resume = await generateCVFromJD(formData.jobDescription || jdResult.summary, JSON.stringify(userContact));
        setScratchResume(resume);
        setAnalysis({
          score: 100,
          matchPercentage: 100,
          summary: "Drafted a unique, high-fidelity resume precisely aligned with this JD.",
          strengths: ["Bespoke Narrative", "Full Keyword Integration"],
          gaps: [],
          missingKeywords: [],
          recommendation: "Review the tailored documents and export to PDF.",
          categoryScores: { technical: 100, experience: 100, education: 100, softSkills: 100 },
          atsCheck: { score: 100, issues: [] },
          detailedGapAnalysis: []
        });
        setStep('optimization');
        setActiveTab('rewrite');
      } else if (parsedCV && jdResult) {
        const result = await analyzeResume(parsedCV, jdResult); 
        setAnalysis(result);
        setStep('match_results');
        setActiveTab('analysis');
      }
    } catch (error: any) {
      alert("Analysis failed. Please check your inputs.");
    } finally {
      setLoading(false);
    }
  };

  const handleExportDocument = (type: 'cv' | 'cl') => {
    setActiveTab(type === 'cv' ? 'rewrite' : 'cover-letter');
    setIsExportModalOpen(false);
    setTimeout(() => {
      window.print();
    }, 150);
  };

  const handleDirectDownload = () => {
    window.print();
  };

  const handleGoBackToInputs = () => {
    setStep('cv_input');
  };

  const reset = () => {
    setStep('cv_input');
    setIsCreatingFromScratch(false);
    setFormData({ resumeText: '', jobDescription: '' });
    setCvFile(null); setJdFile(null); setJdUrl('');
    setParsedCV(null); setParsedJD(null); setAnalysis(null); setScratchResume(null);
    setUserContact({ fullName: '', email: '', phone: '', location: '', briefBio: '' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#fcfdfe]">
      <Header onReset={reset} showDebug={showDebug} setShowDebug={setShowDebug} />
      
      <main className="flex-grow no-print">
        <div className="container mx-auto px-4 py-8 max-w-4xl">
          {loading && (
            <div className="fixed inset-0 bg-white/95 backdrop-blur-md z-[110] flex flex-col items-center justify-center animate-fadeIn">
              <div className="bg-white p-12 rounded-[3rem] shadow-2xl border border-slate-100 flex flex-col items-center text-center max-w-sm">
                <RefreshCcw className="w-24 h-24 text-indigo-600 animate-spin mb-8" />
                <h3 className="text-2xl font-black text-slate-900 mb-2">Genie at Work</h3>
                <p className="text-slate-500 text-sm font-medium">{loadingMessage}</p>
              </div>
            </div>
          )}

          {step === 'cv_input' && (
            <div className="animate-fadeIn">
              <div className="text-center mb-10">
                <h1 className="text-4xl font-black text-slate-900 mb-3 tracking-tight">Your Professional Starting Point</h1>
                <p className="text-slate-500 font-medium">Have a resume? We'll tailor it. Starting fresh? We'll create it.</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
                <div onClick={() => cvFileInputRef.current?.click()} className="bg-white p-10 rounded-[2rem] shadow-xl border border-slate-100 flex flex-col items-center justify-center text-center cursor-pointer hover:border-indigo-400 group transition-all">
                  <Upload className="w-12 h-12 text-slate-300 group-hover:text-indigo-600 mb-4 transition-colors" />
                  <h3 className="text-xl font-black text-slate-900">Upload & Tailor</h3>
                  <p className="text-sm text-slate-500 mt-2">Optimize an existing document</p>
                  <input type="file" ref={cvFileInputRef} className="hidden" accept=".pdf,.docx" onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0], 'cv')} />
                </div>
                <div onClick={startFromScratch} className="bg-slate-950 p-10 rounded-[2rem] shadow-xl border border-slate-800 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-indigo-600 group transition-all">
                  <UserPlus className="w-12 h-12 text-slate-600 group-hover:text-white mb-4 transition-colors" />
                  <h3 className="text-xl font-black text-white">Create From Scratch</h3>
                  <p className="text-sm text-slate-400 group-hover:text-white/80 mt-2">Draft a professional ID from zero</p>
                </div>
              </div>

              <div className="bg-white p-2 rounded-[2.5rem] shadow-2xl border border-slate-100">
                <form onSubmit={handleCVSubmit} className="p-8">
                  <textarea
                    className="w-full min-h-[200px] p-8 rounded-[2rem] border border-slate-100 bg-slate-50 focus:bg-white outline-none transition-all font-medium"
                    placeholder="Alternatively, paste your resume text here..."
                    value={formData.resumeText}
                    onChange={(e) => {setFormData(prev => ({ ...prev, resumeText: e.target.value })); if(e.target.value) setCvFile(null);}}
                    required={!cvFile}
                  />
                  <button type="submit" className="w-full mt-8 bg-slate-950 hover:bg-indigo-600 text-white font-black py-6 rounded-2xl transition-all shadow-xl uppercase tracking-widest">Process Experience</button>
                </form>
              </div>
            </div>
          )}

          {step === 'user_info' && (
            <div className="animate-fadeIn">
              <div className="text-center mb-10">
                <h1 className="text-4xl font-black text-slate-900 mb-3 tracking-tight">Professional Identity</h1>
                <p className="text-slate-500 font-medium">Tell us who you are to populate your new professional assets.</p>
              </div>
              <div className="bg-white p-12 rounded-[2.5rem] shadow-2xl border border-slate-100 relative">
                <button onClick={() => setStep('cv_input')} className="absolute top-8 left-8 p-2 rounded-full hover:bg-slate-50 text-slate-400 transition-colors">
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 mt-4">
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Full Name</label>
                    <input type="text" placeholder="John Doe" className="w-full px-6 py-4 rounded-xl border border-slate-100 bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-100" value={userContact.fullName} onChange={(e) => setUserContact(p => ({...p, fullName: e.target.value}))} />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Email Address</label>
                    <input type="email" placeholder="john@example.com" className="w-full px-6 py-4 rounded-xl border border-slate-100 bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-100" value={userContact.email} onChange={(e) => setUserContact(p => ({...p, email: e.target.value}))} />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Phone Number</label>
                    <input type="tel" placeholder="+1 (555) 000-0000" className="w-full px-6 py-4 rounded-xl border border-slate-100 bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-100" value={userContact.phone} onChange={(e) => setUserContact(p => ({...p, phone: e.target.value}))} />
                  </div>
                  <div>
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Location</label>
                    <input type="text" placeholder="San Francisco, CA" className="w-full px-6 py-4 rounded-xl border border-slate-100 bg-slate-50 outline-none focus:ring-2 focus:ring-indigo-100" value={userContact.location} onChange={(e) => setUserContact(p => ({...p, location: e.target.value}))} />
                  </div>
                </div>
                <div className="mb-8">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-2">Quick Bio / Key Highlights</label>
                  <textarea placeholder="e.g. 10 years in SaaS Product Management. Managed teams of 20+. Expert in Agile and Python." className="w-full px-6 py-4 rounded-xl border border-slate-100 bg-slate-50 outline-none min-h-[120px]" value={userContact.briefBio} onChange={(e) => setUserContact(p => ({...p, briefBio: e.target.value}))} />
                </div>
                <button onClick={() => setStep('jd_input')} disabled={!userContact.fullName || !userContact.email} className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-black py-6 rounded-2xl transition-all shadow-xl uppercase tracking-widest disabled:bg-slate-200">Next: Target Job</button>
              </div>
            </div>
          )}

          {step === 'jd_input' && (
            <div className="animate-fadeIn">
              <div className="text-center mb-10">
                <h1 className="text-4xl font-black text-slate-900 mb-3 tracking-tight">The Target Role</h1>
                <p className="text-slate-500 font-medium">Gemini will optimize your assets for this specific Job DNA.</p>
              </div>

              <div className="bg-white p-6 rounded-[2.5rem] shadow-2xl border border-slate-100">
                <div className="flex gap-4 mb-8">
                  {['text', 'file', 'link'].map((mode) => (
                    <button key={mode} type="button" onClick={() => setJdInputMode(mode as any)} className={`flex-1 p-5 rounded-2xl border-2 transition-all flex flex-col items-center gap-2 ${jdInputMode === mode ? 'border-indigo-600 bg-indigo-50 shadow-md' : 'border-slate-100 bg-slate-50'}`}>
                      {mode === 'text' && <TypeIcon className="w-6 h-6" />}
                      {mode === 'file' && <FileIcon className="w-6 h-6" />}
                      {mode === 'link' && <div className="text-2xl">🔗</div>}
                      <span className="text-[10px] font-black uppercase tracking-widest capitalize">{mode}</span>
                    </button>
                  ))}
                </div>

                <form onSubmit={handleJDSubmit}>
                  {jdInputMode === 'text' && (
                    <textarea
                      className="w-full min-h-[300px] p-8 rounded-[2rem] border border-slate-100 bg-slate-50 focus:bg-white outline-none"
                      placeholder="Paste job description here..."
                      value={formData.jobDescription}
                      onChange={(e) => setFormData(prev => ({ ...prev, jobDescription: e.target.value }))}
                      required
                    />
                  )}
                  {jdInputMode === 'file' && (
                    <div onClick={() => jdFileInputRef.current?.click()} className="rounded-[2rem] border-2 border-dashed p-20 flex flex-col items-center justify-center cursor-pointer transition-all border-slate-100 bg-slate-50/50 hover:bg-white">
                      <input type="file" ref={jdFileInputRef} className="hidden" accept=".pdf,.docx" onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0], 'jd')} />
                      <Upload className="w-12 h-12 text-slate-400 mb-4" />
                      <p className="font-black text-slate-900">{jdFile ? jdFile.name : 'Select Job PDF'}</p>
                    </div>
                  )}
                  {jdInputMode === 'link' && (
                    <div className="p-10 bg-indigo-50/30 rounded-[2rem] border border-indigo-100 text-center">
                      <Linkedin className="w-16 h-16 text-indigo-600 mx-auto mb-6" />
                      <input type="url" placeholder="Paste Job URL..." className="w-full px-8 py-5 rounded-2xl border border-slate-200 shadow-sm outline-none" value={jdUrl} onChange={(e) => setJdUrl(e.target.value)} required />
                    </div>
                  )}
                  <div className="flex gap-4 mt-10">
                    <button type="button" onClick={() => setStep(isCreatingFromScratch ? 'user_info' : 'cv_input')} className="px-10 py-6 rounded-2xl font-black uppercase text-slate-400 bg-slate-50">Back</button>
                    <button type="submit" className="flex-grow bg-slate-950 hover:bg-emerald-600 text-white font-black py-6 rounded-2xl transition-all shadow-xl uppercase tracking-widest">
                      {isCreatingFromScratch ? 'Draft Professional Assets' : 'Run Match Analysis'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </div>
      </main>

      {(step === 'match_results' || step === 'optimization') && analysis && (
        <div className="animate-fadeIn report-container relative">
          <div className="container mx-auto px-4 py-8 max-w-4xl space-y-8">
            <button 
              onClick={reset} 
              className="absolute -top-12 right-4 p-3 text-slate-300 hover:text-slate-600 transition-colors no-print"
              title="Close and Reset"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="bg-white p-8 rounded-[3rem] shadow-xl border border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-6 no-print">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900">{isCreatingFromScratch ? 'Custom Assets Ready' : 'Analysis Finalized'}</h3>
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{parsedJD?.title || 'Target Role'}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <button 
                  onClick={handleDirectDownload} 
                  className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-black text-[10px] uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-100 transition-all"
                >
                  <Download className="w-4 h-4" /> Download PDF
                </button>

                <button 
                  onClick={handleGoBackToInputs} 
                  className="flex items-center gap-2 text-[10px] font-black text-slate-400 bg-slate-50 px-6 py-3 rounded-2xl border border-slate-100 hover:text-slate-900 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" /> Edit Inputs
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 bg-white/70 backdrop-blur-xl p-3 rounded-[2.5rem] shadow-2xl border border-white sticky top-4 z-10 mx-auto max-w-fit tabs-navigation no-print">
              {!isCreatingFromScratch && <button onClick={() => setActiveTab('analysis')} className={`px-8 py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest ${activeTab === 'analysis' ? 'bg-slate-950 text-white shadow-xl' : 'text-slate-500'}`}>Scorecard</button>}
              <button onClick={() => setActiveTab('rewrite')} className={`px-8 py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest ${activeTab === 'rewrite' ? 'bg-indigo-600 text-white shadow-xl' : 'text-slate-500'}`}>{isCreatingFromScratch ? 'Bespoke CV' : 'Tailored CV'}</button>
              <button onClick={() => setActiveTab('cover-letter')} className={`px-8 py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest ${activeTab === 'cover-letter' ? 'bg-indigo-600 text-white shadow-xl' : 'text-slate-500'}`}>Cover Letter</button>
              <button onClick={() => setActiveTab('jd-parser')} className={`px-8 py-4 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest ${activeTab === 'jd-parser' ? 'bg-slate-950 text-white shadow-xl' : 'text-slate-500'}`}>Target Reqs</button>
            </div>

            <div className="min-h-[500px]">
              {activeTab === 'analysis' && <div className="no-print"><AnalysisView analysis={analysis} /></div>}
              {activeTab === 'jd-parser' && parsedJD && <div className="no-print"><JDParser jobDescription={formData.jobDescription} /></div>}
              {activeTab === 'rewrite' && <ResumeEditor resumeText={formData.resumeText} jd={formData.jobDescription} scratchResume={scratchResume} userContact={userContact} />}
              {activeTab === 'cover-letter' && <CoverLetterGenerator resumeText={formData.resumeText} jd={formData.jobDescription} userContact={userContact} />}
            </div>
          </div>
        </div>
      )}

      <ExportModal 
        isOpen={isExportModalOpen} 
        onClose={() => setIsExportModalOpen(false)} 
        onExport={handleExportDocument} 
        userContact={userContact}
        setUserContact={setUserContact}
      />

      <footer className="py-12 border-t border-slate-100 text-center text-slate-300 text-[10px] font-black uppercase tracking-[0.4em] no-print">
        &copy; 2025 CareerGenie AI • Creation & Optimization Hub
      </footer>

      <style>{`
        @media print {
          button, 
          nav, 
          header,
          footer,
          .no-print,
          .tabs-navigation,
          .debug-panel {
            display: none !important;
          }

          body {
            background: white !important;
            padding: 0 !important;
            margin: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }

          .report-container {
            width: 100% !important;
            border: none !important;
            box-shadow: none !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          main {
             padding: 0 !important;
             margin: 0 !important;
          }

          .container {
            max-width: 100% !important;
            padding: 0 !important;
            margin: 0 !important;
          }

          .report-container > div {
            break-inside: avoid;
            border: none !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default App;
