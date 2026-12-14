/**
 * Generic, type-dispatching SIMD multiplication.
 *
 * @module
 */

import {
    f32_mul,
    f32_mul_array,
    f64_mul,
    f64_mul_array,
    i16_mul,
    i16_mul_array,
    i32_mul,
    i32_mul_array,
    i8_mul,
    i8_mul_array,
    u16_mul,
    u16_mul_array,
    u32_mul,
    u32_mul_array,
    u8_mul,
    u8_mul_array,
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

/** Input type → multiply implementations. */
const impls: SimdOpTable = new Map<Function, SimdImpls>([
    [Uint8Array, [u8_mul, u8_mul_array]],
    [Uint16Array, [u16_mul, u16_mul_array]],
    [Uint32Array, [u32_mul, u32_mul_array]],
    [Int8Array, [i8_mul, i8_mul_array]],
    [Int16Array, [i16_mul, i16_mul_array]],
    [Int32Array, [i32_mul, i32_mul_array]],
    [Float32Array, [f32_mul, f32_mul_array]],
    [Float64Array, [f64_mul, f64_mul_array]],
]);

/**
 * Multiplies every element of `input` by `value`, or multiplies two arrays
 * element-wise.
 *
 * Plain arrays, array-likes, and iterables are accepted for either operand and
 * coerced to a typed array first (`Float64Array` by default, or the type given
 * via `options.type`). The input array is **not** mutated; a new typed array is
 * returned.
 *
 * @example
 * ```ts
 * // Scalar broadcast — dispatched to `f32_mul`
 * mul(Float32Array.from([1, 2, 3]), 2);
 * // Float32Array [2, 4, 6]
 *
 * // Element-wise — dispatched to `u32_mul_array`
 * mul(Uint32Array.from([1, 2, 3]), Uint32Array.from([4, 5, 6]));
 * // Uint32Array [4, 10, 18]
 * ```
 *
 * @param input - Array to multiply. A supported typed array (returned type
 * matches), or an array-like/iterable of numbers (coerced via `options.type`,
 * defaulting to `Float64Array`).
 * @param value - Scalar every element is multiplied by, or an array of numbers
 * multiplied element-wise (coerced to `input`'s type; it must have the same
 * length as `input`).
 * @param options - Coercion options. `type` only applies when an operand is
 * not already a typed array.
 * @returns A new typed array with the same type as `input` (after coercion).
 * @throws {TypeError} If `input` is not a supported typed array and cannot be
 * coerced to one, or `value` is a typed array of a different type.
 * @throws {RangeError} If `value` is an array with a different length than
 * `input`.
 */
export function mul<T extends SimdTypedArray>(
    input: T,
    value: number | NumericInput,
    options?: SimdOptions,
): T;
export function mul(
    input: NumericInput,
    value: number | NumericInput,
    options?: SimdOptions,
): SimdTypedArray;
export function mul(
    input: NumericInput,
    value: number | NumericInput,
    options?: SimdOptions,
): SimdTypedArray {
    const arr = coerce(input, options?.type);
    const [scalar, binary] = resolveImpls(impls, "mul", arr);

    if (typeof value === "number") {
        return scalar(arr, value);
    }

    const operand = coerceOperand("mul", arr, value);
    assertSameLength("mul", arr, operand);
    return binary(arr, operand);
}
