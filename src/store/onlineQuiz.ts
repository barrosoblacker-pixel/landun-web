import { defineStore } from 'pinia';
import { ref } from 'vue';

const useOnlineQuizStore = defineStore('onlineQuizStore', () => {
  interface queryParams {
    id?: string;
    storeId?: string;
    practiceType?: string;
    useAll?: string;
    single?: number;
    multiple?: number;
    judge?: number;
    resource?: number;
    groupId?: string;
  }
  // 答题板开关
  const drawerOpen = ref(false);
  // 操作类型
  const actionType = ref('');
  // 查询题目参数
  const getQuestionParams = ref<queryParams>({});
  // 是否测验中
  const testing = ref<boolean>(false);
  // 题目loading
  const loading = ref(false);
  // title
  const title = ref('');
  // 更新节点列表
  const updateDrawerOpen = (flag: boolean) => {
    drawerOpen.value = flag;
  };
  // 更新节点列表
  const updateParams = (data: queryParams) => {
    getQuestionParams.value = data;
  };
  // 更新操作类型
  const updateActionType = (type: string) => {
    actionType.value = type;
  };
  // 更新测验开关
  const updateTesting = (flag: boolean) => {
    testing.value = flag;
  };
  // 更新题目loading开关
  const updateLoading = (flag: boolean) => {
    loading.value = flag;
  };
  // 更新题目loading开关
  const updateTitle = (flag: string) => {
    title.value = flag;
  };

  return {
    title,
    loading,
    drawerOpen,
    getQuestionParams,
    actionType,
    testing,
    updateTitle,
    updateLoading,
    updateActionType,
    updateParams,
    updateDrawerOpen,
    updateTesting,
  };
});

export default useOnlineQuizStore;
