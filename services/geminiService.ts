
import { GoogleGenAI, Type } from "@google/genai";

/**
 * Get technical project advice using Gemini.
 * Creates a new GoogleGenAI instance right before making an API call to ensure it always uses the most up-to-date API key.
 */
export const getProjectAdvice = async (projectSummary: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Với tư cách là một Giảng viên hướng dẫn kỹ thuật dày dạn kinh nghiệm trong lĩnh vực Điện Công Nghiệp, hãy phân tích tóm tắt tình trạng dự án sau và đưa ra 3 lời khuyên ngắn gọn cho sinh viên. Giọng điệu khích lệ nhưng nghiêm khắc về kỹ thuật. Trình bày bằng Markdown. \n\nThông tin dự án:\n${projectSummary}`,
      config: {
        systemInstruction: "Bạn là một cố vấn kỹ thuật chuyên nghiệp cho sinh viên điện công nghiệp.",
        temperature: 0.7,
      },
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Advisor Error:", error);
    return null;
  }
};

/**
 * Diagnose technical issues using Gemini.
 * Creates a new GoogleGenAI instance right before making an API call to ensure it always uses the most up-to-date API key.
 */
export const diagnoseIssue = async (issueDescription: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Tôi là sinh viên điện công nghiệp. Tôi gặp lỗi này: "${issueDescription}". Hãy đóng vai chuyên gia kỹ thuật, đưa ra: 1. Giả thuyết nguyên nhân kỹ thuật ngắn gọn. 2. Mức độ nghiêm trọng ("Thấp", "Trung bình", "Cao").`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            hypothesis: { type: Type.STRING, description: "Technical hypothesis for the issue." },
            severity: { type: Type.STRING, description: "One of: Thấp, Trung bình, Cao" },
          },
          required: ["hypothesis", "severity"],
        },
      },
    });
    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Gemini Diagnosis Error:", error);
    return null;
  }
};
