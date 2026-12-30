import { useState } from "react";
import { brief, renderBrief } from "@/lib/briefing";
import { library, proposals } from "@/lib/library";
import { download } from "@/lib/exportReport";

const colors = {
  supported: "text-teal-700 dark:text-teal-300",
  conflict: "text-amber-700 dark:text-amber-300",
  contradicted: "text-rose-700 dark:text-rose-300",
  unknown: "text-slate-500 dark:text-slate-300"
};

export function Briefing() {
  const [draft, setDraft] = useState(proposals.map(p => String(p.value)));
  const invalid = draft.some(value => !/^\d{1,6}$/.test(value));
  const rows = invalid ? [] : brief(proposals.map((p,i) => ({ ...p, value: Number(draft[i]) })), library);
  return <section className="space-y-6 max-w-5xl mx-auto">
    <div className="rounded-2xl bg-slate-900 p-7 text-white">
      <p className="uppercase tracking-widest text-xs font-semibold text-teal-300">Synthetic research · May 2026</p>
      <h2 className="text-3xl font-bold my-3">Juniper Line service review</h2>
      <p className="text-slate-300">Check each proposed figure against transit bulletins and field reports. Edit a value to recheck it.</p>
      <div className="flex flex-wrap gap-3 mt-5">
        <button className="btn-primary" disabled={invalid} onClick={() => download("juniper.md", renderBrief(rows), "text/markdown")}>Download briefing</button>
        <button className="px-3 underline" onClick={() => setDraft(proposals.map(p => String(p.value)))}>Reset figures</button>
      </div>
    </div>
    <p role="status" className="text-sm">{invalid ? "Enter whole numbers from 0 to 999999 to resume checking." :
      `${rows.filter(r => r.verdict === "supported").length} of ${rows.length} supported · ${rows.filter(r => r.verdict === "conflict").length} disputed · ${rows.filter(r => !r.citations.length).length} without evidence`}</p>
    <div className="card divide-y divide-slate-200 dark:divide-slate-700">
      {proposals.map((p,i) => {
        const row = rows[i];
        return <article key={p.metric} className="p-5 grid md:grid-cols-3 gap-4">
          <label className="font-semibold">{p.metric}
            <span className="flex items-center gap-2 mt-2 font-normal text-sm">
              <input className="w-24 border rounded-lg p-2 bg-transparent" inputMode="numeric" value={draft[i]}
                onChange={e => setDraft(draft.map((v,j) => i === j ? e.target.value : v))} /> {p.unit}
            </span>
          </label>
          {row && <div className="md:col-span-2 space-y-2 text-sm">
            <p className={colors[row.verdict]}><strong className="uppercase">{row.verdict}</strong> · {row.confidence} confidence</p>
            {row.citations.map(c => <p key={c.id}><strong>[{c.id}] {c.publisher}</strong> · {c.channel} · {c.value} {c.unit} · {c.agrees ? "agrees" : "disputes"}</p>)}
            {!row.citations.length && <p>No matching May report. Hold for review.</p>}
            {row.verdict === "conflict" && <p>Reconcile the reports before quoting this figure.</p>}
          </div>}
        </article>;
      })}
    </div>
    <p className="text-sm">Confidence describes the evidence for the decision. High requires two publishers in agreement. Medium means one publisher. Conflicts and gaps stay low.</p>
  </section>;
}
