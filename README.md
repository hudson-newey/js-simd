# JS SIMD

Fast, tree shakeable SIMD in JavaScript + WASM

## Usage

```sh
$ npm install @hudson-newey/js-simd
```

```ts
import simd from "@hudson-newey/js-simd";

simd.add([1, 2, 3, 4], 42);
// Float64Array [43, 44, 45, 46]

simd.add([1, 2, 3, 4], [10, 20, 30, 40]);
// Float64Array [11, 22, 33, 44]

simd.sub([10, 20], [1, 2]);
// Float64Array [9, 18]
```

Plain arrays, array-likes, and iterables are accepted anywhere a typed array
is. Non-typed-array inputs are coerced to `Float64Array` by default, since it
is lossless for JavaScript numbers:

```ts
import { add } from "@hudson-newey/js-simd";

add([1.5, 2.5], 0.5);
// Float64Array [2, 3]
```

Typed arrays keep their type and skip coercion entirely — the implementation
is picked from the runtime type of the array you pass in:

```ts
add(Int32Array.from([1, 2, 3, 4]), 42);
// Int32Array [43, 44, 45, 46]

add(Float32Array.from([1, 2, 3]), 2);
// Float32Array [3, 4, 5]
```

To coerce plain inputs to a specific type, pass `type`:

```ts
add([1, 2, 3, 4], 42, { type: Int8Array });
// Int8Array [43, 44, 45, 46]
```

## Usage (Low-level API's)

```ts
// main.ts
import {
  i32_add,
  i32_sub,
  i32_mul,
  i32_div,
  i32_mod,
} from "./build/wasm";

// Adding a value to each element in an Uint32Array using a single instruction
const resultAdd = i32_add(
 Uint32Array.from([1, 2, 3, 4]),
 42,
);
console.log("Addition Result:", resultAdd);
// [43, 44, 45, 46]

// Subtracting a value from each element in an Uint32Array using a single instruction
const resultSub = i32_sub(
  Uint32Array.from([1, 2, 3, 4]),
  42,
);
console.log("Subtraction Result:", resultSub);
// // [-41, -40, -39, -38]
```
