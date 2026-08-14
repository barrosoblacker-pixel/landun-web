/**
 * loading composable
 */

import { ref } from 'vue';

export function useLoading() {
  const loading = ref(false);

  async function wrapLoading<T>(fn: () => Promise<T> | T) {
    loading.value = true;
    try {
      return await fn();
    } finally {
      loading.value = false;
    }
  }

  return {
    loading,
    wrapLoading,
  };
}
