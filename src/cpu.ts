import { readFile } from "node:fs/promises";

export function parseProcStat(text: string) {
  const nameEnd = text.lastIndexOf(")");
  if (nameEnd === -1) {
    throw new Error("Invalid process stat file");
  }

  const fields = text.slice(nameEnd + 1).trim().split(/\s+/);
  return {
    utime: Number(fields[11]),
    stime: Number(fields[12]),
    starttime: Number(fields[19]),
  };
}

export async function readProcTicks(pid: number): Promise<number> {
  const text = await readFile(`/proc/${pid}/stat`, "utf-8");
  const { utime, stime } = parseProcStat(text);
  return utime + stime;
}

export function parseTotalTicks(text: string): number {
  const cpuLine = text.split("\n").find((line) => line.startsWith("cpu "));
  if (!cpuLine) {
    throw new Error("CPU line not found in /proc/stat");
  }
  const cpuValues = cpuLine
    .slice(4)
    .trim()
    .split(/\s+/)
    .slice(0, 8)
    .map(Number);
  return cpuValues.reduce((sum, value) => sum + value, 0);
}

export async function readTotalTicks(): Promise<number> {
  const text = await readFile("/proc/stat", "utf-8");
  return parseTotalTicks(text);
}

export function cpuPercent(
  a: { proc: number; total: number },
  b: { proc: number; total: number },
): number {
  const procDiff = b.proc - a.proc;
  const totalDiff = b.total - a.total;

  if (totalDiff === 0) {
    return 0;
  }

  return (procDiff / totalDiff) * 100;
}

export function parseSystemUptime(text: string): number {
  const value = text.trim().split(/\s+/)[0];
  const bootSec = Number(value);
  if (!value || !Number.isFinite(bootSec) || bootSec < 0) {
    throw new Error("Invalid system uptime in /proc/uptime");
  }
  return bootSec;
}

export async function bootTime(): Promise<number> {
  const text = await readFile("/proc/uptime", "utf-8");
  return parseSystemUptime(text);
}
