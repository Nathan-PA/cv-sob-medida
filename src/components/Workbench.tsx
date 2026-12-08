"use client";

import { useState } from "react";
import type { GenerationReport } from "@/lib/generate";
import { toMarkdown } from "@/lib/markdown";
import { ResultView } from "./ResultView";

export function Workbench({ initialProfile }: { initialProfile: string }) {
  const [job, setJob] = useState("");
  const [profileText, setProfileText] = useState(initialProfile);
  const [report, setReport] = useState<GenerationReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const name = (() => {
    try {
      return String(JSON.parse(profileText).name ?? "");
    } catch {
      return "";
    }
  })();

  async function submit() {
    setError(null);
    setReport(null);
    let profile: unknown;
    try {
      profile = JSON.parse(profileText);
    } catch {
      setError("O perfil não é um JSON válido.");
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/tailor", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ job, profile }),
      });
      const data = await response.json();
      if (!response.ok) setError(data.error ?? "Erro inesperado.");
      else setReport(data as GenerationReport);
    } catch {
      setError("Falha de rede ao chamar o servidor.");
    } finally {
      setLoading(false);
    }
  }

  const markdown = report ? toMarkdown(name, report.output) : "";

  async function copy() {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  function download() {
    const url = URL.createObjectURL(new Blob([markdown], { type: "text/markdown" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "curriculo-e-carta.md";
    link.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="mt-8 grid gap-6 lg:grid-cols-2">
      <label className="block">
        <span className="text-sm font-medium">Descrição da vaga</span>
        <textarea
          className="mt-1 h-72 w-full rounded-md border border-slate-300 bg-white p-3 text-sm"
          value={job}
          onChange={(event) => setJob(event.target.value)}
          placeholder="Cole aqui o texto da vaga"
        />
      </label>
      <label className="block">
        <span className="text-sm font-medium">Perfil do candidato (JSON)</span>
        <textarea
          className="mt-1 h-72 w-full rounded-md border border-slate-300 bg-white p-3 font-mono text-xs"
          value={profileText}
          onChange={(event) => setProfileText(event.target.value)}
          spellCheck={false}
        />
      </label>
      <div className="flex flex-wrap items-center gap-3 lg:col-span-2">
        <button
          type="button"
          onClick={submit}
          disabled={loading}
          className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
        >
          {loading ? "Gerando..." : "Gerar currículo e carta"}
        </button>
        {report && (
          <>
            <button type="button" onClick={copy} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
              {copied ? "Copiado" : "Copiar Markdown"}
            </button>
            <button type="button" onClick={download} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
              Baixar Markdown
            </button>
          </>
        )}
        {error && (
          <p role="alert" className="text-sm text-red-700">
            {error}
          </p>
        )}
      </div>
      {report && (
        <div className="lg:col-span-2">
          <ResultView report={report} name={name} />
        </div>
      )}
    </div>
  );
}
