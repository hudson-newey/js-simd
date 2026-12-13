/**
 * Runtime dispatch helpers shared by the high-level generic SIMD operations.
 *
 * @module
 */

/**
 * Any typed array supported by the SIMD back end.
 *
 * | Type group | JS Array | SIMD lanes |
 * |------------|----------|------------|
 * | `u8`/`i8`  | `(U)Int8Array` | 16 |
 * | `u16`/`i16`| `(U)Int16Array` | 8 |
 * | `u32`/`i32`/`f32` | `(U)Int32Array`, `Float32Array` | 4 |
 * | `f64`      | `Float64Array` | 2 |
 */
export type SimdTypedArray =
    | Uint8Array
    | Uint16Array
    | Uint32Array
    | Int8Array
    | Int16Array
    | Int32Array
    | Float32Array
    | Float64Array;

/**
 * Scalar implementation — the signature of the low-level exports (e.g. `i32_add`).
 *
 * Deliberately loose (`any`): the dispatch seam is validated at runtime by
 * {@link resolveImpls}, which guarantees the implementation matches the array's
 * constructor before it is ever called.
 */
export type ScalarImpl = (input: any, value: number) => any;

/**
 * Element-wise implementation — the signature of the `*_array` low-level
 * exports (e.g. `i32_add_array`).
 *
 * Deliberately loose (`any`): the dispatch seam is validated at runtime by
 * {@link resolveImpls} and {@link assertSameArrayType}, which guarantee the
 * implementation matches the arrays' constructors before it is ever called.
 */
export type BinaryImpl = (a: any, b: any) => any;

/** `[scalar, binary]` implementations for a single operation. */
export type SimdImpls = [scalar: ScalarImpl, binary: BinaryImpl];

/** Typed-array constructor → `[scalar, binary]` implementations for one operation. */
export type SimdOpTable = Map<Function, SimdImpls>;

/**
 * Resolves the `[scalar, binary]` implementations matching the runtime type of `input`.
 *
 * @param table - Implementation table for one operation.
 * @param op - Operation name, used in error messages (without the `Simd` suffix).
 * @param input - The array whose type selects the implementation.
 * @throws {TypeError} If `input` is not a supported typed array.
 */
export function resolveImpls(
    table: SimdOpTable,
    op: string,
    input: SimdTypedArray,
): SimdImpls {
    const impls = table.get(input.constructor as Function);
    if (impls === undefined) {
        throw new TypeError(
            `\`${op}Simd\` received an unsupported array type: ${input.constructor.name}`,
        );
    }
    return impls;
}

/**
 * Asserts that a second array operand has the same type as `input`.
 *
 * @param op - Operation name, used in error messages (without the `Simd` suffix).
 * @throws {TypeError} If the two arrays have different constructors.
 */
export function assertSameArrayType(
    op: string,
    input: SimdTypedArray,
    value: SimdTypedArray,
): void {
    if (value.constructor !== input.constructor) {
        throw new TypeError(
            `\`${op}Simd\` requires both arrays to have the same type, ` +
            `got ${input.constructor.name} and ${value.constructor.name}`,
        );
    }
}
