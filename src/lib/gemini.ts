import { GoogleGenAI, Type } from "@google/genai";
import { Profile, EvaluationResult } from "../types";

// Initialize the Gemini client
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function evaluateCV(file: File, profile: Profile): Promise<any> {
  try {
    const base64Data = await fileToBase64(file);
    const mimeType = file.type || 'application/pdf'; // Default to pdf if unknown
    
    // Extract base64 part
    const base64String = base64Data.split(',')[1];

    const prompt = `
      التطبيق ده معمول علشان يساعد الـ HR في مراجعة وفرز السير الذاتية بشكل أسرع.

      تفاصيل الوظيفة الحالية:
      - المسمى الوظيفي: ${profile.title}
      - المجال: ${profile.field}
      - المهارات المطلوبة: ${profile.skills}
      - عدد سنوات الخبرة المطلوبة: ${profile.experience}
      - متطلبات إضافية: ${profile.additional}

      المطلوب هو قراءة الـ CV المرفق وتحليل المعلومات الموجودة فيه، وبعد كده مقارنته بمتطلبات الوظيفة اللي مكتوبة فوق.

      لكل مرشح، اعرض المعلومات بشكل واضح وتشمل:
      * اسم المرشح (لو موجود في الـ CV)
      * ملخص بسيط عن خبرة المرشح (2-3 أسطر)
      * أهم المهارات
      * عدد سنوات الخبرة التقريبية
      * التعليم
      * نقاط القوة
      * المهارات أو المتطلبات اللي ممكن تكون ناقصة (نقاط الضعف)
      * إمكانات النمو (Growth Potential)
      * درجة مناسبة المرشح للوظيفة من 10 (Job Match Score)
      * تفصيل التقييم (Score Breakdown):
        - المهارات (من 5)
        - الخبرة (من 3)
        - التعليم (من 2)
      * سبب التقييم
      * نسبة التوافق مع الوظيفة (Match Percentage) كنسبة مئوية من 0 إلى 100
      * توصية التوظيف (Strong Fit, Potential Fit, Not a Good Fit)
      * اقترح 3 أسئلة مناسبة للمقابلة بناءً على خبرة المرشح.
      * معايير التقييم للمقابلة (Interview Criteria)

      خلي النتائج واضحة ومختصرة علشان تسهل على الـ HR اتخاذ القرار.
      ملاحظة: أنت تقوم بتقييم سيرة ذاتية واحدة الآن، قم بإرجاع البيانات بصيغة JSON المطابقة للمخطط المطلوب.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: {
        parts: [
          { text: prompt },
          {
            inlineData: {
              data: base64String,
              mimeType: mimeType
            }
          }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            candidateName: { type: Type.STRING, description: "Candidate Name (or 'Unknown')" },
            summary: { type: Type.STRING, description: "Candidate Summary (2-3 lines)" },
            keySkills: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Key Skills" },
            yearsOfExperience: { type: Type.STRING, description: "Years of Experience" },
            education: { type: Type.STRING, description: "Education" },
            strengths: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Strengths (3 items)" },
            weaknesses: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Weaknesses or gaps" },
            growthPotential: { type: Type.STRING, description: "Growth Potential (e.g., Suitable for senior role in future)" },
            score: { type: Type.NUMBER, description: "Job Match Score (from 1 to 10)" },
            scoreBreakdown: {
              type: Type.OBJECT,
              properties: {
                skills: { type: Type.NUMBER, description: "Skills Match (0 to 5)" },
                experience: { type: Type.NUMBER, description: "Experience Match (0 to 3)" },
                education: { type: Type.NUMBER, description: "Education Match (0 to 2)" }
              },
              required: ["skills", "experience", "education"]
            },
            matchPercentage: { type: Type.NUMBER, description: "Match Percentage (from 0 to 100)" },
            reasonForScore: { type: Type.STRING, description: "Match Explanation" },
            hiringRecommendation: { type: Type.STRING, description: "Hiring Recommendation ('Strong Fit' | 'Potential Fit' | 'Not a Good Fit')" },
            interviewQuestions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3 Suggested Interview Questions" },
            interviewCriteria: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3-5 criteria for the evaluation form (e.g., Communication, Technical Skills, Culture Fit)" }
          },
          required: ["candidateName", "summary", "keySkills", "yearsOfExperience", "education", "strengths", "weaknesses", "growthPotential", "score", "scoreBreakdown", "matchPercentage", "reasonForScore", "hiringRecommendation", "interviewQuestions", "interviewCriteria"]
        }
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from Gemini");
    }

    return JSON.parse(text);
  } catch (error: any) {
    console.error("Error evaluating CV:", error);
    throw new Error(error.message || "فشل في تقييم السيرة الذاتية");
  }
}

export async function generateJobDescription(title: string): Promise<Partial<Profile>> {
  try {
    const prompt = `
      أنت خبير موارد بشرية (HR) محترف. قم بتوليد وصف وظيفي احترافي ومختصر للمسمى الوظيفي التالي: "${title}".
      يجب أن يكون الوصف دقيقاً ومناسباً لسوق العمل الحالي.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            field: { type: Type.STRING, description: "مجال العمل (مثال: تقنية المعلومات، الموارد البشرية، المبيعات)" },
            experience: { type: Type.STRING, description: "الخبرة المطلوبة (مثال: 3-5 سنوات في مجال التوظيف)" },
            skills: { type: Type.STRING, description: "المهارات المطلوبة (مثال: التواصل، التفاوض، استخدام برامج الأوفيس)" },
            additional: { type: Type.STRING, description: "متطلبات إضافية أو مسؤوليات رئيسية (نص قصير)" }
          },
          required: ["field", "experience", "skills", "additional"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response");
    return JSON.parse(text);
  } catch (error: any) {
    console.error("Error generating JD:", error);
    throw new Error("فشل في توليد الوصف الوظيفي");
  }
}

export async function sendChatMessage(
  message: string,
  history: { role: 'user' | 'model', text: string }[],
  context: { profiles: Profile[], results: EvaluationResult[] }
): Promise<string> {
  try {
    const systemInstruction = `أنت مساعد ذكاء اصطناعي متخصص في الموارد البشرية (HR Assistant).
    مهمتك هي مساعدة مسؤول التوظيف في تحليل السير الذاتية والإجابة على استفساراته.
    لديك حق الوصول إلى البيانات التالية الخاصة بالنظام حالياً:
    المواصفات الوظيفية (Profiles): ${JSON.stringify(context.profiles)}
    نتائج تقييم المرشحين (Results): ${JSON.stringify(context.results)}
    
    أجب باللغة العربية بشكل احترافي ومختصر ومفيد. إذا سألك المستخدم عن أفضل مرشح، قم بتحليل النتائج المتاحة وأعطه إجابة مدعمة بالأسباب.`;

    const contents = history.map(msg => ({
      role: msg.role,
      parts: [{ text: msg.text }]
    }));
    
    contents.push({ role: 'user', parts: [{ text: message }] });

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: contents,
      config: {
        systemInstruction: systemInstruction,
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response from Gemini");
    }

    return text;
  } catch (error: any) {
    console.error("Error in chat:", error);
    throw new Error(error.message || "فشل في الاتصال بالمساعد الذكي");
  }
}

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
}
