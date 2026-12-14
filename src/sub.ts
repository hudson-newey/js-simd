/**
 * Generic, type-dispatching SIMD subtraction.
 *
 * @module
 */

import {
    f32_sub,
    f32_sub_array,
    f64_sub,
    f64_sub_array,
    i16_sub,
    i16_sub_array,
    i32_sub,
    i32_sub_array,
    i8_sub,
    i8_sub_array,
    u16_sub,
    u16_sub_array,
    u32_sub,
    u32_sub_array,
    u8_sub,
    u8_sub_array,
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

/** Input type → subtract implementations. */
const impls: SimdOpTable = new Map<Function, SimdImpls>([
    [Uint8Array, [u8_sub, u8_sub_array]],
    [Uint16Array, [u16_sub, u16_sub_array]],
    [Uint32Array, [u32_sub, u32_sub_array]],
    [Int8Array, [i8_sub, i8_sub_array]],
    [Int16Array, [i16_sub, i16_sub_array]],
    [Int32Array, [i32_sub, i32_sub_array]],
    [Float32Array, [f32_sub, f32_sub_array]],
    [Float64Array, [f64_sub, f64_sub_array]],
]);

/**
 * Subtracts `value` from every element of `input`, or subtracts two arrays
 * element-wise.
 *
 * Plain arrays, array-likes, and iterables are accepted for either operand and
 * coerced to a typed array first (`Float64Array` by default, or the type given
 * via `options.type`). The input array is **not** mutated; a new typed array is
 * returned.
 *
 * @example
 * ```ts
 * // Scalar broadcast — dispatched to `i32_sub`
 * sub(Int32Array.from([1, 2, 3, 4]), 42);
 * // Int32Array [-41, -40, -39, -38]
 *
 * // Element-wise — dispatched to `u8_sub_array`
 * sub(Uint8Array.from([10, 20, 30]), Uint8Array.from([1, 2, 3]));
 * // Uint8Array [9, 18, 27]
 * ```
 *
 * @param input - Array to subtract from. A supported typed array (returned
 * type matches), or an array-like/iterable of numbers (coerced via
 * `options.type`, defaulting to `Float64Array`).
 * @param value - Scalar subtracted from every element, or an array of numbers
 * subtracted element-wise (coerced to `input`'s type; it must have the same
 * length as `input`).
 * @param options - Coercion options. `type` only applies when an operand is
 * not already a typed array.
 * @returns A new typed array with the same type as `input` (after coercion).
 * @throws {TypeError} If `input` is not a supported typed array and cannot be
 * coerced to one, or `value` is a typed array of a different type.
 * @throws {RangeError} If `value` is an array with a different length than
 * `input`.
 */
export function sub<T extends SimdTypedArray>(
    input: T,
    value: number | NumericInput,
    options?: SimdOptions,
): T;
export function sub(
    input: NumericInput,
    value: number | NumericInput,
    options?: SimdOptions,
): SimdTypedArray;
export function sub(
    input: NumericInput,
    value: number | NumericInput,
    options?: SimdOptions,
): SimdTypedArray {
    const arr = coerce(input, options?.type);
    const [scalar, binary] = resolveImpls(impls, "sub", arr);

    if (typeof value === "number") {
        return scalar(arr, value);
    }

    const operand = coerceOperand("sub", arr, value);
    assertSameLength("sub", arr, operand);
    return binary(arr, operand);
}
