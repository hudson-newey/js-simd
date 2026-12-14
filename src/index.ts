/**
 * WASM SIMD — scalar arithmetic over JavaScript arrays.
 *
 * Each high-level function applies a `value` to every element of the input
 * using Rust's portable SIMD (128-bit vectors) compiled to WebAssembly. The
 * input is **not** mutated; a new typed array is returned.
 *
 * Plain arrays, array-likes, and iterables are accepted anywhere a typed array
 * is. Non-typed-array inputs are coerced to `Float64Array` (lossless for
 * JavaScript numbers), or to the constructor supplied via `options.type`.
 *
 * **SIMD lane widths (128-bit registers):**
 * | Type group | JS Array      | SIMD lanes |
 * |------------|---------------|-----------|
 * | `u8`/`i8`  | `(U)Int8Array`  | 16        |
 * | `u16`/`i16`| `(U)Int16Array` | 8         |
 * | `u32`/`i32`/`f32` | `(U)Int32Array`, `Float32Array` | 4 |
 * | `f64`      | `Float64Array`  | 2         |
 *
 * @example
 * ```ts
 * import { add, sub } from "@hudson-newey/js-simd";
 *
 * add([1, 2, 3, 4], 42);          // Float64Array [43, 44, 45, 46]
 * add([1, 2, 3, 4], [10, 20, 30, 40]); // Float64Array [11, 22, 33, 44]
 * sub([10, 20], [1, 2]);          // Float64Array [9, 18]
 *
 * // Typed arrays keep their type and skip coercion entirely
 * add(Int32Array.from([1, 2, 3, 4]), 42); // Int32Array [43, 44, 45, 46]
 * ```
 *
 * @module
 */

// ── u8 — Uint8Array (16-lane SIMD) ───────────────────────────────────────────

/** Adds `value` to every element. @group u8 — Uint8Array */
export { u8_add } from "../build/js_simd.js";
/** Subtracts `value` from every element. @group u8 — Uint8Array */
export { u8_sub } from "../build/js_simd.js";
/** Multiplies every element by `value`. @group u8 — Uint8Array */
export { u8_mul } from "../build/js_simd.js";
/** Divides every element by `value`. @group u8 — Uint8Array */
export { u8_div } from "../build/js_simd.js";
/** Remainder of every element divided by `value`. @group u8 — Uint8Array */
export { u8_mod } from "../build/js_simd.js";

// ── u16 — Uint16Array (8-lane SIMD) ──────────────────────────────────────────

/** Adds `value` to every element. @group u16 — Uint16Array */
export { u16_add } from "../build/js_simd.js";
/** Subtracts `value` from every element. @group u16 — Uint16Array */
export { u16_sub } from "../build/js_simd.js";
/** Multiplies every element by `value`. @group u16 — Uint16Array */
export { u16_mul } from "../build/js_simd.js";
/** Divides every element by `value`. @group u16 — Uint16Array */
export { u16_div } from "../build/js_simd.js";
/** Remainder of every element divided by `value`. @group u16 — Uint16Array */
export { u16_mod } from "../build/js_simd.js";

// ── u32 — Uint32Array (4-lane SIMD) ──────────────────────────────────────────

/** Adds `value` to every element. @group u32 — Uint32Array */
export { u32_add } from "../build/js_simd.js";
/** Subtracts `value` from every element. @group u32 — Uint32Array */
export { u32_sub } from "../build/js_simd.js";
/** Multiplies every element by `value`. @group u32 — Uint32Array */
export { u32_mul } from "../build/js_simd.js";
/** Divides every element by `value`. @group u32 — Uint32Array */
export { u32_div } from "../build/js_simd.js";
/** Remainder of every element divided by `value`. @group u32 — Uint32Array */
export { u32_mod } from "../build/js_simd.js";

// ── i8 — Int8Array (16-lane SIMD) ────────────────────────────────────────────

/** Adds `value` to every element. @group i8 — Int8Array */
export { i8_add } from "../build/js_simd.js";
/** Subtracts `value` from every element. @group i8 — Int8Array */
export { i8_sub } from "../build/js_simd.js";
/** Multiplies every element by `value`. @group i8 — Int8Array */
export { i8_mul } from "../build/js_simd.js";
/** Divides every element by `value`. @group i8 — Int8Array */
export { i8_div } from "../build/js_simd.js";
/** Remainder of every element divided by `value`. @group i8 — Int8Array */
export { i8_mod } from "../build/js_simd.js";

// ── i16 — Int16Array (8-lane SIMD) ───────────────────────────────────────────

/** Adds `value` to every element. @group i16 — Int16Array */
export { i16_add } from "../build/js_simd.js";
/** Subtracts `value` from every element. @group i16 — Int16Array */
export { i16_sub } from "../build/js_simd.js";
/** Multiplies every element by `value`. @group i16 — Int16Array */
export { i16_mul } from "../build/js_simd.js";
/** Divides every element by `value`. @group i16 — Int16Array */
export { i16_div } from "../build/js_simd.js";
/** Remainder of every element divided by `value`. @group i16 — Int16Array */
export { i16_mod } from "../build/js_simd.js";

// ── i32 — Int32Array (4-lane SIMD) ───────────────────────────────────────────

/** Adds `value` to every element. @group i32 — Int32Array */
export { i32_add } from "../build/js_simd.js";
/** Subtracts `value` from every element. @group i32 — Int32Array */
export { i32_sub } from "../build/js_simd.js";
/** Multiplies every element by `value`. @group i32 — Int32Array */
export { i32_mul } from "../build/js_simd.js";
/** Divides every element by `value`. @group i32 — Int32Array */
export { i32_div } from "../build/js_simd.js";
/** Remainder of every element divided by `value`. @group i32 — Int32Array */
export { i32_mod } from "../build/js_simd.js";

// ── f32 — Float32Array (4-lane SIMD) ─────────────────────────────────────────

/** Adds `value` to every element. @group f32 — Float32Array */
export { f32_add } from "../build/js_simd.js";
/** Subtracts `value` from every element. @group f32 — Float32Array */
export { f32_sub } from "../build/js_simd.js";
/** Multiplies every element by `value`. @group f32 — Float32Array */
export { f32_mul } from "../build/js_simd.js";
/** Divides every element by `value`. @group f32 — Float32Array */
export { f32_div } from "../build/js_simd.js";
/** IEEE 754 remainder of every element divided by `value`. @group f32 — Float32Array */
export { f32_mod } from "../build/js_simd.js";

// ── f64 — Float64Array (2-lane SIMD) ─────────────────────────────────────────

/** Adds `value` to every element. @group f64 — Float64Array */
export { f64_add } from "../build/js_simd.js";
/** Subtracts `value` from every element. @group f64 — Float64Array */
export { f64_sub } from "../build/js_simd.js";
/** Multiplies every element by `value`. @group f64 — Float64Array */
export { f64_mul } from "../build/js_simd.js";
/** Divides every element by `value`. @group f64 — Float64Array */
export { f64_div } from "../build/js_simd.js";
/** IEEE 754 remainder of every element divided by `value`. @group f64 — Float64Array */
export { f64_mod } from "../build/js_simd.js";

// ── High-level generic API ───────────────────────────────────────────────────

/**
 * Type-dispatching operations that infer the low-level implementation from the
 * arrays passed in, accepting plain arrays, array-likes, and iterables.
 */
export { add } from "./add.js";
export { div } from "./div.js";
export { mod } from "./mod.js";
export { mul } from "./mul.js";
export { sub } from "./sub.js";

// ── Shared types and utilities ───────────────────────────────────────────────

export { DEFAULT_TYPE, coerce, isTypedArray } from "./coerce.js";
export {
    assertSameArrayType,
    assertSameLength,
    resolveImpls,
    type NumericInput,
    type ScalarImpl,
    type BinaryImpl,
    type SimdOptions,
    type SimdTypedArray,
    type TypedArrayConstructor,
} from "./dispatch.js";
