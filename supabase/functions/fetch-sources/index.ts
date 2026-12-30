// This installation accepts pasted text and local reports only.
// Refuse before parsing any URL, resolving DNS or following a redirect.
Deno.serve(() => Response.json({ error: "Remote retrieval disabled. Paste the source text." }, { status: 403 }));
