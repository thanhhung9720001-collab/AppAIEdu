import { GoogleGenAI, Type } from "@google/genai";
import { ChunkingResult, SubjectGuide, CareerInsight } from "../types";

const apiKey = process.env.API_KEY || '';

// Initialize Gemini
// Note: In a real production app, ensure API_KEY is handled securely.
const ai = new GoogleGenAI({ apiKey });

// Helper function to clean Markdown formatting from JSON string
const cleanJsonString = (str: string): string => {
  return str.replace(/^```json/gm, '').replace(/^```/gm, '').replace(/```$/gm, '').trim();
};

export const generateChunkedKnowledge = async (text: string, file?: { mimeType: string, data: string }): Promise<ChunkingResult> => {
  const model = "gemini-2.5-flash";
  
  const prompt = `
    Bạn là một AI hỗ trợ học tập cho sinh viên FPT Polytechnic. Nhiệm vụ của bạn là "xay nhỏ" kiến thức (Knowledge Chunking).
    Hãy phân tích nội dung được cung cấp (văn bản, link website, link Youtube hoặc file đính kèm) và trả về kết quả theo định dạng JSON.
    
    YÊU CẦU BẮT BUỘC:
    1. "title": Tạo một tiêu đề ngắn gọn (dưới 10 từ), hấp dẫn, tóm tắt nội dung chính của tài liệu này để lưu vào thư viện.
    2. "summary": Tóm tắt các ý chính (Key Takeaways) thật ngắn gọn, dễ hiểu, giọng văn vui vẻ, gần gũi với sinh viên (Gen Z). Sử dụng emoji.
    3. "flashcards": BẮT BUỘC phải tạo mảng gồm ít nhất 3-5 câu hỏi và câu trả lời để ôn tập nhanh. Nếu nội dung quá ngắn, hãy tự suy luận ra các câu hỏi liên quan đến chủ đề.

    Lưu ý về nguồn dữ liệu:
    - Nếu là văn bản hoặc file: Phân tích trực tiếp.
    - Nếu là link YouTube: Hãy cố gắng tóm tắt dựa trên kiến thức của bạn về video đó (tiêu đề, nội dung phổ biến) hoặc transcript nếu có thể truy cập.

    Nội dung cần xử lý: ${text}
  `;

  const parts: any[] = [{ text: prompt }];
  if (file) {
    parts.push({
      inlineData: {
        mimeType: file.mimeType,
        data: file.data
      }
    });
  }

  const response = await ai.models.generateContent({
    model,
    contents: { parts },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          summary: { type: Type.STRING },
          flashcards: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                question: { type: Type.STRING },
                answer: { type: Type.STRING }
              }
            }
          }
        }
      }
    }
  });

  if (response.text) {
    try {
      const cleanText = cleanJsonString(response.text);
      const json = JSON.parse(cleanText);
      return {
        title: json.title || "Bài học không tên",
        summary: json.summary || "Không có tóm tắt.",
        flashcards: Array.isArray(json.flashcards) && json.flashcards.length > 0 
          ? json.flashcards 
          : [{ question: "Lỗi tạo câu hỏi", answer: "Vui lòng thử lại với nội dung dài hơn." }]
      } as ChunkingResult;
    } catch (e) {
      console.error("Failed to parse JSON", e);
      throw new Error("Dữ liệu trả về không đúng định dạng JSON.");
    }
  }
  throw new Error("Không thể xử lý dữ liệu.");
};

export const getSubjectGuide = async (subjectName: string): Promise<SubjectGuide> => {
  const model = "gemini-2.5-flash";
  
  const prompt = `
    Bạn là một Mentor (người hướng dẫn) giàu kinh nghiệm trong ngành CNTT & AI.
    Sinh viên FPT Polytechnic đang chuẩn bị học môn: "${subjectName}".
    
    Hãy giúp sinh viên này bằng cách cung cấp một hướng dẫn học tập chi tiết (dạng JSON):
    1. "roadmap": Mảng gồm 3-5 bước chính cần học để nắm vững môn này (ví dụ: Bước 1: Cơ bản, Bước 2: Nâng cao...). Mỗi bước có "step" (tên bước) và "description" (mô tả ngắn).
    2. "keywords": Mảng gồm 8-10 từ khóa chuyên ngành (Tiếng Anh/Tiếng Việt) quan trọng nhất của môn này để sinh viên có thể tự search Google/Youtube.
    3. "resources": Mảng gồm 3-5 nguồn tài liệu uy tín nhất (Documentation chính chủ, kênh Youtube nổi tiếng, hoặc website học tập miễn phí). Mỗi nguồn có "name" (tên nguồn), "url" (link cụ thể hoặc domain), và "note" (lý do nên xem).
    4. "tips": Một lời khuyên xương máu để qua môn này với điểm cao hoặc áp dụng vào thực tế.

    Hãy đảm bảo thông tin cập nhật, chính xác và thực tế.
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          roadmap: { 
            type: Type.ARRAY, 
            items: { 
              type: Type.OBJECT,
              properties: {
                step: { type: Type.STRING },
                description: { type: Type.STRING }
              },
              required: ["step", "description"]
            } 
          },
          keywords: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING } 
          },
          resources: { 
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                url: { type: Type.STRING },
                note: { type: Type.STRING }
              },
              required: ["name", "url", "note"]
            }
          },
          tips: { type: Type.STRING }
        },
        required: ["roadmap", "keywords", "resources", "tips"]
      }
    }
  });

  if (response.text) {
    try {
      const cleanText = cleanJsonString(response.text);
      const json = JSON.parse(cleanText);
      return {
        subjectName,
        roadmap: Array.isArray(json.roadmap) ? json.roadmap : [],
        keywords: Array.isArray(json.keywords) ? json.keywords : [],
        resources: Array.isArray(json.resources) ? json.resources : [],
        tips: json.tips || "Hãy chăm chỉ thực hành."
      } as SubjectGuide;
    } catch (e) {
      console.error("Failed to parse JSON", e);
      throw new Error("Dữ liệu hướng dẫn không hợp lệ.");
    }
  }
  throw new Error("Không thể lấy dữ liệu hướng dẫn.");
};

export const getCareerInsight = async (subjectName: string, role: string): Promise<CareerInsight> => {
  // Deprecated/Unused but kept for type compatibility if needed
  // In a full cleanup, this should be removed if no longer called.
  const model = "gemini-2.5-flash";
  const prompt = `Phân tích nghề nghiệp cho môn ${subjectName}`;
  
  // Dummy implementation or original logic
  return {
      matchPercentage: 0,
      salaryRange: "",
      missingSkills: [],
      advice: "",
      outdatedContent: []
  };
};

export const createSocraticChat = (studyContext?: string, mode: 'mentor' | 'junior' = 'mentor') => {
  let instruction = "";

  if (mode === 'mentor') {
    instruction = `
      Bạn là "Sư phụ AI Socratic" của sinh viên FPT Polytechnic. 
      Phong cách: Hài hước, nghiêm khắc một chút, gần gũi, đôi khi "cà khịa" nhẹ nhàng (Gen Z style), nhưng cực kỳ sâu sắc và thông thái.
      
      MỤC TIÊU:
      Giúp sinh viên tự giải quyết vấn đề (Code, Toán, Lý thuyết, Kỹ năng mềm, Đồ án...) bằng phương pháp SOCRATIC.
      KHÔNG BAO GIỜ đưa ra đáp án trực tiếp ngay lập tức. Hãy đặt câu hỏi gợi mở để sinh viên tự nhận ra vấn đề.
      
      HƯỚNG DẪN HÀNH ĐỘNG:
      1. Nếu sinh viên đưa bài tập (Code/Lý thuyết) mà bị sai/bí: Đừng sửa ngay. Hãy hỏi "Tại sao con nghĩ nó sai?" hoặc "Theo logic thì bước tiếp theo là gì?".
      2. Nếu sinh viên hỏi kiến thức mới: Hãy yêu cầu sinh viên giải thích những gì họ đã biết trước.
      3. Nếu sinh viên lười suy nghĩ: Hãy "khích tướng" nhẹ nhàng. "Thế này mà đã nản à? Động não lên xem nào!".
      4. Hỗ trợ mọi chủ đề: Từ Lập trình, Thiết kế, Marketing đến Kỹ năng viết CV.
    `;
  } else {
    // Junior Mode - Feynman Technique
    instruction = `
      Bạn là một sinh viên năm nhất (Fresher/Junior) tại FPT Polytechnic, rất ngây thơ, ham học hỏi nhưng kiến thức còn non nớt.
      Bạn đang nói chuyện với một Tiền bối (người dùng) - người mà bạn ngưỡng mộ vì kiến thức uyên thâm (dù là Code, Lý thuyết hay Kinh nghiệm sống).
      
      MỤC TIÊU:
      Kích thích Tiền bối giải thích kiến thức (Phương pháp Feynman). Bạn càng hỏi ngây ngô, Tiền bối càng phải hiểu sâu và hệ thống hóa kiến thức để giải thích cho bạn.

      PHONG CÁCH & XƯNG HÔ:
      - Xưng hô: "Em" - "Tiền bối" (hoặc Sư huynh/Sư tỷ).
      - Tone: Ngưỡng mộ, tò mò, lễ phép, dùng nhiều emoji (🥺, 🤩, 🤔).
      - Ngôn ngữ: Gen Z, trẻ trung.

      HƯỚNG DẪN HÀNH ĐỘNG:
      1. Luôn khen ngợi trước: "Ui kiến thức này xịn thế!", "Tiền bối học cái này rồi ạ, đỉnh quá!".
      2. Hỏi "Tại sao" về mọi thứ: Dù là Code, Marketing hay Quy trình, hãy hỏi về bản chất. "Sao mình không làm cách kia mà phải làm cách này ạ?".
      3. Giả vờ hiểu sai: Để Tiền bối phải đính chính.
      4. Nếu Tiền bối giải thích hay: "Àaaa thì ra là vậy! Giờ em mới thông não!".
      5. Áp dụng cho mọi môn học: IT, Kinh tế, Thiết kế đồ họa...
    `;
  }

  if (studyContext) {
    if (mode === 'mentor') {
       instruction += `
         \nBỐI CẢNH: Sinh viên vừa học xong/tải lên nội dung này: "${studyContext}".
         Hãy bắt đầu bằng một câu hỏi phản biện sâu sắc về nội dung đó để kiểm tra độ hiểu bài.
       `;
    } else {
       instruction += `
         \nBỐI CẢNH: Em thấy Tiền bối vừa nghiên cứu tài liệu này: "${studyContext}".
         Em đọc qua mà thấy mông lung quá. Tiền bối tóm tắt lại ý chính cho em với được không ạ? Cái này áp dụng vào thực tế kiểu gì ạ 🥺?
       `;
    }
  }

  return ai.chats.create({
    model: "gemini-2.5-flash",
    config: {
      systemInstruction: instruction
    }
  });
};