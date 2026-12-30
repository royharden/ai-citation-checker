import type { CheckReport } from "./types";

/**
 * Durable check store used when Supabase is not configured.
 * Node writes one JSON file per check. The browser keeps the same records in localStorage.
 * Neither path is an in-memory stand-in: a later process or page reload reads the same id.
 */

type FsPromises = {
  mkdir(path: string, options: { recursive: boolean }): Promise<void>;
  writeFile(path: string, data: string, encoding: "utf8"): Promise<void>;
  readFile(path: string, encoding: "utf8"): Promise<string>;
  readdir(path: string): Promise<string[]>;
};

type NodeBits = {
  fs: FsPromises;
  path: { join: (...parts: string[]) => string };
  crypto: { randomUUID: () => string };
};

type NodeProcess = {
  versions?: { node?: string };
  getBuiltinModule?: (id: string) => unknown;
  env: Record<string, string | undefined>;
  cwd: () => string;
};

const BROWSER_KEY = "citation-checks-v1";

function nodeProcess(): NodeProcess | null {
  const proc = (globalThis as { process?: NodeProcess }).process;
  if (!proc?.versions?.node || typeof proc.getBuiltinModule !== "function") return null;
  if (typeof window !== "undefined") return null;
  return proc;
}

function nodeBits(): NodeBits | null {
  const proc = nodeProcess();
  if (!proc?.getBuiltinModule) return null;
  return {
    fs: proc.getBuiltinModule("node:fs/promises") as FsPromises,
    path: proc.getBuiltinModule("node:path") as NodeBits["path"],
    crypto: proc.getBuiltinModule("node:crypto") as NodeBits["crypto"],
  };
}

export function checkStoreDir(): string | null {
  const proc = nodeProcess();
  const node = nodeBits();
  if (!proc || !node) return null;
  return proc.env.CITATION_CHECK_STORE || node.path.join(proc.cwd(), ".check-store");
}

function browserMap(): Record<string, CheckReport> {
  if (typeof localStorage === "undefined") return {};
  const raw = localStorage.getItem(BROWSER_KEY);
  if (!raw) return {};
  try {
    const parsed = JSON.parse(raw) as Record<string, CheckReport>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function saveDurableCheck(report: CheckReport): Promise<string> {
  const node = nodeBits();
  const id = node?.crypto.randomUUID() ?? globalThis.crypto?.randomUUID?.() ?? "";
  if (!id) return "";
  const stored: CheckReport = { ...report, id };
  if (node) {
    const dir = checkStoreDir();
    if (!dir) return "";
    await node.fs.mkdir(dir, { recursive: true });
    const file = node.path.join(dir, `${id}.json`);
    const tmp = `${file}.tmp`;
    await node.fs.writeFile(tmp, JSON.stringify(stored), "utf8");
    const fsSync = nodeProcess()?.getBuiltinModule?.("node:fs") as { renameSync: (a: string, b: string) => void };
    fsSync.renameSync(tmp, file);
    return id;
  }
  if (typeof localStorage === "undefined") return "";
  const all = browserMap();
  all[id] = stored;
  localStorage.setItem(BROWSER_KEY, JSON.stringify(all));
  return id;
}

export async function loadDurableCheck(id: string): Promise<CheckReport | null> {
  if (!/^[a-f0-9-]{36}$/i.test(id)) return null;
  const node = nodeBits();
  if (node) {
    const dir = checkStoreDir();
    if (!dir) return null;
    try {
      const raw = await node.fs.readFile(node.path.join(dir, `${id}.json`), "utf8");
      const parsed = JSON.parse(raw) as CheckReport;
      return parsed?.id === id ? parsed : null;
    } catch {
      return null;
    }
  }
  if (typeof localStorage === "undefined") return null;
  return browserMap()[id] ?? null;
}

export async function listDurableChecks(): Promise<{ id: string; title: string; trust_score: number | null; grade: string | null; created_at: string }[]> {
  const node = nodeBits();
  if (node) {
    const dir = checkStoreDir();
    if (!dir) return [];
    let names: string[] = [];
    try {
      names = await node.fs.readdir(dir);
    } catch {
      return [];
    }
    const rows = [];
    for (const name of names) {
      if (!name.endsWith(".json")) continue;
      const report = await loadDurableCheck(name.slice(0, -".json".length));
      if (!report) continue;
      rows.push({
        id: report.id,
        title: report.title,
        trust_score: report.trustScore,
        grade: report.grade,
        created_at: report.createdAt,
      });
    }
    return rows.sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
  }
  return Object.values(browserMap())
    .map((report) => ({
      id: report.id,
      title: report.title,
      trust_score: report.trustScore,
      grade: report.grade,
      created_at: report.createdAt,
    }))
    .sort((a, b) => (a.created_at < b.created_at ? 1 : -1));
}
