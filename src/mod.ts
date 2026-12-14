/**
 * Generic, type-dispatching SIMD remainder.
 *
 * @module
 */

import {
    f32_mod,
    f32_mod_array,
    f64_mod,
    f64_mod_array,
    i16_mod,
    i16_mod_array,
    i32_mod,
    i32_mod_array,
    i8_mod,
    i8_mod_array,
    u16_mod,
    u16_mod_array,
    u32_mod,
    u32_mod_array,
    u8_mod,
    u8_mod_array,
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

/** Input type → remainder implementations. */
const impls: SimdOpTable = new Map<Function, SimdImpls>([
    [Uint8Array, [u8_mod, u8_mod_array]],
    [Uint16Array, [u16_mod, u16_mod_array]],
    [Uint32Array, [u32_mod, u32_mod_array]],
    [Int8Array, [i8_mod, i8_mod_array]],
    [Int16Array, [i16_mod, i16_mod_array]],
    [Int32Array, [i32_mod, i32_mod_array]],
    [Float32Array, [f32_mod, f32_mod_array]],
    [Float64Array, [f64_mod, f64_mod_array]],
]);

/**
 * Takes the remainder of every element of `input` divided by `value`, or of
 * two arrays element-wise.
 *
 * Plain arrays, array-likes, and iterables are accepted for either operand and
 * coerced to a typed array first (`Float64Array` by default, or the type given
 * via `options.type`). The input array is **not** mutated; a new typed array is
 * returned. For `Float32Array`/`Float64Array` this is the IEEE 754 remainder.
 *
 * @example
 * ```ts
 * // Scalar broadcast — dispatched to `i32_mod`
 * mod(Int32Array.from([10, 20, 30]), 7);
 * // Int32Array [3, 6, 2]
 *
 * // Element-wise — dispatched to `u8_mod_array`
 * mod(Uint8Array.from([10, 20, 30]), Uint8Array.from([3, 6, 7]));
 * // Uint8Array [1, 2, 2]
 * ```
 *
 * @param input - Array whose elements are divided. A supported typed array
 * (returned type matches), or an array-like/iterable of numbers (coerced via
 * `options.type`, defaulting to `Float64Array`).
 * @param value - Scalar divisor for every element, or an array of numbers
 * dividing element-wise (coerced to `input`'s type; it must have the same
 * length as `input`).
 * @param options - Coercion options. `type` only applies when an operand is
 * not already a typed array.
 * @returns A new typed array with the same type as `input` (after coercion).
 * @throws {TypeError} If `input` is not a supported typed array and cannot be
 * coerced to one, or `value` is a typed array of a different type.
 * @throws {RangeError} If `value` is an array with a different length than
 * `input`.
 * @throws {Error} Taking the remainder of integer arrays by zero traps in
 * WebAssembly.
 */
export function mod<T extends SimdTypedArray>(
    input: T,
    value: number | NumericInput,
    options?: SimdOptions,
): T;
export function mod(
    input: NumericInput,
    value: number | NumericInput,
    options?: SimdOptions,
): SimdTypedArray;
export function mod(
    input: NumericInput,
    value: number | NumericInput,
    options?: SimdOptions,
): SimdTypedArray {
    const arr = coerce(input, options?.type);
    const [scalar, binary] = resolveImpls(impls, "mod", arr);

    if (typeof value === "number") {
        return scalar(arr, value);
    }

    const operand = coerceOperand("mod", arr, value);
    assertSameLength("mod", arr, operand);
    return binary(arr, operand);
}
