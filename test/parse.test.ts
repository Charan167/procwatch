import assert from "node:assert/strict";
import { test } from "node:test";
import { cpuPercent, parseProcStat, parseTotalTicks } from "../src/cpu.ts";
import { formatBytes } from "../src/memory.ts";
import { parseProcStatus } from "../src/process.ts";
import {
  BYTES,
  CURRENT_CPU_SAMPLE,
  PREVIOUS_CPU_SAMPLE,
  PROC_SELF_STAT,
  PROC_SELF_STATUS,
  PROC_STAT,
} from "./fixtures.ts";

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

test("parses cpu data from captured /proc/stat record", () => {
  assert.deepEqual(parseTotalTicks(PROC_STAT), 10 + 2 + 3 + 20 + 4 + 1 + 2 + 8);
});

test("rejects a /proc/stat record without a cpu line", () => {
  const text = PROC_STAT.replace("cpu  10 2 3 20 4 1 2 8 4 1", "");
  assert.throws(() => parseTotalTicks(text), {
    message: "CPU line not found in /proc/stat",
  });
});

test("test to format bytes", () => {
  assert.equal(formatBytes(BYTES), "1.50 KiB");
});

test("parses resident and virtual memory from /proc/self/status in bytes", () => {
  const { rssBytes, vmSizeBytes } = parseProcStatus(PROC_SELF_STATUS);
  assert.equal(rssBytes, 524_288);
  assert.equal(vmSizeBytes, 2_097_152);
});

test("calculates CPU percentage from two samples", () => {
  assert.equal(cpuPercent(PREVIOUS_CPU_SAMPLE, CURRENT_CPU_SAMPLE), 25);
});
