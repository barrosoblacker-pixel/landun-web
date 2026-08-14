<script setup lang="ts">
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
import { getBidHistoryDetail, getProjectHistoryDetail, type HistoryApplicationVo, type HistoryApplyDetailVo } from '@/data/projectAccess';
import { ref } from 'vue';
import ProjectInfo from './ProjectInfo.vue';
import { HistoryApplicationStatus } from '@/enums/userAuditEnum';
import { BidSectionType } from '@/enums/global';
import AppViewer from '@/components/biz/AppViewer.vue';
const { loading, wrapLoading } = useLoading();
const data = ref<HistoryApplicationVo>({});
// 历史申请详情弹窗
const applicationDetailDialog = ref(false);
// 历史申请详情数据
const applicationDetail = ref<HistoryApplyDetailVo>({});
// 详情弹窗开启事件
const handleOpened = () => {
  wrapLoading(async () => {
    if (data.value?.id) {
      if (data.value.type === 'PROJECT') {
        await getProjectHistoryDetail({ id: data.value.id ?? '' }).then((res) => {
          applicationDetail.value = res.data ?? {};
        });
      } else if (data.value.type === 'ORG') {
        await getBidHistoryDetail({ id: data.value.id ?? '' }).then((res) => {
          applicationDetail.value = res.data ?? {};
        });
      }
    }
  });
};

defineExpose<{
  open: (params: HistoryApplicationVo) => void;
}>({
  open: (params: HistoryApplicationVo) => {
    applicationDetailDialog.value = true;
    data.value = params;
  },
});
</script>

<template>
  <DefaultDialog destroy-on-close v-model="applicationDetailDialog" title="详情" @opened="handleOpened">
    <div v-loading="loading" class="px-10px">
      <h2 class="title">{{ '申请信息' }}</h2>
      <div class="rounded-5px bg-#F9F9F9">
        <ProjectInfo :data="applicationDetail" v-if="data.type === 'PROJECT'" />
        <el-form v-if="data.type === 'ORG'">
          <el-row>
            <el-col :span="12">
              <el-form-item label="申请接入项目：">
                <span class="truncate">{{ applicationDetail?.projectName ?? '-' }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="标段类型：">
                <span class="truncate">{{ BidSectionType[(applicationDetail?.type as keyof typeof BidSectionType) ?? ''] ?? '-' }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="标段号：">
                <span class="truncate">{{ applicationDetail?.code ?? '-' }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="单位名称：">
                <span class="truncate">{{ applicationDetail?.name ?? '-' }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="applicationDetail.type === 'SUPERVISOR_SECTION'">
              <el-form-item label="监理的施工标段：">
                <span class="truncate">{{ applicationDetail?.childOrgList?.join(',') || '-' }}</span>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="applicationDetail.orgLogo">
              <el-form-item label="LOGO：">
                <AppViewer :file-url="applicationDetail?.orgLogo?.filePath ?? ''" :text="'查看'" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <h2 class="title">{{ '审核信息' }}</h2>
      <div class="rounded-5px">
        <el-form>
          <el-form-item label="审核结果：">{{ applicationDetail.status ? HistoryApplicationStatus[applicationDetail.status] : '-' }}</el-form-item>
          <el-form-item label="备注：">{{ applicationDetail.remark ?? '-' }}</el-form-item>
        </el-form>
      </div>
    </div>
  </DefaultDialog>
</template>
<style scoped lang="scss">
:deep(.el-form) {
  margin: 10px 0 20px;
  background-color: #f9f9f9;
  border-radius: 10px;
  padding: 10px 20px;
}

.title {
  font-weight: bold;
}
</style>
