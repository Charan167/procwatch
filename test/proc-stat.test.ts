import assert from "node:assert/strict";
import { test } from "node:test";
import { parseProcStat } from "../src/cpu.ts";
import { PROC_SELF_STAT } from "./fixtures.ts";

const expected = { utime: 3, stime: 0, starttime: 1529468 };

test("parses a captured /proc/self/stat record", () => {
  assert.deepEqual(parseProcStat(PROC_SELF_STAT), expected);
});

test("parses a process name containing spaces and a closing parenthesis", () => {
  const text = PROC_SELF_STAT.replace("(cat)", "(worker ) group)");
  assert.deepEqual(parseProcStat(text), expected);
});

test("rejects a stat record without a closing parenthesis", () => {
  const text = PROC_SELF_STAT.replace("(cat)", "(cat");
  assert.throws(() => parseProcStat(text), {
    message: "Invalid process stat file",
  });
});
