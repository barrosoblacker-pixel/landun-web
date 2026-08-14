import { defineStore } from 'pinia';

export interface ManagementSystemState {
  currentItem: string | null;
}

export const useTabStore = defineStore('curTabName', {
  state: (): ManagementSystemState => ({
    currentItem: null,
  }),

  actions: {
    setItem(item: string) {
      this.currentItem = item;
    },

    clearItem() {
      this.currentItem = null;
    },
  },
});
