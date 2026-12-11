// SPDX-FileCopyrightText: 2025 2025 INDUSTRIA DE DISEÑO TEXTIL S.A. (INDITEX S.A.)
//
// SPDX-License-Identifier: Apache-2.0

// Tests an unreleased `@inditextech/*` build from a local Verdaccio.
//   npm run weave:snapshot -- <version>   switch to the snapshot
//   npm run weave:snapshot:reset          back to the released versions
// `.npmrc` is never edited: the registries go through CLI flags.

import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PACKAGE_JSON = path.join(root, "package.json");
const LOCKFILE = path.join(root, "package-lock.json");
const VERDACCIO = "http://localhost:4873/";
const PUBLIC_REGISTRY = "https://registry.npmjs.org/";
const SCOPE = "@inditextech/";
const SDK = "@inditextech/weave-sdk";
const DEP_FIELDS = [
  "dependencies",
  "devDependencies",
  "peerDependencies",
  "optionalDependencies",
] as const;

const fail = (message: string): never => {
  console.error(`weave-snapshot: ${message}`);
  process.exit(1);
};

const run = (
  command: string,
  args: string[],
  capture = false,
  env: NodeJS.ProcessEnv = process.env,
) =>
  spawnSync(command, args, {
    cwd: root,
    env,
    encoding: "utf8",
    stdio: capture ? ["ignore", "pipe", "inherit"] : "inherit",
  });

const snapshotEnv = {
  ...process.env,
  ["npm_config_@inditextech:registry"]: VERDACCIO,
};

const assertClean = () => {
  const result = run(
    "git",
    ["status", "--porcelain", "--", PACKAGE_JSON, LOCKFILE],
    true,
  );
  if (result.status !== 0) fail("could not read the git status");
  if (result.stdout.trim() !== "") {
    fail(
      "package.json or package-lock.json has uncommitted changes. Commit or stash them first.",
    );
  }
};

const assertVerdaccio = async () => {
  try {
    const response = await fetch(`${VERDACCIO}-/ping`);
    if (!response.ok) throw new Error(String(response.status));
  } catch {
    fail(
      `Verdaccio does not answer at ${VERDACCIO}. Try: docker start verdaccio`,
    );
  }
};

const apply = async (version: string | undefined) => {
  if (!version || !/^\d+\.\d+\.\d+[-.\w]*$/.test(version)) {
    fail(
      "usage: npm run weave:snapshot -- <version> (e.g. 5.14.0-SNAPSHOT.1796980110)",
    );
  }
  assertClean();
  await assertVerdaccio();

  const manifest = JSON.parse(readFileSync(PACKAGE_JSON, "utf8"));
  let changed = 0;
  for (const field of DEP_FIELDS) {
    for (const name of Object.keys(manifest[field] ?? {})) {
      if (name.startsWith(SCOPE)) {
        manifest[field][name] = version;
        changed++;
      }
    }
  }
  if (changed === 0) fail(`no ${SCOPE}* dependency found in package.json`);
  writeFileSync(PACKAGE_JSON, `${JSON.stringify(manifest, null, 2)}\n`);

  const undo = "Run `npm run weave:snapshot:reset` to restore the files.";
  const install = run(
    "npm",
    ["install", "--force", `--registry=${PUBLIC_REGISTRY}`],
    false,
    snapshotEnv,
  );
  if (install.status !== 0) fail(`npm install failed. ${undo}`);

  const list = run("npm", ["ls", SDK, "--all", "--json"], true, snapshotEnv);
  const versions = new Set<string>();
  const collect = (node: {
    version?: string;
    dependencies?: Record<string, typeof node>;
  }) => {
    for (const [name, child] of Object.entries(node.dependencies ?? {})) {
      if (name === SDK && child.version) versions.add(child.version);
      collect(child);
    }
  };
  try {
    collect(JSON.parse(list.stdout));
  } catch {
    fail(`could not read the output of npm ls. ${undo}`);
  }
  if (versions.size !== 1) {
    fail(
      `${SDK} resolves to ${versions.size} versions (${[...versions].join(", ") || "none"}). ${undo}`,
    );
  }
  console.log(`weave-snapshot: ${SDK}@${[...versions][0]} (single version).`);
  console.log(`weave-snapshot: ${undo}`);
};

const reset = () => {
  const checkout = run("git", ["checkout", "--", PACKAGE_JSON, LOCKFILE]);
  if (checkout.status !== 0) fail("git checkout failed");
  const install = run("npm", [
    "ci",
    "--force",
    `--registry=${PUBLIC_REGISTRY}`,
  ]);
  if (install.status !== 0) fail("npm ci failed");
  console.log("weave-snapshot: package.json and package-lock.json restored.");
};

const guard = () => {
  if (readFileSync(LOCKFILE, "utf8").includes("localhost:4873")) {
    fail(
      "package-lock.json points to localhost:4873. Run `npm run weave:snapshot:reset` before committing.",
    );
  }
};

const [command, argument] = process.argv.slice(2);
if (command === "apply") await apply(argument);
else if (command === "reset") reset();
else if (command === "guard") guard();
else fail("usage: weave-snapshot.ts apply <version> | reset | guard");
