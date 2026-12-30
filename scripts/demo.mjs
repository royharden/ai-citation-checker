import {brief, renderBrief} from '../src/lib/briefing.ts';
import {library, proposals} from '../src/lib/library.ts';
const rows = brief(proposals,library);
console.log(process.argv.includes('--json') ? JSON.stringify({schema:'checked-claim/v1',synthetic:true,...rows[0]}, null, 2) : renderBrief(rows));
