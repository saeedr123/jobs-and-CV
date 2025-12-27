
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, RewrittenResume, CoverLetter, ParsedCV, ParsedJD } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Helper to handle multi-modal inputs for Gemini
 */
const getContents = (prompt: string, fileData?: { data: string; mimeType: string }) => {
  if (fileData) {
    return {
      parts: [
        { inlineData: fileData },
        { text: prompt }
      ]
    };
  }
  return prompt;
};

export const analyzeResume = async (resume: ParsedCV, jd: ParsedJD | string): Promise<AnalysisResult> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `SYSTEM: You are an elite Career Strategist and ATS Specialist.
 TASK: Perform a weighted deep-dive compatibility analysis between this Candidate and the Job.

 CANDIDATE DATA (JSON):
${JSON.stringify(resume)}

JOB DESCRIPTION DATA (Parsed JD or raw text):
${typeof jd === 'string' ? jd : JSON.stringify(jd)}

SCORING WEIGHTS:
1. Hard Skills Match (40%): Direct keyword overlap in skills and experience.
2. Experience Alignment (30%): Relevance of previous roles and seniority level.
3. Industry Context (20%): Relevance of the candidate's background to the field.
4. Soft Skills (10%): Leadership, communication, and values.

    RULES:
    1. NEVER invent skills or experience not explicitly stated or logically inferred from the CV.
    2. Be critical and factual.
    3. If experience is vague, flag it in clarificationNeeded.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          score: { type: Type.NUMBER },
          matchPercentage: { type: Type.NUMBER },
          summary: { type: Type.STRING },
          strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
          gaps: { type: Type.ARRAY, items: { type: Type.STRING } },
          missingKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          recommendation: { type: Type.STRING },
          clarificationNeeded: { type: Type.ARRAY, items: { type: Type.STRING } },
          detailedGapAnalysis: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                skill: { type: Type.STRING },
                impact: { type: Type.STRING },
                fix: { type: Type.STRING }
              },
              required: ["skill", "impact", "fix"]
            }
          },
          categoryScores: {
            type: Type.OBJECT,
            properties: {
              technical: { type: Type.NUMBER },
              experience: { type: Type.NUMBER },
              education: { type: Type.NUMBER },
              softSkills: { type: Type.NUMBER }
            },
            required: ["technical", "experience", "education", "softSkills"]
          },
          atsCheck: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.NUMBER },
              issues: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["score", "issues"]
          }
        },
        required: ["score", "matchPercentage", "summary", "strengths", "gaps", "missingKeywords", "recommendation", "categoryScores", "atsCheck", "detailedGapAnalysis"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const generateCVFromJD = async (jd: string, userBrief?: string): Promise<RewrittenResume> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `TASK: Create a professional Resume from scratch based on a Job Description.
    Context: The user doesn't have a resume yet.
    Requirement: Generate a high-quality "Template" Resume that fits this Job Description perfectly.
    
    JOB DESCRIPTION:
    ${jd}
    
    USER ADDITIONAL INFO (Bio/Experience):
    ${userBrief || 'Create a general highly-qualified profile for this role.'}
    
    RULES:
    - Use professional, impactful language.
    - Structure it with Summary, Experience (3 roles), and Skills.
    - Leave [PLACEHOLDERS] for specific company names and dates if not provided.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          experience: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                company: { type: Type.STRING },
                period: { type: Type.STRING },
                bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                rewrittenBullets: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["title", "company", "period", "bullets", "rewrittenBullets"]
            }
          },
          skills: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["summary", "experience", "skills"]
      }
    }
  });
  return JSON.parse(response.text);
};

export const parseCV = async (input: string | { data: string; mimeType: string }): Promise<ParsedCV> => {
  const isString = typeof input === 'string';
  const contents = getContents(
    `TASK: Parse CV into structured JSON.
    CV TEXT SOURCE:
    ${isString ? input : ''}`,
    isString ? undefined : input
  );

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          personalInfo: {
            type: Type.OBJECT,
            properties: {
              fullName: { type: Type.STRING },
              email: { type: Type.STRING },
              phone: { type: Type.STRING },
              location: { type: Type.STRING }
            },
            required: ["fullName", "email", "phone", "location"]
          },
          summary: { type: Type.STRING },
          experience: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                jobTitle: { type: Type.STRING },
                company: { type: Type.STRING },
                location: { type: Type.STRING },
                startDate: { type: Type.STRING },
                endDate: { type: Type.STRING },
                highlights: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["jobTitle", "company", "startDate", "endDate", "highlights"]
            }
          },
          education: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                degree: { type: Type.STRING },
                institution: { type: Type.STRING },
                completionDate: { type: Type.STRING }
              },
              required: ["degree", "institution", "completionDate"]
            }
          },
          skills: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: { type: Type.STRING },
                items: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["category", "items"]
            }
          },
          certifications: { type: Type.ARRAY, items: { type: Type.STRING } },
          languages: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["personalInfo", "summary", "experience", "education", "skills", "certifications", "languages"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const parseJD = async (input: string | { data: string; mimeType: string }): Promise<ParsedJD> => {
  const isString = typeof input === 'string';
  const isUrl = isString && (input.startsWith('http') || input.includes('linkedin.com/jobs'));
  
  const contents = getContents(
    `TASK: Extract core requirements, company info, and strategic keywords from this Job Description.
    ${isUrl ? `The user provided this URL: ${input}. Search for the job details at this link.` : ''}`,
    isString ? undefined : input
  );

  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents,
    config: {
      responseMimeType: "application/json",
      tools: isUrl ? [{ googleSearch: {} }] : undefined,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          company: { type: Type.STRING },
          location: { type: Type.STRING },
          experienceLevel: { type: Type.STRING },
          requiredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          preferredSkills: { type: Type.ARRAY, items: { type: Type.STRING } },
          responsibilities: { type: Type.ARRAY, items: { type: Type.STRING } },
          atsKeywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          summary: { type: Type.STRING }
        },
        required: ["title", "company", "location", "experienceLevel", "requiredSkills", "preferredSkills", "responsibilities", "atsKeywords", "summary"]
      }
    }
  });

  return JSON.parse(response.text);
};

export const rewriteResume = async (resume: string, jd: string): Promise<RewrittenResume> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `TASK: Rewrite the resume for maximum ATS matching using STAR method.
    RESUME: ${resume}
    JD: ${jd}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          experience: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                company: { type: Type.STRING },
                period: { type: Type.STRING },
                bullets: { type: Type.ARRAY, items: { type: Type.STRING } },
                rewrittenBullets: { type: Type.ARRAY, items: { type: Type.STRING } }
              },
              required: ["title", "company", "period", "bullets", "rewrittenBullets"]
            }
          },
          skills: { type: Type.ARRAY, items: { type: Type.STRING } }
        },
        required: ["summary", "experience", "skills"]
      }
    }
  });
  return JSON.parse(response.text);
};

export const generateCoverLetter = async (resume: string, jd: string): Promise<CoverLetter> => {
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: `TASK: Generate a highly tailored cover letter.
    RESUME: ${resume}
    JD: ${jd}`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          content: { type: Type.STRING }
        },
        required: ["content"]
      }
    }
  });
  return JSON.parse(response.text);
};
