# JS SIMD

Fast, tree shakeable SIMD in JavaScript + WASM

## Usage

```ts
import { addSimd, subSimd } from "@hudson-newey/js-simd";

addSimd(Int32Array.from([1, 2, 3, 4]), 42);
// Int32Array [43, 44, 45, 46]

addSimd(Int32Array.from([1, 2, 3, 4]), Int32Array.from([10, 20, 30, 40]));
// Int32Array [11, 22, 33, 44]

subSimd(Float64Array.from([10, 20]), Float64Array.from([1, 2]));
// Float64Array [9, 18]
```

## Usage (Low-level API's)

```sh
$ npm install @hudson-newey/js-simd
>
```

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
