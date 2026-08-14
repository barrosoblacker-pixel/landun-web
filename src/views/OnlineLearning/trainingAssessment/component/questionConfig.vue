<script setup>
// 培训考核 - 题库配置
import { queryBindQuestionList, bindQuestion } from '@/data/onlineLearningApi/trainingAssessment.js';
import QuestionBankConfig from '../../perAss/component/QuestionBankConfig.vue';
import { useLoading } from '@/composables/useLoading';
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';

const mainRow = ref({});

const emits = defineEmits(['init']);

const { loading, wrapLoading } = useLoading();
// 配置页面状态
const configVisible = ref(false);
// 活动配置实例（仅保留题库相关字段）
const ActivityConfig = ref({
  sysActivityManagementVo: {},
  soCompetitionConfigurations: [],
});
// 默认展示tab（固定为题库配置）
const activeName = ref('questionBankConfig');

// 关联题库配置
const getBindQuestionList = (id) => {
  wrapLoading(async () => {
    if (!id) return;
    // 重置配置数据
    ActivityConfig.value = {
      sysActivityManagementVo: {},
      soCompetitionConfigurations: [],
    };

    await queryBindQuestionList({ trainingId: id }).then((res) => {
      const rawList = res?.data || [];

      const formattedList = rawList.map((item) => ({
        bankId: item.bankId,
        projectId: item.projectId,
        orgId: item.orgId,
        id: item.id,
      }));

      ActivityConfig.value = {
        sysActivityManagementVo: res?.data.sysActivityManagementVo ?? {},
        soCompetitionConfigurations: formattedList,
      };
    });
  });
};

// 取消/关闭弹窗
const cancel = () => {
  configVisible.value = false;
  activeName.value = 'questionBankConfig';
  // 重置配置数据
  ActivityConfig.value = {
    sysActivityManagementVo: {},
    soCompetitionConfigurations: [],
  };
};

// 提取所有选中的题目 ID
const extractSelectedQuestionIds = (selectedList) => {
  if (!selectedList || !Array.isArray(selectedList)) {
    return [];
  }

  return selectedList.map((item) => item.bankId).filter((id) => id); // 过滤掉空值
};

// 保存题库配置
const handleSubmit = async (type) => {
  if (!type && (!ActivityConfig.value.soCompetitionConfigurations || ActivityConfig.value.soCompetitionConfigurations.length === 0)) {
    ElMessage.warning('请至少勾选一个题库选项后再发布！');
    return;
  }

  wrapLoading(async () => {
    const selectedList = ActivityConfig.value.soCompetitionConfigurations || [];
    const questionIds = extractSelectedQuestionIds(selectedList);
    const params = {
      trainingId: mainRow.value?.id || '',
      projectId: mainRow.value?.projectId || '',
      orgId: mainRow.value?.orgId || '',
      bankIds: questionIds,
      saveMode: type,
    };

    try {
      const res = await bindQuestion(params);

      const isSuccess = res?.data?.code === 200 || res?.code === 200 || res?.success;

      if (isSuccess) {
        ElMessage.success(type ? '发布成功' : '保存成功');
        cancel();
        emits('init');
      } else {
        ElMessage.error(res?.data?.msg || res?.msg || '操作失败');
      }
    } catch (error) {
      console.error('提交失败:', error);
    }
  });
};

// 题库配置-更新选择的题库
const handleUpdateQuestionBankConfig = (data) => {
  ActivityConfig.value.soCompetitionConfigurations = data;
};

// 暴露给父组件的方法
defineExpose({
  config: (row) => {
    configVisible.value = true;
    mainRow.value = row ?? {};

    getBindQuestionList(row?.id ?? '');
  },
});
</script>

<template>
  <DrawerDialog
    v-model="configVisible"
    :size="'85%'"
    style="height: 100%; overflow: hidden"
    destroy-on-close
    :show-close="false"
    :before-close="cancel">
    <template #header>
      <div class="flex justify-between items-center">
        <div class="flex items-center gap-x-5px cursor-pointer" @click="cancel">
          <img style="width: 24px; height: 24px" src="@/assets/images/backIcon.png" alt="" />
          <div class="text-[17px] color-[#027EFA]">{{ '返回' }}</div>
        </div>
        <div>
          <el-button type="primary" plain :disabled="mainRow.state === 'ENDED' || mainRow.state === 'IN_PROGRESS'" @click="() => handleSubmit(false)"
            >保存</el-button
          >
          <el-button type="primary" @click="() => handleSubmit(true)" :disabled="mainRow.state === 'ENDED' || mainRow.state === 'IN_PROGRESS'"
            >保存并发布</el-button
          >
        </div>
      </div>
    </template>
    <div class="w-full h-full flex flex-col overflow-hidden" v-loading="loading">
      <div class="flex-1 overflow-hidden">
        <!-- 仅保留题库配置tab -->
        <QuestionBankConfig
          :activityPage="'training'"
          :checkData="ActivityConfig?.soCompetitionConfigurations ?? []"
          @update="handleUpdateQuestionBankConfig"
          :readonly="false" />
      </div>
    </div>
  </DrawerDialog>
</template>
<style scoped lang="scss">
// 仅保留必要的样式
:deep(.el-overlay) {
  .el-drawer {
    height: 100%;
    overflow: hidden;
  }
}
:deep(.el-tabs) {
  padding: 10px 10px;
  display: flex;
  flex-direction: column;
  width: 100%;
  height: 100%;
  overflow: hidden;

  .el-tabs__content {
    flex: 1;
    overflow: hidden;
    height: 100%;

    .el-tab-pane {
      height: 100%;
      width: 100%;
      overflow: hidden;
    }
  }
  .el-tabs__header {
    margin-top: 10px;
    .el-tabs__item {
      font-size: 15px;
    }
  }
}

/* 题库展示同一行不换行 */
// :deep(.application-content) {
//   .tree-box {
//     overflow-x: auto;
//     display: flex;
//     flex-wrap: nowrap;
//     margin: 0 -10px;
//     padding-bottom: 10px;

//     .tree-item {
//       flex: 0 0 300px;
//       margin: 0 10px 20px;
//       width: 300px;

//       .tree-item-title {
//         width: 100%;
//         overflow: hidden;
//         text-overflow: ellipsis;
//         white-space: nowrap;
//       }

//       :deep(.el-tree) {
//         max-height: 400px;
//         overflow-y: auto;
//         width: 100%;
//       }
//     }
//   }
// }
</style>
