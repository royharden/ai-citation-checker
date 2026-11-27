# Citation Checker

Citation Checker is a demo for inspecting whether an AI-generated answer is supported by its cited sources. It splits an answer into claims, matches passages, and presents verdicts with a report and trust score. The built-in examples use fictional material.

Try **Brightpath Q3 earnings** to compare a revenue claim against a source. The demo includes a contradicted figure. A separate poisoned-source example illustrates how instructions embedded in a source can be flagged.

## Run locally

Requires Node.js and npm. From the project directory:

```sh
npm ci
npm run dev
```

Open the local Vite address shown in the terminal and choose a demo. Mock explanation and recorded verification fixtures allow the built-in examples to run without live model keys. Replay results are labeled as recorded. When Supabase is not configured, browser reports use local storage; Node-based checks use a local ignored store.

```sh
npm test
npm run typecheck
npm run build
npm run lint
```

## How it works

The React and TypeScript client extracts claims, ranks source passages, and assembles the report. Supabase Edge Functions provide source fetching, claim extraction, verification and explanations when configured. TypeSafe Jev supplies verification choices in live mode; OpenAI supplies language processing and explanations. The implementation includes input bounds and checks against fetching private network addresses.

Live OpenAI, TypeSafe and hosted Supabase integrations have not been qualified as part of the local demo verification. Review deployment configuration and security independently before using real data or relying on results. Automated verdicts are aids for human review, not proof that a claim is true.
