import crypto from 'crypto';
import { NextResponse } from 'next/server';
import { generatePlantAssistantReply } from '@/lib/chatbot';
import { listProducts, logChatExchange } from '@/lib/store';
import { chatRequestSchema } from '@/lib/validations';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = chatRequestSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Pesan tidak valid atau terlalu panjang.' },
        { status: 400 }
      );
    }

    const sessionId =
      parsed.data.sessionId || `sess-${crypto.randomBytes(6).toString('hex')}`;
    const products = await listProducts();

    const result = await generatePlantAssistantReply({
      message: parsed.data.message,
      history: parsed.data.history,
      products,
    });

    await logChatExchange({
      sessionId,
      userMessage: parsed.data.message,
      assistantReply: result.reply,
      usedFallback: result.usedFallback,
    });

    return NextResponse.json({
      reply: result.reply,
      sessionId,
      usedFallback: result.usedFallback,
    });
  } catch (error) {
    console.error('[POST /api/chat]', error);
    return NextResponse.json(
      {
        reply:
          'Maaf, asisten sedang sedikit sibuk. Coba kirim ulang pertanyaanmu sebentar lagi ya, atau lihat panduan rawat di halaman utama 🌿',
        usedFallback: true,
      },
      { status: 200 }
    );
  }
}
