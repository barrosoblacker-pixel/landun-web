<script setup lang="ts">
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
import type { examinationFormVo } from '@/data/examination/examinationType';
import { ref } from 'vue';
import { queryExaminationDetail } from '@/data/examination/examinationApi';
const shouldShowDetail = ref(false);
const { loading, wrapLoading } = useLoading();
const reviewForm = ref<examinationFormVo>({});

const getExaminationDetail = async (id: string) => {
  wrapLoading(async () => {
    await queryExaminationDetail(id).then((res) => {
      reviewForm.value = res?.data;
    });
  });
};

const cancelDialog = () => {
  shouldShowDetail.value = false;
  reviewForm.value = {};
};

defineExpose<{
  open: (id: string) => void;
}>({
  open(id: string) {
    shouldShowDetail.value = true;
    getExaminationDetail(id);
  },
});
</script>

<template>
  <DefaultDialog width="686" title="详情" v-model="shouldShowDetail" destroy-on-close :before-close="cancelDialog">
    <div class="w-full h-full px-10px">
      <el-form v-loading="loading" :model="reviewForm">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="名称：" prop="reviewName">
              <el-tooltip :content="reviewForm.reviewName" placement="top-start">
                <span class="truncate"> {{ reviewForm.reviewName ?? '-' }}</span>
              </el-tooltip>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="开始日期：" prop="startTime">
              {{ reviewForm.startTime ?? '-' }}
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束日期：" prop="endTime">
              {{ reviewForm.endTime ?? '-' }}
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="评审内容：" prop="reviewPlans">
              <span>{{
                reviewForm.reviewPlans
                  ?.map((item) => item.name)
                  .filter(Boolean)
                  .join('、') || '-'
              }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="专家组长：" prop="experts">
              <span>{{
                reviewForm.experts
                  ?.map((item) => item.name)
                  .filter(Boolean)
                  .join('、') || '-'
              }}</span>
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="专家组员：" prop="expertMembers">
              <span>{{
                reviewForm.expertMembers
                  ?.map((item) => item.name)
                  .filter(Boolean)
                  .join('、') || '-'
              }}</span>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
  </DefaultDialog>
</template>
<style scoped>
.el-form-item {
  margin-bottom: 10px;
}
</style>
