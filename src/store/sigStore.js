import { defineStore, storeToRefs } from 'pinia';
import { getContMun } from '@/data/waitSign';
import { useUserStore } from '@/store/userStore';

export const useMsgStore = defineStore('message', {
  state() {
    return {
      msgCount: 0,
    };
  },

  actions: {
    async getMessage() {
      try {
        const { userIdentity } = storeToRefs(useUserStore());
        const res = await getContMun({
          forwardId: userIdentity.value?.id,
        });
        this.msgCount = res.data.data;
        return res;
      } catch (err) {
        console.error('获取消息失败:', err);
        throw err;
      }
    },

    setMsgCount(count) {
      this.msgCount = count;
    },

    clearMsgCount() {
      this.msgCount = 0;
    },
  },
});
