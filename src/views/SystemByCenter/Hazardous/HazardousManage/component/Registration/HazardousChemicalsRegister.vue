<template>
  <!-- 危化品登记--右侧表单 -->
  <div class="font-sans w-full h-full flex">
    <el-scrollbar class="flex-1">
      <el-main>
        <el-form ref="drawerRef" :model="drawerForm" label-position="top" :rules="rules" v-loading="loading">
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="危化品名称" prop="chemicalsType">
                <el-select clearable :disabled="!isEditing" v-model="drawerForm.chemicalsType" placeholder="请选择" @change="handleChemicalsType">
                  <el-option v-for="item in chemicalsTypeList" :key="item.id" :label="item.chemicalsName" :value="item.id"> </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="selectedType === '0' || selectedType === '3'">
              <el-form-item label="批次号" prop="code" :rules="[{ required: true, message: '请输入批次号', trigger: 'blur' }]">
                <el-input maxlength="50" clearable v-model="drawerForm.code" placeholder="请输入" :disabled="isDisabled"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="12" v-else>
              <el-form-item label="批号" prop="code" :rules="[{ required: true, message: '请输入批次', trigger: 'blur' }]">
                <el-input maxlength="50" clearable v-model="drawerForm.code" placeholder="请输入" :disabled="!isEditing"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40" v-if="selectedType === '0' || selectedType === '3'">
            <el-col :span="12">
              <el-form-item label="保管人" prop="keepPerson">
                <el-select clearable @change="changeKeepPerson" :disabled="!isEditing" v-model="drawerForm.keepPerson" placeholder="请选择">
                  <el-option v-for="item in userList" :key="item.userId" :label="item.name" :value="item.userId"> </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="进库日期" prop="warehouseDate">
                <el-date-picker
                  clearable
                  :disabled="!isEditing"
                  v-model="drawerForm.warehouseDate"
                  style="width: 100%"
                  type="date"
                  value-format="YYYY-MM-DD"
                  placeholder="年/月/日"></el-date-picker>
              </el-form-item>
            </el-col>
          </el-row>
          <template v-if="selectedType !== '0'">
            <el-row :gutter="40">
              <el-col :span="12">
                <el-form-item label="有效期至" prop="validityDate">
                  <el-date-picker
                    clearable
                    :disabled="!isEditing"
                    v-model="drawerForm.validityDate"
                    style="width: 100%"
                    type="date"
                    value-format="YYYY-MM-DD"
                    placeholder="年/月/日"></el-date-picker>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="运送" prop="transportation">
                  <el-select :disabled="!isEditing" style="width: 100%" :controls="false" v-model="drawerForm.transportation" placeholder="请输入">
                    <el-option label="合格" value="1" />
                    <el-option label="不合格" value="0" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="12" style="display: flex; align-items: center">
                <el-form-item label="数量" prop="number" style="width: 65%">
                  <el-input-number
                    clearable
                    :min="0"
                    :max="999999999"
                    :disabled="!isEditing"
                    v-model="drawerForm.number"
                    placeholder="请输入"
                    :controls="false"
                    style="width: 100%" />
                </el-form-item>
                <el-form-item prop="unit" style="margin-top: 30px; margin-left: 5px; width: 35%">
                  <el-input maxlength="50" placeholder="单位默认带入" v-model="drawerForm.unit" disabled />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="内包装完整否" prop="packagingComplete" style="width: 100%">
                  <el-select :disabled="!isEditing" v-model="drawerForm.packagingComplete" placeholder="请输入">
                    <el-option label="是" value="1" />
                    <el-option label="否" value="0" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="12">
                <el-form-item label="试剂瓶，试剂配备，品种说明书完好" prop="accessoriesComplete">
                  <el-select clearable :disabled="!isEditing" v-model="drawerForm.accessoriesComplete" placeholder="请输入">
                    <el-option label="是" value="1" />
                    <el-option label="否" value="0" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="验收者" prop="checkPerson">
                  <el-select clearable @change="changeCheckPerson" :disabled="!isEditing" v-model="drawerForm.checkPerson" placeholder="请选择">
                    <el-option v-for="item in userList" :key="item.userId" :label="item.name" :value="item.userId"> </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="12">
                <el-form-item label="验收日期" prop="checkDate">
                  <el-date-picker
                    clearable
                    :disabled="!isEditing"
                    v-model="drawerForm.checkDate"
                    style="width: 100%"
                    type="date"
                    value-format="YYYY-MM-DD"
                    placeholder="年/月/日"></el-date-picker>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="性能、质量效验" prop="qualifiedQuality">
                  <el-select :disabled="!isEditing" v-model="drawerForm.qualifiedQuality" placeholder="请输入">
                    <el-option label="合格" value="1" />
                    <el-option label="不合格" value="0" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="12">
                <el-form-item label="效验者" prop="verificationPerson">
                  <el-select
                    clearable
                    @change="changeVerificationPerson"
                    :disabled="!isEditing"
                    v-model="drawerForm.verificationPerson"
                    placeholder="请选择">
                    <el-option v-for="item in userList" :key="item.userId" :label="item.name" :value="item.userId"> </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="效验日期" prop="verificationDate">
                  <el-date-picker
                    clearable
                    :disabled="!isEditing"
                    v-model="drawerForm.verificationDate"
                    style="width: 100%"
                    type="date"
                    value-format="YYYY-MM-DD"
                    placeholder="年/月/日"></el-date-picker>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="12">
                <el-form-item label="是否符合招标要求" prop="conformsRequirement">
                  <el-select clearable :disabled="!isEditing" v-model="drawerForm.conformsRequirement" placeholder="请输入">
                    <el-option label="是" value="1" />
                    <el-option label="否" value="0" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
          </template>

          <template v-if="selectedType === '0'">
            <el-row :gutter="40">
              <el-col :span="24">
                <el-form-item label="气瓶登记" prop="bottleRegistrationBOList">
                  <el-button plain type="primary" :disabled="!isEditing" @click="handleAddContent">新增</el-button>
                  <el-button plain type="danger" :disabled="multiple || !isEditing" @click="handleDeleteContent">删除</el-button>
                </el-form-item>
              </el-col>
            </el-row>

            <el-col :span="24">
              <!-- <el-form-item label="气瓶登记"> -->
              <el-table :data="fireTable" @selection-change="handleSelectionChange">
                <el-table-column type="selection" width="55" align="center" />
                <el-table-column label="气瓶编号" align="center" prop="gasBottleNumber" min-width="150" show-overflow-tooltip>
                  <template #default="scope">
                    <el-text>{{ scope.row.gasBottleNumber ? scope.row.gasBottleNumber : '-' }}</el-text>
                  </template>
                </el-table-column>
                <el-table-column label="钢印号" align="center" prop="equipmentName" min-width="200" show-overflow-tooltip>
                  <template #default="{ row }">
                    <el-input
                      placeholder="请输入"
                      clearable
                      maxlength="50"
                      show-word-limit
                      :disabled="!isEditing"
                      v-model="row.steelSealNumber"></el-input>
                    <!-- <el-text>{{ scope.row.equipmentName ? scope.row.equipmentName : '-' }}</el-text> -->
                  </template>
                </el-table-column>
                <el-table-column label="气瓶二维码" align="center" prop="equipmentName" min-width="200" show-overflow-tooltip>
                  <template #default="{ row }">
                    <FileUpload
                      v-if="row.fileIds?.length <= 0"
                      :showFile="false"
                      :customModule="'HAZARDOU_USAGERECORD'"
                      :disabled="!isEditing"
                      :uploadType="'link'"
                      :link="true"
                      :project-id="''"
                      :org-id="''"
                      v-model="row.fileIds"
                      :limit="1"
                      :file-type="['png', 'jpeg', 'jpg']" />
                    <AppViewer v-else :file-url="row.fileIds[0].filePath ?? ''" :viewer-type="'custom'">
                      <template #custom>
                        <el-text type="primary"> {{ row.fileIds[0].fileName }}<br /> </el-text>
                      </template>
                    </AppViewer>
                  </template>
                </el-table-column>
                <el-table-column label="数量" align="center" prop="equipmentName" min-width="120" show-overflow-tooltip>
                  <template #default="{ row }">
                    <el-text>{{ row.number ? row.number : '-' }}</el-text>
                  </template>
                </el-table-column>
                <el-table-column label="单位" align="center" prop="equipmentName" min-width="120" show-overflow-tooltip>
                  <template #default="{ row }">
                    <el-text>{{ row.unit ? row.unit : '-' }}</el-text>
                  </template>
                </el-table-column>
              </el-table>
              <!-- </el-form-item> -->
            </el-col>
          </template>

          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item label="备注" prop="remark">
                <el-input maxlength="800" show-word-limit :disabled="!isEditing" v-model="drawerForm.remark" type="textarea"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-main>
    </el-scrollbar>
    <WithPermission :menu-code="'systemCenter:hazardousRegister:edit'">
      <el-button type="primary" :plain="isEditing ? false : true" @click="toggleEditMode">{{ isEditing ? '保存' : '编辑' }}</el-button>
    </WithPermission>
  </div>
</template>
<script setup>
import { cloneDeep } from 'lodash';
import dayjs from 'dayjs';
import { ref, onMounted, reactive, watch, computed } from 'vue';
import AppViewer from '@/components/biz/AppViewer.vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import { ElMessage } from 'element-plus';
import { useLoading } from '@/composables/useLoading';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
const { loading, wrapLoading } = useLoading();
import { addRegistration, editRegistration, getRegistrationDetail, getChemicalsList } from '@/data/hazardous/hazardous';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { formatPersonList } from '@/utils/utils';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId, type } = userIdentity.value;
const props = defineProps({
  selectedId: {
    type: String,
  },
});
const emit = defineEmits(['refreshList']);

const checkPerson = ref([]);
const keepPerson = ref([]);
const getOrgIds = () => (orgList.value?.length ? orgList.value.map((item) => item.id).filter(Boolean) : undefined);

const multiple = ref(true);
const selectedType = ref('');
const userList = ref([]); // 验收人

const verificationList = ref([]);

const isEditing = ref(false);

async function toggleEditMode() {
  if (isEditing.value) {
    saveForm();
  } else {
    isEditing.value = true;
  }
}

const initState = {
  // steelSealNumber: '',
  chemicalsType: '',
  id: '',
  projectId: '',
  orgId: '',
  hcId: '',
  registrationName: '',
  code: '',
  validityDate: '',
  transportation: '',
  packagingComplete: '',
  accessoriesComplete: '',
  number: null,
  checkPerson: [], // 验收者
  checkDate: '',
  qualifiedQuality: '',
  verificationDate: '',
  conformsRequirement: '',
  remark: '',
  verificationPerson: [],
  warehouseDate: '',
  keepPerson: [],
  fileIds: [],
  bottleRegistrationBOList: [],
};
//新增气瓶登记
const insertEquipmentVo = ref([]);
const chemicalsTypeList = ref([]);
const sortList = ref([]);
const ids = ref([]);
const drawerForm = ref({ ...initState });
const drawerRef = ref();

// 初始化表单
const initAddForm = () => {
  isEditing.value = true;
  drawerForm.value = cloneDeep(initState);
  fireTable.value = [];
  checkPerson.value = [];
  keepPerson.value = [];
  verificationList.value = [];
  resetDrawer();
};

const rules = reactive({
  chemicalsType: [{ required: true, message: '请选择危化品类型', trigger: 'blur' }],
  chemicalsName: [{ required: true, message: '请输入危化品名称', trigger: 'blur' }],
  // code: [{ required: true, message: '请选择运送状态', trigger: 'blur' }],
  transportation: [{ required: true, message: '请选择运送状态', trigger: 'blur' }],
  packagingComplete: [{ required: true, message: '请选择内包装完整否', trigger: 'blur' }],
  accessoriesComplete: [{ required: true, message: '请选择说明书完好状态', trigger: 'blur' }],
  checkPerson: [{ required: true, message: '请选择验收者', trigger: 'blur' }],
  checkDate: [{ required: true, message: '请选择验收日期', trigger: 'blur' }],
  usagePerson: [{ required: true, message: '请选择性能、质量效验结果', trigger: 'blur' }],
  verificationPerson: [{ required: true, message: '请选择效验者', trigger: 'blur' }],
  verificationDate: [{ required: true, message: '请选择效验日期', trigger: 'blur' }],
  conformsRequirement: [{ required: true, message: '请选择是否符合招标要求', trigger: 'blur' }],
  qualifiedQuality: [{ required: true, message: '请选择', trigger: 'blur' }],
  keepPerson: [{ required: true, message: '请选择保管人', trigger: 'blur' }],
  warehouseDate: [{ required: true, message: '请选择进库日期', trigger: 'blur' }],
  number: [
    { required: true, message: '请输入数量', trigger: 'blur' },
    { type: 'number', min: 0, message: '数量必须大于等于0', trigger: 'blur' },
  ],
  bottleRegistrationBOList: [
    {
      required: true,
      trigger: 'change',
      validator(rule, value, callback) {
        if (fireTable.value.length > 0) {
          callback(undefined);
        } else {
          callback(new Error('请填写气瓶登记'));
        }
      },
    },
  ],
});

const fireTable = ref([]);

// 危化品类型选择
const handleChemicalsType = (selectedId) => {
  const selectedItem = chemicalsTypeList.value.find((item) => item.id === selectedId);
  if (selectedItem) {
    selectedType.value = selectedItem.chemicalsType;
    drawerForm.value.unit = selectedItem.unit;
  }
};

/** 多选框选中数据 */
const handleSelectionChange = (selection) => {
  ids.value = selection.map((item) => item.id);
  sortList.value = selection.map((item) => item.sort);
  multiple.value = !selection.length;
};

const handleAddContent = () => {
  const newContent = reactive({
    id: '',
    chemicalRegistrationId: '',
    gasBottleNumber: '',
    steelSealNumber: '',
    fileIds: [],
    number: 1,
    unit: drawerForm.value.unit,
    recordNo: '',
    sort: fireTable.value.length > 0 ? fireTable.value[fireTable.value.length - 1].sort + 1 : 1,
  });
  fireTable.value.push(newContent);
  insertEquipmentVo.value.push(newContent);
};

const handleDeleteContent = () => {
  const hasValidId = fireTable.value.some((item) => item.id && item.id !== '');
  if (hasValidId) {
    fireTable.value = fireTable.value.filter((item) => !ids.value.includes(item.id));
  } else {
    const dataIndices = fireTable.value
      .map((item, index) => ({
        isMatch: sortList.value.some((sort) => item.sort === sort),
        index,
      }))
      .filter(({ isMatch }) => isMatch)
      .map(({ index }) => index);
    fireTable.value = fireTable.value.filter((_, index) => {
      return !dataIndices.includes(index);
    });
  }
};

const isDisabled = computed(() => {
  if (drawerForm.value.id && selectedType.value === '0') {
    return true;
  } else {
    return !isEditing.value;
  }
});

const changeKeepPerson = (selectedUserId) => {
  const selectedUser = userList.value.find((user) => user.userId === selectedUserId);
  keepPerson.value = selectedUser ? [selectedUser] : [];
};

const changeCheckPerson = (selectedUserId) => {
  const selectedUser = userList.value.find((user) => user.userId === selectedUserId);
  checkPerson.value = selectedUser ? [selectedUser] : [];
};
const changeVerificationPerson = (selectedUserId) => {
  const selectedUser = userList.value.find((user) => user.userId === selectedUserId);
  verificationList.value = selectedUser ? [selectedUser] : [];
};

const getUsagePerson = async () => {
  const { rows } = await getIdentityList({
    orgId: orgId,
    projectId: projectId,
    // orgIds: orgList.value.map((item) => item.id),
    status: 'ACTIVE',
    approvalStatus: 'APPROVAL',
    includeIdentityTypes: [type],
    excludeIdentityTypes: ['WORKER'],
  });
  if (rows) {
    const users = rows.map((item) => ({
      userId: item.accountId,
      name: item.name,
      identityId: item.id,
    }));
    userList.value = users;
  }
};

const resetDrawer = () => {
  if (!drawerRef.value) return;
  drawerRef.value.resetFields();
};

// 编辑危化品登记
const saveForm = () => {
  if (!drawerForm.value.chemicalsType) {
    ElMessage.warning('请选择需要编辑的危化品登记');
    return;
  }
  drawerRef.value?.validate(async (valid) => {
    if (valid) {
      wrapLoading(async () => {
        const list = fireTable.value.map((item) => {
          const newItem = { ...item };
          if (newItem.fileIds && Array.isArray(newItem.fileIds)) {
            newItem.fileIds = newItem.fileIds.map((file) => file.id);
          }
          return newItem;
        });
        const total = list.reduce((sum, item) => {
          return sum + (Number(item.number) || 0);
        }, 0);

        const baseFormData = {
          ...drawerForm.value,
          id: props.selectedId,
          hcId: drawerForm.value.chemicalsType,
          chemicalsType: selectedType?.value,
          bottleRegistrationBOList: list,
          checkPerson: checkPerson.value,
          verificationPerson: verificationList.value,
          keepPerson: keepPerson.value,
          fileIds: Array.isArray(drawerForm.value.fileIds) ? drawerForm.value.fileIds.map((item) => item.id).filter(Boolean) : [],
        };
        const formData = {
          ...baseFormData,
        };
        delete formData.files;
        if (formData.id) {
          await editRegistration({ ...formData }).then(() => {
            isEditing.value = false;
            ElMessage.success('编辑成功');
          });
        } else {
          formData.orgId = orgId;
          formData.projectId = projectId;
          formData.orgList = getOrgIds();
          formData.registrationName = `${dayjs(new Date()).format('YYYY-MM-DD')}危化品登记`;
          if (selectedType.value === '0') {
            formData.number = total;
          }
          await addRegistration(formData).then(() => {
            ElMessage.success('新增成功');
            emit('refreshList');
          });
        }
      });
    }
  });
};

// 详情
const getDetail = (id) => {
  wrapLoading(async () => {
    drawerForm.value = JSON.parse(JSON.stringify(initState));

    try {
      const { data } = await getRegistrationDetail(id);
      Object.assign(drawerForm.value, data);

      // 处理气瓶登记列表数据
      if (data.bottleRegistrationVOS && Array.isArray(data.bottleRegistrationVOS)) {
        data.bottleRegistrationVOS.forEach((item) => {
          item.fileIds = item.files && Array.isArray(item.files) ? item.files : [];
        });
        fireTable.value = [...data.bottleRegistrationVOS];
      } else {
        fireTable.value = [];
      }

      drawerForm.value.chemicalsType = data.hcId || '';
      selectedType.value = data.chemicalsType || '';
      // 详情回填时同步保存用的人员数组，避免未重新选择人员时保存为空。
      checkPerson.value = Array.isArray(data.checkPerson) ? data.checkPerson : [];
      verificationList.value = Array.isArray(data.verificationPerson) ? data.verificationPerson : [];
      keepPerson.value = Array.isArray(data.keepPerson) ? data.keepPerson : [];

      drawerForm.value.checkPerson =
        data.checkPerson && data.checkPerson.length > 0 ? formatPersonList(data.checkPerson, userList.value, 'userId', 'name', ',') : [];

      drawerForm.value.verificationPerson =
        data.verificationPerson && data.verificationPerson.length > 0
          ? formatPersonList(data.verificationPerson, userList.value, 'userId', 'name', ',')
          : [];

      drawerForm.value.fileIds = data.files && Array.isArray(data.files) ? [...data.files] : [];

      drawerForm.value.keepPerson =
        data.keepPerson && data.keepPerson.length > 0 ? formatPersonList(data.keepPerson, userList.value, 'userId', 'name', ',') : [];
    } catch (error) {
      console.error('获取详情失败：', error);
      drawerForm.value = JSON.parse(JSON.stringify(initState));
    }
  });
};

const queryChemicalsList = async () => {
  let obj = {
    orgIds: getOrgIds(),
    orgId: orgId,
    projectId: projectId,
  };
  const {
    data: { rows },
  } = await getChemicalsList(obj);
  chemicalsTypeList.value = (rows || []).map((item) => {
    return {
      chemicalsName: item.chemicalsName,
      id: item.id,
      chemicalsType: item.chemicalsType,
      unit: item.unit,
    };
  });
};

watch(
  () => props.selectedId,
  (newId) => {
    if (newId) {
      resetDrawer();
      isEditing.value = false;
      getDetail(newId);
    }
  },
  { immediate: true }
);
onMounted(() => {
  queryChemicalsList();
  getUsagePerson();
});
defineExpose({
  resetDrawer,
  getDetail,
  initAddForm,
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
    height: 40px;
  }
}
</style>
