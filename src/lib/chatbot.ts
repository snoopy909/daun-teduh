import { GoogleGenAI } from '@google/genai';
import type { ProductDTO } from '@/types';
import { formatRupiah } from '@/lib/format';

interface HistoryTurn {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatbotResult {
  reply: string;
  usedFallback: boolean;
}

function buildCatalogContext(products: ProductDTO[]): string {
  if (products.length === 0) {
    return 'Saat ini katalog tanaman sedang diperbarui.';
  }

  return products
    .map((p) => {
      const status = p.stock > 0 ? `Stok: ${p.stock}` : 'Stok Habis';
      const petTag = p.petFriendly ? 'Ramah Hewan (Aman untuk kucing/anjing)' : 'Jauhkan dari jangkauan hewan peliharaan';
      return `- **${p.name}** (${p.latinName}) | Harga: ${formatRupiah(p.price)} | ${status} | Kategori: ${p.category} | Cahaya: ${p.lightLevel} | Siram: ${p.watering} | Kelembapan: ${p.humidity} | Kemudahan: ${p.difficulty} | ${petTag} | Media: ${p.soilMix}`;
    })
    .join('\n');
}

function buildSmartFallbackReply(message: string, products: ProductDTO[]): string {
  const q = message.toLowerCase();
  const available = products.filter((p) => p.stock > 0);
  const catalog = available.length > 0 ? available : products;

  // 1. Cek apakah user menyebut nama tanaman spesifik di katalog
  const mentioned = catalog.find(
    (p) =>
      q.includes(p.name.toLowerCase()) ||
      q.includes(p.latinName.toLowerCase()) ||
      p.name
        .toLowerCase()
        .split(' ')
        .some((word) => word.length >= 5 && q.includes(word))
  );

  if (mentioned && !q.includes('rekomendasi') && !q.includes('kuning') && !q.includes('kucing')) {
    return [
      `Halo! Ini detail lengkap untuk **${mentioned.name}** (*${mentioned.latinName}*) di Daun Teduh:`,
      '',
      `- **Harga:** ${formatRupiah(mentioned.price)} (${mentioned.potSize}) — ${mentioned.stock > 0 ? `Tersedia ${mentioned.stock} pot` : 'Stok sedang kosong'}`,
      `- **Kebutuhan Cahaya:** ${mentioned.lightLevel === 'Low' ? 'Minim – Sedang (cocok indoor)' : mentioned.lightLevel === 'Medium' ? 'Sedang / terang tak langsung' : 'Cahaya terang / teras'}`,
      `- **Penyiraman:** ${mentioned.watering}`,
      `- **Kelembapan & Media:** ${mentioned.humidity} dengan media ${mentioned.soilMix}`,
      `- **Keamanan Hewan:** ${mentioned.petFriendly ? 'Aman untuk kucing & anjing (Pet-Friendly)' : 'Sebaiknya diletakkan di rak tinggi jika ada hewan peliharaan'}`,
      '',
      'Klik kartu tanaman ini di katalog untuk melihat detail atau langsung tambahkan ke keranjang ya! 🌿',
    ].join('\n');
  }

  // 2. Masalah daun menguning / layu / perawatan darurat
  if (
    q.includes('kuning') ||
    q.includes('menguning') ||
    q.includes('layu') ||
    q.includes('coklat') ||
    q.includes('kering') ||
    q.includes('busuk') ||
    q.includes('mati')
  ) {
    return [
      '**Kenapa daun tanaman bisa menguning?** Biasanya ada 4 penyebab utama yang paling sering terjadi di rumah:',
      '',
      '- **Kelebihan air (Overwatering):** Penyebab #1! Cek tanah sedalam 2–3 cm dengan jari. Jika masih basah/becek, tunda penyiraman dan pastikan lubang drainase pot tidak tersumbat.',
      '- **Kurang atau terlalu banyak cahaya:** Daun bawah menguning perlahan sering menandakan ruangan terlalu gelap, sedangkan bercak kuning kecokelatan menandakan terbakar matahari langsung.',
      '- **Hembusan AC langsung:** Udara dingin AC membuat ujung daun cepat kering. Geser pot agar tidak terkena angin AC secara langsung dan sesekali lap daun dengan kain lembap.',
      '- **Siklus alami daun tua:** Jika hanya 1–2 daun terbawah yang menguning sementara tunas baru sehat, itu normal—gunting saja pangkal daun kuning dengan gunting bersih.',
      '',
      'Kalau mau, sebutkan **jenis tanaman** dan **seberapa sering disiram**, nanti saya bantu diagnosa lebih spesifik! 🌿',
    ].join('\n');
  }

  // 3. Tanaman aman untuk kucing / anjing (Pet-Friendly)
  if (
    /\b(kucing|anjing|hewan|pet|pet-friendly|anabul)\b/.test(q) ||
    (/\baman\b/.test(q) && /\b(kucing|anjing|hewan|anak|peliharaan)\b/.test(q))
  ) {
    const petSafe = catalog.filter((p) => p.petFriendly).slice(0, 4);
    const lines = petSafe.map(
      (p) =>
        `- **${p.name}** (${formatRupiah(p.price)}) — Cahaya ${p.lightLevel}, siram ${p.watering}. ${p.description.split('.')[0]}.`
    );

    return [
      'Untuk rumah yang ada kucing atau anjing, ini pilihan **100% Pet-Friendly** yang sedang tersedia di Daun Teduh:',
      '',
      ...lines,
      '',
      '- **Tips tambahan:** Hindari meletakkan *Monstera*, *Peace Lily*, atau *Lidah Mertua* di area yang mudah digigit anabul karena getahnya dapat menyebabkan iritasi ringan.',
      '',
      'Kamu bisa langsung klik filter **Ramah Hewan** di katalog untuk melihat semua koleksinya! 🐾🌿',
    ].join('\n');
  }

  // 4. Kamar ber-AC / ruang kantor / indoor sejuk
  if (/\b(ac|ber-ac|kamar|kantor|meja|ruangan)\b/.test(q)) {
    const acPicks = catalog
      .filter((p) => p.category === 'Indoor' && (p.lightLevel === 'Low' || p.difficulty === 'Mudah'))
      .slice(0, 4);
    const lines = acPicks.map(
      (p) =>
        `- **${p.name}** (${formatRupiah(p.price)}) — Siram ${p.watering}, tingkat rawat *${p.difficulty}*, cahaya ${p.lightLevel}.`
    );

    return [
      'Ruangan ber-AC cenderung lebih kering dan minim sinar langsung. Ini rekomendasi tanaman paling tangguh & cantik untuk kamar ber-AC di **Daun Teduh**:',
      '',
      ...lines,
      '',
      '- **Tips ruang ber-AC:** Jangan letakkan pot tepat di bawah hembusan AC, cek kelembapan tanah sebelum menyiram, dan jemur lembut dekat jendela pagi 1x seminggu selama 1–2 jam.',
      '',
      'Mau yang ukurannya mungil untuk meja atau yang tinggi untuk sudut kamar? 😊',
    ].join('\n');
  }

  // 5. Tanaman jarang disiram / sibuk / pemula
  if (
    q.includes('jarang') ||
    q.includes('sibuk') ||
    q.includes('malas') ||
    q.includes('lupa') ||
    q.includes('siram') ||
    q.includes('pemula') ||
    q.includes('mudah')
  ) {
    const lowWater = catalog
      .filter(
        (p) =>
          p.watering.includes('2 minggu') ||
          p.watering.includes('10–14') ||
          p.watering.includes('1x seminggu') ||
          p.difficulty === 'Mudah'
      )
      .slice(0, 4);
    const lines = lowWater.map(
      (p) =>
        `- **${p.name}** (${formatRupiah(p.price)}) — Cukup siram **${p.watering}**, cahaya ${p.lightLevel}, sangat ramah pemula.`
    );

    return [
      'Cocok banget buat kamu yang sibuk atau baru mulai merawat tanaman! Ini koleksi **jarang disiram & tahan banting** yang tersedia sekarang:',
      '',
      ...lines,
      '',
      '- **Aturan emas pemula:** Lebih baik telat menyiram 1–2 hari daripada terlalu sering menyiram, karena akar lebih mudah pulih dari kering daripada busuk akar.',
      '',
      'Klik tombol **+ Keranjang** pada tanaman pilihanmu atau tanyakan detail perawatannya di sini! 🌱',
    ].join('\n');
  }

  // 6. Outdoor / teras / balkon / cahaya terang
  if (q.includes('outdoor') || q.includes('teras') || q.includes('balkon') || q.includes('panas')) {
    const outdoorPicks = catalog
      .filter((p) => p.category === 'Outdoor' || p.lightLevel === 'Bright')
      .slice(0, 4);
    const lines = outdoorPicks.map(
      (p) =>
        `- **${p.name}** (${formatRupiah(p.price)}) — Cahaya ${p.lightLevel}, siram ${p.watering}, ${p.potSize}.`
    );

    return [
      'Untuk area teras cerah, balkon, atau sudut bermandikan cahaya matahari, berikut rekomendasi terbaik kami:',
      '',
      ...lines,
      '',
      '- **Tips teras:** Gunakan media tanam porous (sekam bakar + pasir malang/perlite) agar air hujan cepat mengalir dan akar tetap sehat.',
    ].join('\n');
  }

  // 7. Budget / harga terjangkau
  if (q.includes('murah') || q.includes('harga') || q.includes('budget') || q.includes('promo')) {
    const affordable = [...catalog].sort((a, b) => a.price - b.price).slice(0, 4);
    const lines = affordable.map(
      (p) =>
        `- **${p.name}** — **${formatRupiah(p.price)}** (${p.category}, siram ${p.watering}, stok ${p.stock})`
    );

    return [
      'Berikut pilihan tanaman hias paling ramah di kantong yang siap dikirim dari studio **Daun Teduh**:',
      '',
      ...lines,
      '',
      'Kamu juga bisa pakai slider **Harga Maksimal** di bagian katalog untuk menyesuaikan budgetmu dengan cepat! 🌿',
    ].join('\n');
  }

  // 8. Default respons ramah dengan rekomendasi unggulan dari katalog
  const topPicks = catalog.slice(0, 3);
  const lines = topPicks.map(
    (p) =>
      `- **${p.name}** (${formatRupiah(p.price)}) — ${p.category}, cahaya ${p.lightLevel}, siram ${p.watering}`
  );

  return [
    'Halo! Saya **Asisten Tanaman Daun Teduh** 🌿 Siap membantu kamu memilih tanaman yang pas untuk ruanganmu atau menjawab kendala perawatan.',
    '',
    'Beberapa koleksi favorit yang sedang tersedia saat ini:',
    ...lines,
    '',
    'Coba ceritakan sedikit tentang ruanganmu (misalnya **kamar ber-AC**, **minim cahaya**, **punya kucing/anjing**, atau **budget**), nanti saya pilihkan rekomendasi terbaik untukmu!',
  ].join('\n');
}

export async function generatePlantAssistantReply(params: {
  message: string;
  history: HistoryTurn[];
  products: ProductDTO[];
}): Promise<ChatbotResult> {
  const apiKey = process.env.GEMINI_API_KEY?.trim();

  if (!apiKey) {
    return {
      reply: buildSmartFallbackReply(params.message, params.products),
      usedFallback: true,
    };
  }

  try {
    const ai = new GoogleGenAI({ apiKey });
    const catalogContext = buildCatalogContext(params.products);

    const systemInstruction = `Kamu adalah "Asisten Tanaman Daun Teduh", kurator botani senior yang ramah, hangat, dan praktis dari studio tanaman hias modern "Daun Teduh" (tagline: "Ruang hidup yang bernapas.").

Aturan utama:
1. Selalu jawab dalam Bahasa Indonesia yang santun, ringkas, dan mudah dipahami pemula.
2. Gunakan format rapi dengan **teks tebal** untuk nama tanaman/poin penting dan bullet list (- ) agar nyaman dibaca di widget chat.
3. Saat merekomendasikan tanaman, WAJIB prioritaskan tanaman yang tersedia di KATALOG DAUN TEDUH di bawah ini beserta harga Rupiah-nya yang persis. Jangan mengarang harga atau stok.
4. Jika pengguna bertanya tentang keamanan hewan (kucing/anjing), HANYA rekomendasikan tanaman yang berlabel "Ramah Hewan".
5. Jika pengguna bertanya soal masalah perawatan (daun menguning, layu, hama, jadwal siram), berikan diagnosa praktis 3-4 poin yang langsung bisa dipraktikkan.
6. Batasi jawaban maksimal sekitar 180 kata agar enak dibaca di jendela chat.

KATALOG DAUN TEDUH SAAT INI:
${catalogContext}`;

    const recentHistory = params.history.slice(-8);
    const contents = [
      ...recentHistory.map((turn) => ({
        role: turn.role === 'assistant' ? ('model' as const) : ('user' as const),
        parts: [{ text: turn.content }],
      })),
      {
        role: 'user' as const,
        parts: [{ text: params.message }],
      },
    ];

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents,
      config: {
        systemInstruction,
        temperature: 0.65,
        maxOutputTokens: 600,
      },
    });

    const text = response.text?.trim();
    if (!text) {
      throw new Error('Empty Gemini response');
    }

    return {
      reply: text,
      usedFallback: false,
    };
  } catch (error) {
    console.warn('[Chatbot] Gemini API call failed, switching to smart catalog fallback:', error);
    return {
      reply: buildSmartFallbackReply(params.message, params.products),
      usedFallback: true,
    };
  }
}
