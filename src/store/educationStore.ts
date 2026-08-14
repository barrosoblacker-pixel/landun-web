import { defineStore } from 'pinia';
import { ref } from 'vue';

interface EducationItem {
  id?: string | number;
  personId?: string;
  title: string;
  content: string;
  type: 'LEVEL_ONE' | 'LEVEL_TWO' | 'LEVEL_THREE';
  period: number;
  identityId?: string | number | null;
  fullName: string;
  educateDate: string | number;
  projectId?: string;
  orgId?: string;
}

interface EducationData {
  eduList: EducationItem[];
  personName: string;
}

export const useEducationStore = defineStore('education', () => {
  // 当前选中的岗前教育记录数据
  const currentEducationData = ref<EducationData | null>(null);

  // 设置岗前教育数据
  const setEducationData = (data: EducationData) => {
    currentEducationData.value = data;
  };

  // 获取岗前教育数据
  const getEducationData = (): EducationData | null => {
    return currentEducationData.value;
  };

  // 清除岗前教育数据
  const clearEducationData = () => {
    currentEducationData.value = null;
  };

  return {
    currentEducationData,
    setEducationData,
    getEducationData,
    clearEducationData,
  };
});

export default useEducationStore;
