/**
 * Zero-dependency GitHub Pages deployer: publishes ./dist directly to the gh-pages branch.
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";

const repoDir = process.cwd();
const distDir = path.resolve(repoDir, "dist");
if (!fs.existsSync(path.join(distDir, "index.html"))) {
  console.error("dist/index.html missing. Run npm run build first.");
  process.exit(1);
}

const remoteUrl = execFileSync("git", ["remote", "get-url", "origin"], {
  cwd: repoDir,
  encoding: "utf-8",
}).trim();

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "numera-gh-pages-"));
try {
  fs.cpSync(distDir, tmpDir, { recursive: true });
  execFileSync("git", ["init", "-b", "gh-pages"], { cwd: tmpDir, stdio: "inherit" });
  execFileSync("git", ["add", "-A"], { cwd: tmpDir, stdio: "inherit" });
  execFileSync("git", ["commit", "-m", "deploy: publish NumeraAI 246 static SEO pages"], {
    cwd: tmpDir,
    stdio: "inherit",
  });
  execFileSync("git", ["remote", "add", "origin", remoteUrl], { cwd: tmpDir, stdio: "inherit" });
  execFileSync("git", ["push", "-f", "origin", "gh-pages"], { cwd: tmpDir, stdio: "inherit" });
  console.log("🚀 Deployed ./dist to gh-pages branch!");
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}
