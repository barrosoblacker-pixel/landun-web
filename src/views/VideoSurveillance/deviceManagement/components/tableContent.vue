<template>
  <div class="w-full h-full overflow-hidden flex flex-col pt-4">
    <SearchForm
      :customKey="'keywords'"
      :form-config="filterConfig"
      ref="SearchFormRef"
      placeholder="设备名称"
      @search="queryPageFun"
      @reset="() => (pagination = { pageNumber: 1, pageSize: pagination.pageSize })"
      @value-change="(val) => (exportParams = { ...exportParams, ...val })">
      <template #buttonGroup>
        <!-- 注：实际上 只有在参建三方（施工、建设、监理）身份 才能操作 -->
        <div class="table-top-btns">
          <el-button
            v-show="sectionId && folderOptions.length > 0"
            v-permission="'system:videoDeviceManagement:move'"
            class="common-btn batch-btn"
            :disabled="!canMove"
            @click="handleMove"
            type="primary"
            plain
            >设备移动</el-button
          >
          <el-button
            v-show="sectionId && folderOptions.length > 0"
            v-permission="'system:videoDeviceManagement:add'"
            class="common-btn"
            :disabled="false"
            @click="() => handleAddOrEdit(null)"
            type="primary"
            >新增设备</el-button
          >
        </div>
      </template>
    </SearchForm>

    <el-table
      v-if="tableConfigReady"
      :default-sort="{ prop: 'createTime', order: 'descending' }"
      :data="tableData"
      v-loading="loading"
      style="flex: 1"
      show-overflow-tooltip
      @sort-change="sortChange"
      @selection-change="handleSelectionChange"
      @header-dragend="handleHeaderDragend"
      row-key="id"
      class="w-full no-border-table"
      border>
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column label="序号" align="left" type="index" width="60" :resizable="false" />
      <el-table-column label="设备名称" align="left" prop="deviceName" :width="colWidths.deviceName" min-width="250" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.deviceName || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="设备状态" align="left" :width="colWidths.state" min-width="100" prop="state">
        <template #default="{ row }">
          <DictTag v-if="row.state" :value="row.state" :options="objectToTagsEnum(STATE_TAG_OPTS)" />
          <span v-else>{{ '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="关联网格区域" align="left" prop="gridAreaName" :width="colWidths.gridAreaName" min-width="150" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.gridAreaName || '-' }}
        </template>
      </el-table-column>
      <el-table-column
        label="安装位置"
        align="left"
        prop="specificInstallationLocation"
        :width="colWidths.specificInstallationLocation"
        min-width="200"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.specificInstallationLocation || '-' }}
        </template>
      </el-table-column>
      <el-table-column align="left" label="创建人" prop="code" :width="colWidths.code" min-width="120" show-overflow-tooltip>
        <template #default="{ row }">
          {{ row?.createBy?.name || '-' }}
        </template>
      </el-table-column>
      <el-table-column
        align="left"
        label="创建日期"
        sortable="createTime"
        prop="createTime"
        :width="colWidths.createTime"
        min-width="180"
        show-overflow-tooltip>
        <template #default="{ row }">
          {{ row.createTime || '-' }}
        </template>
      </el-table-column>
      <el-table-column label="操作" align="left" width="200" fixed="right" :resizable="false">
        <template #default="{ row }">
          <!-- 注：实际上 只有在参建三方（施工、建设、监理）身份 才能操作 -->
          <el-button v-permission="'system:videoDeviceManagement:edit'" link type="primary" @click="handleAddOrEdit(row)">编辑</el-button>
          <el-button v-permission="'system:videoDeviceManagement:detail'" link type="primary" @click="handleDetail(row)">详情</el-button>
          <el-button v-permission="'system:videoDeviceManagement:delete'" link type="danger" :disabled="row.used" @click="handleDelete(row)"
            >删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <BasePagination v-model:page="pagination.pageNumber" v-model:limit="pagination.pageSize" :total="total" @change="queryPageFun" />

    <!-- 设备移动  -->
    <DefaultDialog :lock-scroll="false" title="移动至" v-model="moveDialog.visible" width="600px" @close="moveDialogClose" destroy-on-close>
      <div v-loading="dialogLoading">
        <el-form ref="moveFormRef" :model="moveFormInfo" :rules="moveFormRules" label-position="top">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="选择设备移动后的目录" prop="equipmentDocumentId">
                <el-cascader
                  v-model="moveFormInfo.equipmentDocumentId"
                  :options="folderOptions"
                  :props="{ label: 'deviceDirectoryName', value: 'id', children: 'children', multiple: false, emitPath: false }"
                  filterable
                  clearable
                  style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button :disabled="dialogLoading" @click="moveDialogClose">取 消</el-button>
          <el-button :disabled="dialogLoading" type="primary" @click="submitMoveForm()">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
    <!-- 新增/编辑 -->
    <DefaultDialog
      :lock-scroll="false"
      :title="operateDialog.title"
      @close="operateCancel"
      v-model="operateDialog.visible"
      width="46%"
      class="max-h-48"
      destroy-on-close>
      <el-scrollbar max-height="610px">
        <div v-loading="dialogLoading" class="overflow-hidden">
          <el-form ref="operateFormRef" :model="operateForm" :rules="operateRules" label-position="top">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="设备名称" prop="deviceName">
                  <el-input maxlength="50" clearable v-model="operateForm.deviceName" placeholder="请输入" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="类型" prop="cameraType">
                  <el-select v-model="operateForm.cameraType" placeholder="请选择" clearable>
                    <el-option v-for="item in objectToEnum(CAMERA_TYPE_MAP)" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="品牌" prop="cameraBrand">
                  <el-select v-model="operateForm.cameraBrand" placeholder="请选择" clearable>
                    <el-option v-for="item in objectToEnum(CAMERA_BRAND_MAP)" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
              </el-col>
              <!-- TODO 暂无对接 -->
              <!-- <el-col :span="12">
                <el-form-item label="协议类型" prop="textType">
                  <el-select v-model="operateForm.textType" placeholder="请选择" clearable>
                    <el-option v-for="item in textTypeOpts" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
              </el-col> -->
              <el-col :span="12">
                <el-form-item label="设备序列号" prop="cameraSerialNumber">
                  <el-input maxlength="50" clearable v-model="operateForm.cameraSerialNumber" placeholder="请输入" />
                </el-form-item>
              </el-col>
            </el-row>
            <!-- TODO 暂无对接 -->
            <!-- <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="设备IMI" prop="textIMI">
                  <el-input maxlength="50" clearable v-model="operateForm.textIMI" placeholder="请输入" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="IP地址" prop="textIP">
                  <el-input maxlength="50" clearable v-model="operateForm.textIP" placeholder="请输入" />
                </el-form-item>
              </el-col>
            </el-row> -->
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="关联网格区域" prop="gridArea">
                  <GridAreaSelect v-model="operateForm.gridArea" :params="gridOptionParams" placeholder="请选择" multiple style="width: 100%" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="安装具体位置" prop="specificInstallationLocation">
                  <el-input maxlength="800" clearable v-model="operateForm.specificInstallationLocation" placeholder="请输入" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="20">
              <el-col :span="24">
                <el-form-item label="备注" prop="remake">
                  <el-input type="textarea" maxlength="800" show-word-limit clearable v-model="operateForm.remake" placeholder="请输入" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </el-scrollbar>
      <template #footer>
        <div class="dialog-footer" style="text-align: center">
          <el-button @click="operateCancel">取 消</el-button>
          <el-button type="primary" @click="submitOperateForm">确 定</el-button>
        </div>
      </template>
    </DefaultDialog>
    <!-- 详情 -->
    <DefaultDialog
      destroy-on-close
      :lock-scroll="false"
      :title="'详情'"
      v-model="detailsDialog.visible"
      width="40%"
      class="min-h-2/4"
      @close="detailsDialogClose">
      <el-scrollbar max-height="610px">
        <div v-loading="dialogLoading" class="px-4">
          <div class="detail-item pt-3">
            <!-- <el-row class="pb-6" v-if="getTitleType('projectName') || getTitleType('bidSectionName')">
              <el-col :span="12" v-if="getTitleType('projectName')">项目名称：{{ operateForm.projectName ? operateForm.projectName : '-' }}</el-col>
              <el-col :span="12" v-if="getTitleType('bidSectionName')">标段号：{{ operateForm.orgCode ? operateForm.orgCode : '-' }}</el-col>
            </el-row> -->
            <el-row class="pb-6">
              <el-col :span="12">设备名称：{{ operateForm.deviceName || '-' }}</el-col>
              <el-col :span="12">类型：{{ operateForm.cameraType ? CAMERA_TYPE_MAP[operateForm.cameraType] : '-' }}</el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="12">品牌：{{ operateForm.cameraBrand ? CAMERA_BRAND_MAP[operateForm.cameraBrand] : '-' }}</el-col>
              <!-- <el-col :span="12">协议类型： {{ operateForm.textType || '-' }}</el-col> -->
            </el-row>
            <!-- <el-row class="pb-6">
              <el-col :span="12">设备IMI：{{ operateForm.textIMI || '-' }}</el-col>
              <el-col :span="12">IP地址：{{ operateForm.textIP || '-' }}</el-col>
            </el-row> -->
            <el-row class="pb-6">
              <el-col :span="12">序列号：{{ operateForm.cameraSerialNumber || '-' }}</el-col>
              <el-col :span="12">关联网格区域：{{ operateForm.gridArea || '-' }}</el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="12">安装具体位置：{{ operateForm.specificInstallationLocation || '-' }}</el-col>
              <el-col :span="12">创建人：{{ operateForm.createBy?.name || '-' }}</el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="12">创建时间：{{ operateForm.createTime || '-' }}</el-col>
            </el-row>
            <el-row class="pb-6">
              <el-col :span="24">备注：{{ operateForm.remake || '-' }}</el-col>
            </el-row>
          </div>
        </div>
      </el-scrollbar>
    </DefaultDialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue';
import {
  bscDeviceDirectoryManagementAdd,
  bscDeviceDirectoryManagementUpdate,
  bscDeviceDirectoryManagementDelete,
  bscDeviceDirectoryManagementPageList,
  // bscDeviceDirectoryManagementDetails,
} from '@/data/VideoSurveillance/videoSurveillance';
import { CAMERA_BRAND_MAP, CAMERA_TYPE_MAP, STATE_MAP, STATE_TAG_OPTS } from '../../constants';
import { objectToEnum, objectToTagsEnum } from '@/utils/utils';
import BasePagination from '@/components/base/BasePagination.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import DictTag from '@/components/base/DictTag.vue';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { useTableColStore } from '@/store/tableColStore';
import { useLoading } from '@/composables/useLoading';
import { ElMessageBox } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import GridAreaSelect from '@/components/biz/GridAreaSelect.vue';
import { useGridOptions } from '@/composables/options/useGridOptions.js';
const { loading, wrapLoading } = useLoading();
const { loading: dialogLoading } = useLoading();
const { projectId, sectionId } = storeToRefs(useSectionStore());
const TABLE_CONFIG_CODE = 'VIDEODEVICE_MANAGEMENT_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, _oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};

const gridOptionParams = computed(() => ({
  projectId: projectId.value,
  orgIds: sectionId.value ? [sectionId.value] : [],
}));
const { options: gridAreaOpts } = useGridOptions(gridOptionParams, {
  enabled: computed(() => Boolean(sectionId.value)),
});

const pagination = ref({
  pageNumber: 1,
  pageSize: 10,
  total: 0,
});
const total = ref(0);
const SearchFormRef = ref(null);
const tableData = ref([]);

const filterConfig = ref([
  { label: '设备名称', key: 'deviceName', type: 'input', props: { placeholder: '请输入' } },
  { label: '设备状态', key: 'state', type: 'checkbox', options: objectToEnum(STATE_MAP) },
  {
    label: '关联网格区域',
    key: 'gridArea',
    type: 'select',
    options: computed(() => gridAreaOpts.value),
    props: { placeholder: '请选择', multiple: true, filterable: true, clearable: true },
  },
]);

// 删除
const handleDelete = (row) => {
  if (!row && selectedRows.value.length === 0) return ElMessage.warning('请选择要删除的设备');
  ElMessageBox.confirm(`确定要删除选中的设备吗？`, '提示', { type: 'warning' }).then(async () => {
    let ids = [];
    if (!row) {
      ids = selectedRows.value.map((item) => item.id);
    } else {
      ids = [row.id];
    }
    // console.log('handleDelete ids ===>', ids);
    const res = await bscDeviceDirectoryManagementDelete({ ids });
    if (res.code === 200) {
      ElMessage.success('删除成功');
      queryPageFun();
      selectedRows.value = [];
    }
  });
};

// 对话框相关状态
const operateDialog = reactive({
  visible: false,
  title: '',
});
const operateRules = reactive({
  deviceName: [{ required: true, message: '请输入设备名称', trigger: 'blur' }],
  cameraType: [{ required: true, message: '请选择类型', trigger: 'blur' }],
  cameraBrand: [{ required: true, message: '请选择品牌', trigger: 'blur' }],
  // textType: [{ required: true, message: '请选择协议类型', trigger: 'blur' }], // TODO 暂无对接
  cameraSerialNumber: [{ required: true, message: '请输入设备序列号', trigger: 'blur' }],
});
const operateForm = ref({});
const operateFormRef = ref(null);
const operateCancel = () => {
  operateDialog.visible = false;
  reset();
};
const reset = () => {
  operateForm.value = {};
};
// 新增/编辑
const handleAddOrEdit = (data) => {
  if (!data) {
    operateForm.value = {};
    operateDialog.title = '新增';
  } else {
    operateForm.value = {
      id: data.id,
      orgId: data.orgId,
      projectId: data.projectId,
      equipmentDocumentId: data.equipmentDocumentId,

      deviceName: data.deviceName,
      cameraType: data.cameraType,
      cameraBrand: data.cameraBrand,
      // textType: data.textType,
      cameraSerialNumber: data.cameraSerialNumber,
      // textIMI: data.textIMI,
      // textIP: data.textIP,
      gridArea: data.gridArea,
      specificInstallationLocation: data.specificInstallationLocation,
      remake: data.remake,
    };
    operateDialog.title = '编辑';
  }
  operateDialog.visible = true;
};
const submitOperateForm = () => {
  operateFormRef.value?.validate(async (valid) => {
    if (valid) {
      try {
        const params = {
          orgId: sectionId.value,
          projectId: projectId.value,
          equipmentDocumentId: folderInfo.value.id,
          ...operateForm.value,
        };
        console.log('submitOperateForm ===>', params);
        if (params.id) {
          await bscDeviceDirectoryManagementUpdate(params);
        } else {
          await bscDeviceDirectoryManagementAdd(params);
        }
        ElMessage({
          message: '操作成功',
          type: 'success',
        });
        operateDialog.visible = false;
        await queryPageFun();
      } catch (error) {
        console.error('操作失败:', error);
      }
    }
  });
};
// 详情 对话框
const detailsDialog = reactive({
  visible: false,
});
const detailsDialogClose = () => {
  detailsDialog.visible = false;
};
const handleDetail = (data) => {
  operateForm.value = { ...data };
  detailsDialog.visible = true;
};
// 设备移动 对话框
const moveDialog = reactive({
  visible: false,
});
const moveFormRules = reactive({
  equipmentDocumentId: [{ required: true, message: '请选择', trigger: 'blur' }],
});
const moveFormInfo = ref({});
const moveFormRef = ref(null);
const moveDialogClose = () => {
  moveFormInfo.value = {};
  moveDialog.visible = false;
};
const handleMove = () => {
  moveDialog.visible = true;
};
const submitMoveForm = () => {
  moveFormRef.value?.validate(async (valid) => {
    if (valid) {
      try {
        const params = {
          ids: selectedRows.value.map((item) => item.id),
          ...moveFormInfo.value,
        };
        console.log('submitMoveForm ===>', params);
        await bscDeviceDirectoryManagementUpdate(params);
        ElMessage({
          message: '操作成功',
          type: 'success',
        });
        moveDialog.visible = false;
        await queryPageFun();
      } catch (error) {
        console.error('操作失败:', error);
      }
    }
  });
};
// 是否可移动
const canMove = computed(() => {
  if (!selectedRows.value.length) {
    return false;
  } else {
    return true;
  }
});

const searchParams = ref({});
function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchParams.value.sortColumn = data.prop === 'createTime' ? 'create_time' : '';
  searchParams.value.sort = SORT[data.order];
  queryPageFun();
}

// 获取列表
const queryPageFun = (val) => {
  wrapLoading(async () => {
    const params = {
      ...searchParams.value,
      ...pagination.value,
      ...val,
      equipmentDocumentId: folderInfo.value.id,
      // orgId: orgId || '000000',
      // projectId: projectId || '000000',
    };
    const res = await bscDeviceDirectoryManagementPageList(params);
    if (res.code == 200) {
      tableData.value = res.rows;
      total.value = res.total;
    }
  });
};

// 列表选择事件
const selectedRows = ref([]);
const handleSelectionChange = (section) => {
  selectedRows.value = section ?? [];
};

// 置空
const clearTableDataFun = () => {
  tableData.value = [];
  total.value = 0;
};

const folderInfo = ref(null);
const folderOptions = ref([]);
onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
});
defineExpose({
  getListInfo: async (node) => {
    folderInfo.value = node;
    // console.log('getListInfo folderInfo ===>', folderInfo.value);
    queryPageFun();
  },
  setNodes: (nodes) => {
    folderOptions.value = nodes;
  },
  clearTableDataFun,
});
</script>

<style scoped>
.table-top-btns {
  display: flex;
}

.detail-item {
  margin-bottom: 10px;
  padding-left: 10px;
  padding-right: 10px;
  background-color: #fbfbfb;
  border-radius: 5px;
}
</style>
