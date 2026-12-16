import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";

const { outputFiles } = await build({
  entryPoints: [fileURLToPath(new URL("./drill-check.ts", import.meta.url))],
  bundle: true,
  platform: "node",
  write: false,
  format: "cjs",
});
const result = spawnSync(process.execPath, ["--input-type=commonjs"], {
  input: outputFiles[0].contents,
  stdio: ["pipe", "inherit", "inherit"],
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
