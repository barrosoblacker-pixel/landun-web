<script setup lang="ts">
import type { ActivityListVo, projectAverageScoreVo, regionNameAverageScoreVo } from '@/data/onlineLearningApi/eventManagementApi';
import RankTable from './RankTable.vue';
import { storeToRefs } from 'pinia';
import { useLoading } from '@/composables/useLoading';
import { computed, onMounted, ref } from 'vue';
import { useUserStore } from '@/store/userStore';
import { List_Color } from '@/views/OnlineLearning/onlineQuiz/index.config';
const { userIdentity } = storeToRefs(useUserStore());
const props = defineProps<{ data: ActivityListVo; rankList: projectAverageScoreVo[]; regionList: regionNameAverageScoreVo[] }>();
const { loading } = useLoading();

const showTab = computed(() => {
  // 参建三方-建设、监理、施工 且行业监管竞赛 不展示
  return !['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'].includes(userIdentity.value?.type || '') && props.data?.competitionType === '0';
});
const showJS = computed(() => {
  // 参建三方-监理、施工 且行业监管竞赛 不展示
  return !['SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'].includes(userIdentity.value?.type || '') && props.data?.competitionType === '0';
});
const showJL = computed(() => {
  // 参建三方-施工 且行业监管竞赛 不展示
  return !['CONSTRUCTION_COMPANY'].includes(userIdentity.value?.type || '') && props.data?.competitionType === '0';
});
const activeName = ref('CONSTRUCT');
onMounted(() => {
  if (!showJL.value && !showJS.value) {
    activeName.value = 'SELF';
  } else if (showJS.value) {
    activeName.value = 'CONSTRUCT';
  } else if (showJL.value) {
    activeName.value = 'SUPERVISOR';
  } else {
    // 默认展示建设
    activeName.value = 'CONSTRUCT';
  }
});
</script>
<template>
  <div class="flex gap-x-10px w-full h-full overflow-hidden" v-loading="loading">
    <!-- 地市成绩 -->
    <el-card v-if="showTab && data?.competitionType === '0'" :header="'地市成绩'" class="w-300px h-full overflow-y-hidden flex flex-col">
      <table class="w-full h-full">
        <tbody class="w-full h-full flex flex-col gap-y-3px overflow-y-auto pb-10px">
          <tr class="w-full flex px-10px justify-start">
            <td class="w-40px text-center">排名</td>
            <td class="w-80px text-center">项目名称</td>
            <td class="text-center w-60px ml-auto">平均分</td>
          </tr>
          <tr
            class="w-full flex px-10px justify-start py-3px"
            v-for="(item, index) in regionList"
            :key="item.avgScore"
            :class="List_Color[index] || ''">
            <td class="w-40px flex items-center justify-center">
              <span class="rank">{{ index + 1 }}</span>
            </td>
            <td class="w-80px text-center truncate">
              <el-tooltip :content="item?.regionName ?? ''">{{ item?.regionName ?? '-' }}</el-tooltip>
            </td>
            <td class="text-center w-60px ml-auto">{{ item.avgScore ?? 0 }}</td>
          </tr>
        </tbody>
      </table>
    </el-card>

    <el-card v-if="showTab && data?.competitionType === '0'" :header="'项目成绩'" class="w-300px h-full overflow-y-hidden flex flex-col">
      <table class="w-full h-full">
        <tbody class="w-full h-full flex flex-col gap-y-3px overflow-y-auto pb-10px">
          <tr class="w-full flex px-10px justify-start">
            <td class="w-40px text-center">排名</td>
            <td class="w-80px text-center">项目名称</td>
            <td class="text-center w-60px ml-auto">平均分</td>
          </tr>
          <tr
            class="w-full flex px-10px justify-start py-3px"
            v-for="(item, index) in rankList"
            :key="item.avgScore"
            :class="List_Color[index] || ''">
            <td class="w-40px flex items-center justify-center">
              <span class="rank">{{ index + 1 }}</span>
            </td>
            <td class="w-80px text-center truncate">
              <el-tooltip :content="item?.proName ?? ''">{{ item?.proName ?? '-' }}</el-tooltip>
            </td>
            <td class="text-center w-60px ml-auto">{{ item.avgScore ?? 0 }}</td>
          </tr>
        </tbody>
      </table>
    </el-card>
    <div class="tabsRank flex-1 overflow-hidden">
      <el-tabs v-model="activeName">
        <template v-if="showJS">
          <el-tab-pane label="建设单位成绩" name="CONSTRUCT">
            <RankTable v-if="activeName === 'CONSTRUCT'" type="CONSTRUCT" :id="data.id" :competitionType="data.competitionType" />
          </el-tab-pane>
        </template>
        <template v-if="showJL">
          <el-tab-pane label="监理标段成绩" name="SUPERVISOR">
            <RankTable v-if="activeName === 'SUPERVISOR'" type="SUPERVISOR" :id="data.id" :competitionType="data.competitionType" />
          </el-tab-pane>
        </template>
        <template v-if="showJL">
          <el-tab-pane label="施工标段成绩" name="CONSTRUCTION">
            <RankTable v-if="activeName === 'CONSTRUCTION'" type="CONSTRUCTION" :id="data.id" :competitionType="data.competitionType" />
          </el-tab-pane>
        </template>
        <el-tab-pane label="个人成绩" name="SELF">
          <RankTable v-if="activeName === 'SELF'" type="SELF" :id="data.id" :competitionType="data.competitionType" />
        </el-tab-pane>
      </el-tabs>
    </div>
  </div>
</template>
<style scoped lang="scss">
@use '../rankClass.scss';
:deep(.el-card__header) {
  border: 0px !important;
  font-weight: bold;
}

:deep(.el-table-v2__header-row) {
  border: 0 !important;
}

:deep(.el-table-v2__row) {
  border: 0 !important;
}

:deep(.el-card__body) {
  padding: 0 10px 20px !important;
  flex: 1;
  overflow: hidden;
}
</style>
