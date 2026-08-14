<script setup lang="ts">
import { getReportReviewDetailInfo } from '@/data/hazardReport/hazard_reportApi';
import { useLoading } from '@/composables/useLoading';
import { HAZARD_TYPE_ENUM, IDENTITY_TYPE } from '@/views/HazardReport/reportReview/index.config';
import { computed, ref } from 'vue';
import { ReportReviewFormVo, ReportReviewListVo } from '@/data/hazardReport/hazard_reportType';
import { assign } from 'lodash';
import AppViewer from '@/components/biz/AppViewer.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const { loading, wrapLoading } = useLoading();
const modalOpen = ref<boolean>(false);
const detailInfo = ref<ReportReviewFormVo>({});
const sid = ref<string>('');
const rowData = ref<ReportReviewListVo>({});

// 开启后事件
function handleOpened() {
  wrapLoading(async () => {
    await getReportReviewDetailInfo(sid.value).then((res) => {
      assign(detailInfo.value, { ...res?.data, orgCode: rowData.value?.orgCode });
    });
  });
}

// 问题类型对应详情描述渲染
const renderText = computed(() => {
  switch (detailInfo.value?.type) {
    case 'HIDDEN_PROBLEM':
      return '隐患';
    case 'SUGGESTION':
      return '合理化建议';
    case 'PROBLEM_COMPLAINT':
      return '投诉';
    default:
      return '隐患';
  }
});

// 问题类型对应详情内容渲染开关
const renderFlag = computed(() => detailInfo.value?.type === 'HIDDEN_PROBLEM');

// dialog关闭事件
function handleClose() {
  detailInfo.value = {};
  modalOpen.value = false;
}

defineExpose<{
  open: (row: ReportReviewListVo) => void;
}>({
  open: (row: ReportReviewListVo) => {
    sid.value = row?.id ?? '';
    modalOpen.value = true;
    rowData.value = row;
  },
});
</script>
<template>
  <DefaultDialog width="800px" title="详情" :model-value="modalOpen" @opened="handleOpened" :before-close="handleClose" destroy-on-close>
    <div v-loading="loading" style="max-height: 60vh; overflow: auto">
      <div class="title">{{ '问题描述' }}</div>
      <div class="content">
        <el-row>
          <el-col class="mb-4" :span="24"> 标段号：{{ detailInfo?.orgCode || '-' }} </el-col>
          <el-col class="mb-4" :span="24"> 问题编号：{{ detailInfo?.num || '-' }} </el-col>
          <el-col class="mb-4" :span="24"> 报告方式：{{ IDENTITY_TYPE[detailInfo?.open ?? ''] || '-' }} </el-col>
          <el-col class="mb-4" :span="24">姓名：{{ detailInfo?.open === '1' ? detailInfo?.name || '' : '****' }}</el-col>
          <el-col class="mb-4" :span="24">联系方式：{{ detailInfo?.open === '1' ? detailInfo?.phoneNumber || '' : '****' }}</el-col>
          <el-col v-if="renderFlag" class="mb-4" :span="24">问题类型：{{ HAZARD_TYPE_ENUM[detailInfo?.type ?? ''] ?? '-' }}</el-col>
          <el-col class="mb-4" :span="24">{{ `${renderText}类型：` }}{{ detailInfo?.pdTypeName || '-' }}</el-col>
          <el-col class="mb-4" :span="24">{{ `${renderText}类别：` }}{{ detailInfo?.pdCategoryName || '-' }}</el-col>
          <el-col class="mb-4" :span="24"
            >隐患所在网格区域：
            <div>{{ detailInfo?.pileRegion || '-' }}</div></el-col
          >
          <el-col class="mb-4" :span="24"
            >{{ `${renderText}描述：` }}
            <div>{{ detailInfo?.description || '-' }}</div></el-col
          >
          <el-col class="mb-4" :span="24" v-if="renderFlag"
            >问题依据：
            <div>{{ detailInfo?.basis || '-' }}</div></el-col
          >
          <el-col class="mb-4" :span="24"
            >整改建议：
            <div>{{ detailInfo?.rectificationSuggestions || '-' }}</div></el-col
          >
          <el-col class="mb-4" :span="24" v-if="detailInfo?.fileData?.length"
            >{{ `${renderText}照片：` }}
            <AppViewer :viewerType="'picture'" :fileList="detailInfo?.fileData" />
          </el-col>
        </el-row>
      </div>
    </div>
  </DefaultDialog>
</template>
<style lang="scss" scoped>
.title {
  font-size: 16px;
  color: var(--el-text-color-primary);
  margin-bottom: 10px;
}
.content {
  padding: 24px;
  background-color: var(--el-color-info-light-8);
  margin-bottom: 24px;
}
</style>
