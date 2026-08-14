<template>
  <div class="flex flex-col h-full w-full new-settings">
    <SearchForm
      title="危险作业配置"
      :form-config="[]"
      @search="handleSearch"
      placeholder="名称"
      search-input-mode="hover"
      button-group-position="after-search">
    </SearchForm>
    <el-table class="flex-1 no-border-table" :data="tableData" v-loading="tableLoading" @header-dragend="handleHeaderDragend" border>
      <el-table-column align="left" class="name" label="危险作业类型" prop="managementTypeName" column-key="managementTypeName" />
      <el-table-column label="安全条件确认项配置" prop="id" align="left" column-key="id">
        <template #default="scope">
          <!-- 有新增权限展示的按钮 -->
          <el-button
            link
            type="primary"
            v-permission="'system:DangerousJobConfig:addEdit'"
            size="small"
            @click="openConfigurationDialog(scope.row, '3')">
            配置
          </el-button>
          <!-- 没有新增权限展示的按钮 -->
          <el-button link type="primary" v-if="!DangerousJobConfigShow" size="small" @click="openConfigurationDialog(scope.row, '3', 'detail')">
            配置
          </el-button>
        </template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        align="left"
        key="createTime"
        prop="createTime"
        column-key="createTime"
        :width="colWidths.createTime"
        min-width="120" />
    </el-table>
    <ConfigurationDialog
      :tableLoading="tableLoadingConfiguration"
      :actionType="actionTypeText"
      ref="configurationDialogRef"
      :tableDataConfiguration="tableDataConfiguration"
      @deleteBatch="handleDeleteBatch"
      @submit="submitDataConfiguration"
      @addHandle="addHandle"
      @moveUp="moveUp"></ConfigurationDialog>
  </div>
</template>

<script setup>
import { usePermissionStore } from '@/store/permissionStore';
import ConfigurationDialog from './component/ConfigurationDialog.vue';
import { computed, onMounted, ref } from 'vue';
import { managementList } from '@/data/ITOperationManagement/typeManagement';
import { getDeviceConfigList, deviceAddOrUpdate, deleteBatch } from '@/data/TypeManagement/TypeManagement';
import { storeToRefs } from 'pinia';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import { useLoading } from '@/composables/useLoading';
import { useTableColStore } from '@/store/tableColStore';
const { sectionId, projectId } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { loading: tableLoading, wrapLoading: updateTableLoading } = useLoading();
const { permissions } = storeToRefs(usePermissionStore());
const TABLE_CONFIG_CODE = 'DANGEROUSJOBCONFIG_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
// const { orgList } = storeToRefs(useSectionStore());
const tableData = ref([]);
const searchName = ref('');
const handleSearch = (params) => {
  searchName.value = params?.keywords || '';
  queryList();
};
// 获取列表数据
const queryList = async () => {
  let obj = {
    // orgIds: orgList.value?.length ? orgList.value?.map((item) => item?.id ?? '').filter(Boolean) : undefined,
    status: true,
    managementTypeName: searchName.value,
    managementDifferentiation: 'DANGEROUS_WORK_TYPE',
    orgId: userIdentity.value.type == 'CONSTRUCTION_COMPANY' ? userIdentity.value.orgId : sectionId.value, //type施工类型的取当前身份的orgid，非施工的取上面下拉的orgid
  };
  updateTableLoading(async () => {
    const res = await managementList(obj);
    tableData.value = res.data || [];
  });
};

// 设备验收 //配置公用
const DangerousJobConfigShow = computed(() => permissions.value?.includes('system:DangerousJobConfig:addEdit')); //没有新增编辑权限的时候显示
const tableLoadingConfiguration = ref(false);
const configurationDialogRef = ref(null);
const tableDataConfiguration = ref([]);
const actionTypeText = ref('');
const typeConfiguration = ref(''); // 配置类型 1：设备验收 2：班前自检 3：危险作业
const managementId = ref(''); // 设备类型的主键id
const openConfigurationDialog = (row, configurationType, dialogType) => {
  typeConfiguration.value = configurationType;
  actionTypeText.value = '安全条件确认项配置';

  managementId.value = row.id;
  getEquipmentConfigurationList(row.id);
  configurationDialogRef.value.openDialog(row, dialogType);
};
// 获取表格内容数据
const getEquipmentConfigurationList = () => {
  tableLoadingConfiguration.value = true;
  getDeviceConfigList({
    // projectId: userIdentity.value.projectId,
    projectId: projectId.value, //根据上面的筛选项目

    managementId: managementId.value,
    configType: typeConfiguration.value, //配置类型 1：设备验收配置 2：班前自检配置 3：危险作业配置
  })
    .then((res) => {
      tableLoadingConfiguration.value = false;
      tableDataConfiguration.value = res.data || [];
    })
    .catch(() => {
      tableDataConfiguration.value = [];
    });
};
const handleDeleteBatch = (deleteData) => {
  tableLoadingConfiguration.value = true;
  const { ids, noIdItems } = deleteData; // 解构接收两类删除数据
  ElMessageBox.confirm('是否确认删除选中项?', '提示', { type: 'warning' }).then(async () => {
    try {
      // 第一步：处理有id项 - 调用后端接口进行删除
      let apiDeleteSuccess = true;
      if (ids.length > 0) {
        // 替换为你的实际后端批量删除接口
        // const res = await batchDeleteApi(ids);
        // 模拟接口请求（实际项目中删除该模拟，替换为真实接口）
        await new Promise((resolve) => setTimeout(resolve, 500));
        deleteBatch(ids).then((res) => {
          if (res.code == '200') {
            ElMessage.success(res.msg);
            getEquipmentConfigurationList();
          }
        });
      }

      // 第二步：处理无id项 - 父组件中过滤本地数据（无需调用接口）
      if (noIdItems.length > 0 && apiDeleteSuccess) {
        // 过滤掉无id的删除项（通过对象引用匹配，若有临时标识可替换为tempId匹配）
        tableDataConfiguration.value = tableDataConfiguration.value.filter((tableItem) => !noIdItems.some((noIdItem) => tableItem === noIdItem));
      }
      tableLoadingConfiguration.value = false;
    } catch (error) {
      ElMessage.error(error.message);
    }
  });
};
// 新增
const addHandle = () => {
  tableDataConfiguration.value.push({
    checkItem: '',
    checkContent: '',
    managementId: managementId.value, //设备的主键id
    configType: typeConfiguration.value, //配置类型 1：设备验收配置 2：班前自检配置 3：危险作业配置
    sort: tableDataConfiguration.value.length + 1,
    projectId: userIdentity.value.projectId,
  });
};
// 提交设备验收配置
const submitDataConfiguration = (data) => {
  tableLoadingConfiguration.value = true;
  deviceAddOrUpdate(data).then((res) => {
    tableLoadingConfiguration.value = false;
    if (res.code == '200') {
      ElMessage.success(res.msg);
      configurationDialogRef.value.resetForm();
    }
  });
};
// 上移
const moveUp = (row) => {
  tableDataConfiguration.value = row;
};
// watch(
//   () => orgList.value,
//   () => {
//     queryList();
//   },
//   { deep: true }
// );
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  queryList();
});
</script>

<style lang="scss" scoped>
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}
</style>
