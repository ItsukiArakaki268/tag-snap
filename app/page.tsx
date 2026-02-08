"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

type ClothingItem = {
  id: string;
  name: string;
  size: string;
  created_at: string;
};

export default function Home() {
  const [clothes, setClothes] = useState<ClothingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    fetchClothes();
  }, []);

  async function fetchClothes() {
    const { data } = await supabase
      .from("clothes")
      .select("*")
      .order("created_at", { ascending: false });
    setClothes(data ?? []);
    setLoading(false);
  }

  async function deleteItem(id: string) {
    await supabase.from("clothes").delete().eq("id", id);
    setClothes((prev) => prev.filter((item) => item.id !== id));
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50">
        <p className="text-zinc-400">読み込み中...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-zinc-200 bg-white">
        <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
          <h1 className="text-lg font-bold text-zinc-900">Tag Snap</h1>
          <button
            onClick={handleLogout}
            className="text-sm text-zinc-500 hover:text-zinc-700"
          >
            ログアウト
          </button>
        </div>
      </header>

      {/* Content */}
      <main className="mx-auto max-w-lg px-4 py-6">
        {clothes.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-zinc-400 mb-2">まだ服が登録されていません</p>
            <p className="text-zinc-400 text-sm">
              下のボタンからタグを撮影して登録しましょう
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {clothes.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white px-4 py-3"
              >
                <div>
                  <p className="font-medium text-zinc-900">{item.name}</p>
                  <p className="text-sm text-zinc-500">
                    サイズ: <span className="font-semibold">{item.size}</span>
                  </p>
                </div>
                <button
                  onClick={() => deleteItem(item.id)}
                  className="rounded-md px-3 py-1.5 text-sm text-red-500 transition-colors hover:bg-red-50"
                >
                  削除
                </button>
              </li>
            ))}
          </ul>
        )}
      </main>

      {/* FAB */}
      <Link
        href="/register"
        className="fixed bottom-6 right-6 flex h-14 w-14 items-center justify-center rounded-full bg-zinc-900 text-white shadow-lg transition-transform hover:scale-105 active:scale-95"
      >
        <svg
          className="h-7 w-7"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={2}
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 4.5v15m7.5-7.5h-15"
          />
        </svg>
      </Link>
    </div>
  );
}
