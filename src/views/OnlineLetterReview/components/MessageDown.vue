<script setup lang="ts">
import dayjs from 'dayjs';
import SvgIcon from '@/components/base/SvgIcon.vue';
import OpinionDialog from './OpinionDialog.vue';
import ExpertConfirmDialog from './ExpertConfirmDialog.vue';
import AppViewer from '@/components/biz/AppViewer.vue';
import type { StartExaminationVo } from '@/data/examination/examinationType';
import { computed, ref } from 'vue';
const OpinionDialogRef = ref<InstanceType<typeof OpinionDialog> | null>(null);
const ExpertConfirmDialogRef = ref<InstanceType<typeof ExpertConfirmDialog> | null>(null);
const props = defineProps<{
  actionData: StartExaminationVo;
}>();

const mainData = computed(() => props.actionData);
// 添加/修改论证总意见
const handleAddOrUpdate = (type: string) => {
  OpinionDialogRef.value?.openOpinionDialog(type, props.actionData);
};
const emits = defineEmits<{
  (e: 'init'): void;
}>();

// 组长确认
const handleConfirm = (type: 'confirm' | 'view', data: StartExaminationVo) => {
  ExpertConfirmDialogRef.value?.openExpertConfirmDialog(type, data);
};

const isTimeExpired = () => {
  if (!mainData.value?.endTime) return false;
  return dayjs().isAfter(dayjs(mainData.value.endTime)); // 更可靠的时间比较
};

// 暴露方法给父组件使用
defineExpose<{
  preview: () => void;
  change: () => void;
  confirm: () => void;
}>({
  preview: () => {
    console.log('preview');
  },
  change: () => {
    console.log('change');
  },
  confirm: () => {
    console.log('confirm');
  },
});
</script>
<template>
  <div class="aaa w-full h-auto flex flex-col gap-y-10px">
    <div class="flex items-center gap-x-10px bg-[#E6F2FF] p-10px rounded-5px">
      <SvgIcon color="#0780F8" :size="18" icon="expertMessage" />
      <div class="text-[13px] flex gap-x-5px items-center">
        <div>论证内容/资料名称,</div>
        <AppViewer :viewer-type="'custom'" :file-url="mainData?.planUrl ?? ''" autoWidth>
          <template #custom>
            <div class="flex-1"><el-button link type="primary">点击预览</el-button></div>
          </template>
        </AppViewer>
      </div>
    </div>
    <template v-if="mainData.leaderFlag">
      <div class="flex items-center gap-x-10px bg-[#E6F2FF] p-10px rounded-5px">
        <SvgIcon color="#0780F8" :size="18" icon="expertMessage" />
        <div class="text-[13px] flex gap-x-5px items-center">
          <span>论证总意见待添加,</span>
          <el-button :disabled="isTimeExpired()" link type="primary" @click="() => handleAddOrUpdate('change')">点击添加/编辑</el-button>
        </div>
      </div>
      <div v-if="mainData.leaderList?.length" class="flex items-center gap-x-10px bg-[#E6F2FF] p-10px rounded-5px">
        <SvgIcon color="#0780F8" :size="18" icon="expertMessage" />
        <div class="text-[13px] flex gap-x-5px items-center">
          <span>专家组长二次确认,</span>
          <el-button link type="primary" @click="() => handleConfirm('confirm', mainData)">点击确认</el-button>
        </div>
      </div>
    </template>

    <OpinionDialog ref="OpinionDialogRef" @init="() => emits('init')" />
    <ExpertConfirmDialog ref="ExpertConfirmDialogRef" />
  </div>
</template>
