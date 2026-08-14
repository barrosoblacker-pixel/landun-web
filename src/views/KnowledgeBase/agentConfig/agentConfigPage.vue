<template>
  <div class="w-full h-full overflow-hidden flex flex-col pad-20">
    <SearchForm ref="SearchFormRef" :formConfig="filterConfig" :custom-key="'name'" @search="handleSearch" placeholder="智能体名称">
      <template #buttonGroup>
        <div>
          <el-button v-permission="'system:agentConfig:add'" type="primary" plain @click="showoperateAgentDialog(null, 'add')">新增</el-button>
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
      <el-table-column align="center" label="图片" prop="files" width="100" show-overflow-tooltip>
        <template #default="{ row }">
          <el-image
            @click="handlePreview(row.files?.[0]?.filePath)"
            :src="defile(row.files?.[0]?.filePath) + '?' + new Date().getTime()"
            alt="----"
            class="w-[30px] h-[30px] cursor-pointer" />
        </template>
      </el-table-column>
      <el-table-column align="center" label="智能体名称" prop="name" width="200" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.name || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="描述" prop="description" width="200" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.description || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="开启推送" prop="push" show-overflow-tooltip>
        <template #default="{ row }">
          <el-switch
            v-permission="'system:agentConfig:push'"
            v-model="row.push"
            :active-value="true"
            :inactive-value="false"
            @change="
              (v) => {
                updateAgentPush(v, row);
              }
            " />
        </template>
      </el-table-column>
      <el-table-column align="center" label="启用状态" prop="used" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.used ? '启用' : '停用' }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="是否内置" prop="init" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.init ? '是' : '否' }}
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
      <el-table-column label="操作" fixed="right" align="center" min-width="200">
        <template #default="{ row }">
          <div class="flex items-center justify-center">
            <el-button v-permission="'system:agentConfig:update'" type="primary" link @click="showoperateAgentDialog(row, 'edit')"> 编辑 </el-button>
            <el-button v-permission="'system:agentConfig:detail'" type="primary" link @click="showoperateAgentDialog(row, 'detail')">
              详情
            </el-button>
            <el-button v-permission="'system:agentConfig:delete'" type="danger" :disabled="row.used" link @click="deleteDangerFunc(row)">
              删除</el-button
            >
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
    <operateAgentDialog @refreshData="getDataList" ref="operateAgentDialogRef" />
  </div>
</template>
<script setup>
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
// import { getTitleType } from '@/utils/titleTypeShow';
import { handlePreview } from '@/utils/file';
import { defile } from '@/utils/jsencrypt';
import { ref, onMounted } from 'vue';
// import { storeToRefs } from 'pinia';
// import { useUserStore } from '@/store/userStore';
import { agentQueryPage, agentPush, agentDelete } from '@/data/KnowledgeBase/agent';
import operateAgentDialog from './component/operateAgentDialog.vue';
import { SORT } from './constants';
// const { userIdentity } = storeToRefs(useUserStore());
// const { orgId, projectId } = userIdentity.value;
const operateAgentDialogRef = ref(null);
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

// 推送状态 开启关闭
const updateAgentPush = async (v, row) => {
  try {
    const params = {
      ...row,
      push: v,
    };
    const res = await agentPush(params);
    if (res.code == 200) {
      ElMessage.success('切换成功');
      getDataList();
      // selectionList.value = [];
    }
  } catch {
    console.error('操作失败:', error);
  }
};

// dialog
function showoperateAgentDialog(row, type) {
  operateAgentDialogRef.value.showDialog(row || null, type);
}
// 列表
const getDataList = () => {
  loading.value = true;
  agentQueryPage({
    ...searchParams.value,
    ...paginationParams.value,
    // orgId: orgId || '000000',
    // projectId: projectId || '000000',
  })
    .then((res) => {
      // console.log('agentQueryPage res ===>', res);
      tableList.value = res?.data?.rows || [];
      total.value = res?.data?.total || 0;
      selectionList.value = [];
    })
    .finally(() => {
      loading.value = false;
    });
};
const deleteDangerFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await agentDelete(row.id).then(() => {
      loading.value = true;
      ElMessage.success('操作成功!');
      getDataList();
    });
  });
};

onMounted(() => {
  getDataList();
});
</script>
<style scoped lang="scss">
.pad-20 {
  padding: 20px;
}
</style>
