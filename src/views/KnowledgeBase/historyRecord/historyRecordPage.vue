<template>
  <div class="w-full h-full overflow-hidden flex flex-col pad-20">
    <SearchForm ref="SearchFormRef" :formConfig="filterConfig" :custom-key="'likeName'" @search="handleSearch" placeholder="请输入关键字">
      <template #buttonGroup>
        <div>
          <!-- TODO 暂无 -->
          <!-- <el-button v-permission="'system:historyRecord:export'" type="primary" @click="exportData" plain>导出</el-button> -->
        </div>
      </template>
    </SearchForm>
    <el-table
      :default-sort="{ prop: 'createTime', order: 'descending' }"
      :data="tableList"
      v-loading="loading"
      style="flex: 1"
      @sort-change="sortChange"
      @selection-change="handleSelectionChange"
      row-key="id"
      class="w-full">
      <el-table-column type="selection" width="55" />
      <el-table-column align="center" label="序号" width="55" type="index" fixed />
      <!-- <el-table-column align="center" v-if="getTitleType('projectName')" label="项目名称" prop="projectName" width="200" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.projectName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" v-if="getTitleType('bidSectionName')" label="标段号" prop="orgCode" width="180" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.orgCode ?? '-' }}
        </template>
      </el-table-column> -->
      <el-table-column align="center" label="标题" prop="title" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.title || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="智能体" prop="dialogName" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.dialogName || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="创建人" prop="code" width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row?.createBy?.name ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="创建时间" sortable="createTime" prop="createTime" width="180" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.createTime || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="center" width="150">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <el-button v-permission="'system:historyRecord:detail'" type="primary" link @click="showChatRecord(row)"> 详情 </el-button>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      class="pt-6 flex justify-end"
      @change="() => getDataList()"
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total">
    </BasePagination>
    <!-- 历史对话 详情 -->
    <chatRecord ref="chatRecordRef" />
  </div>
</template>
<script setup>
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import chatRecord from './components/chatRecord.vue';
// import { getTitleType } from '@/utils/titleTypeShow';
// import { download } from '@/utils/utils';
import { ref, onMounted } from 'vue';
// import { storeToRefs } from 'pinia';
// import { useUserStore } from '@/store/userStore';
import { SORT } from './constants';
import { chatQueryLogList } from '@/data/KnowledgeBase/knowledgeBase';
// const { userIdentity } = storeToRefs(useUserStore());
// const { orgId, projectId } = userIdentity.value;
const chatRecordRef = ref(null);
const loading = ref(false);
const filterConfig = ref([]);
const total = ref(0);
const searchParams = ref({});
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const tableList = ref([]);
const handleSearch = (params) => {
  paginationParams.value.pageNumber = 1;
  let { sort } = searchParams.value;
  searchParams.value = { ...params, sort };
  getDataList();
};
function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchParams.value.sortColumn = data.prop === 'createTime' ? 'create_time' : '';
  searchParams.value.sortType = SORT[data.order];
  getDataList();
}
// 列表选中
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};

// 历史对话 详情
function showChatRecord(row) {
  chatRecordRef.value.showDrawer(row);
}

// 列表
const getDataList = () => {
  loading.value = true;
  // searchParams.value.orgIds = orgList.value.map((item) => item.id);
  chatQueryLogList({
    ...searchParams.value,
    ...paginationParams.value,
    // orgId: orgId || '000000',
    // projectId: projectId || '000000',
  })
    .then((res) => {
      // console.log('chatQueryLogList res ===>', res);
      tableList.value = res?.data?.rows || [];
      total.value = res?.data?.total || 0;
      selectionList.value = [];
    })
    .finally(() => {
      loading.value = false;
    });
};
// 导出 TODO 暂无
// async function exportData() {
//   const params = {
//     ids: selectionList.value.map((item) => item.id),
//     orgIds: orgList.value?.length ? orgList.value?.map((item) => item?.id ?? '').filter(Boolean) : undefined,
//   };
//   await download('/system/bscEducationTrain/export', params);
// }

onMounted(() => {
  getDataList();
});
</script>
<style scoped lang="scss">
.pad-20 {
  padding: 20px;
}
</style>
