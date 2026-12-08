import { Workbench } from "@/components/Workbench";
import exampleProfile from "../../examples/profile.json";

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-3xl font-semibold">CV sob medida</h1>
      <p className="mt-2 max-w-2xl text-slate-600">
        Cole a descrição de uma vaga e o perfil do candidato em JSON. O resultado sai estruturado e
        é verificado contra o perfil: nada que não esteja nele deve aparecer.
      </p>
      <Workbench initialProfile={JSON.stringify(exampleProfile, null, 2)} />
    </main>
  );
}
