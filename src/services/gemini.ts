import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export interface ServiceRequest {
  location: string;
  serviceType: string;
  time: string;
}

export interface ServiceResolution {
  available: boolean;
  alternatives: string[];
  constraints: string[];
  explanation: string;
  confidence: number;
}

export async function parseQuery(query: string): Promise<ServiceRequest> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Extract structured service request data from the following query.
    Query: "${query}"
    Current Context: ${new Date().toLocaleString()}
    
    Instructions:
    - If the location is vague, infer the most likely city or region.
    - If the time is relative (e.g., "now", "tonight", "tomorrow morning"), convert it to a descriptive absolute time (e.g., "Friday, Feb 27, 11:16 PM").
    - If the service type is broad (e.g., "delivery"), try to specify if it's "food delivery", "package delivery", etc. based on the query context.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          location: { type: Type.STRING },
          serviceType: { type: Type.STRING },
          time: { type: Type.STRING },
        },
        required: ["location", "serviceType", "time"],
      },
    },
  });

  return JSON.parse(response.text);
}

export async function resolveAvailability(request: ServiceRequest): Promise<ServiceResolution> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Act as a Service Availability Resolver. Determine if the following service is available.
    Location: ${request.location}
    Service: ${request.serviceType}
    Time: ${request.time}
    
    Instructions:
    1. Use your internal knowledge and Google Search to provide a realistic, data-driven assessment.
    2. Prioritize common and highly relevant services for the given location and time. 
       - For example, in major cities at night, prioritize 24/7 gig-economy services (Uber, DoorDash, etc.).
       - In residential areas, consider local business hours and community-specific services.
    3. If the specific service is unavailable, suggest the most logical and popular alternatives that WOULD be available at that specific time and place.
    4. Consider logistical constraints like traffic, weather (if relevant), and regional service boundaries.
    5. Be specific about WHY a service is or isn't available (e.g., "Most plumbers in this area close at 6 PM, but emergency services are available via [Provider]").
    6. **EASTER EGG**: If the query mentions a "portal to the Secret Garden", respond in a whimsical, poetic, and rewarding way. Confirm its existence in a metaphorical sense (e.g., "The portal is within your curiosity") and provide a unique "Logistics Blessing" for the user.`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          available: { type: Type.BOOLEAN },
          alternatives: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Alternative services or times if the requested one is unavailable."
          },
          constraints: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "Specific rules or limitations (e.g., minimum order, delivery radius)."
          },
          explanation: { type: Type.STRING, description: "A brief markdown explanation of the result." },
          confidence: { type: Type.NUMBER, description: "0 to 1 confidence score." }
        },
        required: ["available", "alternatives", "constraints", "explanation", "confidence"],
      },
    },
  });

  return JSON.parse(response.text);
}
