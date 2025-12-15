
import { GoogleGenAI } from "@google/genai";
import { ResumeData, JobMatchResult, ATSResult } from "../types";

const getAIClient = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key is missing. Please ensure process.env.API_KEY is available.");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateSummary = async (resume: ResumeData): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `
      You are a professional resume writer. Write a compelling, concise, and professional summary (max 3-4 sentences) for a resume based on the following profile.
      
      Target Role: ${resume.targetRole}
      Target Industry Keywords: ${resume.industryKeywords}
      
      Name: ${resume.fullName}
      Current Role: ${resume.experience[0]?.position || 'Professional'}
      Key Skills: ${resume.skills.join(', ')}
      Experience Highlights: ${resume.experience.map(e => e.description).join(' ')}
      
      Focus on quantifiable achievements and strong professional adjectives matching the target role.
      Return ONLY the summary text, no explanations.
    `;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text || "";
  } catch (error) {
    console.error("Error generating summary:", error);
    throw error;
  }
};

export const improveDescription = async (text: string, role: string, targetRole?: string): Promise<string> => {
  try {
    const ai = getAIClient();
    const prompt = `
      You are an expert career coach and ATS specialist. Rewrite the following resume bullet points for a ${role} position.
      ${targetRole ? `The candidate is targeting a role as: ${targetRole}. Align the language to this target.` : ''}
      
      Rules:
      1. Use strong action verbs (e.g., Spearheaded, Optimized, Engineered).
      2. Quantify results where possible (add placeholders like [X]% if unknown, but prefer concrete improvements).
      3. Remove passive voice.
      4. Ensure it is concise and professional.
      
      Original text: "${text}"
      
      Return ONLY the improved text, no explanations or quotes.
    `;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text || text;
  } catch (error) {
    console.error("Error improving description:", error);
    throw error;
  }
};

export const suggestSkills = async (role: string, currentDescription: string, targetRole?: string): Promise<string[]> => {
  try {
    const ai = getAIClient();
    const prompt = `
      Suggest 10 relevant technical and soft skills for a ${role} based on industry standards and modern requirements.
      ${targetRole ? `Target Role: ${targetRole}` : ''} 
      Context from experience: "${currentDescription.substring(0, 500)}..."
      
      Return the skills as a comma-separated list string. Example: "Skill1, Skill2, Skill3". Do not use JSON or bullet points.
    `;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    const text = response.text || "";
    return text.split(',').map(s => s.trim()).filter(s => s.length > 0);
  } catch (error) {
    console.error("Error suggesting skills:", error);
    return [];
  }
};

export const analyzeJobMatch = async (resume: ResumeData, jobDescription: string): Promise<JobMatchResult> => {
  try {
    const ai = getAIClient();
    const prompt = `
      You are a Hiring Manager AI. Compare the following Resume and Job Description.
      
      RESUME:
      Targeting: ${resume.targetRole}
      Skills: ${resume.skills.join(', ')}
      Experience: ${resume.experience.map(e => e.position + ' ' + e.description).join(' ')}
      
      JOB DESCRIPTION:
      ${jobDescription.substring(0, 2000)}
      
      Analyze the match.
      1. Calculate a match score (0-100).
      2. List 3-5 critical keywords/skills missing from the resume.
      3. Give 3 specific recommendations to improve the resume for this job.

      Return the result in this strictly valid JSON format, no markdown formatting:
      {
        "score": number,
        "missingKeywords": ["keyword1", "keyword2"],
        "recommendations": ["rec1", "rec2"]
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    
    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as JobMatchResult;
  } catch (error) {
    console.error("Error analyzing job match:", error);
    return {
      score: 0,
      missingKeywords: ["Error analyzing job"],
      recommendations: ["Please try again later or check your API key."]
    };
  }
};

export const checkATS = async (resume: ResumeData): Promise<ATSResult> => {
  try {
    const ai = getAIClient();
    const resumeText = JSON.stringify(resume);
    const prompt = `
      You are an ATS (Applicant Tracking System) Scanner. Analyze the resume data below for common ATS issues.
      Target Role: ${resume.targetRole}
      
      RESUME DATA:
      ${resumeText.substring(0, 3000)}
      
      Check for:
      1. Weak verbs or passive voice.
      2. Lack of quantifiable metrics.
      3. Buzzword stuffing vs natural flow.
      4. General formatting issues (implied by content structure).
      
      Return strictly valid JSON:
      {
        "score": number (0-100),
        "issues": ["Issue 1", "Issue 2", "Issue 3"],
        "verdict": "Brief overall verdict (e.g. 'Good', 'Needs Improvement')"
      }
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: { responseMimeType: "application/json" }
    });
    
    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as ATSResult;
  } catch (error) {
    console.error("Error checking ATS:", error);
    return {
      score: 0,
      issues: ["Could not complete ATS scan."],
      verdict: "Error"
    };
  }
};
