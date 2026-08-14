<script setup lang="ts">
import { useLoading } from '@/composables/useLoading';
import { List_Color } from '@/views/OnlineLearning/onlineQuiz/index.config';
import { getRankingListApi, RankType, type ActivityPeopleVo } from '@/data/onlineLearningApi/eventManagementApi';
import { onMounted, ref } from 'vue';
import BasePagination from '@/components/base/BasePagination.vue';
const { loading, wrapLoading } = useLoading();
const props = defineProps<{ type: keyof typeof RankType; id?: string; competitionType?: string }>();
// 分页参数
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
// 排名列表
const rankList = ref<ActivityPeopleVo[]>([]);
// 列表条数
const total = ref(0);

const handleIndex = (num: number) => {
  return num + (paginationParams.value.pageNumber - 1) * paginationParams.value.pageSize;
};

const getList = () => {
  wrapLoading(async () => {
    if (props.type && props.id) {
      const params = {
        ...paginationParams.value,
        activityManagement: RankType[props.type],
        id: props.id ?? '',
      };
      await getRankingListApi(params).then((res) => {
        rankList.value = res.rows ?? [];
        total.value = res.total ?? 0;
      });
    }
  });
};
onMounted(() => getList());
</script>
<template>
  <div class="w-full h-full overflow-hidden py-10px flex flex-col" v-loading="loading">
    <el-table :data="rankList" style="flex: 1" show-overflow-tooltip>
      <el-table-column label="排名" width="60" align="center" class-name="indexStyle">
        <template #default="{ $index }">
          <div :class="List_Color[handleIndex($index)] || ''">
            <div class="rank" :style="{ color: handleIndex($index) <= 2 ? '#fff' : '#606366' }">{{ handleIndex($index + 1) }}</div>
          </div>
        </template>
      </el-table-column>
      <el-table-column v-if="type === 'SELF'" label="姓名" width="300" align="center" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.name || '-' }}
        </template>
      </el-table-column>
      <el-table-column v-if="competitionType === '0'" label="项目名称" align="center" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.proName || '-' }}
        </template>
      </el-table-column>
      <el-table-column v-if="competitionType === '0'" label="标段号" align="center" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.orgCode || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="单位名称" align="center" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.unitName || '-' }}
        </template>
      </el-table-column>
      <el-table-column :label="type === 'SELF' ? '得分' : '平均分'" width="100" align="center">
        <template #default="{ row }">
          {{ row.avgScore || '-' }}
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      v-show="total > 0"
      :total="total"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      @change="() => getList()" />
  </div>
</template>
<style scoped lang="scss">
.rank {
  box-shadow: 1px 1px rgba(0, 0, 0, 0.2);
  width: 17px;
  height: 17px;
  border-radius: 50%;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
}
.first .rank {
  background-color: #ff9e73;
}

.second .rank {
  background-color: #ffcf6f;
}

.third .rank {
  background-color: #75bcff;
}

:deep(.el-table--default .indexStyle) {
  padding: 0 !important;

  .cell {
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    overflow: visible;
    padding: 0 !important;
  }
}
</style>
