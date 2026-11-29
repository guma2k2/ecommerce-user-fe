'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { ProductDetail, ProductVariant, OptionValueStatus } from '../types';
import {
  findExactVariant,
  findBestMatchingVariant,
  getOptionValueStatus,
} from '../utils';

function getOptionsForVariant(
  variant: ProductVariant | null | undefined,
  prod: ProductDetail | null | undefined
): Record<number, number> {
  const map: Record<number, number> = {};
  if (variant && prod?.options) {
    variant.productOptionValueIds.forEach((valId) => {
      for (const opt of prod.options) {
        if (opt.values.some((v) => v.id === valId)) {
          map[opt.productOptionId] = valId;
          break;
        }
      }
    });
  }
  return map;
}

export function useVariantSelection(product?: ProductDetail | null) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const variantParam = searchParams.get('variant');

  const initialVariant = (() => {
    if (!product?.variants || product.variants.length === 0) return null;

    if (variantParam) {
      const match = product.variants.find((v) => String(v.id) === variantParam);
      if (match) return match;
    }

    return product.variants[0];
  })();

  // Map optionId -> optionValueId
  const [selectedOptions, setSelectedOptions] = useState<Record<number, number>>(() => {
    return getOptionsForVariant(initialVariant, product);
  });

  // Track previous product ID and variant param to synchronize during render without useEffect cascading renders
  const [prevProductId, setPrevProductId] = useState<number | null>(product?.id ?? null);
  const [prevVariantParam, setPrevVariantParam] = useState<string | null>(variantParam);

  // If product changed or was just loaded asynchronously, synchronize selectedOptions
  const shouldReinitializeProduct =
    Boolean(product && product.id !== prevProductId) ||
    Boolean(
      product &&
        product.variants &&
        product.variants.length > 0 &&
        Object.keys(selectedOptions).length === 0
    );

  if (shouldReinitializeProduct && product) {
    setPrevProductId(product.id);
    const targetVariant = variantParam
      ? product.variants.find((v) => String(v.id) === variantParam) || product.variants[0]
      : product.variants[0];
    const newMap = getOptionsForVariant(targetVariant, product);
    setSelectedOptions(newMap);
  }

  // If variantParam changed externally (e.g. browser history navigation)
  if (variantParam !== prevVariantParam) {
    setPrevVariantParam(variantParam);
    if (variantParam && product?.variants && product?.options) {
      const matched = product.variants.find((v) => String(v.id) === variantParam);
      if (matched) {
        setSelectedOptions(getOptionsForVariant(matched, product));
      }
    }
  }

  const selectedVariant = findExactVariant(product, selectedOptions);

  const selectOptionValue = (productOptionId: number, valueId: number) => {
    if (!product?.variants || product.variants.length === 0) return;

    const matchedVariant = findBestMatchingVariant(
      product,
      productOptionId,
      valueId,
      selectedOptions
    );

    if (matchedVariant) {
      setSelectedOptions(getOptionsForVariant(matchedVariant, product));
      const nextUrl = `/products/${product.slug}?variant=${matchedVariant.id}`;
      router.replace(nextUrl, { scroll: false });
    }
  };

  const getOptionStatus = (productOptionId: number, valueId: number): OptionValueStatus => {
    return getOptionValueStatus(product, selectedOptions, productOptionId, valueId);
  };

  return {
    selectedOptions,
    selectedVariant,
    selectOptionValue,
    getOptionStatus,
  };
}
