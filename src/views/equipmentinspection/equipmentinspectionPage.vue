<template>
  <div class="w-full flex justify-between h-full gap-[10px]">
    <div class="w-12% h-full">
      <el-aside style="background-color: #ffffff; padding: 0 13px" class="flex items-center justify-center flex-col rounded-[12px] h-full w-full">
        <el-scrollbar max-height="100%" class="w-full pt-4">
          <template v-if="equipmentRecordList?.length > 0">
            <div
              class="text-sm mb-2 bg-[#fafbfb] rounded-md p-2 cursor-pointer"
              v-for="row in equipmentRecordList"
              :key="row.id"
              @click="handleItemClick(row)"
              :class="{ 'active-card': selectedId === row.id }">
              <div class="'flex flex-col justify-between gap-y-1'">
                <div class="flex justify-between items-center mb-1">
                  <el-tooltip effect="dark" :content="`${row.managementTypeName}`" placement="top-start">
                    <el-text class="name-truncate">
                      {{ row.managementTypeName }}
                    </el-text>
                  </el-tooltip>
                </div>
              </div>
            </div>
          </template>
          <template v-else>
            <div class="w-[212px]">
              <el-empty class="w-full" :image-size="120" description="暂无数据" />
            </div>
          </template>
        </el-scrollbar>
      </el-aside>
    </div>
    <div class="flex-1 h-full bg-[#ffffff] rounded-[12px] p-[20px]">
      <div class="w-full h-full overflow-hidden flex flex-col">
        <SearchForm
          ref="SearchFormRef"
          @reset="exportParamsFunc"
          :formConfig="filterConfig"
          :customKey="'likeName'"
          @search="handleSearch"
          placeholder="设备名称/设备编号">
          <template #buttonGroup>
            <div class="flex">
              <el-button
                :display="equipmentRecordList?.length == 0"
                type="primary"
                v-permission="'system:equipmentInspection:addEdit'"
                @click="handleDrawerVisible({}, 'add')"
                >新增</el-button
              >
            </div>
          </template>
        </SearchForm>
        <el-table
          v-if="tableConfigReady"
          @header-dragend="handleHeaderDragend"
          :data="personnelTable"
          style="flex: 1"
          row-key="id"
          class="w-full no-border-table"
          border
          v-loading="personnelTableloading">
          <el-table-column type="selection" width="55" :resizable="false" />
          <el-table-column align="left" label="序号" width="55" type="index" :resizable="false" />
          <el-table-column
            align="left"
            label="项目名称"
            prop="projectName"
            :width="colWidths.projectName"
            min-width="150"
            show-overflow-tooltip
            v-if="getTitleType('projectName')" />
          <el-table-column
            align="left"
            label="标段号"
            prop="orgCode"
            :width="colWidths.orgCode"
            min-width="120"
            show-overflow-tooltip
            v-if="getTitleType('bidSectionName')" />
          <el-table-column align="left" label="设备名称" prop="name" :width="colWidths.name" min-width="120" show-overflow-tooltip />
          <el-table-column align="left" label="设备编号" prop="num" :width="colWidths.num" min-width="120" show-overflow-tooltip />
          <el-table-column align="left" label="网格区域" prop="gridNames" :width="colWidths.gridNames" min-width="120" show-overflow-tooltip />
          <el-table-column align="left" label="检查人" prop="checkUserName" :width="colWidths.checkUserName" min-width="100" show-overflow-tooltip />
          <el-table-column align="left" label="自检日期" prop="checkTime" :width="colWidths.checkTime" min-width="120" show-overflow-tooltip>
            <template #default="{ row }">
              {{ dayjs(row.checkTime).format('YYYY-MM-DD') || '-' }}
            </template>
          </el-table-column>
          <el-table-column
            label="操作"
            fixed="right"
            align="left"
            width="180"
            class-name="small-padding fixed-width"
            :resizable="false"
            :min-width="100">
            <template #default="{ row }">
              <el-button link type="primary" v-permission="'system:equipmentInspection:addEdit'" @click="handleDrawerVisible(row, 'edit')"
                >编辑</el-button
              >
              <el-button link type="primary" v-permission="'system:equipmentInspection:detail'" @click="handleDrawerVisible(row, 'detail')"
                >详情</el-button
              >
              <el-button link type="danger" v-permission="'system:equipmentInspection:delete'" @click="handleDelete(row)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>
        <BasePagination
          @change="queryDeviceAcceptanceListFunc"
          v-show="total > 0"
          v-model:page="paginationParams.pageNumber"
          v-model:limit="paginationParams.pageSize"
          :total="total">
        </BasePagination>
      </div>
    </div>
    <!-- 设备检查新增 编辑详情 -->
    <equipmentinspectionDrawer ref="equipmentinspectionDrawerRef" @equipmentList="queryDeviceAcceptanceListFunc" />
  </div>
</template>

<script setup>
import equipmentinspectionDrawer from './components/equipmentinspectionDrawer.vue';
import { ref, computed, watch, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import { useSectionStore } from '@/store/sectionStore';
import {
  queryDeviceAcceptanceList,
  queryHasConfigTypesList,
  getProjectTypeList,
  deleteDeviceAcceptance,
} from '@/data/equipmentinspection/equipmentinspection.js';

import dayjs from 'dayjs';
import { getTitleType } from '@/utils/titleTypeShow';
import { useTableColStore } from '@/store/tableColStore';
import { useGridOptions } from '@/composables/options/useGridOptions.js';
const equipmentinspectionDrawerRef = ref(null);
const { userIdentity } = storeToRefs(useUserStore());
const { orgList, projectId } = storeToRefs(useSectionStore());
// const { orgId, projectId } = userIdentity.value;
const { orgId } = userIdentity.value;
const TABLE_CONFIG_CODE = 'EQUIPMENT_INSPECTION_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const deviceList = ref([]);
const personnelTableloading = ref(false);
const gridOptionParams = computed(() => ({
  orgIds: orgList.value.length ? orgList.value.map((item) => item.id) : orgId ? [orgId] : [],
  projectId: projectId.value,
}));
const { options: gridAreaOptions } = useGridOptions(gridOptionParams);
const filterConfig = ref([
  {
    label: '设备名称',
    key: 'nameIds',
    type: 'select',
    props: { placeholder: '请选择', multiple: false, filterable: true, clearable: true },
    options: computed(() => deviceList.value.map((item) => ({ label: item.managementTypeName, value: item.id }))),
  },
  { label: '设备编号', key: 'num', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '网格区域',
    key: 'gridIds',
    type: 'select',
    props: {
      multiple: true,
      placeholder: '请选择',
    },
    options: computed(() => gridAreaOptions.value),
  },
  { label: '检查人', key: 'checkUserName', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '自检日期',
    key: 'checkTime',
    type: 'date',
    props: { startPlaceholder: '开始日期', type: 'daterange', endPlaceholder: '结束日期', valueFormat: 'YYYY-MM-DD' },
  },
]);
const selectedId = ref(null);
const equipmentRecordList = ref([]);
const SearchFormRef = ref(null);
const equipmentTypeItem = ref();

async function handleItemClick(item) {
  // 清空设备名称
  SearchFormRef.value?.updateFormByKeys('nameIds', null);

  selectedId.value = item.id;
  equipmentTypeItem.value = item;
  await queryDeviceAcceptanceListFunc();
  await queryDeviceListByTypeFunc(selectedId.value);
}
const personnelTable = ref([]);
// 搜索
const total = ref(10);
const exportParams = ref({
  // sortType: '',
  // orgIds: orgList.value.map((item) => item.orgId),
  // projectId: projectId,
  // result: '', // 论证结论
  // type: 'OVERALL', // 风险类型
  // name: '',
});
const paginationParams = ref({
  pageNumber: 1,
});
const exportParamsFunc = () => {
  paginationParams.value.pageNumber = 1;
};
const handleSearch = (params) => {
  const { checkTime, ...restParams } = params || {};
  let startTime, endTime;
  if (checkTime && checkTime.length === 2) {
    [startTime, endTime] = checkTime;
    startTime = dayjs(startTime).valueOf();
    endTime = dayjs(endTime).valueOf();
  }
  exportParams.value = {
    ...restParams,
    startTime,
    endTime,
  };
  if (exportParams.value.nameIds) {
    exportParams.value.nameIds = [exportParams.value.nameIds] || [];
  }
  queryDeviceAcceptanceListFunc();
  // exportParams.value.name = params.name;
};
// 查询有配置的设备类型
const queryHasConfigTypesListFunc = async () => {
  const res = await queryHasConfigTypesList({ projectId: projectId.value });
  if (res.code === 200) {
    equipmentRecordList.value = res.data;
    if (equipmentRecordList.value.length) {
      await handleItemClick(equipmentRecordList.value[0]);
    }
  }
};
// 获取设备检查列表右边
const queryDeviceAcceptanceListFunc = async () => {
  personnelTableloading.value = true;
  exportParams.value.orgIds = orgList.value.map((item) => item.id);
  exportParams.value.projectId = projectId.value;
  const res = await queryDeviceAcceptanceList({ typeId: equipmentTypeItem.value?.id, ...exportParams.value, ...paginationParams.value });
  if (res.code === 200) {
    personnelTable.value = res.data.rows;
    total.value = res.data.total;
  }
  personnelTableloading.value = false;
};
// 根据类型查设备
const queryDeviceListByTypeFunc = async (typeId) => {
  exportParams.value.nameIds = [];
  const res = await getProjectTypeList({
    parentId: typeId,
    managementDifferentiation: equipmentTypeItem.value?.managementDifferentiation,
  });
  if (res.code === 200) {
    deviceList.value = res.data || [];
  }
};
// 新增/编辑/详情打开弹框
const handleDrawerVisible = (row, type) => {
  if (!equipmentTypeItem.value?.id) {
    ElMessage.warning('请选择设备类型后，再新增！');
    return;
  } else {
    equipmentinspectionDrawerRef.value.handleDrawerVisible(row, type, equipmentTypeItem.value);
  }
};
// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await deleteDeviceAcceptance({ id: row.id }).then((res) => {
      if (res.code === 200) {
        ElMessage.success(res.msg);
        queryDeviceAcceptanceListFunc();
      }
    });
  });
};
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  if (projectId.value) {
    queryHasConfigTypesListFunc();
  }
});
watch(
  () => orgList.value,
  () => {
    // exportParams.value.orgIds = orgList.value.map((item) => item.id);
    if (projectId.value) {
      queryHasConfigTypesListFunc();
    }
  },
  { deep: true }
);
</script>

<style lang="scss" scoped>
.active-card {
  background-color: #e3f1fe;
  .name-truncate {
    color: #117ff7;
  }
}

.name-truncate {
  display: inline-block;
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
