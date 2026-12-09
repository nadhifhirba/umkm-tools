'use client';

import { useEffect } from 'react';
import { useAppStore } from '@/lib/store';

export function Seed() {
  useEffect(() => {
    Promise.resolve(useAppStore.persist.rehydrate()).then(() => useAppStore.getState().seedDemoSales());
  }, []);
  return null;
}
