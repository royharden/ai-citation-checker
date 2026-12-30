import {it, expect} from "vitest";
import {brief,renderBrief} from "./briefing";
import {library,proposals} from "./library";

it("finds both channels, preserves conflict in the export and skips old reports",()=>{
  const rows = brief(proposals,library);
  expect(rows.map(r=>r.verdict)).toEqual(["supported","conflict","contradicted","unknown","supported"]);
  expect(rows.map(r=>r.confidence)).toEqual(["high","low","medium","low","medium"]);
  expect(renderBrief(rows)).toContain("[F-21]");
  expect(renderBrief(rows)).toContain("11 minutes");
  expect(renderBrief(rows)).not.toContain("[B-00]");
});
it("does not reward repeated publishers or an unrelated number",()=>{
  const r = library[0];
  const rows = brief([proposals[0]],[r,{...r,id:"copy"},{...r,id:"x",unit:"trips",value:99},{...r,id:"y",subject:"Other"}]);
  expect(rows[0].confidence).toBe("medium");
  expect(rows[0].citations).toHaveLength(2);
});
it("refuses duplicate evidence IDs and invalid quantities",()=>{
  expect(()=>brief(proposals,[...library,library[0]])).toThrow();
  expect(()=>brief([{...proposals[0],value:NaN}],library)).toThrow();
});
it("flags disagreement even when neither source backs the proposal",()=>{
  const row = brief([{...proposals[1],value:10}],library.slice().reverse())[0];
  expect(row.verdict).toBe("conflict");
  expect(row.citations.every(c=>!c.agrees)).toBe(true);
});

it("renders the reader view with both conflicting reports and the missing-evidence warning", async () => {
  const { createElement } = await import("react");
  const { renderToStaticMarkup } = await import("react-dom/server");
  const { Briefing } = await import("../components/Briefing");
  const html = renderToStaticMarkup(createElement(Briefing));
  expect(html).toContain("B-02");
  expect(html).toContain("F-21");
  expect(html).toContain("No matching May report");
  expect(html).toContain("Download briefing");
});
