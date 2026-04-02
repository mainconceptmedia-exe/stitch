// src/lib/renderEngine.ts

export const generateStoryboardPanel = async (prompt: string, seed: number) => {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  // Using the latest 2026 stable image model
  const model = "gemini-3.1-flash-image-preview"; 
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        // Tells Gemini to return an image directly
        responseModalities: ["IMAGE"], 
        imageConfig: {
          aspectRatio: "16:9",
          imageSize: "1K" // 1K is perfect for storyboards
        }
      }
    })
  });

  const data = await response.json();

  if (!response.ok) {
    console.error("Gemini API Error:", data);
    throw new Error(data.error?.message || "Gemini Render Failed");
  }

  // Gemini returns the image as a Base64 string in the inlineData part
  const imagePart = data.candidates[0].content.parts.find((p: any) => p.inlineData);
  if (!imagePart) throw new Error("No image data returned from Gemini");

  // Create a usable URL from the Base64 data
  return `data:${imagePart.inlineData.mimeType};base64,${imagePart.inlineData.data}`;
};

// We don't need checkRenderStatus for Gemini because it's non-asynchronous
export const checkRenderStatus = async () => ({ status: 'succeeded' });