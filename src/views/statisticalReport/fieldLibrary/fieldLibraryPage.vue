<template>
  <div class="w-full h-full overflow-hidden flex flex-col p-6">
    <SearchForm :formConfig="[]" :custom-key="'name'" @search="handleSearch" placeholder="字段名称">
      <template #buttonGroup>
        <div>
          <el-button v-permission="'system:field:addEditor'" type="primary" @click="handleAddField">新增</el-button>
        </div>
      </template>
    </SearchForm>

    <!-- 表格配置加载完成后再渲染，避免历史列宽未恢复时先按默认宽度渲染 -->
    <el-table
      v-if="tableConfigReady"
      :data="tableList"
      v-loading="loading"
      style="flex: 1"
      row-key="id"
      border
      class="w-full no-border-table"
      @header-dragend="handleHeaderDragend">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="center" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        align="left"
        v-if="getTitleType('projectName')"
        label="项目名称"
        prop="projectName"
        :width="colWidths.projectName || 200"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.projectName ?? '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        v-if="getTitleType('bidSectionName')"
        label="标段号"
        prop="orgCode"
        :width="colWidths.orgCode || 180"
        min-width="100"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.orgCode || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="字段名称" prop="name" :width="colWidths.name" min-width="100" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.type === 0 ? fixedFieldMap[row.name] : row.name || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="字段类型" prop="fieldType" :width="colWidths.fieldType" min-width="100" show-overflow-tooltip>
        <template #default="{ row }">
          {{ fieldTypeListDisplay[row.fieldType] || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="提示文字" prop="hint" :width="colWidths.hint" min-width="100" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.hint || '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="创建人"
        prop="createBy.name"
        column-key="createByName"
        :width="colWidths.createByName || 200"
        min-width="100"
        show-overflow-tooltip></el-table-column>
      <el-table-column
        align="left"
        label="创建时间"
        prop="createTime"
        :width="colWidths.createTime"
        min-width="100"
        show-overflow-tooltip></el-table-column>

      <el-table-column align="left" label="操作" prop="fullName" width="150" :resizable="false">
        <template #default="{ row }">
          <el-button link type="primary" :disabled="!!fixedFieldMap[row.name]" @click="handleEditField(row)" v-permission="'system:field:addEditor'"
            >编辑</el-button
          >
          <el-button link type="primary" @click="handleDetailField(row)" v-permission="'system:field:detail'">详情</el-button>
          <el-button link type="danger" :disabled="!!fixedFieldMap[row.name]" @click="handleDeleteField(row)" v-permission="'system:field:delete'"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      @change="() => getFieldList()"
      v-show="total > 0"
      v-model:page="paginationParams.pageNumber"
      v-model:limit="paginationParams.pageSize"
      :total="total">
    </BasePagination>
    <!-- 新增 编辑 -->
    <FieldDrawer ref="fieldDrawerRef" @saveSuccess="getFieldList" />
  </div>
</template>

<script setup>
import { srFieldLibraryList, srFieldLibraryDelete } from '@/data/statisticalReport/fieldLibrary';
import FieldDrawer from './components/FieldDrawer.vue';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { fieldTypeListDisplay, fixedFieldMap } from '../components/constants';
import { reactive, ref, watch, onMounted, computed } from 'vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useTableColStore } from '@/store/tableColStore';
const userStore = useUserStore();
const { userIdentity } = storeToRefs(userStore);
import { useSectionStore } from '@/store/sectionStore';
const { orgList } = storeToRefs(useSectionStore());
const fieldDrawerRef = ref(null);
const paginationParams = reactive({
  pageNumber: 1,
  pageSize: 10,
});
const total = ref(0);
const tableList = ref([]);
const loading = ref(false);
// 字段库列表表格的唯一配置编码，用于区分并持久化本页面列宽。
const TABLE_CONFIG_CODE = 'STAT_FIELD_LIBRARY_TABLE';
// 表格列宽配置是否初始化完成，完成后再渲染表格。
const tableConfigReady = ref(false);
// 表格列宽 store，复用 DepartmentResponsibility.vue 的列宽拖拽持久化方式。
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});

// 表头拖拽结束后保存新列宽，columnKey 优先使用 column-key，没有则使用 prop。
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const searchParams = ref({
  name: '',
  projectId: userIdentity.value?.projectId,
});
const handleSearch = (params) => {
  searchParams.value = { ...searchParams.value, ...params };
  getFieldList();
};
const getFieldList = async () => {
  loading.value = true;
  const res = await srFieldLibraryList({
    ...paginationParams,
    ...searchParams.value,
    orgIds: orgList.value.map((item) => item.id),
  });
  if (res.code === 200) {
    tableList.value = res.data.rows || [];
    total.value = res.data.total || 0;
  }
  loading.value = false;
};
// 新增字段
const handleAddField = () => {
  fieldDrawerRef.value?.showDialog('add');
};
// 编辑字段
const handleEditField = (row) => {
  fieldDrawerRef.value?.showDialog('edit', row);
};
// 详情
const handleDetailField = (row) => {
  fieldDrawerRef.value?.showDialog('detail', row);
};
const handleDeleteField = async (row) => {
  const confirm = await ElMessageBox.confirm('确定删除该字段吗？', '删除确认', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  });
  if (confirm) {
    srFieldLibraryDelete([row.id]).then((res) => {
      if (res.code === 200) {
        ElMessage.success(res.msg);
        getFieldList();
      } else {
        ElMessage.error(res.msg || '删除失败');
      }
    });
  }
};
onMounted(async () => {
  // 先加载历史列宽配置，再渲染表格并查询列表数据。
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getFieldList();
});
watch(
  () => orgList.value,
  () => {
    getFieldList();
  },
  { deep: true }
);
</script>

<style lang="scss" scoped>
:deep(.el-table__header),
:deep(.el-table__body) {
  width: 100% !important;
}
</style>
