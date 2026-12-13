/**
 * Post-wasm-pack patch: make the generated glue auto-initialize on import.
 *
 * wasm-pack (`--target web`) emits glue where every exported function reads a
 * module-level `wasm` binding that is only assigned by `__wbg_init()` /
 * `initSync()`, forcing consumers to `await initWasm()` before anything works.
 *
 * This script appends a top-level `await __wbg_init()` to `build/js_simd.js`
 * so that importing *any* named export fully initializes the WASM module
 * (top-level await blocks module evaluation, so callers never see an
 * uninitialized module). It is idempotent, so it is safe to run on every
 * `wasm-pack` build.
 *
 * It also adds `js_simd.js` to the generated `build/package.json`
 * `sideEffects` list — wasm-pack marks the glue side-effect-free, which would
 * otherwise let bundlers tree-shake the auto-init away.
 */
import { readFileSync, writeFileSync } from "node:fs";

const GLUE_PATH = "./build/js_simd.js";
const GLUE_PATCH = `
// ── auto-initialization (injected by scripts/patch-autoinit.mjs) ────────────
// Initialize the WASM module as soon as this module is imported, so consumers
// never need to call \`initWasm()\` themselves. Top-level await blocks module
// evaluation, guaranteeing every exported function is safe to call immediately.
//
// Skipped under Node, where \`fetch()\` cannot resolve the \`file:\` URL derived
// from \`import.meta.url\`; Node consumers should call \`initWasm()\` /
// \`initSync()\` explicitly (e.g. with the bytes of \`js_simd_bg.wasm\`).
// \`initWasm()\` remains exported everywhere for custom wasm sources.
if (typeof process === "undefined" || !process.versions?.node) {
    await __wbg_init();
}
`;

const glue = readFileSync(GLUE_PATH, "utf8");
if (glue.includes("scripts/patch-autoinit.mjs")) {
    console.log("[autoinit] build/js_simd.js already patched");
} else {
    writeFileSync(GLUE_PATH, glue + GLUE_PATCH);
    console.log("[autoinit] ✓ appended top-level await init to build/js_simd.js");
}

const PKG_PATH = "./build/package.json";
const SIDE_EFFECTS = ["./js_simd.js", "./snippets/*"];
const pkg = JSON.parse(readFileSync(PKG_PATH, "utf8"));
if (JSON.stringify(pkg.sideEffects) !== JSON.stringify(SIDE_EFFECTS)) {
    pkg.sideEffects = SIDE_EFFECTS;
    writeFileSync(PKG_PATH, JSON.stringify(pkg, null, 4) + "\n");
    console.log("[autoinit] ✓ marked build/js_simd.js as side-effectful");
}
