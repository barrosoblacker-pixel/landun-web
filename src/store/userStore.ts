import type { AccountInfo, IdentityInfo } from '@/data/account';
import { defineStore } from 'pinia';
import type { Union } from 'ts-toolbelt';
import { computed, ref, watchEffect } from 'vue';
import { getMyNoticeSend } from '@/data/globalData';
import { ElNotification } from 'element-plus';
import { debounce } from 'lodash';
/** 用户信息 */

export const useUserStore = defineStore(
  'user',
  () => {
    const token = ref('');
    const shouldRememberAccount = ref(false);
    const phoneNumber = ref('');
    const password = ref('');
    const userAccount = ref<Union.Nullable<AccountInfo>>(null);
    const userIdentity = ref<Union.Nullable<IdentityInfo>>(null);
    const userIdentityList = ref<Union.Nullable<IdentityInfo[]>>(null);
    const messageCount = ref<number | undefined>();
    const shouldShowBannerTitle = ref(true);
    const shouldShowBannerImage = ref(true);
    const reconnectTimer = ref<ReturnType<typeof setTimeout> | null>(null);
    const superviseType = computed(() => {
      return ['INDUSTRY_SUPERVISION', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'].includes(userIdentity.value?.type ?? '');
    });
    let websocket: WebSocket | null = null;
    const lockReconnect = ref(false);
    function setToken(newToken: string) {
      token.value = newToken;
      // 使用watchEffect确保userAccount加载完成后初始化WebSocket
      watchEffect(
        () => {
          if (userAccount.value?.id && token.value) {
            initWebSocket();
          }
        },
        { flush: 'post' }
      );
    }

    function rememberAccount(newPhoneNumber: string, newPassword: string) {
      phoneNumber.value = newPhoneNumber;
      password.value = newPassword;
    }

    function updateMessageCount(num: number) {
      messageCount.value = num ?? undefined;
    }

    function clearLoginState() {
      token.value = '';
      userAccount.value = null;
      userIdentity.value = null;
      userIdentityList.value = null;
      shouldShowBannerTitle.value = true;
      shouldShowBannerImage.value = true;
      // 登出时关闭 WebSocket 连接
      // ...其他清理...
      if (websocket) {
        // 无论什么状态都尝试关闭
        websocket.close();
        websocket = null;
      }
      stopReconnect();
      lockReconnect.value = false; // 重置锁状态
    }

    const initWebSocket = (load?: boolean) => {
      if (websocket?.readyState && load) return;
      if (websocket) {
        websocket.close();
        websocket = null;
      }
      // WebSocket与普通的请求所用协议有所不同，ws等同于http，wss等同于https
      const userId = userAccount.value?.id;
      if (!userId || !token.value) {
        return;
      }
      const url = import.meta.env.VITE_APP_WS_API + '/websocket/' + userId;
      websocket = new WebSocket(url);
      websocket.onopen = websocketOnopen;
      websocket.onerror = websocketOnerror;
      websocket.onmessage = websocketOnmessage;
      websocket.onclose = websocketOnclose;
    };

    const websocketOnopen = async () => {
      stopReconnect(); // 恢复这行代码
      lockReconnect.value = false;
      loadData();
    };
    const websocketOnerror = () => {
      reconnect();
    };
    const websocketOnmessage = async (wsMsg: MessageEvent) => {
      try {
        const messageData = JSON.parse(wsMsg?.data);
        // 处理已知消息类型
        if (messageData.type == 'SYSTEM') {
          loadData();
          ElNotification({
            title: '系统通知',
            dangerouslyUseHTMLString: true,
            message: messageData.content?.replace('${}', ''),
            type: 'success',
            duration: 3000, // 延长显示时间
          });
        } else if (messageData.type == 'PROJECT') {
          loadData();
          ElNotification({
            title: '用户消息',
            dangerouslyUseHTMLString: true,
            message: messageData.content?.replace('${}', ''),
            type: 'success',
            duration: 3000,
          });
        } else {
          // 记录未知消息类型
          ElNotification({
            title: '未知消息',
            message: `收到类型为${messageData.type}的消息`,
            type: 'info',
          });
        }
      } catch {
        ElNotification({
          title: '消息错误',
          message: '无法解析服务器消息',
          type: 'error',
        });
      }
    };
    const websocketOnclose = () => {
      reconnect();
    };

    const loadData = debounce(async () => {
      // 获取消息通知
      await getMyNoticeSend({}).then((res) => {
        if (res.rows?.length) {
          // 这里可以触发全局事件，通知其他组件更新未读消息数
          const num = res?.rows?.filter((item) => item?.readFlag === '0')?.length ?? undefined;
          updateMessageCount(num);
        }
      });
    }, 500);
    const reconnect = () => {
      if (lockReconnect.value || !token.value) return;
      lockReconnect.value = true;
      reconnectTimer.value = setTimeout(function () {
        initWebSocket();
        // 不要在这里直接设为false，应在onopen或onclose中处理
      }, 5000);
    };

    const stopReconnect = () => {
      if (reconnectTimer.value) {
        clearTimeout(reconnectTimer.value);
        reconnectTimer.value = null;
      }
    };

    watchEffect(() => {
      if (!shouldRememberAccount.value) {
        rememberAccount('', '');
      }
    });

    return {
      token: token,
      setToken,
      clearLoginState,
      shouldRememberAccount,
      phoneNumber,
      password,
      superviseType,
      rememberAccount,
      userAccount,
      userIdentity,
      userIdentityList,
      shouldShowBannerTitle,
      shouldShowBannerImage,
      initWebSocket,
      messageCount,
      updateMessageCount,
    };
  },
  /** persist: {
    pick: ['token', 'userAccount'], 挑选哪些字段设置为持久存储
    omit: ['xxxx'],  从持久存储过滤掉哪些字段作为非持久存储
  } */
  //  如果吧token存到sessionStorage里打开新标签页就没了，可实现打开新窗口到登陆页面
  {
    persist: {
      storage: sessionStorage,
    },
  }
  // {
  //   persist: true,
  // }
);
