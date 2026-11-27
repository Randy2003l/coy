// Clears all swipes and matches so the demo can be replayed.
import { rmSync } from "fs";
import path from "path";

const dir = process.env.COY_DATA_DIR ?? path.join(process.cwd(), "data");
rmSync(path.join(dir, "db.json"), { force: true });
console.log("Reset: swipes and matches cleared.");
