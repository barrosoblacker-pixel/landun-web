<script setup lang="ts">
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
import { getAgainConfirmDetail } from '@/data/examination/examinationApi';
import type { InitiateListVo } from '@/data/examination/examinationType';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { ref } from 'vue';
const { loading, wrapLoading } = useLoading();
// 打开意见弹窗
const ExpertViewVisible = ref<boolean>(false);
// 确认数据
const confirmDetailList = ref<InitiateListVo[]>([]);
// 关闭意见弹窗
const closeOpinionDialog = () => {
  ExpertViewVisible.value = false;
};

// 获取意见详情
const getExpertConfirmDetail = (id: string) => {
  wrapLoading(async () => {
    await getAgainConfirmDetail({ opinionId: id }).then((res) => {
      confirmDetailList.value = res?.data ?? [];
    });
  });
};

defineExpose<{
  openExpertConfirmDialog: (id: string) => void;
}>({
  openExpertConfirmDialog: (id: string) => {
    ExpertViewVisible.value = true;
    getExpertConfirmDetail(id);
  },
});
</script>
<template>
  <DefaultDialog title="专家组长二次确认详情" v-model="ExpertViewVisible" :before-close="closeOpinionDialog" destroy-on-close>
    <el-form label-position="top" v-loading="loading" class="w-full h-60vh overflow-x-hidden overflow-y-auto gap-y-20px px-10px flex flex-col">
      <template v-if="confirmDetailList?.length">
        <div v-for="item in confirmDetailList" :key="item.id" class="OpinionCard">
          <el-row :gutter="24" class="gap-y-15px">
            <el-col :span="24">
              <span>附件：</span>
              <FileUpload :show-del="false" :limit="item.confirmFileList?.length" :show-upload-btn="false" v-model="item.confirmFileList">
                <template #default>
                  <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                </template>
              </FileUpload>
            </el-col>
            <el-col :span="24">
              <span>说明：</span>
              <span>{{ item.confirmIllustrate ?? '-' }}</span>
            </el-col>
            <el-col :span="24">
              <el-row>
                <el-col :span="8">
                  <span>发起人：</span>
                  <span>{{ item.sponsorName ?? '-' }}</span>
                </el-col>
                <el-col :span="8">
                  <div class="w-full flex">
                    <span>发起日期：</span>
                    <el-tooltip :content="item.commitDate" placement="top">
                      <span class="truncate flex-1">{{ item.commitDate ?? '-' }}</span>
                    </el-tooltip>
                  </div>
                </el-col>
              </el-row>
            </el-col>
            <el-col :span="24">
              <div class="border-b-1px border-dashed border-[#999] my-10px"></div>
            </el-col>
            <el-col :span="8">
              <span>结果：</span>
              <span>{{ item?.result === true ? '同意' : item?.result === false ? '不同意' : '-' }}</span>
            </el-col>
            <el-col :span="8">
              <span>确认人：</span>
              <span>{{ item.confirmPersonName ?? '-' }}</span>
            </el-col>
            <el-col :span="8">
              <div class="w-full flex">
                <span>确认日期：</span>
                <el-tooltip :content="item.confirmDate" placement="top">
                  <span class="flex-1 truncate">{{ item.confirmDate ?? '-' }}</span>
                </el-tooltip>
              </div>
            </el-col>
            <el-col :span="24" v-if="item?.feedback?.length">
              <span>反馈说明：</span>
              <span>{{ item.feedback ?? '-' }}</span>
            </el-col>
            <el-col :span="24">
              <span>附件：</span>
              <FileUpload :show-del="false" :limit="item.confirmFileList?.length" :show-upload-btn="false" v-model="item.feedbackFileList">
                <template #default>
                  <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                </template>
              </FileUpload>
            </el-col>
          </el-row>
        </div>
      </template>
      <el-empty v-else class="w-full h-full" description="暂无数据" />
    </el-form>
  </DefaultDialog>
</template>
<style scoped lang="scss">
.OpinionCard {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 10px;
  font-size: 15px;
}
</style>
