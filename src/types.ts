export interface GameTurnResponse {
  feedback_sebelumnya: string;
  narasi_baru: string;
  pertanyaan: string;
  pilihan: {
    A: string;
    B: string;
    C: string;
  };
  jawaban_benar: "A" | "B" | "C";
  isFallback?: boolean;
  fallbackMessage?: string;
}

export type TopicKey =
  | "klasifikasi"
  | "organisasi"
  | "interaksi"
  | "pencemaran"
  | "pemanasan"
  | "tumbuhan"
  | "pencernaan"
  | "darah"
  | "pernapasan"
  | "ekskresi"
  | "reproduksi"
  | "perkembangbiakan"
  | "pewarisan"
  | "bioteknologi"
  | "partikel"
  | "tanah";

export interface GameSettings {
  provider: "gemini" | "groq";
  geminiApiKey: string;
  groqApiKey: string;
  geminiModel: string;
  groqModel: string;
}

export interface GameHistoryItem {
  turnIndex: number;
  pertanyaan: string;
  pilihanSiswa: "A" | "B" | "C" | "";
  jawabanSiswaTeks: string;
  jawabanBenar: "A" | "B" | "C";
  isCorrect: boolean;
  feedback: string;
  narasi: string;
  tahap?: string;
  pilihan?: {
    A: string;
    B: string;
    C: string;
  };
}

export interface GameState {
  game_started: boolean;
  game_state: GameTurnResponse | null;
  history: GameHistoryItem[];
  skor: number;
  total_soal: number;
  current_materi: string;
  current_peran: string;
  current_topic_key: TopicKey;
  loading: boolean;
  error: string | null;
}
