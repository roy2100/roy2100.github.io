#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(fileURLToPath(import.meta.url));
const viteBin = path.join(root, "node_modules", ".bin", "vite");

execFileSync(viteBin, ["build"], { cwd: root, stdio: "inherit" });
