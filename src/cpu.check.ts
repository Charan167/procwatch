import assert from "node:assert/strict";
import { cpuPercent } from "./cpu.ts";

try {
  assert.equal(
    cpuPercent({ proc: 100, total: 1000 }, { proc: 150, total: 1200 }),
    25,
    "cpuPercent test failed",
  );
  console.log("Works");
} catch (error) {
  console.log(" Error:", error);
}
