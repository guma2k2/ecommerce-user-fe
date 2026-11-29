'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import type {
  ActiveFilterItem,
  ProductSearchParams,
  SearchSortOption,
} from '../types';
import {
  parseAttributesList,
  serializeAttributesMap,
  formatPriceRange,
} from '../utils';

interface UseSearchFiltersOptions {
  fixedCategoryId?: number;
  fixedCategorySlug?: string;
  defaultPageSize?: number;
}

export function useSearchFilters(options: UseSearchFiltersOptions = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { fixedCategoryId, fixedCategorySlug, defaultPageSize = 12 } = options;

  const currentFilters: ProductSearchParams = (() => {
    const keyword = searchParams.get('keyword') || undefined;

    const categoryIdParam = searchParams.get('category_id');
    const categoryId =
      fixedCategoryId ??
      (categoryIdParam ? parseInt(categoryIdParam, 10) : undefined);

    const categorySlug =
      fixedCategorySlug ?? searchParams.get('category_slug') ?? undefined;

    const brandParams = searchParams.getAll('brand_ids');
    let brandIds: number[] = [];
    if (brandParams.length > 0) {
      brandIds = brandParams
        .flatMap((bp) => bp.split(','))
        .map((id) => parseInt(id.trim(), 10))
        .filter((id) => !isNaN(id) && id > 0);
    }

    const attributeParams = searchParams.getAll('attributes');

    const minPriceParam = searchParams.get('min_price');
    const maxPriceParam = searchParams.get('max_price');
    const minPrice = minPriceParam ? parseFloat(minPriceParam) : undefined;
    const maxPrice = maxPriceParam ? parseFloat(maxPriceParam) : undefined;

    const sortParam = searchParams.get('sort') as SearchSortOption | null;
    const sort: SearchSortOption =
      sortParam && ['RELEVANCE', 'PRICE_ASC', 'PRICE_DESC', 'NEWEST'].includes(sortParam)
        ? sortParam
        : 'RELEVANCE';

    // URL uses 1-based page; backend API uses 0-based pageNumber
    const pageParam = searchParams.get('page');
    const pageIndex = pageParam ? Math.max(0, parseInt(pageParam, 10) - 1) : 0;

    const pageSizeParam = searchParams.get('page_size');
    const pageSize = pageSizeParam ? parseInt(pageSizeParam, 10) : defaultPageSize;

    return {
      keyword,
      categoryId,
      categorySlug,
      brandIds: brandIds.length > 0 ? brandIds : undefined,
      attributes: attributeParams.length > 0 ? attributeParams : undefined,
      minPrice,
      maxPrice,
      sort,
      pageNumber: pageIndex,
      pageSize,
    };
  })();

  const updateUrl = (newParams: URLSearchParams, resetPage = true) => {
    if (resetPage) {
      newParams.delete('page');
    }
    const qs = newParams.toString();
    const targetUrl = qs ? `${pathname}?${qs}` : pathname;
    router.push(targetUrl, { scroll: false });
  };

  const setKeyword = (keyword: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const trimmed = keyword.trim();
    if (trimmed) {
      params.set('keyword', trimmed);
    } else {
      params.delete('keyword');
    }
    updateUrl(params, true);
  };

  const toggleBrand = (brandId: number) => {
    const params = new URLSearchParams(searchParams.toString());
    const existingBrands = currentFilters.brandIds || [];
    const hasBrand = existingBrands.includes(brandId);

    const nextBrands = hasBrand
      ? existingBrands.filter((id) => id !== brandId)
      : [...existingBrands, brandId];

    params.delete('brand_ids');
    nextBrands.forEach((id) => params.append('brand_ids', String(id)));

    updateUrl(params, true);
  };

  const toggleAttribute = (attributeId: number, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    const attrMap = parseAttributesList(currentFilters.attributes);
    const currentValues = attrMap.get(attributeId) || [];

    const nextValues = currentValues.includes(value)
      ? currentValues.filter((v) => v !== value)
      : [...currentValues, value];

    if (nextValues.length > 0) {
      attrMap.set(attributeId, nextValues);
    } else {
      attrMap.delete(attributeId);
    }

    const serializedAttrs = serializeAttributesMap(attrMap);
    params.delete('attributes');
    serializedAttrs.forEach((attrStr) => params.append('attributes', attrStr));

    updateUrl(params, true);
  };

  const setPriceRange = (minPrice?: number, maxPrice?: number) => {
    const params = new URLSearchParams(searchParams.toString());

    if (minPrice !== undefined && !isNaN(minPrice)) {
      params.set('min_price', String(minPrice));
    } else {
      params.delete('min_price');
    }

    if (maxPrice !== undefined && !isNaN(maxPrice)) {
      params.set('max_price', String(maxPrice));
    } else {
      params.delete('max_price');
    }

    updateUrl(params, true);
  };

  const setSort = (sort: SearchSortOption) => {
    const params = new URLSearchParams(searchParams.toString());
    if (sort === 'RELEVANCE') {
      params.delete('sort');
    } else {
      params.set('sort', sort);
    }
    updateUrl(params, true);
  };

  const setPage = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    if (page <= 1) {
      params.delete('page');
    } else {
      params.set('page', String(page));
    }
    const qs = params.toString();
    const targetUrl = qs ? `${pathname}?${qs}` : pathname;
    router.push(targetUrl, { scroll: true });
  };

  const clearAllFilters = () => {
    const params = new URLSearchParams();
    const kw = searchParams.get('keyword');
    if (kw) {
      params.set('keyword', kw);
    }
    const qs = params.toString();
    const targetUrl = qs ? `${pathname}?${qs}` : pathname;
    router.push(targetUrl, { scroll: false });
  };

  const activeFilters: ActiveFilterItem[] = (() => {
    const items: ActiveFilterItem[] = [];

    if (currentFilters.brandIds && currentFilters.brandIds.length > 0) {
      currentFilters.brandIds.forEach((brandId) => {
        items.push({
          type: 'brand',
          key: `brand-${brandId}`,
          label: `Brand ID: ${brandId}`,
          value: brandId,
        });
      });
    }

    if (currentFilters.attributes && currentFilters.attributes.length > 0) {
      const attrMap = parseAttributesList(currentFilters.attributes);
      for (const [attrId, values] of attrMap.entries()) {
        values.forEach((val) => {
          items.push({
            type: 'attribute',
            key: `attr-${attrId}-${val}`,
            label: val,
            value: val,
            attributeId: attrId,
          });
        });
      }
    }

    if (currentFilters.minPrice !== undefined || currentFilters.maxPrice !== undefined) {
      items.push({
        type: 'price',
        key: 'price-filter',
        label: formatPriceRange(currentFilters.minPrice, currentFilters.maxPrice),
        value: `${currentFilters.minPrice ?? ''}-${currentFilters.maxPrice ?? ''}`,
      });
    }

    return items;
  })();

  const removeFilter = (filter: ActiveFilterItem) => {
    if (filter.type === 'brand') {
      toggleBrand(filter.value as number);
    } else if (filter.type === 'attribute' && filter.attributeId !== undefined) {
      toggleAttribute(filter.attributeId, filter.value as string);
    } else if (filter.type === 'price') {
      setPriceRange(undefined, undefined);
    }
  };

  return {
    params: currentFilters,
    currentPage: (currentFilters.pageNumber ?? 0) + 1,
    activeFilters,
    hasActiveFilters: activeFilters.length > 0,
    setKeyword,
    toggleBrand,
    toggleAttribute,
    setPriceRange,
    setSort,
    setPage,
    removeFilter,
    clearAllFilters,
  };
}
