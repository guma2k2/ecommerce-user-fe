'use client';

import React from 'react';
import { useTranslation } from 'react-i18next';
import { ArrowUpDown } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui';
import type { SearchSortOption } from '../types';

interface SearchSortSelectProps {
  value: SearchSortOption;
  onChange: (value: SearchSortOption) => void;
}

export function SearchSortSelect({ value, onChange }: SearchSortSelectProps) {
  const { t } = useTranslation('products');

  const sortOptions: { label: string; value: SearchSortOption }[] = [
    { label: t('search.sort.relevance'), value: 'RELEVANCE' },
    { label: t('search.sort.priceAsc'), value: 'PRICE_ASC' },
    { label: t('search.sort.priceDesc'), value: 'PRICE_DESC' },
    { label: t('search.sort.newest'), value: 'NEWEST' },
  ];

  return (
    <Select
      items={sortOptions}
      value={value}
      onValueChange={(val) => {
        if (val) onChange(val as SearchSortOption);
      }}
    >
      <SelectTrigger className="h-9 gap-2 px-3 text-xs sm:text-sm font-medium rounded-xl border-border/80 bg-background text-foreground shadow-xs hover:border-border cursor-pointer">
        <ArrowUpDown className="size-3.5 text-muted-foreground shrink-0" />
        <SelectValue />
      </SelectTrigger>
      <SelectContent align="end">
        {sortOptions.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
