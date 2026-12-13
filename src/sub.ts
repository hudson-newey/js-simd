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
import {
    assertSameArrayType,
    resolveImpls,
    type SimdImpls,
    type SimdOpTable,
    type SimdTypedArray,
} from "./dispatch.js";

/** `Uint8Array | Uint16Array | Uint32Array | Int8Array | Int16Array | Int32Array | Float32Array | Float64Array` → subtract implementations. */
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
 * Subtracts `value` from every element of `input`, or subtracts two arrays element-wise.
 *
 * The input array is **not** mutated; a new typed array of the same type is returned.
 *
 * @example
 * ```ts
 * // Scalar broadcast — dispatched to `i32_sub`
 * subSimd(Int32Array.from([1, 2, 3, 4]), 42);
 * // Int32Array [-41, -40, -39, -38]
 *
 * // Element-wise — dispatched to `u8_sub_array`
 * subSimd(Uint8Array.from([10, 20, 30]), Uint8Array.from([1, 2, 3]));
 * // Uint8Array [9, 18, 27]
 * ```
 *
 * @param input - Array to subtract from.
 * @param value - Scalar subtracted from every element, or an array of the same
 * type subtracted element-wise (it must have the same length as `input`).
 * @returns A new typed array of the same type as `input`.
 * @throws {TypeError} If `input` is not a supported typed array, or `value` is
 * an array of a different type.
 * @throws If `value` is an array with a different length than `input`.
 */
export function subSimd<T extends SimdTypedArray>(input: T, value: number | T): T {
    const [scalar, binary] = resolveImpls(impls, "sub", input);

    if (typeof value === "number") {
        return scalar(input, value) as T;
    }

    assertSameArrayType("sub", input, value);
    return binary(input, value) as T;
}
