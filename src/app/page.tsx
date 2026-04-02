"use client";

import { useState } from "react";

export default function Home() {
  const [form, setForm] = useState({
    manuscriptTitle: "",
    field: "",
    mainClaims: "",
    methodology: "",
    reviewerRole: "External Reviewer",
  });
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.manuscriptTitle || !form.field) {
      setError("Please fill in manuscript title and field.");
      return;
    }
    setLoading(true);
    setError("");
    setResult("");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setResult(data.result);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-950 to-gray-900 text-white px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 mb-4">
            <span className="text-3xl">🔍</span>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-teal-400 to-teal-600 bg-clip-text text-transparent">
              Peer Review & Manuscript Critique
            </h1>
          </div>
          <p className="text-gray-400 text-sm max-w-xl mx-auto">
            Generate structured peer review feedback, major/minor issues, and author questions.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6 mb-8 space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-teal-300 uppercase tracking-wider mb-1.5">Manuscript Title *</label>
              <input
                name="manuscriptTitle"
                value={form.manuscriptTitle}
                onChange={handleChange}
                placeholder="e.g., Microglial activation patterns in early-onset Alzheimer&#39;s"
                className="w-full bg-gray-800/70 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-teal-300 uppercase tracking-wider mb-1.5">Field *</label>
              <input
                name="field"
                value={form.field}
                onChange={handleChange}
                placeholder="e.g., Neuroscience, Oncology, Materials Science"
                className="w-full bg-gray-800/70 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-teal-300 uppercase tracking-wider mb-1.5">Reviewer Role</label>
              <select
                name="reviewerRole"
                value={form.reviewerRole}
                onChange={handleChange}
                className="w-full bg-gray-800/70 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition"
              >
                {["External Reviewer", "Associate Editor", "Statistical Reviewer", "Senior Editor", "Internal Reviewer"].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-teal-300 uppercase tracking-wider mb-1.5">Main Claims</label>
            <textarea
              name="mainClaims"
              value={form.mainClaims}
              onChange={handleChange}
              rows={3}
              placeholder="Summarize the paper&#39;s main claims or hypotheses..."
              className="w-full bg-gray-800/70 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition resize-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-teal-300 uppercase tracking-wider mb-1.5">Methodology</label>
            <textarea
              name="methodology"
              value={form.methodology}
              onChange={handleChange}
              rows={3}
              placeholder="Briefly describe the study design and methods used..."
              className="w-full bg-gray-800/70 border border-gray-700 rounded-lg px-4 py-2.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-teal-500 focus:ring-1 focus:ring-teal-500 transition resize-none"
            />
          </div>
          {error && <p className="text-red-400 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-teal-600 to-teal-700 hover:from-teal-500 hover:to-teal-600 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-all duration-200 shadow-lg shadow-teal-900/30 text-sm"
          >
            {loading ? "Drafting Review..." : "Generate Peer Review"}
          </button>
        </form>

        {result && (
          <div className="bg-gray-900/60 border border-gray-800 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-teal-300">Generated Peer Review</h2>
              <button
                onClick={() => navigator.clipboard.writeText(result)}
                className="text-xs text-gray-400 hover:text-teal-300 transition"
              >
                📋 Copy
              </button>
            </div>
            <div>
              {result.split("\n").map((line, i) => {
                const trimmed = line.trim();
                if (trimmed.startsWith("## ")) {
                  return <h2 key={i} className="text-base font-bold text-teal-200 mt-5 mb-2">{trimmed.replace("## ", "")}</h2>;
                }
                if (trimmed === "") return <br key={i} />;
                return <p key={i} className="text-gray-300 text-sm leading-relaxed mb-1">{trimmed}</p>;
              })}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
