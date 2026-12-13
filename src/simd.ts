/**
 * High-level, type-dispatching SIMD operations.
 *
 * Unlike the low-level exports (`i32_add` and friends), these functions inspect
 * the runtime type of the array you pass in and dispatch to the matching
 * type-specialized WASM implementation, so there is no need to pick the right
 * function by hand. TypeScript infers the array type from `input` and enforces
 * that a second array operand has the same type.
 *
 * @example
 * ```ts
 * import { addSimd } from "@hudson-newey/js-simd";
 *
 * addSimd(Uint32Array.from([1, 2, 3, 4]), 42); // Uint32Array [43, 44, 45, 46]
 * addSimd(Int32Array.from([1, 2]), Int32Array.from([10, 20])); // Int32Array [11, 22]
 * ```
 *
 * @module
 */

export { addSimd } from "./add.js";
export { subSimd } from "./sub.js";
export { mulSimd } from "./mul.js";
export { divSimd } from "./div.js";
export { modSimd } from "./mod.js";
export { type SimdTypedArray } from "./dispatch.js";
