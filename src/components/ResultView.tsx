import type { GenerationReport } from "@/lib/generate";

export function ResultView({ report, name }: { report: GenerationReport; name: string }) {
  const { output, issues, coverage } = report;
  return (
    <section className="space-y-4 rounded-lg border border-slate-200 bg-white p-5">
      <div className={issues.length === 0 ? "text-emerald-700" : "text-red-700"}>
        {issues.length === 0 ? (
          <p>Fidelidade: nenhum fato fora do perfil foi detectado.</p>
        ) : (
          <>
            <p className="font-medium">Fidelidade: {issues.length} alerta(s)</p>
            <ul className="list-disc pl-5 text-sm">
              {issues.map((issue, index) => (
                <li key={index}>
                  {issue.kind}: {issue.detail}
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
      <p className="text-sm text-slate-600">
        Cobertura de palavras-chave: {Math.round(coverage.ratio * 100)}%
        {coverage.missing.length > 0 && ` (ausentes: ${coverage.missing.join(", ")})`}
      </p>
      <header>
        <h2 className="text-xl font-semibold">{name}</h2>
        <p className="text-slate-600">{output.cv.headline}</p>
      </header>
      <p>{output.cv.summary}</p>
      <p className="text-sm">
        <strong>Habilidades:</strong> {output.cv.skills.join(", ")}
      </p>
      {output.cv.experience.map((job) => (
        <article key={`${job.company}-${job.start}`}>
          <h3 className="font-medium">
            {job.role}, {job.company}{" "}
            <span className="text-sm font-normal text-slate-500">
              {job.start} a {job.end}
            </span>
          </h3>
          <ul className="list-disc pl-5 text-sm">
            {job.bullets.map((bullet, index) => (
              <li key={index}>{bullet}</li>
            ))}
          </ul>
        </article>
      ))}
      <div>
        <h3 className="font-medium">Carta de apresentação</h3>
        <p className="mt-1 whitespace-pre-line text-sm">{output.coverLetter}</p>
      </div>
    </section>
  );
}
