/**
 * Generic, type-dispatching SIMD division.
 *
 * @module
 */

import {
    f32_div,
    f32_div_array,
    f64_div,
    f64_div_array,
    i16_div,
    i16_div_array,
    i32_div,
    i32_div_array,
    i8_div,
    i8_div_array,
    u16_div,
    u16_div_array,
    u32_div,
    u32_div_array,
    u8_div,
    u8_div_array,
} from "../build/js_simd.js";
import { coerce, coerceOperand } from "./coerce.js";
import {
    assertSameLength,
    resolveImpls,
    type NumericInput,
    type SimdImpls,
    type SimdOpTable,
    type SimdOptions,
    type SimdTypedArray,
} from "./dispatch.js";

/** Input type → divide implementations. */
const impls: SimdOpTable = new Map<Function, SimdImpls>([
    [Uint8Array, [u8_div, u8_div_array]],
    [Uint16Array, [u16_div, u16_div_array]],
    [Uint32Array, [u32_div, u32_div_array]],
    [Int8Array, [i8_div, i8_div_array]],
    [Int16Array, [i16_div, i16_div_array]],
    [Int32Array, [i32_div, i32_div_array]],
    [Float32Array, [f32_div, f32_div_array]],
    [Float64Array, [f64_div, f64_div_array]],
]);

/**
 * Divides every element of `input` by `value`, or divides two arrays
 * element-wise.
 *
 * Plain arrays, array-likes, and iterables are accepted for either operand and
 * coerced to a typed array first (`Float64Array` by default, or the type given
 * via `options.type`). The input array is **not** mutated; a new typed array is
 * returned.
 *
 * @example
 * ```ts
 * // Scalar broadcast — dispatched to `f64_div`
 * div(Float64Array.from([10, 20, 30]), 2);
 * // Float64Array [5, 10, 15]
 *
 * // Element-wise — dispatched to `i32_div_array`
 * div(Int32Array.from([10, 20, 30]), Int32Array.from([2, 4, 5]));
 * // Int32Array [5, 5, 6]
 * ```
 *
 * @param input - Array to divide. A supported typed array (returned type
 * matches), or an array-like/iterable of numbers (coerced via `options.type`,
 * defaulting to `Float64Array`).
 * @param value - Scalar every element is divided by, or an array of numbers
 * divided element-wise (coerced to `input`'s type; it must have the same
 * length as `input`).
 * @param options - Coercion options. `type` only applies when an operand is
 * not already a typed array.
 * @returns A new typed array with the same type as `input` (after coercion).
 * @throws {TypeError} If `input` is not a supported typed array and cannot be
 * coerced to one, or `value` is a typed array of a different type.
 * @throws {RangeError} If `value` is an array with a different length than
 * `input`.
 * @throws {Error} Dividing integer arrays by zero traps in WebAssembly.
 */
export function div<T extends SimdTypedArray>(
    input: T,
    value: number | NumericInput,
    options?: SimdOptions,
): T;
export function div(
    input: NumericInput,
    value: number | NumericInput,
    options?: SimdOptions,
): SimdTypedArray;
export function div(
    input: NumericInput,
    value: number | NumericInput,
    options?: SimdOptions,
): SimdTypedArray {
    const arr = coerce(input, options?.type);
    const [scalar, binary] = resolveImpls(impls, "div", arr);

    if (typeof value === "number") {
        return scalar(arr, value);
    }

    const operand = coerceOperand("div", arr, value);
    assertSameLength("div", arr, operand);
    return binary(arr, operand);
}
