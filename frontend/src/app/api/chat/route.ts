import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

function resolveGeminiApiKey(): string {
  if (process.env.GEMINI_API_KEY && process.env.GEMINI_API_KEY.trim()) {
    return process.env.GEMINI_API_KEY.trim();
  }

  const candidatePaths = [
    path.resolve(process.cwd(), '.env.local'),
    path.resolve(process.cwd(), '.env'),
    path.resolve(process.cwd(), '../backend/.env'),
    path.resolve(process.cwd(), '../.env'),
  ];

  for (const envPath of candidatePaths) {
    try {
      if (!fs.existsSync(envPath)) continue;
      const content = fs.readFileSync(envPath, 'utf-8');
      const match = content.match(/^\s*GEMINI_API_KEY\s*=\s*(.+?)\s*$/m);
      if (match && match[1]) {
        return match[1].replace(/^['"]|['"]$/g, '').trim();
      }
    } catch {
      // ignore unreadable path
    }
  }
  return '';
}

interface ChatBody {
  message?: string;
  history?: { role: 'user' | 'assistant'; text: string }[];
  contextSummary?: string;
}

const GEMINI_MODELS = ['gemini-2.5-flash', 'gemini-2.0-flash', 'gemini-2.0-flash-lite'];

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ChatBody;
    const message = (body.message || '').trim();
    if (!message) {
      return NextResponse.json({ error: 'Pesan tidak boleh kosong.' }, { status: 400 });
    }

    const apiKey = resolveGeminiApiKey();
    if (!apiKey) {
      return NextResponse.json(
        {
          error: 'GEMINI_API_KEY belum dikonfigurasi di .env.local atau backend/.env.',
          source: 'missing_key',
        },
        { status: 503 }
      );
    }

    const systemInstruction = `Kamu adalah Asisten Riset AI untuk platform FaceWashPulse — Analisis Pasar & Komparasi Random Forest vs Support Vector Machine (SVM) pada klasifikasi tingkat kelarisan produk face wash pria di Lazada Indonesia.

Panduan menjawab:
1. Jawab dalam Bahasa Indonesia yang jelas, ramah, terstruktur, dan profesional.
2. Gunakan angka nyata dari konteks dataset & evaluasi model yang diberikan di bawah ini. Jangan mengarang angka.
3. Fokus pada topik riset (dataset Lazada, harga, brand, kandungan aktif, preprocessing, SMOTE, GridSearchCV, Random Forest, SVM, Confusion Matrix, Feature Importance, dan strategi bisnis).
4. Jika pertanyaan sedikit di luar topik, arahkan kembali dengan sopan ke konteks penelitian.

Konteks Data & Model Aktual:
${body.contextSummary || 'Dataset: 4.080 produk face wash pria Lazada Indonesia. Kelas kelarisan: Rendah (<15), Sedang (15-250), Tinggi (>250). Model: Random Forest vs SVM dengan Stratified 80:20, SMOTE, dan 5-Fold GridSearchCV.'}`;

    const recentHistory = (body.history || []).slice(-6).map((m) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.text }],
    }));

    const contents = [
      ...recentHistory,
      { role: 'user', parts: [{ text: message }] },
    ];

    let lastError = '';
    for (const model of GEMINI_MODELS) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(
        apiKey
      )}`;

      const geminiRes = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemInstruction }] },
          contents,
          generationConfig: {
            temperature: 0.45,
            maxOutputTokens: 700,
          },
        }),
      });

      if (geminiRes.ok) {
        const data = await geminiRes.json();
        const text =
          data?.candidates?.[0]?.content?.parts
            ?.map((p: { text?: string }) => p.text || '')
            .join('')
            .trim() || '';

        if (text) {
          return NextResponse.json({
            response: text,
            source: 'gemini',
            model,
          });
        }
      } else {
        const errText = await geminiRes.text();
        lastError = `${model}: ${geminiRes.status} ${errText.slice(0, 180)}`;
      }
    }

    return NextResponse.json(
      {
        error: `Gagal memanggil Gemini API. Pastikan GEMINI_API_KEY valid. (${lastError})`,
        source: 'gemini_error',
      },
      { status: 502 }
    );
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: msg, source: 'server_error' }, { status: 500 });
  }
}
