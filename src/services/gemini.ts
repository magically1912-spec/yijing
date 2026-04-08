import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function interpretIChing(hexagram: any, question: string) {
  const model = "gemini-3-flash-preview";
  const prompt = `
    你是一位精通《易经》的国学大师。
    用户的问题是: "${question}"
    卦象: 第${hexagram.number}卦 - ${hexagram.chineseName} (${hexagram.name})
    二进制: ${hexagram.binary}

    请结合用户的问题，对这个卦象进行深度、透彻的解读。
    内容应包括:
    1. 卦象的核心含义。
    2. 卦象如何对应用户的具体问题。
    3. 基于易经智慧的行动建议。
    4. 一段诗意的总结。

    请使用中文回答，格式为 Markdown。语气要专业、深邃且富有启发性。
  `;

  const response = await ai.models.generateContent({
    model,
    contents: prompt,
  });

  return response.text;
}
