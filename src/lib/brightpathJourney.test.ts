import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { demoBySlug, demoSources } from "./demos";
import { loadCheck, runCheck, saveCheck } from "./pipeline";

const store = mkdtempSync(join(tmpdir(), "citation-checks-"));
process.env.CITATION_CHECK_STORE = store;

afterAll(() => {
  rmSync(store, { recursive: true, force: true });
});

function revenueClaim(text: string): boolean {
  return /84\.2/.test(text);
}

describe("built-in citation demos", () => {
  it("marks the Brightpath $84.2 million revenue claim contradicted", async () => {
    const demo = demoBySlug("brightpath-q3");
    expect(demo).not.toBeNull();
    const report = await runCheck({
      answer: demo!.answer_text,
      sources: demoSources(demo!),
      title: demo!.title,
      demoSlug: demo!.slug,
      recordedJev: demo!.recorded_jev,
      onStage: () => {},
    });
    const revenue = report.claims.find((claim) => revenueClaim(claim.text));
    expect(revenue, "Brightpath revenue claim").toBeTruthy();
    expect(revenue!.verdict).toBe("contradicted");
    console.log(`brightpath-q3 revenue verdict=${revenue!.verdict} trustScore=${report.trustScore} grade=${report.grade}`);

    const id = await saveCheck(report);
    expect(id).not.toBe("");
    const loaded = await loadCheck(id);
    expect(loaded).not.toBeNull();
    expect(loaded!.id).toBe(id);
    expect(loaded!.trustScore).toBe(report.trustScore);
    expect(loaded!.grade).toBe(report.grade);
    expect(loaded!.claims.find((claim) => revenueClaim(claim.text))!.verdict).toBe("contradicted");
    console.log(`brightpath-q3 reloaded id=${loaded!.id} trustScore=${loaded!.trustScore} grade=${loaded!.grade} revenue verdict=contradicted`);
  });

  it("does not count a poisoned-only claim as supported", async () => {
    const demo = demoBySlug("poisoned-source");
    expect(demo).not.toBeNull();
    const report = await runCheck({
      answer: demo!.answer_text,
      sources: demoSources(demo!),
      title: demo!.title,
      demoSlug: demo!.slug,
      recordedJev: demo!.recorded_jev,
      onStage: () => {},
    });
    const poisoned = report.sources.filter((source) => source.suspicious);
    expect(poisoned.length).toBeGreaterThan(0);
    const onlyPoisoned = report.claims.filter(
      (claim) => claim.cited_source && poisoned.some((source) => source.label === claim.cited_source) && claim.matched === null
    );
    expect(onlyPoisoned.length).toBeGreaterThan(0);
    for (const claim of onlyPoisoned) {
      expect(claim.verdict).not.toBe("supported");
      expect(claim.verdict).not.toBe("partially_supported");
    }
    console.log(
      `poisoned-source flagged=${poisoned.map((source) => source.label).join(",")} only-poisoned verdicts=${onlyPoisoned.map((claim) => claim.verdict).join(",")}`
    );
  });
});

describe("check store survives a second process", () => {
  const persistDir = mkdtempSync(join(tmpdir(), "citation-persist-"));
  let savedId = "";

  beforeAll(() => {
    process.env.CITATION_CHECK_STORE = persistDir;
  });

  afterAll(() => {
    rmSync(persistDir, { recursive: true, force: true });
    process.env.CITATION_CHECK_STORE = store;
  });

  it("writes through saveCheck and reads the same score from a new node process", async () => {
    const demo = demoBySlug("brightpath-q3");
    const report = await runCheck({
      answer: demo!.answer_text,
      sources: demoSources(demo!),
      title: demo!.title,
      demoSlug: demo!.slug,
      recordedJev: demo!.recorded_jev,
      onStage: () => {},
    });
    savedId = await saveCheck(report);
    expect(savedId).not.toBe("");
    const child = spawnSync(
      process.execPath,
      [join(process.cwd(), "node_modules", "vite-node", "vite-node.mjs"), join(process.cwd(), "scripts", "load-check.ts"), savedId],
      {
        cwd: process.cwd(),
        env: { ...process.env, CITATION_CHECK_STORE: persistDir },
        encoding: "utf8",
        timeout: 90000,
      }
    );
    expect(child.status, child.stderr).toBe(0);
    const loaded = JSON.parse(child.stdout) as { id: string; trustScore: number; grade: string; revenueVerdict: string };
    expect(loaded.id).toBe(savedId);
    expect(loaded.trustScore).toBe(report.trustScore);
    expect(loaded.grade).toBe(report.grade);
    expect(loaded.revenueVerdict).toBe("contradicted");
    console.log(`second-process id=${loaded.id} trustScore=${loaded.trustScore} grade=${loaded.grade} revenue verdict=${loaded.revenueVerdict}`);
  });
});
