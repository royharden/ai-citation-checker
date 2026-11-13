import { loadCheck } from "../src/lib/pipeline.ts";

const id = process.argv[2] ?? "";
const loaded = await loadCheck(id);
if (!loaded) {
  console.error("loadCheck returned null");
  process.exit(1);
}
const revenue = loaded.claims.find((claim) => /84\.2/.test(claim.text));
process.stdout.write(JSON.stringify({
  id: loaded.id,
  trustScore: loaded.trustScore,
  grade: loaded.grade,
  revenueVerdict: revenue?.verdict ?? null,
}));
