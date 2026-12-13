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
import {
    assertSameArrayType,
    resolveImpls,
    type SimdImpls,
    type SimdOpTable,
    type SimdTypedArray,
} from "./dispatch.js";

/** `Uint8Array | Uint16Array | Uint32Array | Int8Array | Int16Array | Int32Array | Float32Array | Float64Array` → divide implementations. */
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
 * Divides every element of `input` by `value`, or divides two arrays element-wise.
 *
 * The input array is **not** mutated; a new typed array of the same type is returned.
 *
 * @example
 * ```ts
 * // Scalar broadcast — dispatched to `f64_div`
 * divSimd(Float64Array.from([10, 20, 30]), 2);
 * // Float64Array [5, 10, 15]
 *
 * // Element-wise — dispatched to `i32_div_array`
 * divSimd(Int32Array.from([10, 20, 30]), Int32Array.from([2, 4, 5]));
 * // Int32Array [5, 5, 6]
 * ```
 *
 * @param input - Array to divide.
 * @param value - Scalar every element is divided by, or an array of the same
 * type divided element-wise (it must have the same length as `input`).
 * @returns A new typed array of the same type as `input`.
 * @throws {TypeError} If `input` is not a supported typed array, or `value` is
 * an array of a different type.
 * @throws If `value` is an array with a different length than `input`.
 * @throws {Error} Dividing integer arrays by zero traps in WebAssembly.
 */
export function divSimd<T extends SimdTypedArray>(input: T, value: number | T): T {
    const [scalar, binary] = resolveImpls(impls, "div", input);

    if (typeof value === "number") {
        return scalar(input, value) as T;
    }

    assertSameArrayType("div", input, value);
    return binary(input, value) as T;
}
