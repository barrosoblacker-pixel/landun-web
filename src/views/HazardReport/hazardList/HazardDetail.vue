<script setup lang="ts">
import { HazardListVo } from '@/data/hazardReport/hazard_reportType';
import { getDangerListDetail } from '@/data/hazardReport/hazard_reportApi';
import { useLoading } from '@/composables/useLoading';
import { ref } from 'vue';
import { assign } from 'lodash';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';

const { loading, wrapLoading } = useLoading();
const modalOpen = ref<boolean>(false);
const detailInfo = ref<HazardListVo>({
  pdTypeName: '',
  pdCategoryName: '',
  description: '',
  basis: '',
});
const rowData = ref<HazardListVo>();

// 开启后事件
function handleOpened() {
  wrapLoading(async () => {
    await getDangerListDetail(rowData.value?.id || '').then((res) => {
      assign(detailInfo.value, res?.data);
    });
  });
}

// dialog关闭事件
function handleClose() {
  detailInfo.value = {
    pdTypeName: '',
    pdCategoryName: '',
    description: '',
    basis: '',
  };
  modalOpen.value = false;
}

defineExpose<{
  open: (row: HazardListVo) => void;
}>({
  open: (row: HazardListVo) => {
    rowData.value = row;
    modalOpen.value = true;
  },
});
</script>
<template>
  <DefaultDialog title="详情" :model-value="modalOpen" @opened="handleOpened" :before-close="handleClose" destroy-on-close>
    <div v-loading="loading">
      <el-row :gutter="20">
        <el-col :span="24" class="mb-2"> 隐患类别：{{ rowData?.pdCategoryName || '-' }} </el-col>
        <el-col :span="24" class="mb-2"> 隐患类型：{{ rowData?.pdTypeName || '-' }} </el-col>
        <el-col :span="24" class="mb-2"> 隐患描述：{{ detailInfo.description || '-' }} </el-col>
        <el-col :span="24" class="mb-2"> 依据：{{ detailInfo?.basis || '-' }} </el-col>
        <el-col :span="24" class="mb-2"> 创建人：{{ detailInfo?.createBy?.name || '-' }} </el-col>
        <el-col :span="24" class="mb-2"> 创建时间：{{ detailInfo.createTime || '-' }} </el-col>
      </el-row>
      <!-- <el-descriptions :column="4">
        <el-descriptions-item label="隐患类别：" :span="2">{{ rowData?.pdCategoryName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="隐患类型：" :span="2">{{ rowData?.pdTypeName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="隐患描述：" :span="4" class-name="custom-content">
          {{ detailInfo.description || '-' }}
        </el-descriptions-item>
        <el-descriptions-item label="依据：" :span="4"> {{ detailInfo?.basis || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建人：" :span="2">{{ detailInfo?.createBy?.name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="创建时间：" :span="2">{{ detailInfo.createTime || '-' }}</el-descriptions-item>
      </el-descriptions> -->
    </div>
  </DefaultDialog>
</template>
<style scoped lang="scss">
:deep(.el-descriptions__cell) {
  display: flex;
  flex-shrink: 0;
}

:deep(.custom-content) {
  display: flex;
  flex: 1;
  justify-content: space-between;
  white-space: pre-wrap;
}
</style>
