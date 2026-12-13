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
import {
    assertSameArrayType,
    resolveImpls,
    type SimdImpls,
    type SimdOpTable,
    type SimdTypedArray,
} from "./dispatch.js";

/** `Uint8Array | Uint16Array | Uint32Array | Int8Array | Int16Array | Int32Array | Float32Array | Float64Array` → add implementations. */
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
 * The input array is **not** mutated; a new typed array of the same type is returned.
 *
 * @example
 * ```ts
 * // Scalar broadcast — dispatched to `u32_add`
 * addSimd(Uint32Array.from([1, 2, 3, 4]), 42);
 * // Uint32Array [43, 44, 45, 46]
 *
 * // Element-wise — dispatched to `i32_add_array`
 * addSimd(Int32Array.from([1, 2, 3]), Int32Array.from([10, 20, 30]));
 * // Int32Array [11, 22, 33]
 * ```
 *
 * @param input - Array to add to.
 * @param value - Scalar added to every element, or an array of the same type
 * added element-wise (it must have the same length as `input`).
 * @returns A new typed array of the same type as `input`.
 * @throws {TypeError} If `input` is not a supported typed array, or `value` is
 * an array of a different type.
 * @throws If `value` is an array with a different length than `input`.
 */
export function addSimd<T extends SimdTypedArray>(input: T, value: number | T): T {
    const [scalar, binary] = resolveImpls(impls, "add", input);

    if (typeof value === "number") {
        return scalar(input, value) as T;
    }

    assertSameArrayType("add", input, value);
    return binary(input, value) as T;
}
