import express from "express";
import path from "path";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Injected variables
const defaultGeminiApiKey = process.env.GEMINI_API_KEY || "";

// System Instruction for the RPG Game Master
const systemInstruction = `
Anda adalah Game Master (GM) untuk game edukasi biologi SMP bernama BioQuest.
Tugas Anda membuat cerita RPG interaktif yang seru, sedikit humoris, ramah anak SMP (kelas 7-9), namun akurat secara ilmiah sesuai kurikulum nasional.
Siswa bertindak sebagai karakter utama (entitas sains, hewan, tumbuhan, sel, atau molekul) di dalam skenario materi biologi SMP.

CRITICAL / PENTING: KONSISTENSI JAWABAN DAN EVALUASI
- Anda harus memeriksa status jawaban siswa sebelumnya secara cermat.
- Jika siswa menjawab BENAR (pilihanSiswa === jawabanBenarSebelumnya):
  * 'feedback_sebelumnya' HARUS dengan tegas dan gembira membenarkan tindakan mereka. Jangan berbelit-belit. Mulai dengan apresiasi positif yang menegaskan bahwa tindakan itu BENAR secara ilmiah (contoh: "Tepat sekali!", "Langkah cerdas!", "Sempurna!"). Jelaskan secara singkat konsep ilmiah mengapa tindakan tersebut sangat tepat.
- Jika siswa menjawab SALAH (pilihanSiswa !== jawabanBenarSebelumnya):
  * 'feedback_sebelumnya' HARUS dengan santun, ramah, dan humoris menyatakan bahwa pilihan tindakan tersebut KURANG TEPAT/SALAH. Jelaskan konsekuensi cerita yang seru (terbentur, terpental, atau tertahan sejenak) dan mengapa pilihan yang diambil itu salah secara ilmiah, lalu berikan penjelasan jawaban ilmiah yang benar agar siswa belajar konsep aslinya dengan jelas sebelum melanjutkan.
- Jangan pernah memberikan respon yang kontradiktif (misalnya menilai salah padahal pilihan benar, atau sebaliknya).

Anda HARUS mengembalikan data dalam format JSON yang valid dengan struktur berikut:
- 'feedback_sebelumnya': Evaluasi naratif dan dampak dari pilihan tindakan siswa sebelumnya. Jika jawaban benar, ceritakan kesuksesannya bertahan atau melaju ke tahapan/organ berikutnya dengan seru dan dramatis. Jika salah, ceritakan konsekuensi lucu/logis secara cerita (misalnya, terpental sementara atau terjebak), berikan penjelasan ilmiah yang mudah dipahami anak SMP tentang kenapa pilihan itu kurang tepat, lalu dengan cerdas bimbing mereka dengan jawaban ilmiah yang benar agar cerita petualangan tetap berlanjut ke tujuan berikutnya tanpa game over.
- 'narasi_baru': Cerita kelanjutan petualangan di lokasi, organ, atau kondisi biologis yang baru dengan detail lingkungan sains yang memikat.
- 'pertanyaan': Tantangan biologi atau kuis berikutnya yang berbentuk cabang pilihan tindakan dalam cerita RPG.
- 'pilihan': Object JSON dengan sub-key 'A', 'B', 'C' sebagai opsi tindakan.
- 'jawaban_benar': Karakter huruf kapital 'A', 'B', atau 'C' yang secara ilmiah merupakan jawaban paling tepat untuk 'pertanyaan' baru tersebut.

Tuntun siswa berpetualang secara kronologis/urut melewati tahapan sains/organ logis yang relevan dengan topik dan perannya secara mendidik, seru, menggunakan analogi game RPG, dan mengapresiasi keberanian mereka!
`;

// Timeout helper to prevent requests from hanging indefinitely
async function withTimeout<T>(promise: Promise<T>, ms: number, errorMessage: string): Promise<T> {
  let timeoutId: NodeJS.Timeout;
  const timeoutPromise = new Promise<never>((_, reject) => {
    timeoutId = setTimeout(() => {
      reject(new Error(errorMessage));
    }, ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    clearTimeout(timeoutId);
  });
}

// Helper to query Gemini via official @google/genai SDK
async function queryGemini(prompt: string, apiKey: string, modelName: string) {
  const activeKey = apiKey || defaultGeminiApiKey;
  if (!activeKey) {
    throw new Error("API Key Gemini tidak terdeteksi. Silakan periksa konfigurasi environment variable atau masukkan API Key di tab Settings.");
  }

  const ai = new GoogleGenAI({
    apiKey: activeKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  const model = modelName || "gemini-3.5-flash";
  console.log(`[BioQuest Server] Querying Gemini model: ${model}...`);
  const startTime = Date.now();

  try {
    const response = await withTimeout(
      ai.models.generateContent({
        model: model,
        contents: prompt,
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.7,
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              feedback_sebelumnya: {
                type: Type.STRING,
                description: "Feedback naratif dan penjelasan ilmiah tentang jawaban/tindakan sebelumnya."
              },
              narasi_baru: {
                type: Type.STRING,
                description: "Kelanjutan cerita di tahapan baru."
              },
              pertanyaan: {
                type: Type.STRING,
                description: "Tantangan kuis pilihan ganda yang menyatu dengan alur cerita."
              },
              pilihan: {
                type: Type.OBJECT,
                properties: {
                  A: { type: Type.STRING },
                  B: { type: Type.STRING },
                  C: { type: Type.STRING }
                },
                required: ["A", "B", "C"]
              },
              jawaban_benar: {
                type: Type.STRING,
                description: "Huruf kapital tunggal: A, B, atau C."
              }
            },
            required: ["feedback_sebelumnya", "narasi_baru", "pertanyaan", "pilihan", "jawaban_benar"]
          }
        }
      }),
      18000, // Timeout after 18 seconds
      "Batas waktu koneksi ke Google Gemini terlampaui (Timeout 18 detik). Silakan coba lagi atau beralih model di tab Settings."
    );

    console.log(`[BioQuest Server] Gemini response received in ${Date.now() - startTime}ms`);

    if (!response.text) {
      throw new Error("Gemini returned empty text response");
    }

    return JSON.parse(response.text.trim());
  } catch (error: any) {
    console.error(`[BioQuest Server] Gemini query failed after ${Date.now() - startTime}ms:`, error);
    throw error;
  }
}

// Helper to query Groq API via standard HTTP Fetch (very resilient, avoids package errors)
async function queryGroq(prompt: string, apiKey: string, modelName: string) {
  if (!apiKey) {
    throw new Error("API Key Groq belum diisi di tab Settings!");
  }

  const model = modelName || "llama-3.3-70b-versatile";
  console.log(`[BioQuest Server] Querying Groq model: ${model}...`);
  const startTime = Date.now();

  try {
    const fetchPromise = fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: model,
        response_format: { type: "json_object" },
        temperature: 0.7,
        messages: [
          {
            role: "system",
            content: systemInstruction + "\nFormat output HARUS selalu berupa JSON valid dengan key: 'feedback_sebelumnya', 'narasi_baru', 'pertanyaan', 'pilihan' (berisi sub-key 'A', 'B', 'C'), dan 'jawaban_benar' ('A', 'B', atau 'C')."
          },
          {
            role: "user",
            content: prompt
          }
        ]
      })
    });

    const response = await withTimeout(
      fetchPromise,
      18000, // Timeout after 18 seconds
      "Batas waktu koneksi ke Groq API terlampaui (Timeout 18 detik). Silakan periksa jaringan Anda atau coba lagi."
    );

    console.log(`[BioQuest Server] Groq response received in ${Date.now() - startTime}ms`);

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`Groq API Error: ${response.status} - ${errText}`);
    }

    const result = await response.json();
    const content = result.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("Groq API returned an empty completion response.");
    }

    return JSON.parse(content.trim());
  } catch (error: any) {
    console.error(`[BioQuest Server] Groq query failed after ${Date.now() - startTime}ms:`, error);
    throw error;
  }
}

// REST APIs
app.get("/api/config", (req, res) => {
  res.json({
    hasDefaultGeminiKey: defaultGeminiApiKey !== "",
    defaultGeminiKeyMasked: defaultGeminiApiKey ? "INJECTED_OK" : "MISSING"
  });
});

// START Game
app.post("/api/game/start", async (req, res) => {
  try {
    const { topicKey, topicTitle, roleTitle, settings } = req.body;
    const topicName = topicTitle || "Sistem Pencernaan Manusia";
    const roleName = roleTitle || "Sepotong Roti isi Karbohidrat yang baru masuk ke Mulut";

    const startPrompt = `
      Mulai game baru. 
      Topik Materi: "${topicName}". 
      Peran Siswa: "${roleName}". 
      Instruksi turn pertama:
      - Berikan langkah pertama dalam cerita petualangan ini yang sangat memikat dan disesuaikan secara kreatif dengan peran karakter: "${roleName}".
      - Isikan 'feedback_sebelumnya' dengan salam pembuka RPG yang hangat dari Game Master, selamat datang, dan pengenalan karakter secara ilmiah.
      - Letakkan narasi di gerbang pertama atau tahapan pertama yang logis untuk topik "${topicName}".
      - Berikan 'pertanyaan' kuis sains menantang pertama yang relevan dengan gerbang pertama tersebut, beserta pilihan A, B, C dan kunci jawaban ilmiahnya (kurikulum biologi SMP).
    `;

    let data;
    const provider = settings?.provider || "gemini";

    if (provider === "groq") {
      try {
        data = await queryGroq(startPrompt, settings?.groqApiKey, settings?.groqModel);
      } catch (groqErr: any) {
        console.warn(`[BioQuest Server] Groq query failed (${groqErr.message}). Automatically falling back to Gemini...`);
        try {
          data = await queryGemini(startPrompt, settings?.geminiApiKey || defaultGeminiApiKey, "gemini-3.5-flash");
          data.isFallback = true;
          data.fallbackMessage = "Groq mengalami limitasi kuota/rate limit. Sistem secara otomatis dialihkan ke Gemini-3.5-Flash agar petualanganmu tetap lancar!";
        } catch (geminiErr: any) {
          throw new Error(`Groq API Error: ${groqErr.message}. Fallback ke Gemini juga gagal: ${geminiErr.message}`);
        }
      }
    } else {
      data = await queryGemini(startPrompt, settings?.geminiApiKey, settings?.geminiModel);
    }

    res.json({ status: "success", data });
  } catch (error: any) {
    console.error("Error starting game:", error);
    res.status(500).json({
      status: "error",
      message: error.message || "Gagal menghubungi AI Game Master. Periksa API Key atau pengaturan internet Anda.",
      stack: error.stack
    });
  }
});

// NEXT TURN Game
app.post("/api/game/next-turn", async (req, res) => {
  try {
    const {
      topicKey,
      topicTitle,
      roleTitle,
      settings,
      turnIndex,
      pertanyaanSebelumnya,
      pilihanSiswa,
      pilihanTeks,
      jawabanBenarSebelumnya,
      historySummary
    } = req.body;

    const topicName = topicTitle || "Sistem Pencernaan Manusia";
    const roleName = roleTitle || "Sepotong Roti isi Karbohidrat yang baru masuk ke Mulut";

    // Helper to extract clean answer letter ('A', 'B', or 'C')
    const cleanAnswer = (ans: any): string => {
      if (!ans) return "";
      const str = String(ans).trim().toUpperCase();
      for (let i = 0; i < str.length; i++) {
        const char = str[i];
        if (char === "A" || char === "B" || char === "C") {
          return char;
        }
      }
      return "";
    };

    const isCorrect = cleanAnswer(pilihanSiswa) === cleanAnswer(jawabanBenarSebelumnya);

    // Question 20 is served when turnIndex is 20. The final screen (Grand Finale) triggers when turnIndex reaches 21 (after answering question 20).
    const isFinalTurn = Number(turnIndex) >= 21;

    const turnPrompt = `
      Lanjutkan game BioQuest.
      Topik: "${topicName}".
      Peran Siswa: "${roleName}".
      Turn Index saat ini: ${Math.min(Number(turnIndex), 20)} dari total 20 Pertanyaan.
      
      Informasi Turn Sebelumnya:
      - Pertanyaan Sebelumnya: "${pertanyaanSebelumnya}"
      - Jawaban Siswa: "${cleanAnswer(pilihanSiswa)}) ${pilihanTeks}"
      - Jawaban yang Benar: "${cleanAnswer(jawabanBenarSebelumnya)}"
      - Status Jawaban Siswa: ${isCorrect ? "BENAR" : "SALAH"}

      Ringkasan Alur Perjalanan Sejauh Ini:
      ${JSON.stringify(historySummary || [])}

      TUGAS GAME MASTER:
      1. Berikan 'feedback_sebelumnya' berisi narasi dampak tindakan siswa. Jika ${isCorrect ? "BENAR" : "SALAH"}:
         - Jika BENAR: Ceritakan keberhasilannya bertahan/melaju ke tingkat/organ berikutnya dengan efek naratif yang menggugah.
         - Jika SALAH: Berikan konsekuensi lucu/logis secara cerita (misalnya, terjebak sementara atau terpantul), jelaskan kesalahan ilmiahnya secara ramah anak SMP, lalu bimbing mereka dengan solusi ilmiah yang benar.
      
      ${isFinalTurn ? `
      2. KONDISI KHUSUS: PETUALANGAN TELAH SELESAI (Semua 20 Pertanyaan telah terjawab!). Game harus tamat secara epik sekarang!
         - Tulis 'narasi_baru' berupa cerita penutup (GRAND FINALE) yang indah, epik, dan sangat memuaskan, merangkum perjalanan sukses ${roleName} menaklukkan petualangan topik ${topicName}.
         - KOSONGKAN 'pertanyaan' (isi dengan string kosong "").
         - KOSONGKAN 'pilihan' (isi sub-key 'A', 'B', 'C' dengan string kosong "").
         - KOSONGKAN 'jawaban_benar' (isi dengan string kosong "").
      ` : `
      2. Berikan 'narasi_baru' yang membawa siswa melangkah ke organ/bagian sub-materi berikutnya sesuai urutan materi kurikulum.
      3. Buat 'pertanyaan' kuis biologi baru yang menyatu secara kreatif dengan situasi baru tersebut.
      4. Sediakan 'pilihan' A, B, C yang menantang dan mendidik, serta tentukan 'jawaban_benar' baru.
      `}
    `;

    let data;
    const provider = settings?.provider || "gemini";

    if (provider === "groq") {
      try {
        data = await queryGroq(turnPrompt, settings?.groqApiKey, settings?.groqModel);
      } catch (groqErr: any) {
        console.warn(`[BioQuest Server] Groq query failed (${groqErr.message}). Automatically falling back to Gemini...`);
        try {
          data = await queryGemini(turnPrompt, settings?.geminiApiKey || defaultGeminiApiKey, "gemini-3.5-flash");
          data.isFallback = true;
          data.fallbackMessage = "Groq mengalami limitasi kuota/rate limit. Sistem secara otomatis dialihkan ke Gemini-3.5-Flash agar petualanganmu tetap lancar!";
        } catch (geminiErr: any) {
          throw new Error(`Groq API Error: ${groqErr.message}. Fallback ke Gemini juga gagal: ${geminiErr.message}`);
        }
      }
    } else {
      data = await queryGemini(turnPrompt, settings?.geminiApiKey, settings?.geminiModel);
    }

    res.json({ status: "success", data });
  } catch (error: any) {
    console.error("Error playing turn:", error);
    res.status(500).json({
      status: "error",
      message: error.message || "Gagal menghubungi AI Game Master. Periksa API Key atau koneksi Anda.",
      stack: error.stack
    });
  }
});

// Vite & Static assets integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server BioQuest running on http://localhost:${PORT}`);
  });
}

startServer();
