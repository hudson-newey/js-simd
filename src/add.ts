/**
 * Generic, type-dispatching SIMD addition.
 *
 * @module
 */

import {
    f32_add,
    f32_add_array,
    f64_add,
    f64_add_array,
    i16_add,
    i16_add_array,
    i32_add,
    i32_add_array,
    i8_add,
    i8_add_array,
    u16_add,
    u16_add_array,
    u32_add,
    u32_add_array,
    u8_add,
    u8_add_array,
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

/** Input type → add implementations. */
const impls: SimdOpTable = new Map<Function, SimdImpls>([
    [Uint8Array, [u8_add, u8_add_array]],
    [Uint16Array, [u16_add, u16_add_array]],
    [Uint32Array, [u32_add, u32_add_array]],
    [Int8Array, [i8_add, i8_add_array]],
    [Int16Array, [i16_add, i16_add_array]],
    [Int32Array, [i32_add, i32_add_array]],
    [Float32Array, [f32_add, f32_add_array]],
    [Float64Array, [f64_add, f64_add_array]],
]);

/**
 * Adds `value` to every element of `input`, or adds two arrays element-wise.
 *
 * Plain arrays, array-likes, and iterables are accepted for either operand and
 * coerced to a typed array first (`Float64Array` by default, or the type given
 * via `options.type`). The input array is **not** mutated; a new typed array is
 * returned.
 *
 * @example
 * ```ts
 * // Scalar broadcast — dispatched to `u32_add`
 * add(Uint32Array.from([1, 2, 3, 4]), 42);
 * // Uint32Array [43, 44, 45, 46]
 *
 * // Plain arrays — coerced to `Float64Array`, dispatched to `f64_add_array`
 * add([1, 2, 3], [10, 20, 30]);
 * // Float64Array [11, 22, 33]
 *
 * // Element-wise, same types — dispatched to `i32_add_array`
 * add(Int32Array.from([1, 2, 3]), Int32Array.from([10, 20, 30]));
 * // Int32Array [11, 22, 33]
 * ```
 *
 * @param input - Array to add to. A supported typed array (returned type
 * matches), or an array-like/iterable of numbers (coerced via `options.type`,
 * defaulting to `Float64Array`).
 * @param value - Scalar added to every element, or an array of numbers added
 * element-wise (coerced to `input`'s type; it must have the same length as
 * `input`).
 * @param options - Coercion options. `type` only applies when an operand is
 * not already a typed array.
 * @returns A new typed array with the same type as `input` (after coercion).
 * @throws {TypeError} If `input` is not a supported typed array and cannot be
 * coerced to one, or `value` is a typed array of a different type.
 * @throws {RangeError} If `value` is an array with a different length than
 * `input`.
 */
export function add<T extends SimdTypedArray>(
    input: T,
    value: number | NumericInput,
    options?: SimdOptions,
): T;
export function add(
    input: NumericInput,
    value: number | NumericInput,
    options?: SimdOptions,
): SimdTypedArray;
export function add(
    input: NumericInput,
    value: number | NumericInput,
    options?: SimdOptions,
): SimdTypedArray {
    const arr = coerce(input, options?.type);
    const [scalar, binary] = resolveImpls(impls, "add", arr);

    if (typeof value === "number") {
        return scalar(arr, value);
    }

    const operand = coerceOperand("add", arr, value);
    assertSameLength("add", arr, operand);
    return binary(arr, operand);
}
