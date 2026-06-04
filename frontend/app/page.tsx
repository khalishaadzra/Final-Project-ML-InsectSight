"use client";

import { useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";

interface Prediction {
  label: string;
  probability: number;
}

interface AIInsights {
  resolved_name: string;
  common_name: string;
  ecological_status: "Hama" | "Bermanfaat" | "Netral";
  status_reason: string;
  description: string;
}

interface AnalysisResult {
  predictions: Prediction[];
  top_prediction: string;
  insights: AIInsights;
}

interface HistoryItem {
  id: string;
  image: string;
  timestamp: string;
  result: AnalysisResult;
}

type ActivePage = "main" | "about" | "history";

const CLASS_LIST = [
  "Adristyrannus",
  "Aleurocanthus spiniferus",
  "Alfalfa plant bug",
  "Alfalfa seed chalcid",
  "Alfalfa weevil",
  "Ampelophaga",
  "Ant",
  "Aphids",
  "Apolygus lucorum",
  "Armyworm",
  "Asiatic rice borer",
  "Bactrocera tsuneonis",
  "Bee",
  "Beet fly",
  "Beetle",
  "Black cutworm",
  "Blister beetle",
  "Bollworm",
  "Brown plant hopper",
  "Butterfly",
  "Caterpillar",
  "Cicadellidae",
  "Corn borer",
  "Dragonfly",
  "Earthworm",
  "Earwig",
  "Fall armyworm",
  "Flea beetle",
  "Fly",
  "Grasshopper",
  "Grub",
  "Ladybug",
  "Leaf beetle",
  "Limacodidae",
  "Locustoidea",
  "Lycorma delicatula",
  "Miridae",
  "Mole cricket",
  "Mosquito",
  "Moth",
  "Rice leaf roller",
  "Sawfly",
  "Slug",
  "Snail",
  "Spider",
  "Wasp",
  "Weevil",
  "Wire worm",
  "Xylotrechus",
  "...dan 70+ spesies lainnya",
];

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    Hama: "bg-red-900/60 text-red-300 border border-red-800/50",
    Bermanfaat:
      "bg-emerald-900/60 text-emerald-300 border border-emerald-800/50",
    Netral: "bg-zinc-800 text-zinc-400 border border-zinc-700",
  };
  return (
    <span
      className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide ${map[status] ?? map.Netral}`}
    >
      {status}
    </span>
  );
}

function ResultPanel({ result }: { result: AnalysisResult }) {
  return (
    <div className="bg-zinc-900 rounded-xl border border-zinc-800 overflow-hidden">
      {/* Header */}
      <div className="px-5 py-4 border-b border-zinc-800 flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold mb-1">
            Hasil Klasifikasi
          </p>
          <h3 className="text-xl font-bold text-white capitalize leading-tight">
            {result.top_prediction.replace(/_/g, " ")}
          </h3>
          {result.insights.resolved_name.toLowerCase() !==
            result.top_prediction.toLowerCase().replace(/_/g, " ") && (
            <p className="text-xs text-zinc-400 mt-0.5 italic">
              {result.insights.resolved_name}
            </p>
          )}
          {result.insights.common_name && (
            <p className="text-xs text-zinc-500 mt-0.5">
              {result.insights.common_name}
            </p>
          )}
        </div>
        <StatusBadge status={result.insights.ecological_status} />
      </div>

      {/* Status reason */}
      <div className="px-5 py-3 bg-zinc-950/50 border-b border-zinc-800">
        <p className="text-xs text-zinc-400 italic">
          {result.insights.status_reason}
        </p>
      </div>

      {/* Probabilitas */}
      <div className="px-5 py-4 border-b border-zinc-800">
        <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold mb-3">
          Probabilitas Deteksi
        </p>
        <div className="space-y-2.5">
          {result.predictions.slice(0, 3).map((p, i) => (
            <div key={i}>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-zinc-300 capitalize font-medium">
                  {p.label.replace(/_/g, " ")}
                </span>
                <span className="text-zinc-500 font-mono">
                  {(p.probability * 100).toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-zinc-800 rounded-full h-1.5">
                <div
                  className={`h-full rounded-full transition-all duration-700 ${i === 0 ? "bg-violet-500" : "bg-zinc-600"}`}
                  style={{ width: `${p.probability * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Deskripsi */}
      <div className="px-5 py-4">
        <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold mb-3">
          Informasi Spesies
        </p>
        <div className="prose prose-sm prose-invert max-w-none text-zinc-400 text-xs leading-relaxed">
          <ReactMarkdown>{result.insights.description}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}

export default function Home() {
  const [activePage, setActivePage] = useState<ActivePage>("main");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [selectedHistory, setSelectedHistory] = useState<HistoryItem | null>(
    null,
  );
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("insect_history");
      if (saved) {
        const parsed = JSON.parse(saved);
        const valid = parsed.filter((item: any) => item?.result?.insights);
        setHistory(valid);
      }
    } catch {}
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setResult(null);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    setLoading(true);
    setResult(null);
    const formData = new FormData();
    formData.append("file", selectedFile);
    try {
      const res = await fetch("http://127.0.0.1:8000/analyze", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Gagal menganalisis gambar");
      const data: AnalysisResult = await res.json();
      setResult(data);

      const reader = new FileReader();
      reader.onloadend = () => {
        const newItem: HistoryItem = {
          id: Date.now().toString(),
          image: reader.result as string,
          timestamp: new Date().toLocaleString("id-ID", {
            dateStyle: "short",
            timeStyle: "short",
          }),
          result: data,
        };
        setHistory((prev) => {
          const updated = [newItem, ...prev.slice(0, 19)];
          localStorage.setItem("insect_history", JSON.stringify(updated));
          return updated;
        });
      };
      reader.readAsDataURL(selectedFile);
    } catch {
      alert(
        "Gagal terhubung ke backend. Pastikan server berjalan di http://127.0.0.1:8000",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
  };

  const clearHistory = () => {
    setHistory([]);
    setSelectedHistory(null);
    localStorage.removeItem("insect_history");
  };

  const navItems: { id: ActivePage; label: string }[] = [
    { id: "main", label: "Identifikasi" },
    { id: "about", label: "Tentang Sistem" },
    { id: "history", label: "Riwayat" },
  ];

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-200 font-sans flex">
      {/* Sidebar */}
      <aside
        className={`
        fixed inset-y-0 left-0 z-40 w-56 bg-zinc-900 border-r border-zinc-800
        flex flex-col transition-transform duration-300
        lg:translate-x-0 lg:static lg:flex
        ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
      `}
      >
        <div className="px-6 py-5 border-b border-zinc-800">
          <div className="text-lg font-bold tracking-tight text-white">
            Insect<span className="text-violet-400">Sight</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-0.5">
            Sistem Identifikasi Serangga
          </p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActivePage(item.id);
                setSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                activePage === item.id
                  ? "bg-zinc-800 text-white"
                  : "text-zinc-500 hover:bg-zinc-800/60 hover:text-zinc-200"
              }`}
            >
              {item.label}
              {item.id === "history" && history.length > 0 && (
                <span className="ml-auto text-[10px] bg-zinc-700 text-zinc-400 px-1.5 py-0.5 rounded-full font-mono">
                  {history.length}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="px-4 py-4 border-t border-zinc-800">
          <p className="text-[10px] text-zinc-600 leading-relaxed">
            Model: EfficientNetB3
            <br />
            Dataset: 118 kelas · 112k gambar
            <br />
            Akurasi: ~79.41%
          </p>
        </div>
      </aside>

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-zinc-900 border-b border-zinc-800 px-6 py-4 flex items-center gap-4 sticky top-0 z-20">
          <button
            className="lg:hidden p-1.5 rounded-md hover:bg-zinc-800 transition-colors"
            onClick={() => setSidebarOpen(true)}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
          </button>
          <h1 className="text-sm font-semibold text-zinc-300">
            {navItems.find((n) => n.id === activePage)?.label}
          </h1>
        </header>

        <main className="flex-1 p-6 max-w-5xl w-full mx-auto">
          {/* PAGE: MAIN */}
          {activePage === "main" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
              <div className="space-y-4">
                <div>
                  <h2 className="text-base font-semibold text-zinc-100 mb-1">
                    Upload Gambar Serangga
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Unggah foto serangga yang ingin diidentifikasi. Format PNG,
                    JPG, atau JPEG.
                  </p>
                </div>

                <label
                  className={`
                  relative flex flex-col items-center justify-center w-full rounded-xl border-2 border-dashed cursor-pointer transition-colors
                  ${previewUrl ? "border-violet-700 bg-violet-950/20" : "border-zinc-700 hover:border-zinc-600 bg-zinc-900/50"}
                `}
                  style={{ minHeight: "220px" }}
                >
                  {previewUrl ? (
                    <img
                      src={previewUrl}
                      alt="Preview"
                      className="max-h-64 object-contain rounded-lg p-2"
                    />
                  ) : (
                    <div className="text-center p-8">
                      <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center mx-auto mb-3">
                        <svg
                          className="w-5 h-5 text-zinc-500"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                          />
                        </svg>
                      </div>
                      <p className="text-sm text-zinc-400 font-medium">
                        Klik untuk memilih gambar
                      </p>
                      <p className="text-xs text-zinc-600 mt-1">
                        atau seret & lepas file ke sini
                      </p>
                    </div>
                  )}
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                </label>

                <div className="flex gap-3">
                  <button
                    onClick={handleAnalyze}
                    disabled={!selectedFile || loading}
                    className="flex-1 py-2.5 px-4 bg-violet-600 hover:bg-violet-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white text-sm font-medium rounded-lg transition-colors"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg
                          className="animate-spin w-4 h-4"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v8z"
                          />
                        </svg>
                        Menganalisis...
                      </span>
                    ) : (
                      "Analisis Serangga"
                    )}
                  </button>
                  {previewUrl && (
                    <button
                      onClick={handleReset}
                      className="px-4 py-2.5 border border-zinc-700 hover:bg-zinc-800 text-zinc-400 text-sm rounded-lg transition-colors"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>

              <div>
                {!result && !loading && (
                  <div className="flex flex-col items-center justify-center h-64 rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30 text-center p-8">
                    <p className="text-sm text-zinc-600">
                      Hasil identifikasi akan muncul di sini setelah gambar
                      dianalisis.
                    </p>
                  </div>
                )}
                {loading && (
                  <div className="flex flex-col items-center justify-center h-64 rounded-xl border border-zinc-800 bg-zinc-900/30">
                    <svg
                      className="animate-spin w-6 h-6 text-violet-500 mb-3"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8v8z"
                      />
                    </svg>
                    <p className="text-sm text-zinc-500">
                      Sedang menganalisis gambar...
                    </p>
                  </div>
                )}
                {result && !loading && <ResultPanel result={result} />}
              </div>
            </div>
          )}

          {/* PAGE: ABOUT */}
          {activePage === "about" && (
            <div className="max-w-2xl space-y-8">
              <div>
                <h2 className="text-lg font-bold text-zinc-100 mb-2">
                  Tentang InsectSight
                </h2>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  InsectSight adalah sistem identifikasi serangga otomatis
                  berbasis deep learning yang dirancang untuk mendukung
                  pemantauan hama pertanian dan edukasi entomologi. Sistem ini
                  mengklasifikasi gambar serangga ke dalam 118 kelas spesies
                  menggunakan model EfficientNetB3 yang dilatih dengan transfer
                  learning.
                </p>
              </div>

              <div className="border border-zinc-800 rounded-xl overflow-hidden">
                <div className="px-5 py-3 bg-zinc-900 border-b border-zinc-800">
                  <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
                    Spesifikasi Model
                  </h3>
                </div>
                <div className="divide-y divide-zinc-800">
                  {[
                    ["Arsitektur", "EfficientNetB3 (Transfer Learning)"],
                    ["Dataset", "Agricultural Insect Dataset — Kaggle"],
                    ["Jumlah Kelas", "118 spesies serangga"],
                    ["Total Gambar", "±112.000 gambar (train/val/test)"],
                    ["Test Accuracy", "79.41% (dengan TTA ×5)"],
                    ["AI Insights", "Gemini 2.5 Flash — Google AI Studio"],
                  ].map(([k, v]) => (
                    <div
                      key={k}
                      className="flex px-5 py-3 text-sm bg-zinc-950/30"
                    >
                      <span className="w-36 text-zinc-500 shrink-0">{k}</span>
                      <span className="text-zinc-200 font-medium">{v}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-zinc-800 rounded-xl overflow-hidden">
                <div className="px-5 py-3 bg-zinc-900 border-b border-zinc-800">
                  <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
                    Cara Penggunaan
                  </h3>
                </div>
                <div className="px-5 py-4 space-y-3 bg-zinc-950/30">
                  {[
                    ["1", "Buka halaman Identifikasi dari menu sidebar kiri."],
                    [
                      "2",
                      "Upload foto serangga dengan format PNG, JPG, atau JPEG (maks. 5MB).",
                    ],
                    [
                      "3",
                      "Klik tombol Analisis Serangga dan tunggu proses selesai.",
                    ],
                    [
                      "4",
                      "Hasil klasifikasi dari model dan informasi spesies akan ditampilkan di panel kanan.",
                    ],
                    [
                      "5",
                      "Setiap pencarian otomatis tersimpan di halaman Riwayat.",
                    ],
                  ].map(([num, text]) => (
                    <div key={num} className="flex gap-3 text-sm text-zinc-400">
                      <span className="w-5 h-5 rounded-full bg-zinc-800 text-violet-400 text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                        {num}
                      </span>
                      <p className="leading-relaxed">{text}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-zinc-800 rounded-xl overflow-hidden">
                <div className="px-5 py-3 bg-zinc-900 border-b border-zinc-800">
                  <h3 className="text-xs font-semibold text-zinc-400 uppercase tracking-wide">
                    118 Kelas yang Didukung
                  </h3>
                </div>
                <div className="px-5 py-4 bg-zinc-950/30">
                  <div className="flex flex-wrap gap-1.5">
                    {CLASS_LIST.map((cls) => (
                      <span
                        key={cls}
                        className="text-[11px] px-2 py-0.5 bg-zinc-800 text-zinc-400 rounded-md capitalize"
                      >
                        {cls}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PAGE: HISTORY */}
          {activePage === "history" && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-zinc-100">
                    Riwayat Identifikasi
                  </h2>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {history.length} pencarian tersimpan
                  </p>
                </div>
                {history.length > 0 && (
                  <button
                    onClick={clearHistory}
                    className="text-xs text-red-400 hover:text-red-300 transition-colors px-3 py-1.5 border border-red-900/50 rounded-lg hover:bg-red-950/30"
                  >
                    Hapus Semua
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-48 rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30">
                  <p className="text-sm text-zinc-600">
                    Belum ada riwayat pencarian.
                  </p>
                  <button
                    onClick={() => setActivePage("main")}
                    className="mt-3 text-xs text-violet-500 hover:underline"
                  >
                    Mulai identifikasi sekarang
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
                  <div className="lg:col-span-1 space-y-2">
                    {history.map((item) => (
                      <button
                        key={item.id}
                        onClick={() => setSelectedHistory(item)}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-colors ${
                          selectedHistory?.id === item.id
                            ? "border-violet-700 bg-violet-950/30"
                            : "border-zinc-800 bg-zinc-900/40 hover:border-zinc-700"
                        }`}
                      >
                        <img
                          src={item.image}
                          alt=""
                          className="w-12 h-12 rounded-lg object-cover shrink-0 border border-zinc-800"
                        />
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-zinc-200 truncate capitalize">
                            {item.result.top_prediction.replace(/_/g, " ")}
                          </p>
                          <div className="flex items-center gap-1.5 mt-1">
                            <StatusBadge
                              status={item.result.insights.ecological_status}
                            />
                          </div>
                          <p className="text-[10px] text-zinc-600 mt-1 font-mono">
                            {item.timestamp}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>

                  <div className="lg:col-span-2">
                    {!selectedHistory ? (
                      <div className="flex items-center justify-center h-48 rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30">
                        <p className="text-sm text-zinc-600">
                          Pilih riwayat untuk melihat detail.
                        </p>
                      </div>
                    ) : (
                      <ResultPanel result={selectedHistory.result} />
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </main>

        <footer className="border-t border-zinc-800 px-6 py-4 text-[11px] text-zinc-600 text-center">
          InsectSight · UAS Praktikum Machine Learning 2026
        </footer>
      </div>
    </div>
  );
}
