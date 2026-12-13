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
import {
    assertSameArrayType,
    resolveImpls,
    type SimdImpls,
    type SimdOpTable,
    type SimdTypedArray,
} from "./dispatch.js";

/** `Uint8Array | Uint16Array | Uint32Array | Int8Array | Int16Array | Int32Array | Float32Array | Float64Array` → multiply implementations. */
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
 * Multiplies every element of `input` by `value`, or multiplies two arrays element-wise.
 *
 * The input array is **not** mutated; a new typed array of the same type is returned.
 *
 * @example
 * ```ts
 * // Scalar broadcast — dispatched to `f32_mul`
 * mulSimd(Float32Array.from([1, 2, 3]), 2);
 * // Float32Array [2, 4, 6]
 *
 * // Element-wise — dispatched to `u32_mul_array`
 * mulSimd(Uint32Array.from([1, 2, 3]), Uint32Array.from([4, 5, 6]));
 * // Uint32Array [4, 10, 18]
 * ```
 *
 * @param input - Array to multiply.
 * @param value - Scalar every element is multiplied by, or an array of the same
 * type multiplied element-wise (it must have the same length as `input`).
 * @returns A new typed array of the same type as `input`.
 * @throws {TypeError} If `input` is not a supported typed array, or `value` is
 * an array of a different type.
 * @throws If `value` is an array with a different length than `input`.
 */
export function mulSimd<T extends SimdTypedArray>(input: T, value: number | T): T {
    const [scalar, binary] = resolveImpls(impls, "mul", input);

    if (typeof value === "number") {
        return scalar(input, value) as T;
    }

    assertSameArrayType("mul", input, value);
    return binary(input, value) as T;
}
