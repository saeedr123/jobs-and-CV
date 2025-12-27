
import React, { forwardRef } from 'react';

export type TemplateType = 'modern' | 'classic' | 'minimal';

const TEMPLATES = {
  modern: {
    container: "font-sans bg-white p-12",
    header: "text-left border-l-8 border-indigo-600 pl-6 mb-10",
    sectionTitle: "text-indigo-600 font-bold border-b-2 border-indigo-100 pb-1 mb-4 uppercase tracking-wider text-sm",
    name: "text-4xl font-black text-slate-900 mb-1",
    contact: "text-xs font-bold text-slate-500 uppercase tracking-widest flex gap-3",
    content: "text-[13px] leading-relaxed"
  },
  classic: {
    container: "font-serif bg-white p-12 text-slate-900",
    header: "text-center border-b border-slate-900 pb-6 mb-8",
    sectionTitle: "text-center font-bold border-y border-slate-900 py-1 mb-6 uppercase text-md tracking-widest",
    name: "text-3xl font-bold mb-2 uppercase",
    contact: "text-sm text-slate-600 italic flex justify-center gap-4",
    content: "text-[14px] leading-relaxed"
  },
  minimal: {
    container: "font-mono bg-white p-10 text-slate-700",
    header: "mb-12",
    sectionTitle: "font-bold text-slate-400 mb-3 border-b border-slate-100 pb-1 lowercase tracking-[0.3em] text-[10px]",
    name: "text-2xl font-light mb-2 text-slate-900",
    contact: "text-[10px] text-slate-400 flex flex-wrap gap-2",
    content: "text-[12px] leading-snug"
  }
};

interface ResumePreviewProps {
  data: any;
  userContact?: any;
  templateKey?: TemplateType;
}

export const ResumePreview = forwardRef(({ data, userContact, templateKey = 'modern' }: ResumePreviewProps, ref: any) => {
  if (!data) return null;
  const style = TEMPLATES[templateKey as keyof typeof TEMPLATES] || TEMPLATES.modern;

  const contactInfo = {
    email: userContact?.email || data.personalInfo?.email,
    phone: userContact?.phone || data.personalInfo?.phone,
    location: userContact?.location || data.personalInfo?.location
  };

  return (
    <div 
      ref={ref} 
      className={`${style.container} shadow-2xl mx-auto w-full max-w-[210mm] min-h-[297mm] border border-slate-200 print:shadow-none print:border-none print:p-0 transition-all duration-300`}
    >
      <header className={style.header}>
        <h1 className={style.name}>
          {userContact?.fullName || data.personalInfo?.fullName || 'Candidate Name'}
        </h1>
        <div className={style.contact}>
          <span>{contactInfo.email}</span>
          {templateKey !== 'minimal' && <span>•</span>}
          <span>{contactInfo.phone}</span>
          {templateKey !== 'minimal' && <span>•</span>}
          <span>{contactInfo.location}</span>
        </div>
      </header>

      <section className="mb-8">
        <h2 className={style.sectionTitle}>Professional Summary</h2>
        <p className={`${style.content} text-justify`}>{data.summary}</p>
      </section>

      <section className="mb-8">
        <h2 className={style.sectionTitle}>Professional Experience</h2>
        {data.experience?.map((exp: any, idx: number) => (
          <div key={idx} className="mb-6 last:mb-0">
            <div className={`flex justify-between items-baseline mb-2 ${templateKey === 'minimal' ? 'flex-col' : ''}`}>
              <h3 className={`font-bold text-slate-900 ${templateKey === 'classic' ? 'text-lg' : 'text-sm'}`}>
                {exp.title || exp.jobTitle} <span className="font-normal text-slate-500 mx-1">|</span> <span className="italic font-normal text-slate-600">{exp.company}</span>
              </h3>
              <span className={`text-slate-400 font-bold uppercase tracking-widest ${templateKey === 'minimal' ? 'text-[9px] mt-1' : 'text-[10px]'}`}>
                {exp.period || `${exp.startDate} - ${exp.endDate}`}
              </span>
            </div>
            <ul className={`list-disc ml-5 ${style.content} space-y-1.5`}>
              {(exp.rewrittenBullets || exp.highlights)?.map((bullet: string, i: number) => (
                <li key={i}>{bullet}</li>
              ))}
            </ul>
          </div>
        ))}
      </section>

      <section>
        <h2 className={style.sectionTitle}>Core Competencies</h2>
        <div className={`flex flex-wrap ${templateKey === 'classic' ? 'justify-center' : ''} gap-3`}>
          {data.skills?.map((skill: string, idx: number) => (
            <span key={idx} className={`${templateKey === 'minimal' ? 'text-[10px] bg-slate-50 px-2 py-1' : 'text-xs border border-slate-100 px-3 py-1 bg-slate-50/50'} rounded-md font-bold text-slate-600 uppercase tracking-wider`}>
              {skill}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
});

export default ResumePreview;
