<script setup>
// 消防设施
import { ref, reactive, onMounted, computed, watch } from 'vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { getFireFacilityList, deleteFireFacility } from '@/data/fireFacilities/fireFacilities';
import { useLoading } from '@/composables/useLoading';
import BasePagination from '@/components/base/BasePagination.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import FireFacilitiesDrawer from './FireFacilitiesDrawer.vue';
import FireFacilitiesDetails from './FireFacilitiesDetails.vue';
const { loading, wrapLoading } = useLoading();
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId, type } = userIdentity.value;
import { useGridOptions } from '@/composables/options/useGridOptions.js';
const TABLE_CONFIG_CODE = 'FIRE_FAC_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const searchData = ref({
  sort: 'desc',
});
const queryOrgId = ref('');
const queryProjectId = ref('');
const gridOptionParams = computed(() => ({
  orgId,
  projectId,
  orgIds: orgList.value.map((item) => item.id),
}));
const { options: gridAreaOptions } = useGridOptions(gridOptionParams);

const fireFacilityDetail = ref();
const totals = ref(0);
const paginationParams = ref({ pageNum: 1 });
const tableData = ref([]);
const fireFacilitiesDrawer = ref();
const FireFacilitiesDetailsRef = ref();
const formConfig = reactive([
  {
    label: '网格区域',
    key: 'gridAreaIds',
    type: 'select',
    options: computed(() => gridAreaOptions.value),
    props: { placeholder: '请选择', multiple: true },
  },
  { label: '创建人', key: 'createName', type: 'input', props: { placeholder: '请输入' } },
]);

function handleQuery(params) {
  const { ...restParams } = params || {};
  searchData.value = {
    ...restParams,
  };
  getList();
}

const handleDetails = async (row) => {
  if (FireFacilitiesDetailsRef.value) {
    FireFacilitiesDetailsRef.value.openDrawer(row);
  }
};

/** 新增按钮操作 */
const handleAdd = (typeVal, val) => {
  const mergedObj = {
    orgId: currentOrgIdId.value,
    projectId: currentProjectId.value,
    orgIds: orgList.value.map((item) => item.id),
    type,
  };
  const titleMap = {
    add: '新增消防登记设施',
    edit: '编辑消防登记设施',
  };
  const title = titleMap[typeVal] || '';
  if (fireFacilitiesDrawer.value) {
    fireFacilitiesDrawer.value.openDrawer(mergedObj, title, val);
  }
};

const handleDelete = (id) => {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await deleteFireFacility([id]);
    getList();
  });
};

const closeDrawer = () => {
  getList();
};

const getList = () => {
  let obj = {
    pageNumber: paginationParams.value.pageNum,
    pageSize: paginationParams.value.pageSize,
    orgIds: orgList.value.map((item) => item.id),
    orgId: orgId,
    projectId: projectId,
    ...searchData.value,
  };
  wrapLoading(async () => {
    const {
      data: { rows, total },
    } = await getFireFacilityList(obj);
    tableData.value = rows;
    totals.value = total;
  });
};

function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchData.value.sort = SORT_MAP[data.order];
  getList();
}

const currentProjectId = computed(() => {
  return queryProjectId.value || projectId;
});
const currentOrgIdId = computed(() => {
  return queryOrgId.value || orgId;
});

watch(
  () => orgList.value,
  (val) => {
    if (val && val.length > 0) {
      const firstItem = val[0];
      queryOrgId.value = firstItem.id;
      queryProjectId.value = firstItem.projectId;
    }
    getList();
  },
  { deep: true }
);

onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getList();
});
</script>
<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <SearchForm :form-config="formConfig" @search="handleQuery" placeholder="网格区域" :custom-key="'gridAreaName'">
      <template #buttonGroup>
        <div>
          <WithPermission :menu-code="'systemCenter:fireFacilities:fireEnroll'">
            <el-button @click="handleAdd('add', null)" type="primary">消防设施登记</el-button>
          </WithPermission>
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      class="flex-1 no-border-table"
      border
      @sort-change="sortChange"
      @header-dragend="handleHeaderDragend"
      :data="tableData"
      v-loading="loading">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" :resizable="false" />
      <el-table-column
        label="项目名称"
        align="left"
        key="projectName"
        column-key="projectName"
        prop="prjeoctName"
        v-if="getTitleType('projectName')"
        :width="colWidths.projectName"
        min-width="180"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="标段号"
        align="left"
        key="orgCode"
        prop="orgCode"
        v-if="getTitleType('bidSectionName')"
        :width="colWidths.orgCode"
        min-width="150"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="网格区域" align="left" key="gridName" prop="gridName" :width="colWidths.gridName" min-width="180" show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.gridName ? scope.row.gridName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        label="区域消防设施数量"
        key="fireEquipmentNumber"
        prop="fireEquipmentNumber"
        align="left"
        :width="colWidths.fireEquipmentNumber"
        min-width="150"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.fireEquipmentNumber ? scope.row.fireEquipmentNumber : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="创建人" align="left" key="createBy" prop="createBy" :width="colWidths.createBy" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.createBy ? row.createBy.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        sortable="custom"
        label="创建时间"
        align="left"
        key="createTime"
        prop="createTime"
        :width="colWidths.createTime"
        min-width="180"
        show-overflow-tooltip />
      <el-table-column label="备注" align="left" key="remake" column-key="remark" min-width="180" :width="colWidths.remark" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.remark ? row.remark : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <WithPermission :menu-code="'systemCenter:fireFacilities:edit'">
            <el-button link type="primary" @click="handleAdd('edit', row)">编辑</el-button>
          </WithPermission>
          <WithPermission :menu-code="'systemCenter:fireFacilities:details'">
            <el-button link type="primary" @click="handleDetails(row)">详情</el-button>
          </WithPermission>
          <WithPermission :menu-code="'systemCenter:fireFacilities:delete'">
            <el-button link @click="handleDelete(row.id)" type="danger">删除</el-button>
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      class="flex justify-end"
      v-model:page="paginationParams.pageNum"
      v-model:limit="paginationParams.pageSize"
      :total="totals"
      @change="getList" />
    <!-- 新增/编辑 -->
    <FireFacilitiesDrawer
      @closeDrawer="closeDrawer"
      ref="fireFacilitiesDrawer"
      :fireFacilityDetail="fireFacilityDetail"
      :userIdentity.="userIdentity" />
    <!-- 详情 -->
    <FireFacilitiesDetails ref="FireFacilitiesDetailsRef" />
  </div>
</template>

<style scoped lang="scss">
.details-box {
  margin: 10px 0;
  padding: 15px;
  border-radius: 10px;
  background-color: #f8f9fa;
}
</style>
