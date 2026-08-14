<script setup lang="ts">
import AppViewer from '@/components/biz/AppViewer.vue';
import { useLoading } from '@/composables/useLoading';
import { getTeamMembersOpinionsList } from '@/data/examination/examinationApi';
import type { StartExaminationVo } from '@/data/examination/examinationType';
import { ref, watch } from 'vue';
const { loading, wrapLoading } = useLoading();
const props = defineProps<{ actionData: StartExaminationVo }>();
const TeamMembersOpinionsList = ref<StartExaminationVo[]>([{}, {}]);
const getList = () => {
  wrapLoading(async () => {
    const params = { planId: props.actionData?.planId ?? '', reviewId: props.actionData?.reviewId ?? '', leaderFlag: false };
    await getTeamMembersOpinionsList(params).then((res) => {
      TeamMembersOpinionsList.value = res?.data ?? [];
    });
  });
};

watch(
  () => props.actionData,
  () => {
    if (props.actionData) getList();
  },
  { immediate: true }
);
</script>
<template>
  <div class="w-full h-full overflow-x-hidden overflow-y-auto gap-y-20px flex flex-col" v-loading="loading">
    <div v-for="item in TeamMembersOpinionsList" :key="item.id" class="OpinionCard">
      <el-row :gutter="24" class="gap-y-20px">
        <el-col :span="12">
          <span>姓名：</span>
          <span>{{ item.expertName ?? '-' }}</span>
        </el-col>
        <el-col :span="12">
          <span>专业：</span>
          <span>{{ item.major ?? '-' }}</span>
        </el-col>
        <el-col :span="24">
          <span>论证意见：</span>
          <span>{{ item.opinion ?? '-' }}</span>
        </el-col>
        <el-col :span="24">
          <span>附件：</span>
          <AppViewer v-if="item?.annexList?.length" :viewer-type="'file'" :file-list="item?.annexList ?? []" />
          <span v-else>{{ '-' }}</span>
        </el-col>
      </el-row>
    </div>
  </div>
</template>
<style scoped lang="scss">
.OpinionCard {
  background: #f9f9f9;
  padding: 20px;
  border-radius: 10px;
  font-size: 15px;
}
</style>
