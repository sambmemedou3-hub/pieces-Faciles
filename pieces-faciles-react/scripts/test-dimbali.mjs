// Tests de Dimbali : node scripts/test-dimbali.mjs (ou npm run test:dimbali)
import { lancerTests } from "../src/dimbali/tests.js";

const r = lancerTests();
for (const e of r.echecs) console.log(`✗ [${e.langue || "Français"}] « ${e.q} » → ${e.problemes.join(" ; ")}`);
console.log(`\n${r.reussis}/${r.total} réussis · ${r.faussesCompat} compatibilité(s) affirmée(s) à tort`);
process.exit(r.echecs.length || r.faussesCompat ? 1 : 0);
