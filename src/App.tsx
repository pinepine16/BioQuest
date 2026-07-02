import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Sparkles,
  BookOpen,
  Trophy,
  RotateCcw,
  HelpCircle,
  Compass,
  Brain,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Key,
  Settings,
  ChevronRight,
  User,
  Map,
  Play,
  History,
  Volume2,
  VolumeX,
  RefreshCw,
  Info,
  Check,
  Download,
  Copy,
  FileJson
} from "lucide-react";
import { TOPICS, TopicInfo } from "./data";
import { GameSettings, GameState, GameHistoryItem, TopicKey, GameTurnResponse } from "./types";

// Default settings
const DEFAULT_SETTINGS: GameSettings = {
  provider: "gemini",
  geminiApiKey: "",
  groqApiKey: "",
  geminiModel: "gemini-3.5-flash",
  groqModel: "llama-3.3-70b-versatile"
};

export default function App() {
  // Load settings and state from localStorage
  const [settings, setSettings] = useState<GameSettings>(() => {
    const saved = localStorage.getItem("bioquest_settings");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore
      }
    }
    return DEFAULT_SETTINGS;
  });

  const [gameState, setGameState] = useState<GameState>(() => {
    const saved = localStorage.getItem("bioquest_game_state");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const hasValidState = parsed.game_state !== null && typeof parsed.game_state === "object";
        return {
          ...parsed,
          game_started: hasValidState ? parsed.game_started : false,
          loading: false, // Prevent getting stuck in a loading state forever on refresh
          error: null     // Clear errors on refresh so user can start fresh or retry
        };
      } catch (e) {
        // ignore
      }
    }
    return {
      game_started: false,
      game_state: null,
      history: [],
      skor: 0,
      total_soal: 0,
      current_materi: "",
      current_peran: "",
      current_topic_key: "pencernaan",
      loading: false,
      error: null
    };
  });

  const [showSettings, setShowSettings] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [crtEnabled, setCrtEnabled] = useState(false); // Default to off for a pristine vibrant palette look
  const [soundEnabled, setSoundEnabled] = useState(false); // Decorative toggle
  const [selectedChoice, setSelectedChoice] = useState<"A" | "B" | "C" | "">("");
  const [configInfo, setConfigInfo] = useState<{ hasDefaultGeminiKey: boolean; defaultGeminiKeyMasked: string } | null>(null);
  const [selectingTopicKey, setSelectingTopicKey] = useState<TopicKey | null>(null);
  const [selectedRoleId, setSelectedRoleId] = useState<string>("");
  const [showJsonEvaluator, setShowJsonEvaluator] = useState(false);
  const [copiedJson, setCopiedJson] = useState(false);

  // Sync settings & game state to localStorage
  useEffect(() => {
    localStorage.setItem("bioquest_settings", JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem("bioquest_game_state", JSON.stringify(gameState));
  }, [gameState]);

  // Check config on load
  useEffect(() => {
    fetch("/api/config")
      .then((res) => res.json())
      .then((data) => setConfigInfo(data))
      .catch((err) => console.error("Error loading api config:", err));
  }, []);

  const activeTopic: TopicInfo = TOPICS[gameState.current_topic_key];

  // Sounds (decorative helper)
  const playSound = (type: "click" | "success" | "fail" | "start") => {
    if (!soundEnabled) return;
    try {
      const frequencies = {
        click: [150, 0.1, "sine"],
        success: [600, 0.2, "triangle"],
        fail: [150, 0.3, "sawtooth"],
        start: [300, 0.4, "sine"]
      };
      const [freq, duration, waveType] = frequencies[type];
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = waveType as OscillatorType;
      osc.frequency.setValueAtTime(freq as number, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + (duration as number));
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + (duration as number));
    } catch (e) {
      // AudioContext might be blocked by browser policies until user gesture
    }
  };

  // Start the Game RPG with dynamic role selection
  const handleStartGame = async (topicKey: TopicKey, roleId?: string) => {
    playSound("start");
    const topic = TOPICS[topicKey];
    const targetRoleId = roleId || (topic?.roles[0]?.id || "");
    const role = topic.roles.find((r) => r.id === targetRoleId) || topic.roles[0];
    const roleTitleFull = `${role.emoji} ${role.title}`;

    setGameState((prev) => ({
      ...prev,
      loading: true,
      error: null,
      current_topic_key: topicKey,
      current_materi: topic.title,
      current_peran: roleTitleFull
    }));

    try {
      const response = await fetch("/api/game/start", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicKey,
          topicTitle: topic.title,
          roleTitle: roleTitleFull,
          settings
        })
      });

      const result = await response.json();
      if (result.status === "error") {
        throw new Error(result.message);
      }

      setGameState((prev) => ({
        ...prev,
        game_started: true,
        game_state: result.data,
        history: [],
        skor: 0,
        total_soal: 0,
        loading: false
      }));
    } catch (err: any) {
      setGameState((prev) => ({
        ...prev,
        loading: false,
        error: err.message || "Gagal menghubungi Game Master AI. Silakan coba lagi."
      }));
    }
  };

  // Submit Answer & Transition Game Turn
  const handleChoiceSelect = async (choiceLetter: "A" | "B" | "C") => {
    if (gameState.loading || !gameState.game_state) return;
    playSound("click");
    setSelectedChoice(choiceLetter);

    const currentTurn = gameState.game_state;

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

    const isCorrect = choiceLetter === cleanAnswer(currentTurn.jawaban_benar);
    const choiceText = currentTurn.pilihan[choiceLetter];

    // Play feedback sound
    setTimeout(() => {
      playSound(isCorrect ? "success" : "fail");
    }, 200);

    // Calculate score
    const newSkor = isCorrect ? gameState.skor + 1 : gameState.skor;
    const newTotalSoal = gameState.total_soal + 1;

    // Build immediate history item to save locally
    const topic = TOPICS[gameState.current_topic_key];
    const totalSteps = topic?.stages.length || 7;
    const ratio = Math.min(gameState.total_soal, 19) / 19;
    const stageIdx = Math.min(Math.floor(ratio * totalSteps), totalSteps - 1);
    const stageName = topic?.stages[stageIdx] || `Fase ${gameState.total_soal + 1}`;

    const newHistoryItem: GameHistoryItem = {
      turnIndex: newTotalSoal,
      pertanyaan: currentTurn.pertanyaan,
      pilihanSiswa: choiceLetter,
      jawabanSiswaTeks: choiceText,
      jawabanBenar: currentTurn.jawaban_benar,
      isCorrect,
      feedback: currentTurn.feedback_sebelumnya,
      narasi: currentTurn.narasi_baru,
      tahap: stageName,
      pilihan: {
        A: currentTurn.pilihan.A,
        B: currentTurn.pilihan.B,
        C: currentTurn.pilihan.C
      }
    };

    const updatedHistory = [...gameState.history, newHistoryItem];

    setGameState((prev) => ({
      ...prev,
      loading: true,
      error: null,
      skor: newSkor,
      total_soal: newTotalSoal,
      history: updatedHistory
    }));

    // Create a compact summary to pass as LLM memory context
    const historySummary = updatedHistory.slice(-5).map((h) => ({
      pertanyaan: h.pertanyaan.substring(0, 100) + "...",
      jawabanSiswa: `${h.pilihanSiswa}) ${h.jawabanSiswaTeks.substring(0, 40)}`,
      status: h.isCorrect ? "BENAR" : "SALAH"
    }));

    try {
      const topic = TOPICS[gameState.current_topic_key];
      const response = await fetch("/api/game/next-turn", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicKey: gameState.current_topic_key,
          topicTitle: topic.title,
          roleTitle: gameState.current_peran,
          settings,
          turnIndex: newTotalSoal + 1,
          pertanyaanSebelumnya: currentTurn.pertanyaan,
          pilihanSiswa: choiceLetter,
          pilihanTeks: choiceText,
          jawabanBenarSebelumnya: currentTurn.jawaban_benar,
          historySummary
        })
      });

      const result = await response.json();
      if (result.status === "error") {
        throw new Error(result.message);
      }

      setGameState((prev) => {
        const newHistory = [...prev.history];
        if (newHistory.length > 0) {
          const lastIdx = newHistory.length - 1;
          newHistory[lastIdx] = {
            ...newHistory[lastIdx],
            feedback: result.data?.feedback_sebelumnya || "",
            narasi: result.data?.narasi_baru || ""
          };
        }
        return {
          ...prev,
          game_state: result.data,
          history: newHistory,
          loading: false
        };
      });
      setSelectedChoice("");
    } catch (err: any) {
      setGameState((prev) => ({
        ...prev,
        loading: false,
        error: err.message || "Gagal melanjutkan petualangan. Silakan ulangi pilihan Anda."
      }));
      setSelectedChoice("");
    }
  };

  // Reset Game entirely - trigger custom modal
  const handleResetGameTrigger = () => {
    playSound("click");
    setShowResetConfirm(true);
  };

  // Perform actual reset after custom modal confirmation
  const handleResetGameConfirm = () => {
    playSound("start");
    setGameState({
      game_started: false,
      game_state: null,
      history: [],
      skor: 0,
      total_soal: 0,
      current_materi: "",
      current_peran: "",
      current_topic_key: "pencernaan",
      loading: false,
      error: null
    });
    setSelectedChoice("");
    setShowResetConfirm(false);
  };

  const getEvaluationJson = () => {
    const list: any[] = [];
    
    // Process history
    gameState.history.forEach((item, index) => {
      list.push({
        tahap: item.tahap || `Fase ${index + 1}`,
        pertanyaan: item.pertanyaan,
        pilihan: item.pilihan || { A: "", B: "", C: "" },
        jawaban_benar: item.jawabanBenar
      });
    });

    // Append current active question if game is active and we have an active state
    if (gameState.game_started && gameState.game_state && gameState.total_soal < 20 && !gameState.loading) {
      const topic = TOPICS[gameState.current_topic_key];
      const totalSteps = topic?.stages.length || 7;
      const ratio = Math.min(gameState.total_soal, 19) / 19;
      const stageIdx = Math.min(Math.floor(ratio * totalSteps), totalSteps - 1);
      const stageName = topic?.stages[stageIdx] || `Fase ${gameState.total_soal + 1}`;
      
      if (gameState.game_state.pertanyaan) {
        list.push({
          tahap: stageName,
          pertanyaan: gameState.game_state.pertanyaan,
          pilihan: gameState.game_state.pilihan || { A: "", B: "", C: "" },
          jawaban_benar: gameState.game_state.jawaban_benar
        });
      }
    }

    return JSON.stringify(list, null, 2);
  };

  const handleDownloadJson = () => {
    const jsonStr = getEvaluationJson();
    const blob = new Blob([jsonStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `bioquest_evaluasi_${gameState.current_topic_key || 'game'}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    playSound("success");
  };

  const handleCopyJson = () => {
    const jsonStr = getEvaluationJson();
    navigator.clipboard.writeText(jsonStr)
      .then(() => {
        setCopiedJson(true);
        playSound("success");
        setTimeout(() => setCopiedJson(false), 2000);
      })
      .catch((err) => {
        console.error("Gagal menyalin JSON:", err);
      });
  };

  // Check if positive/success feedback is in previous response
  const isPositiveFeedback = (feedback: any) => {
    if (gameState.history.length > 0) {
      return gameState.history[gameState.history.length - 1].isCorrect;
    }
    if (!feedback || typeof feedback !== "string") return false;
    const text = feedback.toLowerCase();
    return (
      text.includes("tepat") ||
      text.includes("benar") ||
      text.includes("hebat") ||
      text.includes("sukses") ||
      text.includes("berhasil") ||
      text.includes("selamat")
    );
  };

  // Helper to get active step index based on total answered questions (mapped smoothly across 20 questions)
  const getCurrentStepIndex = () => {
    const totalSteps = activeTopic?.stages.length || 7;
    const ratio = Math.min(gameState.total_soal, 19) / 19;
    return Math.min(Math.floor(ratio * totalSteps), totalSteps - 1);
  };

  // Get active role avatar emoji
  const getRoleEmoji = (key: TopicKey) => {
    const topic = TOPICS[key];
    if (!topic) return "🔬";
    const found = topic.roles.find(r => gameState.current_peran.includes(r.title));
    return found ? found.emoji : (topic.roles[0]?.emoji || "🔬");
  };

  const getRoleClassBadge = (key: TopicKey) => {
    if (key === "pencernaan" || key === "ekskresi" || key === "reproduksi" || key === "darah" || key === "pernapasan") {
      return "text-amber-600 bg-amber-50 rounded-lg border border-amber-100";
    }
    if (key === "organisasi" || key === "partikel" || key === "pewarisan" || key === "bioteknologi") {
      return "text-teal-600 bg-teal-50 rounded-lg border border-teal-100";
    }
    return "text-emerald-600 bg-emerald-50 rounded-lg border border-emerald-100";
  };

  return (
    <div className={`min-h-screen bg-[#ECFDF5] text-slate-800 font-sans pb-12 transition-all duration-300 ${crtEnabled ? "crt-scanlines" : ""}`}>
      
      {/* HEADER BAR (VIBRANT THEME: White background, rounded-3xl, thick border-b) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-6">
        <header className="flex flex-col md:flex-row gap-4 justify-between items-center bg-white p-5 rounded-3xl shadow-sm border-b-4 border-green-200">
          <div className="flex items-center gap-4">
            <div className="bg-green-500 text-white p-3.5 rounded-2xl font-display font-black text-2xl shadow-inner tracking-tight">
              BQ
            </div>
            <div>
              <h1 className="text-2xl font-display font-black text-green-800 tracking-tight leading-none flex items-center gap-2">
                BioQuest
              </h1>
              <p className="text-xs font-bold text-green-600 uppercase tracking-widest mt-1">Learning RPG System</p>
            </div>
          </div>

          {/* DYNAMIC PROGRESS & SCORE INDICATORS */}
          <div className="flex flex-wrap items-center gap-4">
            {gameState.game_started && (
              <>
                {/* Progress bar info box */}
                <div className="bg-blue-50 px-4 py-2 rounded-2xl border-2 border-blue-200 flex flex-col items-center">
                  <span className="text-[10px] uppercase font-black text-blue-500 tracking-wide">Misi Perjalanan</span>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-bold text-blue-700 font-mono">
                      {Math.min(gameState.total_soal, 20)}/20 Soal
                    </span>
                    <div className="w-24 h-3 bg-blue-200 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-blue-500 transition-all duration-500"
                        style={{
                          width: `${(Math.min(gameState.total_soal, 20) / 20) * 100}%`
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Score counter box */}
                <div className="bg-yellow-50 px-6 py-2 rounded-2xl border-2 border-yellow-200 flex flex-col items-center">
                  <span className="text-[10px] uppercase font-black text-yellow-600 tracking-wide">Skor Benar</span>
                  <span className="text-xl font-black text-yellow-700 leading-none mt-1">
                    {gameState.skor} <span className="text-xs text-yellow-500">/ {gameState.total_soal}</span>
                  </span>
                </div>
              </>
            )}

            {/* CONTROL TOOLS */}
            <div className="flex items-center gap-1.5 bg-slate-50 p-1.5 rounded-2xl border border-slate-200">
              {/* Sound toggle */}
              <button
                onClick={() => {
                  setSoundEnabled(!soundEnabled);
                  playSound("click");
                }}
                className={`p-2 rounded-xl transition-all ${
                  soundEnabled
                    ? "bg-green-500 text-white shadow-sm"
                    : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                }`}
                title={soundEnabled ? "Nonaktifkan Efek Suara" : "Aktifkan Efek Suara"}
              >
                {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
              </button>

              {/* CRT Overlay toggle */}
              <button
                onClick={() => {
                  setCrtEnabled(!crtEnabled);
                  playSound("click");
                }}
                className={`px-2.5 py-1.5 rounded-xl text-[10px] font-mono tracking-wide transition-all ${
                  crtEnabled
                    ? "bg-green-500 text-white font-bold shadow-sm"
                    : "text-slate-500 hover:text-slate-700 font-medium"
                }`}
                title="Toggle Filter Layar Retro (CRT)"
              >
                CRT: {crtEnabled ? "ON" : "OFF"}
              </button>

              {/* Settings toggle */}
              <button
                onClick={() => {
                  setShowSettings(!showSettings);
                  playSound("click");
                }}
                className={`p-2 rounded-xl transition-all ${
                  showSettings
                    ? "bg-blue-500 text-white shadow-sm"
                    : "text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                }`}
                title="Pengaturan Game Master AI"
              >
                <Settings size={16} />
              </button>
            </div>

            {/* RESET GAME BUTTON (Vibrant Red) */}
            {gameState.game_started && (
              <button
                onClick={handleResetGameTrigger}
                className="bg-red-500 hover:bg-red-600 text-white px-5 py-2.5 rounded-2xl font-bold text-sm shadow-sm transition-all hover:scale-105 active:scale-95 duration-150 cursor-pointer flex items-center gap-1.5"
              >
                <RotateCcw size={14} />
                <span>Reset Game</span>
              </button>
            )}
          </div>
        </header>
      </div>

      {/* MAIN CONTAINER */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 min-h-[calc(100vh-160px)] flex flex-col">
        
        {/* GAME SETTINGS COLLAPSIBLE DRAWER (Vibrant Light Styling) */}
        <AnimatePresence>
          {showSettings && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mb-6 overflow-hidden border-4 border-blue-100 bg-white rounded-3xl p-6 shadow-md text-slate-800"
            >
              <div className="flex flex-col lg:flex-row gap-6 justify-between items-start">
                <div className="flex-1 space-y-3">
                  <div className="flex items-center gap-2 text-blue-700 font-display font-black text-lg">
                    <Key size={18} />
                    <h3>Konfigurasi Game Master AI (LLM)</h3>
                  </div>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    BioQuest mendukung dua LLM Engine utama. Anda dapat menggunakan <b>Google Gemini (Bawaan)</b> yang telah dikonfigurasi gratis oleh platform, atau beralih ke <b>Groq AI (Testing)</b> dengan API Key Anda sendiri sesuai permintaan kebutuhan demo.
                  </p>

                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setSettings((s) => ({ ...s, provider: "gemini" }))}
                      className={`flex-1 py-2.5 px-4 rounded-xl border-2 text-xs font-bold transition-all ${
                        settings.provider === "gemini"
                          ? "bg-teal-500 text-white border-teal-600 shadow-sm"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-800"
                      }`}
                    >
                      Google Gemini Pro (Bawaan)
                    </button>
                    <button
                      type="button"
                      onClick={() => setSettings((s) => ({ ...s, provider: "groq" }))}
                      className={`flex-1 py-2.5 px-4 rounded-xl border-2 text-xs font-bold transition-all ${
                        settings.provider === "groq"
                          ? "bg-amber-500 text-white border-amber-600 shadow-sm"
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-800"
                      }`}
                    >
                      Groq AI (Percobaan/Testing)
                    </button>
                  </div>
                </div>

                <div className="w-full lg:w-2/3 grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* GEMINI OPTIONS */}
                  <div className={`p-4 rounded-2xl border-2 transition-all ${settings.provider === "gemini" ? "bg-teal-50/50 border-teal-200" : "bg-slate-50 border-slate-100 opacity-60"}`}>
                    <h4 className="text-xs font-black text-teal-700 uppercase tracking-wider mb-2">Google Gemini Config</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[10px] text-teal-600 font-bold uppercase mb-1">Model Name</label>
                        <select
                          value={settings.geminiModel}
                          onChange={(e) => setSettings((s) => ({ ...s, geminiModel: e.target.value }))}
                          disabled={settings.provider !== "gemini"}
                          className="w-full bg-white border-2 border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-800"
                        >
                          <option value="gemini-3.5-flash">gemini-3.5-flash (Direkomendasikan)</option>
                          <option value="gemini-flash-latest">gemini-flash-latest (Stabil & Cepat)</option>
                          <option value="gemini-3.1-pro-preview">gemini-3.1-pro-preview (Kualitas Tinggi)</option>
                        </select>
                      </div>
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <label className="block text-[10px] text-teal-600 font-bold uppercase">Custom API Key (Opsional)</label>
                          {configInfo?.hasDefaultGeminiKey && (
                            <span className="text-[9px] bg-teal-100 text-teal-700 border border-teal-200 px-1.5 py-0.5 rounded-md font-bold">Aktif</span>
                          )}
                        </div>
                        <input
                          type="password"
                          placeholder={configInfo?.hasDefaultGeminiKey ? "•••••••••••••••••••••••••" : "Masukkan API Key Gemini"}
                          value={settings.geminiApiKey}
                          onChange={(e) => setSettings((s) => ({ ...s, geminiApiKey: e.target.value }))}
                          disabled={settings.provider !== "gemini"}
                          className="w-full bg-white border-2 border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-800"
                        />
                        <p className="text-[9px] text-slate-400 mt-1">
                          {configInfo?.hasDefaultGeminiKey
                            ? "✓ Sandboxed API Key terpasang otomatis. Anda tidak perlu memasukkan key apa pun!"
                            : "Masukkan API Key jika ingin mengesampingkan sandboxed key."}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* GROQ OPTIONS */}
                  <div className={`p-4 rounded-2xl border-2 transition-all ${settings.provider === "groq" ? "bg-amber-50/50 border-amber-200" : "bg-slate-50 border-slate-100 opacity-60"}`}>
                    <h4 className="text-xs font-black text-amber-700 uppercase tracking-wider mb-2">Groq AI Config (Untuk Percobaan)</h4>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[10px] text-amber-600 font-bold uppercase mb-1">Model Name</label>
                        <select
                          value={settings.groqModel}
                          onChange={(e) => setSettings((s) => ({ ...s, groqModel: e.target.value }))}
                          disabled={settings.provider !== "groq"}
                          className="w-full bg-white border-2 border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-800"
                        >
                          <option value="llama-3.3-70b-versatile">llama-3.3-70b-versatile (Cerdas)</option>
                          <option value="llama-3.1-8b-instant">llama-3.1-8b-instant (Sangat Cepat)</option>
                          <option value="llama3-8b-8192">llama3-8b-8192 (Stabil)</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[10px] text-amber-600 font-bold uppercase mb-1">Groq API Key (Wajib)</label>
                        <input
                          type="password"
                          placeholder="gsk_••••••••••••••••••••••••"
                          value={settings.groqApiKey}
                          onChange={(e) => setSettings((s) => ({ ...s, groqApiKey: e.target.value }))}
                          disabled={settings.provider !== "groq"}
                          className="w-full bg-white border-2 border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-800 focus:border-amber-500"
                        />
                        <p className="text-[9px] text-slate-400 mt-1">
                          Wajib diisi jika menggunakan model Groq. Dapatkan di console.groq.com.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ERROR DISPLAY */}
        {gameState.error && (
          <div className="mb-6 p-5 rounded-2xl border-4 border-red-200 bg-red-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="text-red-500 shrink-0 mt-0.5" size={24} />
              <div>
                <h4 className="text-sm font-black text-red-800">Gagal Menghubungi Game Master AI</h4>
                <p className="text-xs text-red-700 mt-1">
                  {gameState.error.includes("PERMISSION_DENIED") || gameState.error.toLowerCase().includes("denied access")
                    ? "API Key bawaan sistem sedang mengalami penangguhan oleh Google Cloud (PERMISSION_DENIED). Silakan buka menu 'Pengaturan GM' di kanan atas untuk memasukkan API Key Gemini Anda sendiri, atau beralih ke 'Groq' (gratis) untuk bermain!"
                    : gameState.error}
                </p>
                <p className="text-[10px] text-red-500 mt-1">
                  Tip: Pastikan koneksi internet aktif, atau periksa API Key di tombol <b>Pengaturan GM</b> di kanan atas.
                </p>
              </div>
            </div>
            <button
              onClick={() => {
                if (gameState.game_state) {
                  setSelectedChoice("");
                  setGameState(prev => ({ ...prev, error: null }));
                } else {
                  handleStartGame(gameState.current_topic_key);
                }
              }}
              className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl text-xs font-bold transition-all self-start md:self-center cursor-pointer shadow-sm"
            >
              Ulangi Percobaan
            </button>
          </div>
        )}

        {/* SCREEN 1: GAME SETUP (NOT STARTED) */}
        {!gameState.game_started ? (
          <div className="flex-1 flex flex-col justify-center max-w-5xl mx-auto w-full py-6">
            
            {/* BRAND HERO SECTION */}
            <div className="text-center mb-10 space-y-4">
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center space-x-2 px-4 py-2 rounded-full bg-green-500 text-white font-mono text-xs font-black mb-3 shadow-md"
              >
                <Sparkles size={14} className="animate-pulse" />
                <span>NARRATIVE-BASED RPG QUIZ BIOLOGI</span>
              </motion.div>
              
              <h2 className="text-4xl md:text-6xl font-display font-black tracking-tight leading-tight">
                Transformasi Pembelajaran <span className="bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent">Biologi SMP</span>
              </h2>
              <p className="text-slate-600 text-sm md:text-lg max-w-3xl mx-auto leading-relaxed">
                Ubah materi hafalan biologis menjadi petualangan novel RPG interaktif yang seru, humoris, ramah anak SMP, namun akurat secara ilmiah. Masuklah sebagai salah satu molekul atau entitas sains berikut ini!
              </p>
            </div>

            {/* TOPICS LIST (VIBRANT PALETTE: White cards, rounded-3xl, blue border, green badges) */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {(Object.keys(TOPICS) as TopicKey[]).map((key, index) => {
                const topic = TOPICS[key];
                return (
                  <motion.div
                    key={key}
                    initial={{ y: 20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: index * 0.05, duration: 0.3 }}
                    whileHover={{ y: -6 }}
                    className="relative group overflow-hidden bg-white border-4 border-slate-100 hover:border-green-300 rounded-[32px] flex flex-col justify-between shadow-sm hover:shadow-xl transition-all duration-300"
                  >
                    {/* Background Illustration Thumbnail */}
                    <div className="h-48 overflow-hidden relative border-b-4 border-slate-100">
                      <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent z-10" />
                      <img
                        src={topic.bgImage}
                        alt={topic.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-all duration-500 opacity-90"
                      />
                      <span className="absolute top-3 left-3 text-[10px] uppercase font-black tracking-wider px-3 py-1 rounded-full bg-green-500 text-white shadow-md z-20">
                        Topik {index + 1}
                      </span>
                    </div>

                    {/* Content Body */}
                    <div className="p-6 flex-1 flex flex-col justify-between">
                      <div className="space-y-4">
                        <h3 className="text-xl font-display font-black text-slate-800 group-hover:text-green-700 transition-colors">
                          {topic.title}
                        </h3>
                        <p className="text-xs text-slate-500 leading-relaxed min-h-[64px]">
                          {topic.description}
                        </p>

                        {/* Dynamic Multi-Character Badge previews */}
                        <div className="bg-blue-50 border-2 border-blue-100 rounded-2xl p-4 space-y-1.5 text-left">
                          <span className="text-[9px] text-blue-400 uppercase font-black tracking-wider block">PILIHAN PERAN SAINS RPG ({topic.roles.length}):</span>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {topic.roles.map((r) => (
                              <span key={r.id} className="inline-flex items-center gap-1 bg-white border border-slate-200 px-2 py-0.5 rounded-lg text-[10px] font-extrabold text-slate-700 shadow-sm">
                                <span>{r.emoji}</span>
                                <span>{r.title.split(" (")[0].substring(0, 18)}...</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Select Role & Start button */}
                      <button
                        onClick={() => {
                          playSound("click");
                          setSelectingTopicKey(key);
                          setSelectedRoleId(topic.roles[0].id);
                        }}
                        className="w-full mt-6 py-3 px-5 rounded-2xl font-display font-black text-xs uppercase tracking-wider flex items-center justify-center space-x-2 bg-green-500 hover:bg-green-600 text-white shadow-md border-b-4 border-green-700 active:scale-95 active:border-b-2 transition-all cursor-pointer"
                      >
                        <Play size={13} fill="currentColor" />
                        <span>Pilih Peran & Main!</span>
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>

            {/* CURRICULUM FOOTER TIP */}
            <div className="mt-12 p-4 bg-white/60 border-2 border-green-100 rounded-2xl text-center max-w-xl mx-auto">
              <p className="text-xs text-green-800 font-medium leading-relaxed">
                💡 <b>Petunjuk Kurikulum SMP:</b> Setelah menekan tombol, AI akan bertindak sebagai Game Master. Cerita kuis ini disusun secara berurutan sesuai dengan topik kurikulum biologi nasional kelas 7-9.
              </p>
            </div>
          </div>
        ) : (
          /* SCREEN 2: GAMEPLAY LOOP (ACTIVE GAME) */
          <div className="flex-1 flex flex-col lg:flex-row gap-6 py-4">
            
            {/* COLUMN A: GAME CONTROLS & SIDEBAR MAP (1/4 WIDTH) */}
            <aside className="w-full lg:w-80 shrink-0 flex flex-col gap-5">
              
              {/* PROFILE PANEL (VIBRANT: White, blue borders, circle image profile) */}
              <div className="bg-white rounded-3xl p-5 border-4 border-blue-100 shadow-md">
                <h3 className="text-xs font-black text-blue-800 uppercase mb-4 border-b-2 border-blue-50 pb-2 flex items-center gap-1.5">
                  <User size={14} />
                  Profil Karakter
                </h3>
                <div className="flex flex-col items-center gap-3 mb-6">
                  <div className="w-24 h-24 bg-blue-400 rounded-full border-4 border-white shadow-md flex items-center justify-center text-4xl transform hover:scale-105 transition-transform duration-200">
                    {getRoleEmoji(gameState.current_topic_key)}
                  </div>
                  <div className="text-center space-y-1">
                    <span className="block text-base font-black text-slate-800 leading-tight">
                      {gameState.current_peran.replace("Sepotong", "").replace("Sebuah", "").replace("Seekor", "").trim()}
                    </span>
                    <span className="inline-block text-[10px] font-bold text-blue-600 uppercase px-2.5 py-0.5 bg-blue-50 rounded-lg border border-blue-100">
                      Entitas Biologi
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Materi Pelajaran:</div>
                  <div className="bg-slate-50 p-3 rounded-xl border-2 border-slate-100 text-xs font-extrabold text-slate-700">
                    {gameState.current_materi}
                  </div>
                  
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Tujuan Perjalanan:</div>
                  <div className="bg-slate-50 p-3 rounded-xl border-2 border-slate-100 text-xs font-extrabold text-slate-700">
                    {gameState.current_topic_key === "pencernaan" ? "Menjadi Energi di Anus/Darah" : gameState.current_topic_key === "sel" ? "Membawa Pesan ke Nukleus" : "Bertahan di Keseimbangan Abiotik"}
                  </div>
                </div>
              </div>

              {/* RPG SUB-MATERI MAP TRAIL (VIBRANT: White, green border, stage list) */}
              <div className="bg-white rounded-3xl p-5 border-4 border-green-100 shadow-md flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center space-x-2 border-b-2 border-green-50 pb-3 mb-4">
                    <Map className="text-green-600" size={16} />
                    <span className="text-xs font-black uppercase tracking-wider text-green-800">Peta Organ & Alur Cerita</span>
                  </div>

                  {/* Vertical Stage node trail */}
                  <div className="space-y-3.5 pl-1 relative">
                    <div className="absolute left-3 top-2 bottom-2 w-[3px] bg-slate-100 z-0" />
                    {activeTopic?.stages.map((stage, idx) => {
                      const isActive = idx === getCurrentStepIndex();
                      const isPassed = idx < getCurrentStepIndex();

                      return (
                        <div key={stage} className="flex items-center space-x-3 relative z-10">
                          {/* Dot indicator */}
                          <div
                            className={`h-6 w-6 rounded-full border-2 flex items-center justify-center text-[10px] font-mono shrink-0 transition-all ${
                              isActive
                                ? "bg-green-500 border-white text-white shadow-md font-black scale-110 ring-4 ring-green-100"
                                : isPassed
                                ? "bg-green-100 border-green-300 text-green-700"
                                : "bg-slate-50 border-slate-200 text-slate-400"
                            }`}
                          >
                            {isPassed ? "✓" : idx + 1}
                          </div>

                          {/* Stage Name */}
                          <span
                            className={`text-xs ${
                              isActive
                                ? "text-green-800 font-black"
                                : isPassed
                                ? "text-slate-600 font-bold"
                                : "text-slate-400 font-medium"
                            }`}
                          >
                            {stage}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-6 pt-3 border-t border-slate-100 text-[10px] text-slate-400 font-mono flex items-center justify-between">
                  <span>Engine: <span className="text-slate-600 font-bold uppercase">{settings.provider}</span></span>
                  <span>{settings.provider === "gemini" ? "Gemini 3.5" : "Groq Llama"}</span>
                </div>
              </div>

            </aside>

            {/* COLUMN B: RPG DIALOG, STORY, AND CHOICES (3/4 WIDTH) */}
            <div className="flex-1 flex flex-col gap-6">
              
              {/* TOP VISUAL GRAPHIC WITH ACCENT SHADOW */}
              <div className="relative h-44 md:h-52 bg-white border-4 border-slate-100 rounded-[32px] overflow-hidden shadow-md">
                <div className="absolute inset-0 bg-gradient-to-t from-white/90 via-transparent to-transparent z-10" />
                <img
                  src={activeTopic.bgImage}
                  alt={activeTopic.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                
                {/* floating badge */}
                <div className="absolute top-4 left-4 z-20 flex items-center space-x-2">
                  <span className="bg-green-500 text-white px-4 py-1.5 rounded-full text-xs font-black uppercase shadow-md tracking-wider">
                    📍 {activeTopic.stages[getCurrentStepIndex()]}
                  </span>
                </div>
              </div>

              {/* MAIN RPG DIALOG CONTAINER (VIBRANT THEME: White card, rounded-[40px], blue box challenge) */}
              <div className="bg-white rounded-[40px] p-6 md:p-8 border-4 border-slate-100 shadow-lg flex-1 flex flex-col justify-between relative min-h-[420px]">
                
                {/* FLOATING MASTER BADGE */}
                <div className="absolute -top-3.5 left-10 bg-green-500 text-white px-5 py-1.5 rounded-full text-xs font-black uppercase shadow-md tracking-wider flex items-center gap-1.5">
                  <Sparkles size={12} />
                  Game Master Message
                </div>

                {gameState.loading ? (
                  /* LOADING PLACEHOLDER (GM THINKING STATE) */
                  <div className="flex-1 flex flex-col items-center justify-center space-y-4 text-center py-12">
                    <div className="relative h-14 w-14">
                      <div className="absolute inset-0 rounded-full border-4 border-green-100" />
                      <div className="absolute inset-0 rounded-full border-4 border-t-green-500 animate-spin" />
                    </div>
                    <div>
                      <h4 className="text-xs font-mono font-bold text-green-700 uppercase tracking-widest animate-pulse">Game Master sedang meracik cerita...</h4>
                      <p className="text-xs text-slate-500 mt-2 max-w-sm leading-relaxed">
                        Mengevaluasi tindakan sains kamu dan menyiapkan konsekuensi alur cerita biologi berikutnya...
                      </p>
                    </div>
                  </div>
                ) : (
                  gameState.game_state && (
                    <div className="space-y-6 flex-1 flex flex-col justify-between">
                      <div className="space-y-5">
                        
                        {/* 1. CONSEQUENCE & FEEDBACK (from previous turn) */}
                        {gameState.game_state.feedback_sebelumnya && (
                          <motion.div
                            initial={{ y: 8, opacity: 0 }}
                            animate={{ y: 0, opacity: 1 }}
                            className={`p-4 rounded-2xl border-2 flex items-start space-x-3 ${
                              isPositiveFeedback(gameState.game_state.feedback_sebelumnya)
                                ? "bg-green-50 border-green-200 text-green-800"
                                : "bg-amber-50 border-amber-200 text-amber-800"
                            }`}
                          >
                            <div className="mt-0.5 shrink-0">
                              {isPositiveFeedback(gameState.game_state.feedback_sebelumnya) ? (
                                <div className="h-6 w-6 rounded-full bg-green-500 text-white flex items-center justify-center text-xs font-bold">✓</div>
                              ) : (
                                <div className="h-6 w-6 rounded-full bg-amber-500 text-white flex items-center justify-center text-xs font-bold">!</div>
                              )}
                            </div>
                            <div className="space-y-1 flex-1">
                              <span className="text-[9px] font-black uppercase tracking-wider block text-slate-500">
                                {isPositiveFeedback(gameState.game_state.feedback_sebelumnya) ? "[ Tanggapan GM ]: Tepat Sekali!" : "[ Tanggapan GM ]: Evaluasi Sains"}
                              </span>
                              <p className="text-xs leading-relaxed font-bold font-sans">
                                {typeof gameState.game_state.feedback_sebelumnya === 'string' 
                                  ? gameState.game_state.feedback_sebelumnya 
                                  : (typeof gameState.game_state.feedback_sebelumnya === 'object' && gameState.game_state.feedback_sebelumnya !== null)
                                    ? JSON.stringify(gameState.game_state.feedback_sebelumnya)
                                    : String(gameState.game_state.feedback_sebelumnya)}
                              </p>
                            </div>
                          </motion.div>
                        )}

                        {/* 2. NEW STORY SCENARIO (narasi_baru) */}
                        {gameState.game_state.isFallback && gameState.game_state.fallbackMessage && (
                          <motion.div
                            initial={{ opacity: 0, y: -5 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="p-3 bg-amber-500/10 border border-amber-500/30 text-amber-800 rounded-xl text-xs flex items-start gap-2"
                          >
                            <span className="text-sm shrink-0">⚡</span>
                            <span>{gameState.game_state.fallbackMessage}</span>
                          </motion.div>
                        )}

                        <div className="space-y-2">
                          <p className="text-slate-700 text-lg md:text-xl leading-relaxed font-semibold italic">
                            "{typeof gameState.game_state.narasi_baru === 'string'
                              ? gameState.game_state.narasi_baru
                              : JSON.stringify(gameState.game_state.narasi_baru)}"
                          </p>
                        </div>

                      </div>

                      {gameState.total_soal >= 20 ? (
                          /* SPECIAL GRAND FINALE & GRADUATION CERTIFICATE PANEL */
                          <div className="space-y-6">
                            <motion.div
                              initial={{ scale: 0.95, opacity: 0 }}
                              animate={{ scale: 1, opacity: 1 }}
                              className="bg-gradient-to-br from-yellow-50 to-amber-50 border-4 border-yellow-300 rounded-3xl p-6 md:p-8 text-center space-y-6 shadow-md relative overflow-hidden"
                            >
                              {/* Decorative sparkles */}
                              <div className="absolute -top-10 -left-10 w-40 h-40 bg-yellow-200/20 rounded-full blur-2xl pointer-events-none" />
                              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-amber-200/20 rounded-full blur-2xl pointer-events-none" />
                              
                              <div className="relative">
                                {/* Pulsing Trophy Badge */}
                                <div className="w-20 h-20 bg-yellow-400 rounded-full mx-auto flex items-center justify-center text-5xl shadow-md border-4 border-white animate-bounce">
                                  🏆
                                </div>
                                <h3 className="text-2xl font-display font-black text-amber-900 mt-4 tracking-tight">
                                  Petualangan Selesai!
                                </h3>
                                <p className="text-xs font-bold text-amber-700 uppercase tracking-widest">
                                  Piagam Penghargaan Kelulusan BioQuest
                                </p>
                              </div>

                              <div className="bg-white/80 rounded-2xl p-5 border-2 border-yellow-100 max-w-md mx-auto grid grid-cols-2 gap-4 shadow-sm text-left">
                                <div>
                                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Skor Akhir</span>
                                  <span className="text-2xl font-black text-amber-800 font-mono">
                                    {gameState.skor} <span className="text-sm font-bold text-slate-500">/ 20</span>
                                  </span>
                                </div>
                                <div>
                                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Persentase</span>
                                  <span className="text-2xl font-black text-amber-800 font-mono">
                                    {Math.round((gameState.skor / 20) * 100)}%
                                  </span>
                                </div>
                                <div className="col-span-2 border-t border-yellow-100 pt-3">
                                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Gelar/Predikat Sains</span>
                                  <span className="text-sm font-black text-teal-700 flex items-center gap-1.5 mt-1">
                                    {(() => {
                                      const scorePct = (gameState.skor / 20) * 100;
                                      if (scorePct >= 90) return "👑 Taksonom Agung / Profesor Utama";
                                      if (scorePct >= 75) return "🚀 Pionir Sains Berbakat";
                                      if (scorePct >= 50) return "🛡️ Penyelidik Ekosistem Tangguh";
                                      return "🔬 Asisten Peneliti Magang";
                                    })()}
                                  </span>
                                </div>
                              </div>

                              <div className="pt-2">
                                <p className="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
                                  Hebat! Kamu telah membuktikan dedikasi sains kamu dengan menempuh 20 tantangan biologis mendalam dari Game Master AI.
                                </p>
                              </div>

                              <div className="flex gap-3 justify-center pt-2">
                                <button
                                  onClick={handleResetGameConfirm}
                                  className="px-8 py-4 bg-green-500 hover:bg-green-600 text-white font-display font-black text-xs uppercase tracking-wider rounded-2xl shadow-lg border-b-4 border-green-700 active:scale-95 active:border-b-2 transition-all cursor-pointer flex items-center gap-2"
                                >
                                  <Play size={14} fill="currentColor" />
                                  <span>Main Topik Baru</span>
                                </button>
                              </div>
                            </motion.div>

                            {/* STATISTICS: AKUMULASI PERSENTASE BENAR/SALAH */}
                            <motion.div
                              initial={{ opacity: 0, y: 15 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.1 }}
                              className="bg-white border-4 border-slate-100 rounded-3xl p-6 shadow-sm space-y-4"
                            >
                              <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
                                <span className="text-xl">📊</span>
                                <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                                  Analisis Performa Jawaban Anda
                                </h4>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-green-50/50 border border-green-100 p-4 rounded-2xl flex items-center gap-3">
                                  <CheckCircle2 className="text-green-500 shrink-0" size={24} />
                                  <div>
                                    <span className="text-[10px] font-bold text-green-600 uppercase block tracking-wider">Jawaban Benar</span>
                                    <span className="text-xl font-black text-slate-800 font-mono">{gameState.skor} soal</span>
                                    <span className="text-xs text-slate-500 ml-2">({Math.round((gameState.skor / 20) * 100)}%)</span>
                                  </div>
                                </div>

                                <div className="bg-rose-50/50 border border-rose-100 p-4 rounded-2xl flex items-center gap-3">
                                  <XCircle className="text-rose-500 shrink-0" size={24} />
                                  <div>
                                    <span className="text-[10px] font-bold text-rose-600 uppercase block tracking-wider">Jawaban Kurang Tepat</span>
                                    <span className="text-xl font-black text-slate-800 font-mono">{20 - gameState.skor} soal</span>
                                    <span className="text-xs text-slate-500 ml-2">({100 - Math.round((gameState.skor / 20) * 100)}%)</span>
                                  </div>
                                </div>
                              </div>

                              {/* PROPORTIONAL PROGRESS BAR */}
                              <div className="space-y-1">
                                <div className="flex justify-between text-[10px] font-black uppercase text-slate-400">
                                  <span>Benar</span>
                                  <span>Salah</span>
                                </div>
                                <div className="h-4 w-full bg-rose-100 rounded-full overflow-hidden flex shadow-inner">
                                  <div 
                                    className="h-full bg-gradient-to-r from-green-400 to-green-500 transition-all duration-500" 
                                    style={{ width: `${(gameState.skor / 20) * 100}%` }}
                                  />
                                  <div 
                                    className="h-full bg-gradient-to-r from-rose-400 to-rose-500 transition-all duration-500" 
                                    style={{ width: `${((20 - gameState.skor) / 20) * 100}%` }}
                                  />
                                </div>
                              </div>
                            </motion.div>

                            {/* CHRONOLOGICAL ROADMAP / STORYBOOK */}
                            <motion.div
                              initial={{ opacity: 0, y: 15 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.2 }}
                              className="bg-white border-4 border-slate-100 rounded-3xl p-6 shadow-sm space-y-4"
                            >
                              <div className="flex items-center space-x-2 border-b border-slate-100 pb-3">
                                <span className="text-xl">📜</span>
                                <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider">
                                  Jurnal Perjalanan & Alur Cerita {gameState.current_peran}
                                </h4>
                              </div>

                              <p className="text-xs text-slate-500 leading-relaxed">
                                Berikut adalah alur cerita lengkap yang telah kamu jalani dari awal hingga akhir, disusun secara kronologis berdasarkan tantangan sains yang kamu hadapi:
                              </p>

                              <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
                                {gameState.history.map((item, index) => {
                                  const totalSteps = activeTopic?.stages.length || 7;
                                  const ratio = Math.min(index, 19) / 19;
                                  const stageIdx = Math.min(Math.floor(ratio * totalSteps), totalSteps - 1);
                                  const stageName = activeTopic?.stages[stageIdx] || `Fase ${index + 1}`;

                                  return (
                                    <div 
                                      key={index} 
                                      className={`p-4 rounded-2xl border-2 transition-all ${
                                        item.isCorrect 
                                          ? "bg-green-50/30 border-green-100" 
                                          : "bg-amber-50/30 border-amber-100"
                                      }`}
                                    >
                                      {/* Header */}
                                      <div className="flex flex-wrap justify-between items-center gap-2 border-b border-slate-100 pb-2 mb-3">
                                        <div className="flex items-center gap-2">
                                          <span className="w-6 h-6 bg-slate-200 text-slate-700 font-bold rounded-lg flex items-center justify-center text-xs">
                                            #{index + 1}
                                          </span>
                                          <span className="text-xs font-black text-slate-700 uppercase tracking-wider">
                                            {stageName}
                                          </span>
                                        </div>
                                        <span className={`text-[9px] font-black uppercase px-2.5 py-1 rounded-full ${
                                          item.isCorrect 
                                            ? "bg-green-100 text-green-700" 
                                            : "bg-rose-100 text-rose-700"
                                        }`}>
                                          {item.isCorrect ? "✓ Tepat (Sains)" : "✗ Kurang Tepat"}
                                        </span>
                                      </div>

                                      {/* Question / Challenge */}
                                      <div className="space-y-2.5 text-xs">
                                        <div>
                                          <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px] block">Tantangan Sains:</span>
                                          <p className="text-slate-800 font-semibold leading-relaxed mt-0.5">
                                            {typeof item.pertanyaan === 'string' ? item.pertanyaan : JSON.stringify(item.pertanyaan)}
                                          </p>
                                        </div>

                                        {/* User Choice */}
                                        <div className="bg-white/80 p-2.5 rounded-xl border border-slate-100">
                                          <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px] block">Tindakan Kamu:</span>
                                          <p className="text-slate-700 font-medium mt-0.5">
                                            <span className="font-bold text-slate-800">Pilihan {item.pilihanSiswa}:</span> {typeof item.jawabanSiswaTeks === 'string' ? item.jawabanSiswaTeks : JSON.stringify(item.jawabanSiswaTeks)}
                                          </p>
                                        </div>

                                        {/* GM Response / Feedback */}
                                        {item.feedback && (
                                          <div>
                                            <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px] block">Konsekuensi & Penjelasan Sains:</span>
                                            <p className="text-slate-700 leading-relaxed mt-0.5 italic bg-slate-50/50 p-2.5 rounded-xl border border-slate-100">
                                              "{typeof item.feedback === 'string' 
                                                ? item.feedback 
                                                : (typeof item.feedback === 'object' && item.feedback !== null)
                                                  ? JSON.stringify(item.feedback)
                                                  : String(item.feedback)}"
                                            </p>
                                          </div>
                                        )}

                                        {/* Next Narrative / Transition */}
                                        {item.narasi && item.narasi !== "GRAND FINALE" && (
                                          <div>
                                            <span className="font-bold text-slate-400 uppercase tracking-wider text-[9px] block">Alur Cerita Berlanjut:</span>
                                            <p className="text-slate-600 leading-relaxed mt-0.5">
                                              {item.narasi}
                                            </p>
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </motion.div>
                          </div>
                        ) : (
                          <>
                            {/* 3. QUEST QUESTION (pertanyaan) inside blue-50 border box */}
                            <div className="bg-blue-50 border-2 border-blue-200 rounded-3xl p-6">
                              <h4 className="text-blue-800 font-black mb-3 uppercase tracking-wider flex items-center gap-2 text-xs">
                                <span className="w-5 h-5 bg-blue-500 text-white rounded-full flex items-center justify-center text-xs font-mono font-black">?</span>
                                Tantangan Biologi:
                              </h4>
                              <p className="text-slate-800 text-base md:text-lg font-bold">
                                {typeof gameState.game_state.pertanyaan === 'string'
                                  ? gameState.game_state.pertanyaan
                                  : JSON.stringify(gameState.game_state.pertanyaan)}
                              </p>
                            </div>

                            {/* 4. ACTIONS / MULTIPLE CHOICE BUTTONS */}
                            <div className="pt-4 border-t border-slate-100">
                              <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider block mb-3">TENTUKAN PILIHAN TINDAKAN KAMU:</span>
                              <div className="grid grid-cols-1 gap-3">
                                {(["A", "B", "C"] as const).map((letter) => {
                                  const optionRaw = gameState.game_state?.pilihan[letter];
                                  const optionText = typeof optionRaw === 'string' ? optionRaw : JSON.stringify(optionRaw);
                                  if (!optionText) return null;
                                  const isThisSelected = selectedChoice === letter;

                                  return (
                                    <button
                                      key={letter}
                                      onClick={() => handleChoiceSelect(letter)}
                                      disabled={gameState.loading}
                                      className={`group p-4 rounded-2xl border-2 text-left transition-all text-xs md:text-sm cursor-pointer flex items-center gap-4 shadow-sm active:scale-[0.98] ${
                                        isThisSelected
                                          ? "bg-green-50 border-green-500"
                                          : "bg-white border-slate-200 hover:border-green-500 hover:bg-green-50/40 text-slate-700 hover:text-slate-900"
                                      }`}
                                    >
                                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black transition-colors shrink-0 ${
                                        isThisSelected
                                          ? "bg-green-500 text-white shadow-sm"
                                          : "bg-slate-100 text-slate-500 group-hover:bg-green-500 group-hover:text-white"
                                      }`}>
                                        {letter}
                                      </div>
                                      <span className="font-bold text-slate-700">
                                        {optionText}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          </>
                        )}

                    </div>
                  )
                )}

              </div>

              {/* RECENT ADVENTURE JOURNEY JOURNAL LOG (VIBRANT LIGHT PANEL) */}
              {gameState.history.length > 0 && (
                <div className="bg-white border-4 border-blue-50 rounded-3xl p-5 shadow-sm space-y-3">
                  <div className="flex items-center space-x-2 border-b border-slate-100 pb-2">
                    <History size={14} className="text-slate-400" />
                    <h5 className="text-xs font-black uppercase tracking-wider text-slate-500">Jurnal Petualangan Terkini</h5>
                  </div>
                  <div className="max-h-28 overflow-y-auto space-y-2 pr-2 text-xs">
                    {gameState.history.slice(-3).reverse().map((item, idx) => (
                      <div key={idx} className="bg-slate-50 p-3 rounded-xl border border-slate-100 flex justify-between items-start gap-3">
                        <div className="space-y-1">
                          <p className="text-slate-600 font-bold">
                            Tantangan #{item.turnIndex}: {typeof item.pertanyaan === 'string' ? item.pertanyaan : JSON.stringify(item.pertanyaan)}
                          </p>
                          <p className="text-[10px] text-slate-500">
                            Pilihan Anda: <span className={item.isCorrect ? "text-green-600 font-bold" : "text-amber-600 font-bold"}>
                              {item.pilihanSiswa}) {typeof item.jawabanSiswaTeks === 'string' ? item.jawabanSiswaTeks : JSON.stringify(item.jawabanSiswaTeks)}
                            </span>
                          </p>
                        </div>
                        <span className={`text-[9px] font-black uppercase px-2.5 py-0.5 rounded-full ${item.isCorrect ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}>
                          {item.isCorrect ? "Tepat" : "Kurang Tepat"}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* EVALUASI SOAL (JSON PANEL FOR EVALUATION) */}
              <div className="bg-white border-4 border-teal-50 rounded-3xl p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                  <div className="flex items-center space-x-2">
                    <FileJson size={16} className="text-teal-500" />
                    <h5 className="text-xs font-black uppercase tracking-wider text-teal-800">
                      Evaluasi Soal & Jawaban (JSON)
                    </h5>
                  </div>
                  <button
                    onClick={() => {
                      playSound("click");
                      setShowJsonEvaluator(!showJsonEvaluator);
                    }}
                    className="text-[10px] font-black uppercase tracking-wider text-teal-600 hover:text-teal-700 hover:underline cursor-pointer bg-teal-50 px-2 py-1 rounded-lg"
                  >
                    {showJsonEvaluator ? "Sembunyikan" : "Tampilkan"}
                  </button>
                </div>

                {!showJsonEvaluator ? (
                  <div className="flex justify-between items-center">
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Catatan real-time {gameState.history.length + (gameState.game_state && gameState.total_soal < 20 && !gameState.loading ? 1 : 0)} soal aktif dalam struktur JSON.
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={handleCopyJson}
                        className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-xl border border-slate-200 transition-all flex items-center gap-1.5 text-[10px] font-bold cursor-pointer"
                        title="Salin JSON"
                      >
                        {copiedJson ? <Check size={12} className="text-green-600" /> : <Copy size={12} />}
                        <span>{copiedJson ? "Disalin" : "Salin"}</span>
                      </button>
                      <button
                        onClick={handleDownloadJson}
                        className="p-2 bg-teal-50 hover:bg-teal-100 text-teal-700 rounded-xl border border-teal-200 transition-all flex items-center gap-1.5 text-[10px] font-bold cursor-pointer"
                        title="Unduh file .json"
                      >
                        <Download size={12} />
                        <span>Unduh</span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-500 leading-relaxed">
                      Gunakan data JSON di bawah ini untuk menganalisis dan mengevaluasi seluruh soal, pilihan jawaban, kunci jawaban, dan klasifikasi tahap perjalanan:
                    </p>
                    
                    <div className="flex gap-2 justify-end">
                      <button
                        onClick={handleCopyJson}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl border border-slate-200 transition-all flex items-center gap-1.5 text-xs font-black uppercase tracking-wider cursor-pointer"
                      >
                        {copiedJson ? <Check size={14} className="text-green-600" /> : <Copy size={14} />}
                        <span>{copiedJson ? "Tersalin ke Clipboard" : "Salin JSON"}</span>
                      </button>
                      <button
                        onClick={handleDownloadJson}
                        className="px-3 py-1.5 bg-teal-500 hover:bg-teal-600 text-white rounded-xl shadow-sm transition-all flex items-center gap-1.5 text-xs font-black uppercase tracking-wider cursor-pointer"
                      >
                        <Download size={14} />
                        <span>Unduh File .json</span>
                      </button>
                    </div>

                    <div className="relative">
                      <pre className="bg-slate-900 border-2 border-slate-800 text-teal-400 font-mono text-[11px] p-4 rounded-2xl overflow-auto max-h-72 shadow-inner leading-relaxed">
                        {getEvaluationJson()}
                      </pre>
                      <div className="absolute top-2 right-2 bg-slate-950/80 text-[9px] text-slate-400 font-mono px-2 py-0.5 rounded uppercase tracking-wider border border-slate-800">
                        Live JSON
                      </div>
                    </div>
                  </div>
                )}
              </div>

            </div>

          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="mt-8 flex justify-between items-center px-6 text-[10px] font-black uppercase text-slate-400 tracking-[0.2em] max-w-7xl mx-auto border-t border-green-100 pt-6">
        <div>Sesi: BioQuest-SMP-RPG</div>
        <div className="flex gap-4">
          <span>Powered by Gemini 3.5 & Groq Llama</span>
          <span>•</span>
          <span>Vibrant Palette Engine v3.0</span>
        </div>
      </footer>

      {/* CUSTOM RESET CONFIRMATION DIALOG (Avoids iframe native confirm block) */}
      <AnimatePresence>
        {showResetConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowResetConfirm(false)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            
            {/* Modal Card */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: "spring", duration: 0.3 }}
              className="relative bg-white rounded-3xl p-6 shadow-2xl border-4 border-red-100 max-w-md w-full z-10 text-center space-y-4"
            >
              <div className="mx-auto w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-red-600 animate-pulse">
                <RotateCcw size={24} />
              </div>
              <div className="space-y-2">
                <h3 className="text-lg font-black text-slate-800 font-sans tracking-tight">Mulai Ulang Petualangan?</h3>
                <p className="text-xs text-slate-500 leading-relaxed">
                  Apakah Anda yakin ingin mengulang petualangan biologi ini dari awal? Semua skor, progres tahap, dan riwayat petualangan Anda saat ini akan dihapus permanen.
                </p>
              </div>
              
              <div className="flex gap-3 pt-2">
                <button
                  onClick={() => {
                    playSound("click");
                    setShowResetConfirm(false);
                  }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider transition-all duration-150 active:scale-95 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  onClick={handleResetGameConfirm}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2.5 rounded-2xl text-xs font-black uppercase tracking-wider shadow-sm transition-all duration-150 active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <RotateCcw size={12} />
                  <span>Mulai Baru</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ROLE SELECTION MODAL */}
      <AnimatePresence>
        {selectingTopicKey && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectingTopicKey(null)}
              className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
            />
            
            {/* Modal Card */}
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 15 }}
              transition={{ type: "spring", duration: 0.3 }}
              className="relative bg-white rounded-[36px] border-4 border-green-200 max-w-2xl w-full z-10 p-6 md:p-8 shadow-2xl flex flex-col max-h-[90vh] overflow-hidden"
            >
              {/* Header */}
              <div className="space-y-1.5 pb-4 border-b border-slate-100">
                <span className="text-[10px] font-black uppercase text-green-600 tracking-wider">Lobby Pemilihan Peran RPG</span>
                <h3 className="text-xl md:text-2xl font-display font-black text-slate-800">
                  {TOPICS[selectingTopicKey]?.title}
                </h3>
                <p className="text-xs text-slate-500">
                  Pilih salah satu karakter sains RPG di bawah ini untuk memulai petualangan novel visual interaktif Anda.
                </p>
              </div>

              {/* Roles list */}
              <div className="flex-1 overflow-y-auto py-4 space-y-3 pr-1">
                {TOPICS[selectingTopicKey]?.roles.map((role) => {
                  const isSelected = selectedRoleId === role.id;
                  return (
                    <div
                      key={role.id}
                      onClick={() => {
                        playSound("click");
                        setSelectedRoleId(role.id);
                      }}
                      className={`p-4 rounded-2xl border-2 text-left transition-all cursor-pointer relative flex flex-col md:flex-row md:items-center gap-4 ${
                        isSelected
                          ? "bg-green-50 border-green-500 ring-4 ring-green-100"
                          : "bg-white border-slate-100 hover:border-slate-300 hover:bg-slate-50/50"
                      }`}
                    >
                      {/* Emoji Icon Badge */}
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 transition-colors ${
                        isSelected ? "bg-green-500 text-white shadow-md" : "bg-slate-50 border border-slate-100 text-slate-700"
                      }`}>
                        {role.emoji}
                      </div>

                      {/* Title / Description */}
                      <div className="space-y-1 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-black text-slate-800">{role.title}</h4>
                          {isSelected && (
                            <span className="bg-green-500 text-white text-[8px] uppercase font-black px-1.5 py-0.5 rounded-md tracking-wider">Terpilih</span>
                          )}
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          {role.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Footer Buttons */}
              <div className="pt-4 border-t border-slate-100 flex flex-col md:flex-row gap-3">
                <button
                  onClick={() => {
                    playSound("click");
                    setSelectingTopicKey(null);
                  }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 py-3 rounded-2xl text-xs font-black uppercase tracking-wider transition-all duration-150 active:scale-95 cursor-pointer"
                >
                  Kembali ke Menu
                </button>
                <button
                  onClick={() => {
                    if (selectedRoleId) {
                      handleStartGame(selectingTopicKey, selectedRoleId);
                      setSelectingTopicKey(null);
                    }
                  }}
                  disabled={gameState.loading}
                  className="flex-1 bg-green-500 hover:bg-green-600 text-white py-3 rounded-2xl text-xs font-black uppercase tracking-wider shadow-md border-b-4 border-green-700 active:scale-95 active:border-b-2 transition-all duration-150 cursor-pointer flex items-center justify-center gap-2"
                >
                  <Play size={12} fill="currentColor" />
                  <span>Mulai Petualangan!</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
