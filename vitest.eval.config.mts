import path from "node:path";
import { defineConfig } from "vitest/config";

/**
 * Suíte de evals. Por padrão usa saídas gravadas (evals/fixtures), sem rede e sem custo.
 * Com ANTHROPIC_API_KEY definida, chama o modelo de verdade. EVAL_MODE=recorded força o modo gravado.
 */
export default defineConfig({
  resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
  test: {
    environment: "node",
    include: ["evals/**/*.test.ts"],
    testTimeout: 180_000,
  },
});
