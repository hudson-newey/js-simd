/**
 * Coercion of plain JavaScript arrays, array-likes, and iterables into typed
 * arrays suitable for the SIMD back end.
 *
 * @module
 */

import {
    assertSameArrayType,
    type NumericInput,
    type SimdTypedArray,
    type TypedArrayConstructor,
} from "./dispatch.js";

/**
 * The typed-array type used when an array-like/iterable input does not specify
 * one via `options.type`.
 *
 * `Float64Array` is the default because it is lossless for JavaScript numbers;
 * every supported typed-array constructor can be opted into with
 * `options.type`.
 */
export const DEFAULT_TYPE: TypedArrayConstructor = Float64Array;

/**
 * Returns `true` if `value` is a typed array supported by the SIMD back end.
 *
 * `DataView` is an `ArrayBufferView`, but is not a typed array, so it is
 * explicitly excluded.
 */
export function isTypedArray(value: unknown): value is SimdTypedArray {
    return ArrayBuffer.isView(value) && !(value instanceof DataView);
}

/**
 * Coerces `input` to a typed array.
 *
 * Typed arrays are returned unchanged (zero-copy fast path). Strings and
 * non-array-like values are rejected with a `TypeError`. Everything else is
 * converted with `TypedArray.from`, so any array-like or iterable of numbers
 * is accepted (non-numeric elements become `NaN`, per `TypedArray.from`
 * semantics).
 *
 * @param input - Value to coerce.
 * @param type - Typed-array constructor to coerce non-typed-array inputs to.
 * Defaults to {@link DEFAULT_TYPE}.
 * @returns `input` itself if it is already a typed array, otherwise a new
 * typed array of type `type`.
 * @throws {TypeError} If `input` is a string, or is neither array-like nor
 * iterable.
 */
export function coerce(
    input: NumericInput,
    type: TypedArrayConstructor = DEFAULT_TYPE,
): SimdTypedArray {
    if (isTypedArray(input)) {
        return input;
    }

    if (typeof input === "string") {
        throw new TypeError(
            `Expected a typed array, array-like, or iterable of numbers, but received the string "${input}"`,
        );
    }

    try {
        return type.from(input as ArrayLike<number>);
    } catch (cause) {
        const described = input === null ? "null" : typeof input;
        throw new TypeError(
            `Expected a typed array, array-like, or iterable of numbers, but received ${described}`,
            { cause },
        );
    }
}

/**
 * Coerces a second array operand to the type of `input`.
 *
 * Typed arrays of the same constructor as `input` are returned unchanged;
 * typed arrays of a different constructor are rejected with a `TypeError`
 * (mixed typed-array operands are treated as a bug, since silent coercion
 * would truncate or wrap values). Plain arrays, array-likes, and iterables are
 * coerced to `input`'s constructor.
 *
 * @param op - Operation name, used in error messages.
 * @param input - The primary array operand, which selects the target type.
 * @param value - The second array operand.
 * @throws {TypeError} If `value` is a typed array with a different constructor
 * than `input`, or if it cannot be coerced to `input`'s type.
 */
export function coerceOperand(
    op: string,
    input: SimdTypedArray,
    value: NumericInput,
): SimdTypedArray {
    if (isTypedArray(value)) {
        assertSameArrayType(op, input, value);
        return value;
    }

    return coerce(value, input.constructor as TypedArrayConstructor);
}
