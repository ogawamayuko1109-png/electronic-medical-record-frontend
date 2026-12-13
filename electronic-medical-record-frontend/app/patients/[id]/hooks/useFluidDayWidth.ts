'use client';

import { useState, useEffect, RefObject } from 'react';

export const DEFAULT_DISPLAY_DAYS = 7;
export const DEFAULT_DAY_WIDTH = 140;
export const MIN_DAY_WIDTH = 85;
export const LABEL_COLUMNS_WIDTH = 300; // 大項目(120) + 観察項目(180)

export const calcFluidDayWidth = (
  containerWidth: number,
  daysCount: number,
  labelColumnsWidth = LABEL_COLUMNS_WIDTH,
  minDayWidth = MIN_DAY_WIDTH
) => {
  const safeDays = Math.max(1, daysCount);
  if (containerWidth <= 0) return DEFAULT_DAY_WIDTH;
  const usableWidth = containerWidth - labelColumnsWidth - 2;
  return Math.max(minDayWidth, Math.floor(usableWidth / safeDays));
};

export const useFluidDayWidth = (
  containerRef: RefObject<HTMLElement | null>,
  daysCount: number
) => {
  const [dayWidth, setDayWidth] = useState<number>(DEFAULT_DAY_WIDTH);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateWidth = () => {
      setDayWidth(calcFluidDayWidth(el.clientWidth, daysCount));
    };

    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateWidth);
      observer.observe(el);
      return () => observer.disconnect();
    }

    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, [containerRef, daysCount]);

  return dayWidth;
};