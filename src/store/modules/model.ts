import type { GetSessionListVO } from '@/api/model/types';
import { defineStore } from 'pinia';
import { getModelList } from '@/api';
import { ref } from 'vue';

// 模型管理
export const useModelStore = defineStore('model', () => {
  // 当前模型
  const currentModelInfo = ref<GetSessionListVO>({});

  // 设置当前模型
  const setCurrentModelInfo = (modelInfo: GetSessionListVO) => {
    currentModelInfo.value = modelInfo;
  };

  // 模型菜单列表
  const modelList = ref<GetSessionListVO[]>([]);
  // 请求模型菜单列表
  const requestModelList = async () => {
    modelList.value = [
      {
        id: 1,
        category: 'chat',
        modelName: 'gpt-3.5-turbo',
        modelDescribe: 'OpenAI GPT-3.5 Turbo',
        modelPrice: 0.002,
        modelType: 'chat',
        modelShow: 'show',
        systemPrompt: '你是一个智能助手',
        apiHost: 'https://api.openai.com/v1',
        apiKey: 'sk-',
        remark: '默认模型',
      },
    ];
    return;
    try {
      const res = await getModelList();
      modelList.value = res.data || [
        {
          id: 1,
          category: 'chat',
          modelName: 'gpt-3.5-turbo',
          modelDescribe: 'OpenAI GPT-3.5 Turbo',
          modelPrice: 0.002,
          modelType: 'chat',
          modelShow: 'show',
          systemPrompt: '你是一个智能助手',
          apiHost: 'https://api.openai.com/v1',
          apiKey: 'sk-',
          remark: '默认模型',
        },
      ];
    } catch (error) {
      console.error('requestModelList错误', error);
    }
  };

  return {
    currentModelInfo,
    setCurrentModelInfo,
    modelList,
    requestModelList,
  };
});
