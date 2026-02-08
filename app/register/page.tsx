"use client";

import { useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import Tesseract from "tesseract.js";

type Step = "capture" | "confirm" | "form";

export default function RegisterPage() {
  const [step, setStep] = useState<Step>("capture");
  const [imageData, setImageData] = useState<string | null>(null);
  const [detectedSize, setDetectedSize] = useState("");
  const [name, setName] = useState("");
  const [size, setSize] = useState("");
  const [ocrLoading, setOcrLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const supabase = createClient();

  function handleCapture() {
    fileInputRef.current?.click();
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;
      setImageData(dataUrl);
      setStep("confirm");
      await runOCR(dataUrl);
    };
    reader.readAsDataURL(file);
  }

  async function runOCR(dataUrl: string) {
    setOcrLoading(true);
    try {
      const result = await Tesseract.recognize(dataUrl, "eng");
      const text = result.data.text;
      const extracted = extractSize(text);
      setDetectedSize(extracted);
      setSize(extracted);
    } catch {
      setDetectedSize("");
      setSize("");
    } finally {
      setOcrLoading(false);
    }
  }

  function extractSize(text: string): string {
    // Match common size patterns: XS, S, M, L, XL, XXL, 3XL, etc.
    const letterMatch = text.match(
      /\b(3XL|XXL|XL|XS|S|M|L|FREE)\b/i
    );
    if (letterMatch) return letterMatch[1].toUpperCase();

    // Match numeric sizes like 36, 38, 40, 42, etc.
    const numMatch = text.match(/\b(3[4-9]|4[0-9]|5[0-2])\b/);
    if (numMatch) return numMatch[1];

    return "";
  }

  async function handleSave() {
    if (!name.trim() || !size.trim()) return;
    setSaving(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    await supabase.from("clothes").insert({
      user_id: user.id,
      name: name.trim(),
      size: size.trim(),
    });

    router.push("/");
  }

  function handleRetake() {
    setImageData(null);
    setDetectedSize("");
    setSize("");
    setStep("capture");
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
          <button
            onClick={() => router.push("/")}
            className="text-sm text-zinc-500 hover:text-zinc-700"
          >
            &larr; 戻る
          </button>
          <h1 className="text-lg font-bold text-zinc-900">タグを撮影</h1>
          <div className="w-10" />
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 py-6">
        {/* Hidden file input for camera */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handleFileChange}
          className="hidden"
        />

        {/* Step 1: Capture */}
        {step === "capture" && (
          <div className="flex flex-col items-center py-20">
            <div className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-zinc-200">
              <svg
                className="h-12 w-12 text-zinc-400"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth={1.5}
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0Z"
                />
              </svg>
            </div>
            <p className="mb-6 text-center text-sm text-zinc-500">
              衣服のタグを撮影してサイズを読み取ります
            </p>
            <button
              onClick={handleCapture}
              className="rounded-lg bg-zinc-900 px-8 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
            >
              カメラで撮影
            </button>
          </div>
        )}

        {/* Step 2: OCR result confirm */}
        {step === "confirm" && (
          <div className="space-y-6">
            {imageData && (
              <div className="overflow-hidden rounded-lg border border-zinc-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imageData}
                  alt="撮影したタグ"
                  className="w-full"
                />
              </div>
            )}

            {ocrLoading ? (
              <div className="py-8 text-center">
                <p className="text-zinc-400">サイズを読み取り中...</p>
              </div>
            ) : (
              <div className="space-y-4">
                {detectedSize ? (
                  <div className="rounded-lg border border-green-200 bg-green-50 p-4 text-center">
                    <p className="text-sm text-green-700">検出されたサイズ</p>
                    <p className="mt-1 text-2xl font-bold text-green-900">
                      {detectedSize}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-center">
                    <p className="text-sm text-amber-700">
                      サイズを自動検出できませんでした。手動で入力してください。
                    </p>
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={handleRetake}
                    className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
                  >
                    撮り直す
                  </button>
                  <button
                    onClick={() => setStep("form")}
                    className="flex-1 rounded-lg bg-zinc-900 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
                  >
                    次へ
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Step 3: Name + Size form */}
        {step === "form" && (
          <div className="space-y-6">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-zinc-700">
                服の名前
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="例: UNIQLOの白シャツ"
                className="w-full rounded-lg border border-zinc-300 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-medium text-zinc-700">
                サイズ
              </label>
              <input
                type="text"
                value={size}
                onChange={(e) => setSize(e.target.value)}
                placeholder="例: M, L, 42"
                className="w-full rounded-lg border border-zinc-300 px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none"
              />
              {detectedSize && (
                <p className="mt-1 text-xs text-zinc-400">
                  自動検出: {detectedSize}
                </p>
              )}
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setStep("confirm")}
                className="flex-1 rounded-lg border border-zinc-300 bg-white px-4 py-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50"
              >
                戻る
              </button>
              <button
                onClick={handleSave}
                disabled={!name.trim() || !size.trim() || saving}
                className="flex-1 rounded-lg bg-zinc-900 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-50"
              >
                {saving ? "保存中..." : "保存する"}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
