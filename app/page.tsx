"use client";
import { useState } from "react";

type Result = {
  eligible: "yes" | "no" | "maybe";
  reason: string;
  needsDoctorLetter: boolean;
  doctorLetterNote: string;
  searchLinks: { label: string; url: string }[];
};

export default function Home() {
  const [product, setProduct] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const check = async () => {
    if (!product.trim()) return;
    setLoading(true);
    setResult(null);
    setError("");

    try {
      const res = await fetch("/api/hsa", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product }),
      });
      const data = await res.json();
      if (data.error) setError(data.error);
      else setResult(data);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const eligibilityConfig = {
    yes: {
      bg: "bg-green-50",
      border: "border-green-200",
      text: "text-green-800",
      badge: "bg-green-100 text-green-800",
      emoji: "✅",
      label: "HSA/FSA Eligible",
    },
    no: {
      bg: "bg-red-50",
      border: "border-red-200",
      text: "text-red-800",
      badge: "bg-red-100 text-red-800",
      emoji: "❌",
      label: "Not Eligible",
    },
    maybe: {
      bg: "bg-yellow-50",
      border: "border-yellow-200",
      text: "text-yellow-800",
      badge: "bg-yellow-100 text-yellow-800",
      emoji: "⚠️",
      label: "May Be Eligible",
    },
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        <div className="text-center mb-8">
          <div className="text-5xl mb-3">🏥</div>
          <h1 className="text-3xl font-bold text-gray-900">HSA/FSA Checker</h1>
          <p className="text-gray-500 mt-2">
            Find out if your purchase is eligible for tax-free spending
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Product name
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && check()}
              placeholder="e.g. sunscreen, CPAP machine, vitamins..."
              className="flex-1 border border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
            />
            <button
              onClick={check}
              disabled={loading || !product.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white px-5 py-3 rounded-xl text-sm font-medium transition-colors"
            >
              {loading ? "Checking..." : "Check"}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-red-700 text-sm mb-3">
            {error}
          </div>
        )}

        {result && (
          <div className="space-y-3">
            <div className={`rounded-2xl border p-5 ${eligibilityConfig[result.eligible].bg} ${eligibilityConfig[result.eligible].border}`}>
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">{eligibilityConfig[result.eligible].emoji}</span>
                <span className={`text-sm font-semibold px-3 py-1 rounded-full ${eligibilityConfig[result.eligible].badge}`}>
                  {eligibilityConfig[result.eligible].label}
                </span>
              </div>
              <p className={`text-sm ${eligibilityConfig[result.eligible].text}`}>
                {result.reason}
              </p>
            </div>

            {result.needsDoctorLetter && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex gap-3">
                <span className="text-xl">📋</span>
                <div>
                  <p className="text-sm font-semibold text-amber-800">
                    Doctor&apos;s letter may be required
                  </p>
                  <p className="text-sm text-amber-700 mt-0.5">
                    {result.doctorLetterNote}
                  </p>
                </div>
              </div>
            )}

            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <p className="text-sm font-medium text-gray-700 mb-3">
                Shop with FSA/HSA card 🛒
              </p>
              <div className="space-y-2">
              {result.searchLinks.map((link) => (
                  <a key={link.label} href={link.url} target="_blank" rel="noopener noreferrer" className="flex items-center justify-between w-full border border-gray-200 rounded-xl px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                    <span>{link.label}</span>
                    <span className="text-gray-400">→</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        )}

        <p className="text-center text-xs text-gray-400 mt-6">
          Powered by Claude AI · Always verify with your HSA/FSA provider
        </p>
      </div>
    </main>
  );
}