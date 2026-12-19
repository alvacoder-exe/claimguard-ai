# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `tsrs` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## Human-in-the-Loop & Architecture

- **LLM extraction (`gemini-3.5-flash-lite` + Zod):** extracts `policyId`, `amount`, and summary from unstructured claim text.
- **Deterministic policy engine:** validates status (`ACTIVE` vs. `EXPIRED`, e.g. `POL-102` returns `REJECTED`) and thresholds (`AUTO_APPROVED` vs. `ESCALATE_HUMAN`).
- **Manual review (`PATCH /claims/:id/review`):** resolves `ESCALATE_HUMAN` claims into `APPROVED_BY_HUMAN` or `REJECTED_BY_HUMAN` with reviewer notes and timestamp.

### Local run
1. Backend (`http://localhost:3001`): `npm run dev`
2. Frontend (`http://localhost:5173`): `cd web && npm run dev`

### Benchmark snapshot
- **Accuracy:** 5/5 (100%)
- **Avg. latency:** ~743 ms
- **Est. cost:** ~$0.000183 / run