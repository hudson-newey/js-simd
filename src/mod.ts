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
import {
    assertSameArrayType,
    resolveImpls,
    type SimdImpls,
    type SimdOpTable,
    type SimdTypedArray,
} from "./dispatch.js";

/** `Uint8Array | Uint16Array | Uint32Array | Int8Array | Int16Array | Int32Array | Float32Array | Float64Array` → remainder implementations. */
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
 * The input array is **not** mutated; a new typed array of the same type is returned.
 * For `Float32Array`/`Float64Array` this is the IEEE 754 remainder.
 *
 * @example
 * ```ts
 * // Scalar broadcast — dispatched to `i32_mod`
 * modSimd(Int32Array.from([10, 20, 30]), 7);
 * // Int32Array [3, 6, 2]
 *
 * // Element-wise — dispatched to `u8_mod_array`
 * modSimd(Uint8Array.from([10, 20, 30]), Uint8Array.from([3, 6, 7]));
 * // Uint8Array [1, 2, 2]
 * ```
 *
 * @param input - Array whose elements are divided.
 * @param value - Scalar divisor for every element, or an array of the same type
 * dividing element-wise (it must have the same length as `input`).
 * @returns A new typed array of the same type as `input`.
 * @throws {TypeError} If `input` is not a supported typed array, or `value` is
 * an array of a different type.
 * @throws If `value` is an array with a different length than `input`.
 * @throws {Error} Taking the remainder of integer arrays by zero traps in WebAssembly.
 */
export function modSimd<T extends SimdTypedArray>(input: T, value: number | T): T {
    const [scalar, binary] = resolveImpls(impls, "mod", input);

    if (typeof value === "number") {
        return scalar(input, value) as T;
    }

    assertSameArrayType("mod", input, value);
    return binary(input, value) as T;
}
