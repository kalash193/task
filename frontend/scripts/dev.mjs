import { spawn } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scriptsDir = path.dirname(fileURLToPath(import.meta.url));
const frontendDir = path.resolve(scriptsDir, "..");
const repoRoot = path.resolve(frontendDir, "..");

function isPortOpen(port, host = "127.0.0.1") {
  return new Promise((resolve) => {
    const socket = net.createConnection({ port, host });
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("error", () => {
      socket.destroy();
      resolve(false);
    });
  });
}

function findPython() {
  const candidates = [
    path.join(repoRoot, ".venv", "Scripts", "python.exe"),
    path.join(repoRoot, ".venv", "bin", "python"),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  return process.platform === "win32" ? "python" : "python3";
}

async function waitForPort(port, timeoutMs = 10000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (await isPortOpen(port)) {
      return true;
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  return false;
}

let backendProcess = null;

if (!(await isPortOpen(8000))) {
  const pythonExe = findPython();
  console.log("[dev] Starting FastAPI backend on http://127.0.0.1:8000...");
  backendProcess = spawn(
    pythonExe,
    [
      "-m",
      "uvicorn",
      "main:app",
      "--app-dir",
      path.join(repoRoot, "backend"),
      "--host",
      "127.0.0.1",
      "--port",
      "8000",
    ],
    { cwd: repoRoot, stdio: "inherit" },
  );

  backendProcess.once("error", (err) => {
    console.error(`[dev] Failed to start FastAPI backend: ${err.message}`);
  });

  const ready = await waitForPort(8000);
  if (!ready) {
    console.warn("[dev] Backend did not bind to port 8000 within 10s; Vite proxy may retry.");
  }
} else {
  console.log("[dev] FastAPI backend already running on http://127.0.0.1:8000");
}

const viteBin = path.join(frontendDir, "node_modules", "vite", "bin", "vite.js");
const viteProcess = spawn(process.execPath, [viteBin, ...process.argv.slice(2)], {
  cwd: frontendDir,
  stdio: "inherit",
});

function cleanup(exitCode = 0) {
  if (backendProcess && !backendProcess.killed) {
    backendProcess.kill();
  }
  if (!viteProcess.killed) {
    viteProcess.kill();
  }
  process.exit(exitCode);
}

process.on("SIGINT", () => cleanup(0));
process.on("SIGTERM", () => cleanup(0));
viteProcess.on("exit", (code) => {
  if (backendProcess && !backendProcess.killed) {
    backendProcess.kill();
  }
  process.exit(code ?? 0);
});
