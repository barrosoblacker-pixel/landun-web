<template>
  <div class="w-full px-6 h-full overflow-hidden flex flex-col pb-[20px]">
    <SearchForm
      :batch-actions="['人员导入']"
      :title="'人员库'"
      class="pt-4"
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })"
      :formConfig="filterConfig"
      @search="handleSearch"
      :customKey="'likeName'"
      placeholder="姓名/身份证号码/联系电话">
      <template #buttonGroup>
        <div>
          <el-button type="primary" plain v-permission="'system:PersonnelArchives:Import'" @click="importDialogVisibleFunc">人员导入</el-button>
          <el-button type="primary" plain v-permission="'system:PersonnelArchives:Export'" @click="exportPersonnelFunc">台账导出</el-button>
          <el-button type="danger" plain v-permission="'system:PersonnelArchives:Delete'" @click="handleDeleteBatch">批量删除</el-button>
        </div>
      </template>
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      border
      class="w-full flex-1 no-border-table"
      :data="personnelTable"
      style="flex: 1"
      v-loading="TableLoading"
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend"
      row-key="id">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="姓名" prop="fullName" :width="colWidths.fullName" />
      <el-table-column align="left" label="性别" prop="sex" :width="colWidths.sex">
        <template #default="{ row }">
          {{ row.sex === 'MAN' ? '男' : '女' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="年龄" prop="age" :width="colWidths.age" />
      <el-table-column align="left" label="民族" prop="nation" :width="colWidths.nation" />
      <el-table-column align="left" label="创建时间" prop="createTime" :width="colWidths.createTime" />
      <el-table-column
        label="操作"
        column-key="action"
        fixed="right"
        align="left"
        :width="colWidths.action"
        class-name="small-padding fixed-width"
        :resizable="false">
        <template #default="{ row }">
          <div class="flex items-center gap-15px">
            <el-button type="primary" v-permission="'systemCenter:Personnel:Archives'" link @click="showDeviceArchives(row)"> 人员档案 </el-button>
            <el-dropdown trigger="click">
              <span class="!text-[#409eff]">
                更多
                <el-icon class="el-icon--right">
                  <arrow-down />
                </el-icon>
              </span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item>
                    <el-button link type="primary" @click="PersonnelinformationDialogFunc(row, 'edit')" v-permission="'system:PersonnelArchives:Edit'"
                      >编辑</el-button
                    >
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <el-button
                      link
                      type="primary"
                      @click="PersonnelinformationDialogFunc(row, 'details')"
                      v-permission="'system:PersonnelArchives:Details'"
                      >详情</el-button
                    >
                  </el-dropdown-item>
                  <el-dropdown-item>
                    <el-button link el-button type="danger" @click="deleteDangerFunc(row)" v-permission="'system:PersonnelArchives:Delete'"
                      >删除</el-button
                    >
                  </el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      @change="() => personnelListFunc()"
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total">
    </BasePagination>
  </div>
  <PersonnelinformationDialog @obtainList="personnelListFunc" ref="personnelinformationDialogRef"></PersonnelinformationDialog>
  <Import ref="importDialogRef" title="人员导入" :templateObj="templateObj" @submit="submitImpot"></Import>
</template>

<script setup>
import PersonnelinformationDialog from './components/PersonnelinformationDialog';
import { ArrowDown } from '@element-plus/icons-vue';
import Import from '@/components/biz/ImportDialog.vue';
import { ref, onMounted, computed } from 'vue';
import { download } from '@/utils/utils';
import { personInventoryQueryPage, getPersonInventorylImport, deletePersonInventoryBatch, personInventoryDelete } from '@/data/Archives/index';
import { useLoading } from '@/composables/useLoading';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useTableColStore } from '@/store/tableColStore';
const { userIdentity } = storeToRefs(useUserStore());
const { projectId } = userIdentity.value;
const { loading: TableLoading, wrapLoading } = useLoading();

const TABLE_CONFIG_CODE = 'PERSONNELDATABASE_TABLE';
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const tableConfigReady = ref(false);

const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const templateObj = ref({
  title: '人员导入模版.xlsx',
  url: 'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH83yw31URbgXtL46AV3fuq1qVz27SN2NOKvcIFA1m5RsFjOzwpNDAyiHGCAml+XFcMmQM2a3UxCpYY8KeoFnj1ykhl2gXx+rHTGIc0wSoBkngUZJ/0+47vgT+bHo+5MjnQZfKuSyjtTatNQdsWbYYw7Os0eRxnDrlugKpglSHDwbfcV7BtM2on/LziKuqfBhBDQ==',
});
const importDialogRef = ref(null);
const importDialogVisibleFunc = () => {
  importDialogRef.value.showDialog();
};
// 导入的方法
const submitImpot = (formData) => {
  getPersonInventorylImport(formData).then((res) => {
    if (res.data.length > 0) {
      res.data.forEach((item) => {
        ElMessage.error(item);
      });
    } else {
      ElMessage.success(res.msg);
    }
    personnelListFunc();
  });
};
const filterConfig = [
  {
    label: '姓名',
    key: 'fullName',
    type: 'input',
  },
  {
    label: '联系电话',
    key: 'cellphone',
    type: 'input',
  },
  {
    label: '身份证号码',
    key: 'idNo',
    type: 'input',
  },
];

const personnelTable = ref([]);
const total = ref(0);
const paginationParams = ref({ pageNumber: 1, pageSize: 10 });
let selectionIds = ref([]);
const handleSelectionChange = (row) => {
  selectionIds.value = row.map((item) => item.id);
};
const searchFom = ref({
  projectId: projectId,
});
const handleSearch = (params) => {
  searchFom.value = { ...params };
  personnelListFunc();
};

const personnelListFunc = async () => {
  await wrapLoading(async () => {
    const res = await personInventoryQueryPage({
      ...paginationParams.value,
      ...searchFom.value,
    });

    personnelTable.value = res.data.rows;
    total.value = res.data.total;
  });
};
// 批量删除
const handleDeleteBatch = async () => {
  if (selectionIds.value.length == 0) {
    ElMessage.warning('请选择要删除的项');
    return;
  }
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await deletePersonInventoryBatch({
      personIds: selectionIds.value,
    }).then((res) => {
      ElMessage.success(res.msg);
      personnelListFunc();
    });
  });
};
// 删除
const deleteDangerFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    await personInventoryDelete({ id: row.id }).then((res) => {
      ElMessage.success(res.msg);
      personnelListFunc();
    });
  });
};
// 导出
const exportPersonnelFunc = async () => {
  const params = { ...searchFom.value };
  await download('/personInventory/export', params);
};
// 人员档案
function showDeviceArchives(row) {
  let path = '/personnelFile';
  // 创建一个新的URL对象，指定目标路由
  const url = new URL(path, window.location.origin);
  // 携带窗口参数
  url.searchParams.append('curId', row?.id || null);
  url.searchParams.append('curType', 1);
  url.searchParams.append('fromPath', '/archives/personnelDatabasePage');
  // 若当前窗口已打开则聚焦该窗口，否则打开新窗口
  window.open(url.href, 'PEOPLE_ARCHIVES');
}
// 编辑 详情
const personnelinformationDialogRef = ref(null);
const PersonnelinformationDialogFunc = (row, type) => {
  personnelinformationDialogRef.value.handleDrawerVisible(row.id, type);
};
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  await personnelListFunc();
});
</script>

<style lang="scss" scoped></style>
