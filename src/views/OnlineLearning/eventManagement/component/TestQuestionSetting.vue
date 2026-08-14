<script setup lang="ts">
import {
  type ActivityListVo,
  type ActivityQuestionVo,
  addQuestionTemplateApi,
  delQuestionTemplateApi,
  updateQuestionTemplateApi,
} from '@/data/onlineLearningApi/eventManagementApi';
import QuestionConfigurationList from './QuestionConfigurationList/QuestionConfigurationList.vue';
import { ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { Delete, Plus } from '@element-plus/icons-vue';
import { useLoading } from '@/composables/useLoading';

/**
 * @name 试题设置
 * @description 试题设置
 * @author renYangLong
 */

const props = defineProps<{
  questionList: ActivityQuestionVo[];
  readOnly: boolean;
  data: ActivityListVo;
}>();
const addFlag = ref<boolean>(false);
const { loading, wrapLoading } = useLoading();
const form = ref<{ questionsName: string; id?: string }>({ questionsName: '' });
const formRef = ref<ElFormInstance | null>(null);
const emits = defineEmits<{
  (e: 'getList'): void;
  (e: 'questionChanged', activityTopicId: string): void; // 题目数据变更（新增题干、题库选择、试题导入、编辑、删除成功后触发）
}>();
const questionListConfig = ref<ActivityQuestionVo[]>([]);
const clickType = ref<string>('add');

// 添加试题
const confirmQuestionTemplate = async () => {
  await formRef.value?.validate();
  wrapLoading(async () => {
    if (clickType.value === 'add') {
      await addQuestionTemplateApi({ activityManagementId: props.data.id ?? '', questionsName: form.value.questionsName });
    } else {
      await updateQuestionTemplateApi({ id: form.value?.id ?? '', questionsName: form.value.questionsName });
    }
    emits('getList');
    cancel();
    ElMessage.success(`${clickType.value === 'add' ? '添加' : '修改'}成功`);
  });
};

// 新增/修改试题事件
const handleClick = (type: string, row?: ActivityQuestionVo) => {
  if (props.readOnly) return;
  clickType.value = type;
  form.value = {
    questionsName: row?.questionsName ?? '',
    id: row?.id ?? '',
  };
  addFlag.value = true;
};

// 删除试题
const delQuestionTemplate = async (id: string) => {
  wrapLoading(async () => {
    await delQuestionTemplateApi({ activityManagementId: props.data.id ?? '', ids: [id] }).then(() => {
      emits('getList');
      cancel();
      ElMessage.success('删除成功');
    });
  });
};

// 关闭试题弹窗
const cancel = () => {
  addFlag.value = false;
  form.value.questionsName = '';
  clickType.value = '';
};
watch(
  props.questionList,
  (newVal) => {
    const list = newVal;
    questionListConfig.value = list ?? [];
  },
  { deep: true, immediate: true }
);
const activeName = ref<string>(questionListConfig.value?.[0]?.questionsName ?? '');
</script>
<template>
  <div class="custom-tabs w-full h-full flex flex-col">
    <el-tabs v-model="activeName" class="flex-1 flex flex-col" style="padding: 0 !important">
      <el-tab-pane
        v-for="(questionConfig, index) in questionListConfig"
        style="height: 100%"
        :key="questionConfig.id"
        :name="questionConfig.questionsName">
        <template #label>
          <span @dblclick.stop="() => handleClick('reset', questionConfig)">
            <span v-if="index === 0" class="text-[red]">*</span> {{ questionConfig.questionsName }}
          </span>
          <template v-if="!readOnly">
            <el-icon v-if="index !== questionListConfig.length" class="bg-[#79BBFF] rounded-50% p-3px ml-5px" color="#fff" :size="15">
              <Plus @click.stop="() => handleClick('add')" />
            </el-icon>
            <el-icon v-if="index !== 0" class="rounded-50% p-3px ml-5px" color="#FF0000" :size="20"
              ><Delete @click.stop="() => delQuestionTemplate(questionConfig.id ?? '')"
            /></el-icon>
          </template>
        </template>
        <div v-if="activeName === questionConfig.questionsName" class="w-full flex-1 flex flex-col overflow-hidden">
          <QuestionConfigurationList
            :id="questionConfig.id ?? ''"
            :readOnly="readOnly"
            @init="(activityTopicId: string) => emits('questionChanged', activityTopicId)" />
        </div>
      </el-tab-pane>
    </el-tabs>
    <DefaultDialog destroy-on-close :title="clickType === 'add' ? '添加试题' : '重命名'" v-model="addFlag" :beforeClose="cancel">
      <el-form :model="form" ref="formRef" v-loading="loading">
        <el-form-item prop="questionsName" label="试题名称" required :rules="{ required: true, message: '试题名称不能为空', trigger: 'blur' }">
          <el-input v-model="form.questionsName" placeholder="请输入试题名称" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="flex justify-center">
          <el-button :disabled="loading" @click="cancel">{{ '取消' }}</el-button>
          <el-button :disabled="loading" type="primary" @click="confirmQuestionTemplate">{{ '确认' }}</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<style scoped>
.custom-tabs :deep(.el-tabs__nav-wrap)::after {
  display: none;
}
.custom-tabs :deep(.el-tabs__header) {
  margin-top: 0 !important;
}
.custom-tabs :deep(.el-tabs__content) {
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.custom-tabs :deep(.el-tab-pane) {
  flex: 1;
  width: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
</style>
