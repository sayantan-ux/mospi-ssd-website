import { cp, mkdir, rm } from "node:fs/promises";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const source = path.join(root, "exact-site");
const output = path.join(root, "out");

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });
await cp(source, output, { recursive: true });

const html = await readFile(path.join(output, "index.html"));
const hash = createHash("sha256").update(html).digest("hex");
console.log(`Built exact static prototype: out/index.html\nSHA-256: ${hash}`);
