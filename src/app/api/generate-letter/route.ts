import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { prompt, senderName, senderRole, letterType, apiKeyOverride } = body;

    if (!prompt || !prompt.trim()) {
      return NextResponse.json(
        { error: 'Please provide a description or prompt for the letter.' },
        { status: 400 }
      );
    }

    // Determine API Key: from client override, or from environment variable
    const apiKey = (apiKeyOverride && apiKeyOverride.trim()) || process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            'Gemini API Key missing. Please set GEMINI_API_KEY in your .env.local file or enter your API key in the AI modal settings.',
          needsApiKey: true,
        },
        { status: 401 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);

    const systemPrompt = `You are an expert official letter drafter for VSB COLLEGE OF ENGINEERING TECHNICAL CAMPUS, COIMBATORE - 642109.
Your task is to take a simple, informal, or rough prompt from a student or faculty member and generate a complete, formal, institutional official letter addressed to "THE PRINCIPAL".

Strict Institutional Rules:
1. Tone: Respectful, humble, formal academic decorum, adhering to Anna University and AICTE college standards.
2. Structure:
   - "title": A concise descriptive label for this letter (e.g. "Permission Request for Tech Symposium").
   - "subject": A clear, formal subject line WITHOUT the "Sub:" prefix, ending with "– Reg." or "regarding" (e.g. "Permission to Conduct Two-Day Technical Workshop on Artificial Intelligence – Reg.").
   - "salutation": Always formal academic salutation, typically "Respected Sir," (or "Respected Madam,").
   - "content": Exactly 2 to 3 well-structured paragraphs separated by double linebreaks ("\\n\\n").
     - Paragraph 1: State the purpose with reference to the subject cited above ("With reference to the subject cited above, I would like to bring to your kind notice that...").
     - Paragraph 2: Provide key specifics (dates, venues, objectives, justification, arrangements, or participants).
     - Paragraph 3: Polite formal request for sanction, permission, or guidance ("In this regard, I kindly request you to grant permission...").
     - DO NOT include "Thanking you" or "Yours faithfully" inside the content field (the system handles those automatically).
   - "closing": "Yours faithfully,"
   - "suggestedDesignation": If inferred from prompt (e.g., "Student Coordinator / III Year CSE" or "Faculty Coordinator" or "Assistant Professor / CSE"), otherwise empty string.

Input details:
- User Prompt: "${prompt}"
- Sender Name (if known): "${senderName || ''}"
- Sender Role (if known): "${senderRole || ''}"
- Letter Category: "${letterType || 'General'}"

Return ONLY valid JSON matching this schema:
{
  "title": string,
  "subject": string,
  "salutation": string,
  "content": string,
  "closing": string,
  "suggestedDesignation": string
}`;

    // Candidate models in order of availability and speed (including stable widely supported models)
    const candidateModels = [
      'gemini-2.5-flash',
      'gemini-2.0-flash',
      'gemini-1.5-flash',
      'gemini-1.5-flash-latest',
      'gemini-2.5-pro',
      'gemini-3.5-flash-lite',
      'gemini-3.8-flash',
      'gemini-flash-latest',
    ];

    let responseText = '';
    let lastError: unknown = null;

    for (const modelName of candidateModels) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.3,
          },
        });

        const result = await model.generateContent(systemPrompt);
        responseText = result.response.text();
        if (responseText) {
          break; // successfully got response
        }
      } catch (err: unknown) {
        lastError = err;
        const msg = err instanceof Error ? err.message : String(err);
        console.warn(`Model ${modelName} failed, trying next candidate:`, msg);
      }
    }

    if (!responseText) {
      throw lastError instanceof Error ? lastError : new Error('No candidate Gemini model responded.');
    }

    let parsed;
    try {
      parsed = JSON.parse(responseText);
    } catch {
      // Clean up markdown block if present
      const cleaned = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
      parsed = JSON.parse(cleaned);
    }

    return NextResponse.json({
      success: true,
      letter: {
        title: parsed.title || 'Generated Letter',
        subject: parsed.subject || '',
        salutation: parsed.salutation || 'Respected Sir,',
        content: parsed.content || '',
        closing: parsed.closing || 'Yours faithfully,',
        suggestedDesignation: parsed.suggestedDesignation || '',
      },
    });
  } catch (err: unknown) {
    console.error('Gemini API Generation Error:', err);
    const message = err instanceof Error ? err.message : 'Failed to generate letter with AI.';
    return NextResponse.json(
      {
        error: message.includes('API key')
          ? 'Invalid or expired Gemini API key. Please verify your key at https://aistudio.google.com/app/apikey.'
          : message,
      },
      { status: 500 }
    );
  }
}
