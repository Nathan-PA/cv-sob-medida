# CV sob medida

[![CI](https://github.com/Nathan-PA/cv-sob-medida/actions/workflows/ci.yml/badge.svg)](https://github.com/Nathan-PA/cv-sob-medida/actions/workflows/ci.yml)

Geração estruturada com LLM e suíte de evals. Você cola a descrição de uma vaga, informa o perfil de um candidato em JSON e recebe um currículo e uma carta de apresentação adaptados, como saída estruturada (schema zod), com travas que impedem o modelo de inventar experiência.

O foco do projeto não é o currículo em si, e sim a técnica: como obter saída tipada de um LLM, como impor restrições de fidelidade e como medir isso com testes automatizados.

## O problema

Pedir a um modelo "adapte meu currículo a esta vaga" produz texto fluente, mas com um risco conhecido: ele completa lacunas. Se a vaga pede Kubernetes e o perfil não tem, o modelo tende a incluir Kubernetes. Em um documento profissional isso é um defeito grave, e é difícil de notar lendo por cima.

Este projeto trata o problema em três camadas:

1. Entrada e saída tipadas (zod), para o resultado ser previsível.
2. Instruções explícitas no prompt, com o perfil como única fonte de verdade.
3. Um verificador determinístico que confere a saída contra o perfil, mais evals que medem a taxa de invenção.

## Arquitetura

```mermaid
flowchart LR
  UI[Página: vaga + perfil JSON] -->|POST /api/tailor| API[Rota do servidor]
  API --> G{Origem igual?<br/>Limite de taxa?}
  G -->|não| X[403 / 429]
  G -->|sim| V[Validação zod da entrada]
  V --> P[buildPrompt]
  P --> M[Modelo Claude<br/>tool_use forçado]
  M --> S[Validação zod da saída]
  S --> F[Verificador de fidelidade]
  S --> K[Cobertura de palavras-chave]
  F --> R[Relatório: saída + alertas + cobertura]
  K --> R
  R --> UI
```

Estrutura de pastas:

| Pasta | Conteúdo |
|---|---|
| `src/lib` | schemas, prompt, verificador, palavras-chave, geração, proteções da rota |
| `src/app` | página única e rota `POST /api/tailor` |
| `src/components` | editor de entrada e visualização do resultado |
| `tests` | testes unitários (vitest) |
| `evals` | casos, saídas gravadas e suíte de evals |
| `examples` | perfil e vaga fictícios |

## Como as travas funcionam

**Saída estruturada.** O modelo é obrigado a chamar uma ferramenta cujo `input_schema` é gerado do schema zod (`z.toJSONSchema`). A resposta é validada de novo com zod antes de ser usada. Se o formato estiver errado, a chamada falha em vez de seguir com dado quebrado.

**Prompt com guardrails.** O prompt de sistema declara o perfil como única fonte de verdade e proíbe inventar empresas, cargos, datas, formações, números e habilidades. A vaga é delimitada e tratada como dado não confiável, o que reduz injeção de instrução vinda do texto colado.

**Verificador de fidelidade** (`src/lib/fidelity.ts`). É determinístico e não usa modelo. Ele sinaliza:

| Alerta | O que detecta |
|---|---|
| `unknown_skill` | habilidade listada que não existe no perfil |
| `unknown_employer` | empresa que não consta no perfil |
| `role_mismatch` / `date_mismatch` | cargo ou período diferente do perfil |
| `unknown_institution` | instituição de ensino fora do perfil |
| `unsupported_tech` | tecnologia do vocabulário citada no texto sem respaldo no perfil |
| `unsupported_number` | percentual ou número que não aparece no perfil |
| `inflated_tenure` | "N anos de experiência" acima do que as datas sustentam |

**Cobertura de palavras-chave** (`src/lib/keywords.ts`). Extrai os termos da vaga (vocabulário técnico mais palavras frequentes) e calcula quantos aparecem no texto gerado. Mede adequação à vaga, e deve ser lida junto com a fidelidade: cobertura alta com alertas é pior que cobertura média sem alertas.

## Evals

A suíte em `evals/` roda os casos pelo mesmo caminho de código da aplicação (`generate`) e afirma três coisas: schema válido, zero alertas de fidelidade e cobertura mínima.

- **Modo gravado (padrão):** usa saídas guardadas em `evals/fixtures`. Não há rede nem custo, e serve como teste de regressão do verificador.
- **Modo ao vivo:** ativado quando `ANTHROPIC_API_KEY` está definida. Chama o modelo de verdade. `EVAL_MODE=recorded` força o modo gravado mesmo com a chave.
- **Controle negativo:** uma saída propositalmente inventada precisa ser reprovada pelo verificador. Sem isso, um verificador quebrado passaria em tudo.

## Como rodar

Requisitos: Node.js 20 ou superior.

```bash
npm install
cp .env.example .env.local   # preencha ANTHROPIC_API_KEY
npm run dev                  # http://localhost:3000
```

| Comando | Faz |
|---|---|
| `npm test` | testes unitários, sem rede |
| `npm run eval` | evals (gravados, ou ao vivo se houver chave) |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript estrito |
| `npm run build` | build de produção |

Variáveis: `ANTHROPIC_API_KEY` (obrigatória para gerar) e `ANTHROPIC_MODEL` (padrão `claude-haiku-5-5`).

## Segurança da rota

`POST /api/tailor` valida a entrada com zod (limites de tamanho), exige que o cabeçalho `Origin` tenha o mesmo host do servidor, aplica limite de 5 chamadas por minuto por IP em memória e nunca registra o perfil nem a vaga em log (apenas o tipo do erro).

## Limitações

- O verificador é lexical. Ele não entende paráfrase: uma habilidade reescrita com outras palavras pode gerar falso positivo, e uma afirmação falsa sem termo técnico nem número pode passar. Por isso o prompt pede o nome exato das habilidades.
- O vocabulário de tecnologias é pequeno (`src/lib/vocabulary.ts`) e deve ser ampliado conforme a área.
- A checagem de números e de anos de experiência é heurística.
- O limite de taxa em memória não é compartilhado entre instâncias; em produção use um armazenamento externo.
- Não há autenticação nem persistência: o perfil existe só na requisição.
- Os evals ao vivo medem uma amostra pequena e variam entre execuções. Para conclusões estatísticas, aumente os casos e repita.
- Revise sempre o resultado antes de usar. A ferramenta reduz o risco de invenção, não o elimina.

## Licença

MIT. Veja `LICENSE`.
