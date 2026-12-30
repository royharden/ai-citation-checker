import { it, vi, expect } from "vitest";
import { saveCheck, loadCheck, listPastChecks } from "./pipeline";
import type { CheckReport } from "./types";

const { getSession, from } = vi.hoisted(() => ({ getSession: vi.fn(), from: vi.fn() }));
vi.mock("./supabaseClient", () => ({
  supabaseConfigured: true, supabase: { auth: { getSession }, from }
}));
vi.mock("./checkStore", () => ({
  saveDurableCheck: () => "local", loadDurableCheck: () => ({id:"local"}), listDurableChecks: () => []
}));

it("keeps configured guests local and fails closed on session errors", async () => {
  getSession.mockResolvedValue({data:{session:null}});
  expect(await saveCheck({} as CheckReport)).toBe("local");
  expect(await loadCheck("local")).toEqual({id:"local"});
  expect(await listPastChecks()).toEqual([]);
  expect(from).not.toHaveBeenCalled();
  getSession.mockResolvedValue({error:new Error("session unavailable")});
  await expect(listPastChecks()).rejects.toThrow("session unavailable");
  getSession.mockResolvedValue({data:{session:{user:{id:"example"}}}});
  from.mockImplementation(() => { throw new Error("cloud only"); });
  await expect(listPastChecks()).rejects.toThrow("cloud only");
});
