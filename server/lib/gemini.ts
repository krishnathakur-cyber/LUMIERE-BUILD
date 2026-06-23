import { GoogleGenAI, Type } from '@google/genai';
import crypto from 'crypto';
import { db } from '../db';
import type { GiftFinderRequest, GiftFinderResult, Product } from '../../shared/types';

let client: GoogleGenAI | null = null;
function getClient(): GoogleGenAI | null {
  if (!process.env.GEMINI_API_KEY) return null;
  if (!client) client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
  return client;
}

function fallbackResult(req: GiftFinderRequest): GiftFinderResult {
  const base = Math.max(30, Math.round((req.budgetMin + req.budgetMax) / 2));
  const sample: Product[] = [
    {
      id: `fallback-${crypto.randomUUID()}`,
      name: 'Amethyst Sleep Infusion Set',
      price: Math.min(req.budgetMax, base),
      description: 'A lavender eye compress, pillow mist, and a small raw amethyst stone for winding down.',
      tags: ['RESTORATIVE', 'SLEEP'],
      category: 'wellness',
      createdAt: new Date().toISOString(),
    },
    {
      id: `fallback-${crypto.randomUUID()}`,
      name: 'Rosé Glow Duo',
      price: Math.min(req.budgetMax, Math.max(25, base - 30)),
      description: 'A facial oil and a pink quartz roller, for a quiet morning routine.',
      tags: ['SKINCARE', 'SELF-CARE'],
      category: 'skincare',
      createdAt: new Date().toISOString(),
    },
    {
      id: `fallback-${crypto.randomUUID()}`,
      name: 'Evening Jasmine Tea Sachets',
      price: Math.min(req.budgetMax, Math.max(20, base - 50)),
      description: 'Loose jasmine tea in silk sachets, with a small glass teacup.',
      tags: ['TEA', 'RELAXATION'],
      category: 'tea',
      createdAt: new Date().toISOString(),
    },
  ];
  return {
    title: `Gift ideas for ${req.recipient || 'them'}'s ${req.occasion || 'occasion'}`,
    recommendations: sample,
    source: 'fallback',
  };
}

export async function runGiftFinder(req: GiftFinderRequest): Promise<GiftFinderResult> {
  const ai = getClient();
  if (!ai) {
    return fallbackResult(req);
  }

  const prompt = db.getPrompt();
  const userInstructions = `
    Suggest gift sets for:
    - Occasion: ${req.occasion}
    - Recipient: ${req.recipient}
    - Budget: USD $${req.budgetMin} to USD $${req.budgetMax}
    ${req.notes ? `- Notes from the customer: "${req.notes}"` : ''}
    Return 3-4 suggestions, each assigned a category for display purposes.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: userInstructions,
      config: {
        systemInstruction: prompt.systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING, description: 'A short, plain-language heading for this batch of suggestions.' },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  price: { type: Type.INTEGER },
                  description: { type: Type.STRING },
                  tags: { type: Type.ARRAY, items: { type: Type.STRING } },
                  category: {
                    type: Type.STRING,
                    description: "One of: 'candle', 'tea', 'jewelry', 'journal', 'diffuser', 'skincare', 'wellness'.",
                  },
                },
                required: ['id', 'name', 'price', 'description', 'tags', 'category'],
              },
            },
          },
          required: ['title', 'recommendations'],
        },
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    const recommendations: Product[] = (parsed.recommendations || []).map((r: any) => ({
      ...r,
      id: r.id || crypto.randomUUID(),
      createdAt: new Date().toISOString(),
    }));

    if (recommendations.length === 0) return fallbackResult(req);

    return {
      title: parsed.title || 'Curated suggestions',
      recommendations,
      source: 'ai',
    };
  } catch (err) {
    console.error('Gemini request failed, using fallback:', err);
    return fallbackResult(req);
  }
}
