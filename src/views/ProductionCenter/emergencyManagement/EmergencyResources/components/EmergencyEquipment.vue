<script setup>
// 应急装备
import { ref, reactive, onMounted, watch, computed } from 'vue';
import { arrayToTree, download } from '@/utils/utils';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import DeviceSelector from '@/components/biz/DeviceSelector.vue';
import { getTitleType } from '@/utils/titleTypeShow';
import { SORT_MAP } from '@/views/OperationManagement/DataManagement/LawsAndRegulations/constants';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { ArrowDown } from '@element-plus/icons-vue';
import {
  getBscEmergencyDevice,
  addBscEmergencyDevice,
  editBscEmergencyDevice,
  delBscEmergencyDevice,
  getBscEmergencyDeviceInfo,
  addMaterialEquipment,
} from '@/data/EmergencyResources/EmergencyEquipment';
import { managementList } from '@/data/ITOperationManagement/typeManagement';
import { getDeviceService } from '@/data/ManMachineManage/deviceManage';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { loading: recordLoading, wrapLoading: recordWrapLoading } = useLoading();
import BasePagination from '@/components/base/BasePagination.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import { usePermissionStore } from '@/store/permissionStore';
import { useTableColStore } from '@/store/tableColStore';

const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId, type } = userIdentity.value;
const { permissions } = storeToRefs(usePermissionStore());
const TABLE_CONFIG_CODE = 'EMG_EQUIP_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const hasAddEquipmentPermission = computed(() => permissions.value?.includes('system:emergencyEquipment:addEquipment'));
const hasAddMachineryPermission = computed(() => permissions.value?.includes('system:emergencyEquipment:addMachinery'));
const visibleButtonsCount = computed(() => {
  let count = 0;
  if (hasAddEquipmentPermission.value) count++;
  if (hasAddMachineryPermission.value) count++;
  return count;
});
const searchData = ref({
  sort: 'DESC',
});
const detailsVisible = ref(false);
const deviceArray = ref([]);
const visible = ref(false);
const editingEmergencyDeviceId = ref('');
const selectedDeviceIds = ref([]);
const totals = ref(0);
const paginationParams = ref({ pageNum: 1, pageSize: 10 });
const tableData = ref([]);
const formConfig = reactive([
  { label: '物资（设备）名称', key: 'name', type: 'input', props: { placeholder: '请输入' } },
  { label: '规格型号', key: 'model', type: 'input', props: { placeholder: '请输入' } },
  { label: '责任人', key: 'personNames', type: 'input', props: { placeholder: '请输入' } },
  {
    label: '应急物资类型',
    key: 'types',
    type: 'checkbox',
    options: [
      { label: '物资装备', value: '0' },
      { label: '应急机械', value: '1' },
    ],
  },
]);
const selectionIds = ref([]);
const equipmentList = ref([]);
const deviceTypeOpts = ref([]);
const dialogVisible = ref(false);
const dialogTitle = ref('');
const formRef = ref();
const deviceLoading = ref(false);
// 表单数据和校验规则
const formData = reactive({
  name: '',
  model: '',
  number: '',
  position: '',
  personIds: [],
  personNames: '',
  remark: '',
  machineryEquipmentId: '',
  fileIds: [],
});
const personNamesList = ref([]);
const rules = reactive({
  name: [{ required: true, message: '请输入物资名称', trigger: 'blur' }],
  number: [{ required: true, message: '请输入数量', trigger: 'blur' }],
});

function handleQuery(params) {
  searchData.value = { ...params };
  getList();
}

const handleDetails = async (row) => {
  detailsVisible.value = true;
  getInfo(row);
};

const handleSelectionChange = (row) => {
  selectionIds.value = row.map((item) => item.id);
};

/** 导出 */
const handleExport = async () => {
  if (selectionIds.value.length === 0) {
    ElMessage.warning('请至少选择一条数据进行导出');
    return;
  }
  const params = { ids: selectionIds.value };
  await download('/system/bscEmergencyDevice/export', params);
};

const handleDelete = (id) => {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    await delBscEmergencyDevice(id);
    getList();
  });
};

const selectChange = (val) => {
  formData.personNames = val
    .map((item) => {
      const head = personNamesList.value.filter((user) => user.value === item)[0];
      return head.label;
    })
    .join(',');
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

// 获取进场设备
const getDevice = async (params = {}) => {
  deviceLoading.value = true;
  const res = await getDeviceService({
    pageNum: 1,
    pageSize: 1000,
    orgId: orgId,
    projectId: projectId,
    orgIds: orgList.value.map((item) => item.id),
    inOutStatus: ['IN'],
    ...params,
  });
  if (res.code === 200) {
    equipmentList.value = res.data.rows;
    deviceLoading.value = false;
  }
};

// 设备查询
const queryChange = (val) => {
  const { likeName, nameIds, typeId } = val;
  getDevice({
    likeName,
    typeId,
    nameIds: nameIds ? [nameIds] : [],
  });
};

//查询责任人
const queryPersonNames = async () => {
  const res = await getIdentityList({
    orgId: orgId,
    projectId: projectId,
    // orgIds: orgList.value.map((item) => item.id),
    status: 'ACTIVE',
    approvestatus: 'APPROVAL',
    includeIdentityTypes: [type],
  });
  const list = res.rows || [];
  personNamesList.value = list.map((item) => ({
    label: item.name,
    value: item.id,
  }));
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
    const { rows, total } = await getBscEmergencyDevice(obj);
    tableData.value = rows;
    totals.value = total;
  });
};

// 显示表单
function addEquipment() {
  dialogTitle.value = '新增物资装备';
  dialogVisible.value = true;
  resetForm();
  queryPersonNames();
}

// 新增应急机械
const addDevice = () => {
  editingEmergencyDeviceId.value = '';
  selectedDeviceIds.value = [];
  visible.value = true;
  getDevice();
  getDeviceTypeList();
};

const handleEdit = async (row) => {
  if (String(row.type) === '1') {
    const data = await getEmergencyDeviceDetail(row.id);
    editingEmergencyDeviceId.value = row.id;
    selectedDeviceIds.value = data?.machineryEquipmentId ? [data.machineryEquipmentId] : [];
    visible.value = true;
    getDevice();
    getDeviceTypeList();
    return;
  }

  dialogVisible.value = true;
  dialogTitle.value = '编辑物资装备';
  queryPersonNames();
  getInfo(row);
};

const getEmergencyDeviceDetail = async (id) => {
  const { data } = await getBscEmergencyDeviceInfo(id);
  if (String(data?.type) === '0') {
    return data;
  }
  const deviceInfo = data?.bscOrgDeviceBO || {};
  const dutyPersons = deviceInfo.dutyPersons || [];
  const photos = deviceInfo.photos || [];
  return {
    ...deviceInfo,
    type: data?.type,
    number: 1,
    machineryEquipmentId: data?.machineryEquipmentId || deviceInfo.id,
    personIds: dutyPersons
      .map((item) => item.dutyPersonId)
      .filter(Boolean)
      .join(','),
    personNames: dutyPersons
      .map((item) => item.fullName)
      .filter(Boolean)
      .join(','),
    files: photos,
    fileIds: photos,
  };
};

// 获取应急设备详情
const getInfo = (row) => {
  recordWrapLoading(async () => {
    const data = await getEmergencyDeviceDetail(row.id);
    Object.assign(formData, data);
    if (data.files) {
      formData.fileIds = data.files;
    }
    if (data.personIds) {
      let ids = data.personIds.split(',');
      formData.personIds = Array.isArray(ids) ? ids : [ids];
    }
  });
};
// 取消表单
function cancelForm() {
  dialogVisible.value = false;
  resetForm();
}

// 重置表单数据
function resetForm() {
  formData.id = '';
  formData.name = '';
  formData.model = '';
  formData.number = '';
  formData.position = '';
  formData.personIds = [];
  formData.personNames = '';
  formData.remark = '';
  formData.fileIds = [];
  if (!formRef.value) return;
  formRef.value.resetFields();
}

// 提交表单
function confirmForm() {
  formRef.value?.validate((valid) => {
    if (valid) {
      recordWrapLoading(async () => {
        formData.fileIds = (formData.fileIds || []).map((item) => item.id);
        if (Array.isArray(formData.personIds) && formData.personIds?.length > 0) {
          formData.personIds = formData.personIds.join(',');
        } else {
          formData.personIds = '';
        }
        if (formData.id) {
          await editBscEmergencyDevice(formData).then(() => {
            ElMessage.success('编辑成功');
          });
        } else {
          formData.orgId = orgId;
          formData.projectId = projectId;
          await addMaterialEquipment(formData).then(() => {
            ElMessage.success('新增成功');
          });
        }
        cancelForm();
        getList();
      });
    }
  });
}

const handleConfirm = async (rows) => {
  if (editingEmergencyDeviceId.value) {
    await editBscEmergencyDevice({
      id: editingEmergencyDeviceId.value,
      machineryEquipmentId: rows[0]?.id,
      typeId: rows[0]?.typeId,
      typeName: rows[0]?.typeName,
    });
    visible.value = false;
    editingEmergencyDeviceId.value = '';
    selectedDeviceIds.value = [];
    getList();
    return;
  }

  deviceArray.value = rows.map((item) => {
    return {
      machineryEquipmentId: item.id,
      projectId: projectId,
      orgId: orgId,
      typeId: item.typeId,
      typeName: item.typeName,
    };
  });
  await addBscEmergencyDevice(deviceArray.value);
  visible.value = false;
  getList();
};

const resetDeviceSelector = () => {
  editingEmergencyDeviceId.value = '';
  selectedDeviceIds.value = [];
};

function sortChange(data) {
  if (!data.order) {
    return;
  }
  searchData.value.sort = SORT_MAP[data.order];
  getList();
}

watch(
  () => orgList.value,
  () => {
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
    <SearchForm
      :form-config="formConfig"
      :customKey="'keywords'"
      @search="handleQuery"
      placeholder="物资(设备)名称/规格型号/姓名"
      @reset="() => (paginationParams = { pageNumber: 1, pageSize: paginationParams.pageSize })">
      <template #buttonGroup>
        <div class="flex gap-[8px] items-center">
          <WithPermission :menu-code="'system:emergencyEquipment:export'">
            <el-button class="batch-btn" @click="handleExport" type="primary" plain>台账导出</el-button>
          </WithPermission>

          <el-dropdown v-if="visibleButtonsCount === 2" trigger="click">
            <el-button type="primary">
              新增装备<el-icon class="el-icon--right"><ArrowDown /></el-icon>
            </el-button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="addEquipment">物资装备</el-dropdown-item>
                <el-dropdown-item @click="addDevice">应急机械</el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <el-button v-else-if="visibleButtonsCount === 1 && hasAddEquipmentPermission" type="primary" @click="addEquipment">
            新增物资装备
          </el-button>

          <el-button v-else-if="visibleButtonsCount === 1 && hasAddMachineryPermission" type="primary" @click="addDevice"> 新增应急机械 </el-button>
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
      v-loading="loading"
      tooltip-effect="dark isMyTooltip"
      @selection-change="handleSelectionChange"
      :default-sort="{ prop: 'createTime', order: 'descending' }">
      <el-table-column type="selection" width="55" :resizable="false" />
      <el-table-column align="left" label="序号" width="55" type="index" fixed :resizable="false" />
      <el-table-column
        label="项目名称"
        align="left"
        key="projectName"
        prop="projectName"
        v-if="getTitleType('projectName')"
        :width="colWidths.projectName"
        min-width="100"
        show-overflow-tooltip>
        <template #default="scope">
          <span>{{ scope.row.projectName ? scope.row.projectName : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        min-width="100"
        show-overflow-tooltip
        label="标段号"
        align="left"
        key="orgCode"
        prop="orgCode"
        :width="colWidths.orgCode"
        v-if="getTitleType('bidSectionName')">
        <template #default="scope">
          <span>{{ scope.row.orgCode ? scope.row.orgCode : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column min-width="150" :width="colWidths.name" show-overflow-tooltip label="物资（设备）名称" align="left" key="name" prop="name">
        <template #default="scope">
          <span>{{ scope.row.name ? scope.row.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column min-width="150" :width="colWidths.type" show-overflow-tooltip label="应急物资类型" align="left" key="name" prop="name">
        <template #default="scope">
          <!-- 0:物资装备 1:应急机械 -->
          <span>{{ scope.row.type === '0' ? '物资装备' : '应急机械' }}</span>
        </template>
      </el-table-column>
      <el-table-column min-width="150" :width="colWidths.model" show-overflow-tooltip label="规格型号" key="model" prop="model" align="left">
        <template #default="scope">
          <span>{{ scope.row.model ? scope.row.model : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column min-width="120" :width="colWidths.number" show-overflow-tooltip label="数量" key="number" prop="number" align="left">
        <template #default="scope">
          <span>{{ scope.row.number ? scope.row.number : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column min-width="150" :width="colWidths.position" show-overflow-tooltip label="存放位置" key="position" prop="position" align="left">
        <template #default="scope">
          <span>{{ scope.row.position ? scope.row.position : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        min-width="120"
        :width="colWidths.personNames"
        show-overflow-tooltip
        label="责任人"
        key="personNames"
        prop="personNames"
        align="left">
        <template #default="scope">
          <span>{{ scope.row.personNames ? scope.row.personNames : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column min-width="120" :width="colWidths.createBy" show-overflow-tooltip label="创建人" align="left" key="createBy" prop="createBy">
        <template #default="{ row }">
          <span>{{ row.createBy ? row.createBy.name : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column
        min-width="150"
        :width="colWidths.createTime"
        show-overflow-tooltip
        sortable="custom"
        label="创建时间"
        align="left"
        key="createTime"
        prop="createTime" />
      <el-table-column label="备注" align="left" key="remake" column-key="remark" :width="colWidths.remark" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <span>{{ row.remark ? row.remark : '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" fixed="right" align="left" width="180" class-name="small-padding fixed-width" :resizable="false">
        <template #default="{ row }">
          <WithPermission :menu-code="'system:emergencyEquipment:edit'">
            <el-button link type="primary" @click="handleEdit(row)">编辑</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:emergencyEquipment:details'">
            <el-button link type="primary" @click="handleDetails(row)">详情</el-button>
          </WithPermission>
          <WithPermission :menu-code="'system:emergencyEquipment:delete'">
            <el-button link @click="handleDelete(row.id)" type="danger">删除</el-button>
          </WithPermission>
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增/编辑 -->
    <DefaultDialog :show-close="true" :title="dialogTitle" class="h-4/5" v-model="dialogVisible" width="45%" destroy-on-close :lock-scroll="false">
      <el-scrollbar>
        <el-form
          :model="formData"
          :rules="rules"
          label-position="top"
          ref="formRef"
          v-loading="recordLoading"
          class="container-box overflow-hidden px-3">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="物资名称" prop="name">
                <el-input v-model="formData.name" placeholder="请输入物资名称"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="规格型号" prop="model">
                <el-input v-model="formData.model" placeholder="例：SUV/皮卡、40X26X18…"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="数量" prop="number">
                <el-input type="number" v-model="formData.number" placeholder="请输入数量"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="存放位置" prop="position">
                <el-input v-model="formData.position" placeholder="例：物资仓库、项目部…"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="责任人" prop="personIds">
                <el-select multiple clearable filterable v-model="formData.personIds" placeholder="请选择责任人" @change="selectChange">
                  <el-option v-for="item in personNamesList" :key="item.value" :label="item.label" :value="item.value"> </el-option>
                </el-select>
                <!-- <el-input v-model="formData.personIds" placeholder="请选择责任人"></el-input> -->
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="照片" prop="formData.fileIds">
                <FileUpload
                  :showTips="true"
                  :project-id="''"
                  :org-id="''"
                  :upload-type="'picture'"
                  v-model="formData.fileIds"
                  :limit="99"
                  :file-type="['png', 'jpeg', 'jpg']" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="备注" prop="remark">
                <el-input :rows="5" maxlength="800" show-word-limit type="textarea" v-model="formData.remark" placeholder="请输入备注"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-scrollbar>

      <template #footer>
        <span class="dialog-footer">
          <el-button @click="cancelForm">取消</el-button>
          <el-button type="primary" @click="confirmForm">确定</el-button>
        </span>
      </template>
    </DefaultDialog>

    <!-- 详情 -->
    <DefaultDialog :show-close="true" :title="'详情'" v-model="detailsVisible" width="40%" destroy-on-close class="h-2/3" :lock-scroll="false">
      <el-scrollbar>
        <div class="details-box overflow-hidden">
          <el-form ref="formRef" :model="formData" :rules="rules" label-position="left" v-loading="recordLoading" class="px-4">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="物资名称：">
                  <el-text truncated> {{ formData.name ? formData.name : '-' }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="规格型号：">
                  <el-text truncated> {{ formData.model ? formData.model : '-' }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="数量：">
                  <el-text truncated> {{ formData.number ? formData.number : '-' }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12" v-if="formData.type == '0'">
                <el-form-item label="存放位置：">
                  <el-text truncated>{{ formData.position ? formData.position : '-' }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="责任人：">
                  <el-text>{{ formData.personNames ? formData.personNames : '-' }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="照片：" :class="formData.fileIds?.length > 0 ? 'display: block' : ''">
                  <template v-if="formData.fileIds?.length > 0">
                    <FileUpload
                      :disabled="true"
                      :showDel="false"
                      :showTips="false"
                      :project-id="''"
                      :org-id="''"
                      :upload-type="'picture'"
                      v-model="formData.fileIds"
                      :limit="formData.fileIds?.length"
                      :file-type="['png', 'jpeg', 'jpg']" />
                  </template>
                  <template v-else>{{ '-' }}</template>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="创建人：">
                  <el-text truncated>{{ formData.createBy ? formData.createBy.name : '-' }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="创建时间：">
                  <el-text truncated>{{ formData.createTime }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="备注：">
                  <el-text class="auto-wrap-text">
                    {{ formData.remark ? formData.remark : '-' }}
                  </el-text>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </el-scrollbar>
    </DefaultDialog>

    <BasePagination
      class="flex justify-end"
      v-model:page="paginationParams.pageNum"
      v-model:limit="paginationParams.pageSize"
      :total="totals"
      @change="getList" />

    <DeviceSelector
      v-model="visible"
      :title="editingEmergencyDeviceId ? '编辑应急机械' : '新增应急机械'"
      :device-type-opts="deviceTypeOpts"
      :equipment-list="equipmentList"
      :loading="deviceLoading"
      :multiple="!editingEmergencyDeviceId"
      :selected-ids="selectedDeviceIds"
      @query-change="queryChange"
      @confirm="handleConfirm"
      @cancel="resetDeviceSelector" />
  </div>
</template>

<style scoped lang="scss">
.details-box {
  margin: 10px 0;
  padding: 15px;
  border-radius: 10px;
  background-color: #f8f9fa;
}
:deep(.acceptTypeTips) {
  position: absolute;
  top: -36px;
  left: 28px;
}
:deep(.isMyTooltip) {
  max-width: 60% !important;
}
// ::v-deep .el-dialog.import-dialog {
//   height: auto;
//   max-height: 80vh;
//   overflow-y: auto;
// }
// //弹出层里内容的高度
// ::v-deep .el-dialog__body {
//   max-height: 70vh !important;
// }
</style>
