<template>
  <div class="w-full h-full overflow-hidden flex flex-col px-6 pb-[20px]">
    <SearchForm
      :title="'设备库'"
      :batch-actions="['设备导入']"
      ref="SearchFormRef"
      class="pt-4"
      :formConfig="filterConfig"
      :custom-key="'likeName'"
      batch-button-position="original"
      @search="handleSearch"
      placeholder="设备名称/设备编号/设备代码">
      <template #buttonGroup>
        <div>
          <el-button
            class="batch-btn"
            :disabled="!selectionList.length"
            type="primary"
            v-permission="'system:deviceLibrary:assign'"
            @click="showDeviceAssign"
            plain
            >设备分配</el-button
          >
          <el-button type="primary" v-permission="'system:deviceLibrary:import'" @click="showDeviceImport" plain>设备导入</el-button>
          <el-button type="primary" :disabled="!selectionList.length" v-permission="'system:deviceLibrary:export'" @click="exportData" plain
            >台账导出</el-button
          >
          <el-button type="danger" :disabled="!selectionList.length" v-permission="'system:deviceLibrary:del'" @click="deleteDangerFunc()" plain
            >批量删除</el-button
          >
          <el-button type="primary" v-permission="'system:deviceLibrary:add'" @click="showDeviceDialog(null, 'add')">设备登记</el-button>
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      border
      class="w-full flex-1 no-border-table"
      :data="tableList"
      v-loading="loading"
      style="flex: 1"
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend"
      row-key="id">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />

      <el-table-column align="left" label="设备类型" prop="typeName" :width="colWidths.typeName" />
      <el-table-column align="left" label="设备名称" prop="name" :width="colWidths.name" show-overflow-tooltip />
      <el-table-column align="left" label="是否租赁设备" prop="lease" :width="colWidths.lease" show-overflow-tooltip>
        <template #default="{ row }">
          {{ leaseMap[row.lease] || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="规格型号" prop="model" :width="colWidths.model" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.model || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="设备代码" prop="code" :width="colWidths.code" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.code || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建时间" prop="createTime" :width="colWidths.createTime" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.createTime ? dayjs(row.createTime).format('YYYY-MM-DD ') : '-' }}
        </template>
      </el-table-column>
      <el-table-column
        label="操作"
        column-key="action"
        fixed="right"
        align="left"
        :width="colWidths.action || 180"
        class-name="small-padding fixed-width"
        :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center gap-15px">
            <el-button v-if="row.code" v-permission="'system:deviceFile:check'" type="primary" link @click="showDeviceArchives(row)">
              设备档案
            </el-button>
            <el-dropdown trigger="click">
              <span class="!text-[#409eff]">
                更多
                <el-icon class="el-icon--right">
                  <arrow-down />
                </el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item v-permission="'system:deviceLibrary:edit'">
                    <el-button link type="primary" @click="showDeviceDialog(row, 'edit')">编辑</el-button>
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <el-button link @click="showDeviceDialog(row, 'detail')" type="primary">详情</el-button>
                  </el-dropdown-item>
                  <el-dropdown-item v-permission="'system:deviceLibrary:del'">
                    <el-button link el-button type="danger" @click="deleteDangerFunc(row)">删除</el-button>
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      @change="() => getDataList()"
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total">
    </BasePagination>
    <!-- 设备-dialog -->
    <deviceDialog ref="deviceDialogRef" @refresh-data="getDataList"></deviceDialog>
    <!-- 设备导入 -->
    <Import ref="importDialogRef" title="设备导入" :templateObj="templateObj" @submit="deviceImport"></Import>
  </div>
</template>

<script setup>
import BasePagination from '@/components/base/BasePagination.vue';
import deviceDialog from './components/deviceDialog.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import dayjs from 'dayjs';
import Import from '@/components/biz/ImportDialog.vue';
import { managementList } from '@/data/ITOperationManagement/typeManagement';
import { getDeviceLibraryListService, delDeviceLibraryService, bathDelDeviceLibraryService } from '@/data/Archives/deviceLibrary';
import { arrayToTree, download } from '@/utils/utils';
import { ref, onMounted, computed } from 'vue';
import { ArrowDown } from '@element-plus/icons-vue';
import { useTableColStore } from '@/store/tableColStore';
// import { useUserStore } from '@/store/userStore';
const deviceDialogRef = ref(null);
const loading = ref(false);

const TABLE_CONFIG_CODE = 'DEVICE_LIBRARY_PAGE_TABLE';
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const tableConfigReady = ref(false);

const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const deviceTypeOpts = ref([]);
let leaseMap = {
  false: '否',
  true: '是',
};
const filterConfig = ref([
  {
    label: '设备类型',
    key: 'nameIds',
    type: 'cascader',
    props: {
      props: {
        label: 'managementTypeName',
        value: 'id',
        children: 'children',
        multiple: true,
        emitPath: false,
      },
      options: computed(() => deviceTypeOpts.value),
    },
  },
  {
    label: '是否租赁设备',
    key: 'lease',
    type: 'radio',
    options: [
      {
        label: '是',
        value: true,
      },
      {
        label: '否',
        value: false,
      },
    ],
  },
  { label: '规格型号', key: 'model', type: 'input', props: { placeholder: '请输入' } },
  { label: '设备代码', key: 'code', type: 'input', props: { placeholder: '请输入' } },
]);
const total = ref(0);
const exportParams = ref({});
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
const tableList = ref([]);
const handleSearch = (params) => {
  exportParams.value = { ...params };
  getDataList();
};
// 设备档案
function showDeviceArchives(row) {
  let path = '/deviceArchives';
  // 创建一个新的URL对象，指定目标路由
  const url = new URL(path, window.location.origin);
  // 携带窗口参数
  url.searchParams.append('curId', row?.id || null);
  url.searchParams.append('fromPath', '/archives/DeviceLibraryPage');
  url.searchParams.append('pageType', 'LIBRARY');
  // 若当前窗口已打开则聚焦该窗口，否则打开新窗口
  window.open(url.href, 'DEVICE_ARCHIVES');
}
// 列表选中
const selectionList = ref([]);
const handleSelectionChange = (selection) => {
  selectionList.value = selection;
};
// 设备-dialog
function showDeviceDialog(row, type) {
  deviceDialogRef.value.handleDrawerVisible(row?.id || null, type);
}
// 设备列表
const getDataList = () => {
  loading.value = true;
  getDeviceLibraryListService({ ...exportParams.value, ...paginationParams.value })
    .then((res) => {
      tableList.value = res.data.rows;
      selectionList.value = [];
      total.value = res.data.total;
    })
    .finally(() => {
      loading.value = false;
    });
};
// 获取设备类型
const getDeviceTypeList = () => {
  managementList({
    managementDifferentiation: 'DEVICE_TYPE',
  }).then((res) => {
    deviceTypeOpts.value = arrayToTree(res.data);
    deviceTypeOpts.value = deviceTypeOpts.value.filter((item) => item.children && item.children.length > 0);
  });
};
const deleteDangerFunc = (row) => {
  if (row) {
    ElMessageBox.confirm('确定删除?', '提示', { type: 'warning' }).then(async () => {
      await delDeviceLibraryService(row.id).then((res) => {
        loading.value = true;
        ElMessage.success(res.msg);
        getDataList();
      });
    });
  } else {
    // 批量删除
    let ids = selectionList.value.map((item) => item.id);
    ElMessageBox.confirm('确定删除选中数据?', '提示', { type: 'warning' }).then(async () => {
      await bathDelDeviceLibraryService(ids).then((res) => {
        loading.value = true;
        ElMessage.success(res.msg);
        getDataList();
      });
    });
  }
};
// 设备导入
const importDialogRef = ref(null);
const templateObj = ref({
  title: '设备库导入模版.xlsx',
  url: 'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH83yw31URbgXtL46AV3fuq1qVz27SN2NOKvcIFA1m5RsFjOzwpNDAyiHGCAml+XFcMmQM2a3UxCpYY8KeoFnj1ykhl2gXx+rHTGIc0wSoBkngUZJ/0+47vgT+bHo+5MjnQZfKuSyjtTatNQdsWbYYw7Os0eRxnDrlugKpglSHDwbfcV7BtM2on/LziKuqfBhBDQ==',
});
// 设备导入-show
function showDeviceImport() {
  ElMessage.warning('功能开发中!');
  // importDialogRef.value.showDialog();
}
// 设备导入提交
function deviceImport() {}
// 导出
async function exportData() {
  let ids = selectionList.value.map((item) => item.id);
  await download('/deviceInventory/export', { ids });
}
// 设备分配
function showDeviceAssign() {
  ElMessage.warning('功能开发中!');
}
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getDeviceTypeList();
  getDataList();
});
</script>

<style lang="scss" scoped>
.no-wrap-text {
  white-space: nowrap; // 禁止文本换行
  overflow: hidden; // 隐藏超出部分
  text-overflow: ellipsis; // 超出部分显示省略号
  max-width: 100%; // 确保不超出容器宽度
}
:deep(.el-dialog__header) {
  display: none;
}
:deep(.el-overlay) {
  .jd-custom-dialogBody.el-dialog__body {
    padding: 0 !important;
  }
}
</style>
