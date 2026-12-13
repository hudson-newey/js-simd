use std::simd::{f32x4, f64x2, i16x8, i32x4, i8x16, u16x8, u32x4, u8x16};
use wasm_bindgen::prelude::*;

macro_rules! impl_simd_ops {
    ($prefix:ident, $simd_type:ty, $lanes:expr) => {
        paste::paste! {
            fn [<apply_simd_ $prefix>](
                input: Vec<$prefix>,
                simd_op: impl Fn($simd_type) -> $simd_type,
                scalar_op: impl Fn($prefix) -> $prefix,
            ) -> Vec<$prefix> {
                let mut output = input;
                let chunks = output.len() / $lanes;

                for i in 0..chunks {
                    let offset = i * $lanes;
                    let chunk = <$simd_type>::from_slice(&output[offset..offset + $lanes]);
                    let result = simd_op(chunk);
                    output[offset..offset + $lanes].copy_from_slice(result.as_array());
                }

                for elem in output[chunks * $lanes..].iter_mut() {
                    *elem = scalar_op(*elem);
                }

                output
            }

            fn [<apply_simd_ $prefix _binary>](
                a: Vec<$prefix>,
                b: Vec<$prefix>,
                simd_op: impl Fn($simd_type, $simd_type) -> $simd_type,
                scalar_op: impl Fn($prefix, $prefix) -> $prefix,
            ) -> Vec<$prefix> {
                let mut output = a;
                let chunks = output.len() / $lanes;

                for i in 0..chunks {
                    let offset = i * $lanes;
                    let x = <$simd_type>::from_slice(&output[offset..offset + $lanes]);
                    let y = <$simd_type>::from_slice(&b[offset..offset + $lanes]);
                    let result = simd_op(x, y);
                    output[offset..offset + $lanes].copy_from_slice(result.as_array());
                }

                for i in chunks * $lanes..output.len() {
                    output[i] = scalar_op(output[i], b[i]);
                }

                output
            }

            fn [<require_same_len_ $prefix>](a: &[$prefix], b: &[$prefix]) -> Result<(), JsError> {
                if a.len() != b.len() {
                    return Err(JsError::new(&format!(
                        concat!(stringify!($prefix), " element-wise ops require arrays of equal length ({} != {})"),
                        a.len(),
                        b.len(),
                    )));
                }
                Ok(())
            }

            #[wasm_bindgen]
            pub fn [<$prefix _add>](input: Vec<$prefix>, value: $prefix) -> Vec<$prefix> {
                let simd_value = <$simd_type>::splat(value);
                [<apply_simd_ $prefix>](input, |chunk| chunk + simd_value, |x| x + value)
            }

            #[wasm_bindgen]
            pub fn [<$prefix _add_array>](a: Vec<$prefix>, b: Vec<$prefix>) -> Result<Vec<$prefix>, JsError> {
                [<require_same_len_ $prefix>](&a, &b)?;
                Ok([<apply_simd_ $prefix _binary>](a, b, |x, y| x + y, |x, y| x + y))
            }

            #[wasm_bindgen]
            pub fn [<$prefix _sub>](input: Vec<$prefix>, value: $prefix) -> Vec<$prefix> {
                let simd_value = <$simd_type>::splat(value);
                [<apply_simd_ $prefix>](input, |chunk| chunk - simd_value, |x| x - value)
            }

            #[wasm_bindgen]
            pub fn [<$prefix _sub_array>](a: Vec<$prefix>, b: Vec<$prefix>) -> Result<Vec<$prefix>, JsError> {
                [<require_same_len_ $prefix>](&a, &b)?;
                Ok([<apply_simd_ $prefix _binary>](a, b, |x, y| x - y, |x, y| x - y))
            }

            #[wasm_bindgen]
            pub fn [<$prefix _mul>](input: Vec<$prefix>, value: $prefix) -> Vec<$prefix> {
                let simd_value = <$simd_type>::splat(value);
                [<apply_simd_ $prefix>](input, |chunk| chunk * simd_value, |x| x * value)
            }

            #[wasm_bindgen]
            pub fn [<$prefix _mul_array>](a: Vec<$prefix>, b: Vec<$prefix>) -> Result<Vec<$prefix>, JsError> {
                [<require_same_len_ $prefix>](&a, &b)?;
                Ok([<apply_simd_ $prefix _binary>](a, b, |x, y| x * y, |x, y| x * y))
            }

            #[wasm_bindgen]
            pub fn [<$prefix _div>](input: Vec<$prefix>, value: $prefix) -> Vec<$prefix> {
                let simd_value = <$simd_type>::splat(value);
                [<apply_simd_ $prefix>](input, |chunk| chunk / simd_value, |x| x / value)
            }

            #[wasm_bindgen]
            pub fn [<$prefix _div_array>](a: Vec<$prefix>, b: Vec<$prefix>) -> Result<Vec<$prefix>, JsError> {
                [<require_same_len_ $prefix>](&a, &b)?;
                Ok([<apply_simd_ $prefix _binary>](a, b, |x, y| x / y, |x, y| x / y))
            }

            #[wasm_bindgen]
            pub fn [<$prefix _mod>](input: Vec<$prefix>, value: $prefix) -> Vec<$prefix> {
                let simd_value = <$simd_type>::splat(value);
                [<apply_simd_ $prefix>](input, |chunk| chunk % simd_value, |x| x % value)
            }

            #[wasm_bindgen]
            pub fn [<$prefix _mod_array>](a: Vec<$prefix>, b: Vec<$prefix>) -> Result<Vec<$prefix>, JsError> {
                [<require_same_len_ $prefix>](&a, &b)?;
                Ok([<apply_simd_ $prefix _binary>](a, b, |x, y| x % y, |x, y| x % y))
            }
        }
    };
}

impl_simd_ops!(u8, u8x16, 16);
impl_simd_ops!(u16, u16x8, 8);
impl_simd_ops!(u32, u32x4, 4);
impl_simd_ops!(i8, i8x16, 16);
impl_simd_ops!(i16, i16x8, 8);
impl_simd_ops!(i32, i32x4, 4);
impl_simd_ops!(f32, f32x4, 4);
impl_simd_ops!(f64, f64x2, 2);
