import { readFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { bootTime, parseProcStat } from "./cpu.ts";

let ticksPerSecond: number | undefined;

export function parseProcStatus(text: string) {
  const fields: Record<string, string | undefined> = Object.fromEntries(
    text
      .split("\n")
      .filter((line) => line.includes(":"))
      .map((line) => line.split(":").map((part) => part.trim())),
  );
  return {
    name: fields.Name,
    state: fields.State,
    pid: fields.Pid,
    vmSizeBytes: parseInt(fields.VmSize ?? "", 10) * 1024,
    rssBytes: parseInt(fields.VmRSS ?? "", 10) * 1024,
  };
}

export async function getProcessUptime(pid: number): Promise<number> {
  ticksPerSecond ??= Number(
    execFileSync("getconf", ["CLK_TCK"], { encoding: "utf8" }),
  );
  const text = await readFile(`/proc/${pid}/stat`, "utf8");
  const { starttime: startTime } = parseProcStat(text);

  if (!Number.isSafeInteger(startTime) || startTime < 0) {
    throw new Error("Invalid process start time");
  }

  if (!Number.isSafeInteger(ticksPerSecond) || ticksPerSecond <= 0) {
    throw new Error("Invalid clock tick rate");
  }

  const startTimeSec = startTime / ticksPerSecond;
  const systemUptime = await bootTime();
  const processUptime = systemUptime - startTimeSec;

  if (!Number.isFinite(processUptime) || processUptime < 0) {
    throw new Error("Invalid process uptime");
  }

  return processUptime;
}
