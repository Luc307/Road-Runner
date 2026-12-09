import assert from "node:assert/strict";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { unzipSync, zipSync } from "fflate";

const dist = new URL("../release/crazygames/", import.meta.url);
const release = new URL("../release/", import.meta.url);
const files = Object.fromEntries(
  await Promise.all(
    (await readdir(dist, { recursive: true, withFileTypes: true }))
      .filter((entry) => entry.isFile())
      .map(async (entry) => {
        const path = join(entry.parentPath, entry.name);
        return [relative(fileURLToPath(dist), path).split(sep).join("/"), await readFile(path)];
      }),
  ),
);

assert.ok(files["index.html"]?.length, "The portal archive needs index.html at its root.");

const archive = zipSync(files, { level: 6 });
const extracted = unzipSync(archive);
for (const [name, content] of Object.entries(files)) {
  assert.deepEqual(Buffer.from(extracted[name]), content, `Invalid archive entry: ${name}`);
}

await mkdir(release, { recursive: true });
await writeFile(new URL("browser-build.zip", release), archive);
console.log(`release/browser-build.zip (${(archive.length / 1024).toFixed(0)} KiB)`);
