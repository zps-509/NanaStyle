import { GoogleGenAI } from "@google/genai";

// Helper to remove data URL prefix for API transmission
const stripBase64Header = (base64Str: string) => {
  return base64Str.split(',')[1] || base64Str;
};

// Helper to load image from URL or Base64 with CORS handling
const loadImage = (src: string): Promise<HTMLImageElement> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous"; // Necessary for external images (e.g. Unsplash)
    
    let loadSrc = src;

    // Use wsrv.nl proxy for external URLs to handle CORS and avoid tainted canvas
    // This is crucial for Baidu/ITC images which don't set Access-Control-Allow-Origin: *
    if (!src.startsWith('data:')) {
      loadSrc = `https://wsrv.nl/?url=${encodeURIComponent(src)}&output=jpg`;
    }

    img.onload = () => resolve(img);
    img.onerror = () => {
      // Fallback to original source if proxy fails, though it might taint canvas
      console.warn("Proxy load failed, trying direct load");
      img.src = src;
    };
    img.src = loadSrc;
  });
};

// Helper to merge two images side-by-side into a single Base64 string
const mergeImages = async (img1Src: string, img2Src: string): Promise<string> => {
  try {
    const [img1, img2] = await Promise.all([loadImage(img1Src), loadImage(img2Src)]);

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error("Canvas context unavailable");

    // Normalize heights to ensure both images are visible clearly to the model
    // Reduced target height slightly to keep payload manageable
    const targetHeight = 1024;
    const scale1 = targetHeight / img1.height;
    const scale2 = targetHeight / img2.height;

    const w1 = img1.width * scale1;
    const w2 = img2.width * scale2;
    const gap = 40; // Space between images

    canvas.width = w1 + w2 + gap;
    canvas.height = targetHeight;

    // Fill background with white
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw images side by side
    ctx.drawImage(img1, 0, 0, w1, targetHeight);
    ctx.drawImage(img2, w1 + gap, 0, w2, targetHeight);

    return canvas.toDataURL('image/jpeg', 0.85);
  } catch (e) {
    console.error("Error merging images:", e);
    throw new Error("图片处理失败。请确保图片链接可公开访问，或尝试上传本地图片。");
  }
};

export const generateClothingImage = async (prompt: string): Promise<string> => {
  if (!process.env.API_KEY) throw new Error("API Key missing");

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  // Using Nano Banana (gemini-2.5-flash-image) for image generation
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    contents: {
      parts: [{ text: `Professional product photography of clothing: ${prompt}. Isolated on simple background, flat lay or mannequin.` }]
    },
    config: {
      imageConfig: {
        aspectRatio: "1:1",
      }
    }
  });

  // Iterate to find image part
  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }
  
  throw new Error("未能生成图片，请重试。");
};

export const generateTryOn = async (userImageSrc: string, clothImageSrc: string): Promise<string> => {
  if (!process.env.API_KEY) throw new Error("API Key missing");

  // Pre-process images: Merge them into one side-by-side composite.
  const mergedImageBase64 = await mergeImages(userImageSrc, clothImageSrc);

  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const imagePart = {
    inlineData: {
      data: stripBase64Header(mergedImageBase64),
      mimeType: 'image/jpeg',
    }
  };

  const promptPart = {
    text: "The input image contains two side-by-side panels. The left panel shows a person. The right panel shows a piece of clothing. Generate a photorealistic full-body image of the person from the left panel wearing the clothing from the right panel. Keep the person's face, hair, and body shape consistent with the original person. Ensure high quality, natural lighting, and realistic fabric textures."
  };

  // Using gemini-2.5-flash-image for image composition/editing
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash-image',
    // Ensure strict Content[] structure to avoid INVALID_ARGUMENT
    contents: [{
      parts: [imagePart, promptPart]
    }],
    config: {
      imageConfig: {
        aspectRatio: "3:4", // Portrait for full body
      }
    }
  });

  for (const part of response.candidates?.[0]?.content?.parts || []) {
    if (part.inlineData) {
      return `data:image/png;base64,${part.inlineData.data}`;
    }
  }

  throw new Error("换装生成失败，请重试。");
};