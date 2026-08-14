<template>
  <!-- 消防设施检查记录 -->
  <div class="font-sans h-full">
    <div class="flex h-full">
      <div class="flex flex-col w-[260px]">
        <el-aside
          style="background-color: rgba(247, 247, 247, 1); padding: 0 13px; width: 240px"
          class="flex items-center justify-center flex-col rounded-md h-full w-full">
          <searchName
            v-model="checkName"
            class="rounded-se-xl py-3"
            hintText="请输入名称"
            :inputWidth="'100%'"
            @search-change="searchChange"
            @search-click="searchChange"></searchName>
          <el-button v-permission="'systemCenter:fireFacilities:addInspectionRecord'" class="w-full" type="primary" @click="handleRename(null)"
            >新增检查记录</el-button
          >
          <el-scrollbar class="w-full pt-3" v-loading="loading">
            <template v-if="checkRecordList?.length > 0">
              <div
                class="text-sm mb-2 bg-[#fafbfb] rounded-md p-2 cursor-pointer"
                v-for="row in checkRecordList"
                :key="row.id"
                @click="handleItemClick(row)"
                :class="{ 'active-card': selectedId === row.id }">
                <div class="'flex flex-col justify-between gap-y-1'">
                  <div class="flex justify-between items-center mb-1">
                    <el-tooltip effect="dark" :content="`${row.checkName}`" placement="top-start">
                      <el-text class="name-truncate"> {{ row.checkName }}</el-text>
                    </el-tooltip>
                    <!-- <el-text truncated> {{ row.checkName }}</el-text> -->
                    <el-tooltip trigger="click" placement="bottom" effect="light">
                      <template #content>
                        <div class="flex flex-col items-start gap-1">
                          <div>
                            <WithPermission :menu-code="'systemCenter:fireFacilities:reName'">
                              <el-button type="primary" link @click.stop="handleRename(row)">重命名</el-button>
                            </WithPermission>
                          </div>
                          <div>
                            <WithPermission :menu-code="'systemCenter:fireFacilities:inspectionRecordExport'">
                              <el-button type="primary" link @click.stop="customExport(row)">自定义导出</el-button>
                            </WithPermission>
                          </div>
                          <div>
                            <WithPermission :menu-code="'systemCenter:fireFacilities:inspectionRecordDel'">
                              <el-button type="danger" link @click.stop="handleDelete(row)">删除</el-button>
                            </WithPermission>
                          </div>
                        </div>
                      </template>
                      <el-icon :size="14" @click.stop>
                        <MoreFilled class="cursor-pointer" />
                      </el-icon>
                    </el-tooltip>
                  </div>
                </div>
              </div>
            </template>
            <template v-else>
              <el-empty description="暂无数据" :image-size="120" />
            </template>
          </el-scrollbar>
        </el-aside>
      </div>
      <!-- <el-container class="px-10 h-full"> -->

      <el-scrollbar class="w-full px-10">
        <el-main v-loading="addLoading" class="drawerForm_main">
          <el-form ref="drawerRef" :model="drawerForm" label-position="top" :rules="rules" class="flex flex-col overflow-x-hidden">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="检查名称" prop="checkName">
                  <el-input maxlength="50" :disabled="!isEditing" v-model="drawerForm.checkName" placeholder="请输入"></el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="检查区域" prop="gridAreaId">
                  <GridAreaSelect
                    maxlength="50"
                    @blur="handleBlur"
                    multiple
                    :disabled="!isEditing"
                    v-model="drawerForm.gridAreaId"
                    :params="gridOptionParams"
                    placeholder="请选择"
                    @change="handleCheckResultChange" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row class="pb-3">
              <el-col :span="24">消防设施列表</el-col>
            </el-row>
            <el-row :gutter="40" class="pb-4">
              <el-col :span="24">
                <el-table :data="fireTable" class="font-sans" max-height="250">
                  <el-table-column label="消防设施名称" align="center" prop="equipmentName" min-width="150" show-overflow-tooltip>
                    <template #default="scope">
                      <el-text>{{ scope.row.equipmentName ? scope.row.equipmentName : '-' }}</el-text>
                    </template>
                  </el-table-column>
                  <el-table-column label="规格型号" align="center" prop="code" min-width="80" show-overflow-tooltip>
                    <template #default="scope">
                      <el-text>{{ scope.row.code ? scope.row.code : '-' }}</el-text>
                    </template>
                  </el-table-column>
                  <el-table-column label="数量" align="center" prop="equipmentNumber" min-width="50" show-overflow-tooltip>
                    <template #default="scope">
                      <el-text>{{ scope.row.equipmentNumber ? scope.row.equipmentNumber : '-' }}</el-text>
                    </template>
                  </el-table-column>
                  <el-table-column label="单位" align="center" prop="unit" min-width="50" show-overflow-tooltip>
                    <template #default="scope">
                      <el-text>{{ scope.row.unit ? scope.row.unit : '-' }}</el-text>
                    </template>
                  </el-table-column>
                  <el-table-column label="消防责任人" align="center" prop="respPerson" min-width="100" show-overflow-tooltip>
                    <template #default="scope">
                      <el-text>{{ scope.row.respPerson.map((person) => person.name).join('，') }}</el-text>
                    </template>
                  </el-table-column>
                </el-table>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="12">
                <el-form-item label="检查人" prop="selectedPersonName">
                  <el-input
                    :disabled="!isEditing"
                    @click="openSelectMeetingUser"
                    v-model="drawerForm.selectedPersonName"
                    placeholder="请选择"
                    readonly
                    style="width: 100%; cursor: pointer">
                    <template #suffix>
                      <el-icon color="#3c9cfc" size="20" @click="openSelectMeetingUser"><CirclePlus /></el-icon>
                    </template>
                  </el-input>
                  <!-- <el-autocomplete
                    maxlength="50"
                    :disabled="!isEditing"
                    v-model="drawerForm.selectedPersonName"
                    :fetch-suggestions="querySearchAsync"
                    placeholder="请输入"
                    @select="handleSelect"
                    clearable
                    class="w-full" /> -->
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="检查日期" prop="checkDate">
                  <el-date-picker
                    :disabled-date="disabledDate"
                    :disabled="!isEditing"
                    v-model="drawerForm.checkDate"
                    style="width: 100%"
                    type="date"
                    value-format="YYYY-MM-DD"
                    placeholder="年/月/日"></el-date-picker>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <!-- <el-col :span="12">
                <el-form-item label="检查情况" prop="checkResult">
                  <el-select :disabled="!isEditing" v-model="drawerForm.checkResult" placeholder="请选择">
                    <el-option label="合格" value="1" />
                    <el-option label="不合格" value="0" />
                  </el-select>
                </el-form-item>
              </el-col> -->
              <el-col :span="12">
                <el-form-item label="合格数量" prop="qualifiedNumber">
                  <el-input
                    @input="handleQualifiedNumber"
                    type="number"
                    maxlength="10"
                    :controls="false"
                    :disabled="!isEditing"
                    placeholder="请输入"
                    v-model="drawerForm.qualifiedNumber"
                    style="width: 100%"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <!-- <el-row :gutter="40">
              <el-col :span="12">
                <el-form-item label="不合格数量" prop="unqualifiedNumber">
                  <el-input-number
                    maxlength="50"
                    :controls="false"
                    :disabled="!isEditing"
                    placeholder="请输入"
                    v-model="drawerForm.unqualifiedNumber"
                    style="width: 100%"></el-input-number>
                </el-form-item>
              </el-col>
            </el-row> -->
            <el-row :gutter="40">
              <el-col :span="24">
                <el-form-item label="检查情况" prop="checkContent">
                  <el-input
                    placeholder="请输入"
                    maxlength="10000"
                    show-word-limit
                    :rows="5"
                    :disabled="!isEditing"
                    v-model="drawerForm.checkContent"
                    type="textarea"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-form-item label="照片">
              <span class="absolute left-10" style="top: -34px; color: #999999; font-size: 12px">仅支持上传.png .jpeg .jpg 文件格式</span>
              <FileUpload
                :disabled="!isEditing"
                :customModule="'FIREFACILITIES_UPLOAD'"
                :uploadType="'picture'"
                v-model="drawerForm.files"
                :showFile="false"
                :fileType="['jpg', 'jpeg', 'png']"
                :limit="10"
                :org-id="''"
                :project-id="''" />
            </el-form-item>
            <el-row :gutter="40">
              <el-col :span="24">
                <el-form-item label="备注" prop="remark">
                  <el-input
                    maxlength="10000"
                    show-word-limit
                    :disabled="!isEditing"
                    v-model="drawerForm.remark"
                    placeholder="请输入"
                    type="textarea"></el-input>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-main>
      </el-scrollbar>
      <WithPermission :menu-code="'systemCenter:fireFacilities:edit'">
        <el-button type="primary" :plain="isEditing ? false : true" @click="toggleEditMode">{{ isEditing ? '保存' : '编辑' }}</el-button>
      </WithPermission>
    </div>

    <DefaultDialog :show-close="true" :title="'重命名'" v-model="visible" @close="closeDialog" width="26%" destroy-on-close :lock-scroll="false">
      <el-form ref="formRef" :model="form" label-position="top" class="font-norma">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item prop="checkName">
              <el-input maxlength="50" clearable v-model="form.checkName" placeholder="请输入" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer flex justify-center">
          <el-button @click="resetForm">取 消</el-button>
          <el-button type="primary" @click="submitForm">保 存</el-button>
        </div>
      </template>
    </DefaultDialog>

    <PersonnelSelection
      :isShowAll="false"
      :initPersonType="initPersonType"
      @confirm="confirmSelection"
      ref="personnelSelectionRef"
      :project-id="projectId" />

    <!-- 自定义导出 -->
    <customExportDialog ref="customExportDialogRef" :configCode="'FIRE_CHECK_LOG'" />
  </div>
</template>
<script setup>
import { CirclePlus } from '@element-plus/icons-vue';
import PersonnelSelection from '@/views/SystemByCenter/Hazardous/HazardousManage/component/PersonnelSelection.vue';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import { computed, ref, reactive, onMounted, watch } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import dayjs from 'dayjs';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import GridAreaSelect from '@/components/biz/GridAreaSelect.vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import searchName from '@/components/biz/inputSearch.vue';
import MoreFilled from '~icons/ep/more-filled';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import {
  addFireCheck,
  getFireCheckList,
  editFireCheck,
  getFireCheckDetail,
  deleteFireCheckDetail,
  getFireFacility,
} from '@/data/fireFacilities/fireFacilities';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId, type, name, accountId, id } = userIdentity.value;
const visible = ref(false);
const formRef = ref();
const selectedId = ref(null);
const checkName = ref('');
const personList = ref([]);
const fileList = ref([]);
const gridOptionParams = computed(() => ({
  orgId,
  projectId,
  orgIds: orgList.value.map((item) => item.id),
}));

const initForm = {
  checkName: '',
};
const initPersonType = ref('manager');
const initCheckPerson = [
  {
    name: name,
    orgId: orgId,
    projectId: projectId,
    accountId: accountId,
    identityId: id,
    type: type,
  },
];
const personnelSelectionRef = ref(null);

const customExportDialogRef = ref(null);
const initState = {
  files: [],
  gridAreaId: [],
  checkName: '',
  checkPerson: initCheckPerson,
  checkDate: dayjs(new Date()).format('YYYY-MM-DD'),
  checkResult: '',
  qualifiedNumber: 0,
  // unqualifiedNumber: 0,
  remark: '',
  selectedPersonName: name,
};

// const files = ref([]);

const checkRecordList = ref([]);

const drawerForm = ref({ ...initState });
const drawerRef = ref();

// 初始化表单
const initAddForm = () => {
  drawerForm.value = initState;
  drawerForm.value.checkDate = dayjs(new Date()).format('YYYY-MM-DD');
  drawerForm.value.gridAreaId = [];
  gridAreaIds.value = [];
  fireTable.value = [];
  drawerForm.value.files = [];
  drawerForm.value.selectedPersonName = name;
  drawerForm.value.checkPerson = initCheckPerson;
  drawerForm.value.checkResult = '';
  drawerForm.value.checkName = `${dayjs(new Date()).format('YYYY-MM-DD')} 检查记录`;
  drawerForm.value.qualifiedNumber = null;
  drawerForm.value.unqualifiedNumber = null;
  drawerForm.value.remark = '';
  isEditing.value = true;
  drawerRef.value.clearValidate();
};

function validateEquipmentSum(rule, value, callback) {
  const total = getTotalFromFireTable(); // 从表格中获取总数量
  const qualified = Number(drawerForm.value.qualifiedNumber) || 0;
  const unqualified = Number(drawerForm.value.unqualifiedNumber) || 0;

  if (qualified + unqualified > total) {
    callback(new Error(`合格数量超出当前配置数量 `));
  } else {
    callback();
  }
}

const rules = reactive({
  checkName: [{ required: true, message: '请输入检查名称', trigger: 'blur' }],
  selectedPersonName: [{ required: true, message: '请输入检查人', trigger: 'blur' }],
  checkDate: [{ required: true, message: '请输入检查日期', trigger: 'blur' }],
  qualifiedNumber: [
    {
      required: true,
      validator: validateEquipmentSum,
      trigger: ['blur', 'change'],
    },
  ],
  unqualifiedNumber: [
    {
      required: true,
      validator: validateEquipmentSum,
      trigger: ['blur', 'change'],
    },
  ],
  checkContent: [{ required: true, message: '请输入检查内容', trigger: 'blur' }],
  checkResult: [{ required: true, message: '请选择检查情况', trigger: 'blur' }],
  gridAreaId: [{ required: true, message: '请选择网格区域', trigger: 'blur' }],
});

const gridAreaIds = ref([]);
const form = ref({ ...initForm });
const isEditing = ref(false);
const fireTable = ref([]);
async function toggleEditMode() {
  if (isEditing.value) {
    saveForm();
  } else {
    isEditing.value = true;
    queryIdentityList();
  }
}

const handleQualifiedNumber = (value) => {
  if (value < 0) {
    drawerForm.value.qualifiedNumber = 0;
  }
};

const handleCheckResultChange = (ids) => {
  gridAreaIds.value = ids;
};

// const handleUploadSuccess = async () => {
//   const idArr = (fileList.value || []).map((item) => item.id);
//   drawerForm.value.fileIds = idArr;
// };

const closeDialog = () => {
  form.value.checkName = '';
  resetForm();
};

// 新增检查记录
const handleRename = (row) => {
  if (row) {
    visible.value = true;
    const { id, checkName } = row;
    form.value.checkName = checkName;
    form.value.id = id;
  } else {
    selectedId.value = null;
    initAddForm();
  }
};

const confirmSelection = (data) => {
  const { rawData } = data;
  drawerForm.value.selectedPersonName = rawData.map((item) => item.displayText);
  drawerForm.value.checkPerson = rawData;
};

// 自定义导出
const customExport = (row) => {
  customExportDialogRef.value?.showDialog([row]);
};

function handleItemClick(item) {
  if (!drawerRef.value) return;
  drawerRef.value.resetFields();
  isEditing.value = false;
  selectedId.value = item.id;
  getDetail(item.id);
}

const handleBlur = async () => {
  const { data } = await getFireFacility(gridAreaIds.value.join(','));
  fireTable.value = data;
};

// 计算 fireTable 中所有 equipmentNumber 的总和
const getTotalFromFireTable = () => {
  if (!fireTable.value || !Array.isArray(fireTable.value)) return 0;
  return fireTable.value.reduce((sum, item) => {
    const num = Number(item.equipmentNumber) || 0;
    return sum + num;
  }, 0);
};

// 获取消防设施记录详情
const getDetail = (id) => {
  updateTrrLoading(async () => {
    const { data } = await getFireCheckDetail(id);
    Object.assign(drawerForm.value, data);
    fireTable.value = data.fireEquipmentVos;
    if (data.gridAreaId) {
      drawerForm.value.gridAreaId = data.gridAreaId.split(',');
      gridAreaIds.value = drawerForm.value.gridAreaId;
    } else {
      drawerForm.value.gridAreaId = [];
      gridAreaIds.value = [];
    }
    if (data.checkPerson && Array.isArray(data.checkPerson)) {
      drawerForm.value.selectedPersonName = data.checkPerson.map((res) => res.name).join(',');
      drawerForm.value.checkPerson = data.checkPerson.map((item) => {
        return {
          ...item,
          userId: item.userId,
          projectId: data.projectId,
          orgId: data.orgId,
        };
      });
      const index = drawerForm.value.checkPerson.findIndex((item) => item.type === 'WORKER');
      if (index !== -1) {
        initPersonType.value = 'worker';
      } else {
        initPersonType.value = 'manager';
      }
    } else {
      drawerForm.value.checkPerson = initCheckPerson;
    }
  });
};

const searchChange = () => {
  getList();
};

const resetForm = () => {
  visible.value = false;
  isEditing.value = false;
  drawerForm.value.selectedPersonName = '';
  if (!drawerRef.value) return;
  drawerRef.value.resetFields();
};

const openSelectMeetingUser = () => {
  if (!personnelSelectionRef.value) return;
  const curPersonnel = drawerForm.value.checkPerson;
  personnelSelectionRef.value.open(curPersonnel);
};

// 删除检查记录
async function handleDelete(row) {
  ElMessageBox.confirm('是否确认删除？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(async () => {
    deleteFireCheckDetail([row.id]).then(() => {
      getList();
      resetForm();
    });
  });
}

const queryIdentityList = async () => {
  // console.log(type);
  const { rows } = await getIdentityList({
    orgId: orgId,
    projectId: projectId,
    orgIds: orgList.value.map((item) => item.id),
    status: 'ACTIVE',
    approvestatus: 'APPROVAL',
    includeIdentityTypes: [type],
  });
  personList.value = rows.map((item) => ({
    userId: item.accountId,
    identityId: item.id,
    name: item.name,
  }));
};

// 获取检查记录列表
const getList = () => {
  wrapLoading(async () => {
    const params = {
      orgId: orgId,
      projectId: projectId,
      orgIds: orgList.value.map((item) => item.id),
      checkName: checkName.value ? checkName.value : undefined,
    };
    const { data } = await getFireCheckList(params);
    checkRecordList.value = data;
    if (checkRecordList.value.length > 0) {
      const firstItem = checkRecordList.value[0];
      selectedId.value = firstItem.id;
      getDetail(firstItem.id);
    } else {
      selectedId.value = null;
      drawerForm.value = { ...initState };
      fireTable.value = [];
      fileList.value = [];
    }
  });
};

const disabledDate = (time) => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  return time.getTime() > todayStart.getTime();
};

// 编辑检查记录
const saveForm = () => {
  drawerRef.value?.validate((valid) => {
    updateTrrLoading(async () => {
      if (valid) {
        const idArr = (drawerForm.value.files || []).map((item) => item.id);
        const params = {
          ...drawerForm.value,
          projectId: projectId,
          orgId: orgId,
          fileIds: idArr,
          gridAreaId: drawerForm.value.gridAreaId.join(','),
        };
        delete params.files;
        if (drawerForm.value.id) {
          await editFireCheck(params).then(() => {
            ElMessage.success('编辑成功');
            isEditing.value = false;
          });
        } else {
          await addFireCheck(params).then(({ data }) => {
            if (data) {
              ElMessage.success('新增成功');
              isEditing.value = false;
              getList();
            }
          });
        }
      }
    });
  });
};

// 新增检查记录
const submitForm = () => {
  formRef.value?.validate((valid) => {
    if (valid) {
      updateTrrLoading(async () => {
        if (form.value.id) {
          await editFireCheck({ ...form.value }).then(() => {
            ElMessage.success('编辑成功');
          });
        }
        getList();
        resetForm();
      });
    }
  });
};

watch(
  () => orgList.value,
  () => {
    getList();
  },
  { deep: true }
);

onMounted(() => {
  getList();
});
</script>
<style scoped lang="scss">
.container {
  display: flex;
}
:deep(.el-dialog) {
  font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC', sans-serif;
}
:deep(.el-space) {
  width: 100% !important;
}
:deep(.el-space__item) {
  width: 100% !important;
}
:deep(.el-input-number .el-input__inner) {
  text-align: left !important;
}
:deep(.search-input) {
  .el-input__wrapper {
    border-radius: 20px !important;
    height: 33px;
  }
}
.infoRow:hover {
  color: #54acfc;
}
.active-card {
  background-color: rgba(24, 144, 255, 0.0980392156862745);
}
// .main {
//   :deep(.el-scrollbar__view) {
//     display: flex !important;
//     // flex-direction: column;
//   }
// }

.name-truncate {
  display: inline-block;
  max-width: 180px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.el-tooltip__popper {
  max-width: 300px;
  word-break: break-all;
}
:deep(.drawerForm_main) {
  padding: 0 5px;
}
</style>
