<template>
  <!-- 危化品使用--右侧表单 -->
  <div class="font-sans w-full h-full flex">
    <el-scrollbar class="flex-1">
      <el-main v-loading="addLoading" class="overflow-x-hidden">
        <el-form ref="drawerRef" :model="drawerForm" label-position="top" :rules="rules">
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="危化品名称" prop="chemicalsType">
                <el-select clearable :disabled="!isEditing" v-model="drawerForm.chemicalsType" placeholder="请选择" @change="handleChemicalsType">
                  <el-option v-for="item in chemicalsTypeList" :key="item.id" :label="item.chemicalsName" :value="item.id"> </el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="领用日期" prop="usageDate">
                <el-date-picker
                  :disabled="!isEditing"
                  v-model="drawerForm.usageDate"
                  style="width: 100%"
                  type="date"
                  value-format="YYYY-MM-DD"
                  placeholder="年/月/日"></el-date-picker>
              </el-form-item>
            </el-col>
          </el-row>
          <!-- '0'气瓶类型 -->
          <template v-if="selectedType === '0'">
            <el-row :gutter="40">
              <el-col :span="12">
                <el-form-item label="批次号" prop="code">
                  <el-select clearable :disabled="!isEditing" v-model="drawerForm.code" placeholder="请选择" @change="handleSelectCode">
                    <el-option v-for="item in registerList" :key="item.id" :label="item.code" :value="item.id"> </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="气瓶编号" prop="gasBottleNumber">
                  <el-select clearable multiple :disabled="!isEditing" v-model="drawerForm.gasBottleNumber" placeholder="请选择">
                    <el-option
                      v-for="item in gasBottleNumberList"
                      :key="item.gasBottleNumber"
                      :label="item.gasBottleNumber"
                      :value="item.gasBottleNumber">
                    </el-option>
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="12" style="display: flex; align-items: center">
                <el-form-item clearable label="使用数量" prop="usageNumber" style="width: 65%">
                  <el-input-number
                    @input="handleUsageNumberChange"
                    :disabled="!isEditing"
                    v-model="drawerForm.usageNumber"
                    placeholder="请输入"
                    :controls="false"
                    style="width: 100%" />
                </el-form-item>
                <el-form-item prop="unit" style="margin-top: 30px; margin-left: 5px; width: 35%">
                  <el-input v-model="drawerForm.unit" disabled />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="领用人" prop="usagePersonName">
                  <el-input :disabled="!isEditing" @click="openSelectMeetingUser" v-model="drawerForm.usagePersonName" placeholder="请选择" readonly>
                    <template #suffix>
                      <el-icon color="#3c9cfc" size="20" @click="openSelectMeetingUser"><CirclePlus /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="24">
                <el-form-item label="使用地点" prop="gridAreaId">
                  <GridAreaSelect
                    clearable
                    multiple
                    :disabled="!isEditing"
                    v-model="drawerForm.gridAreaId"
                    :params="gridOptionParams"
                    placeholder="请选择"
                    @change="handleCheckResultChange" />
                </el-form-item>
              </el-col>
            </el-row>
          </template>
          <!-- '1'、'3' 危化品、液化气类型 -->
          <template v-else>
            <el-row :gutter="40">
              <el-col :span="12">
                <el-form-item label="剩余数量" prop="remainingNumber">
                  <el-input-number
                    style="width: 100%"
                    :controls="false"
                    disabled
                    v-model="drawerForm.remainingNumber"
                    placeholder="请输入"></el-input-number>
                </el-form-item>
              </el-col>
              <el-col :span="12" style="display: flex; align-items: center">
                <el-form-item label="使用数量" prop="usageNumber" style="width: 75%">
                  <el-input-number
                    @input="handleUsageNumberChange"
                    :disabled="!isEditing"
                    v-model="drawerForm.usageNumber"
                    placeholder="请输入"
                    :controls="false"
                    style="width: 100%" />
                </el-form-item>
                <el-form-item prop="unit" style="margin-top: 30px; margin-left: 5px; width: 25%">
                  <el-input v-model="drawerForm.unit" disabled />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="40">
              <el-col :span="12">
                <el-form-item label="领用人" prop="usagePersonName">
                  <el-input
                    :disabled="!isEditing"
                    @click="openSelectMeetingUser"
                    v-model="drawerForm.usagePersonName"
                    placeholder="请选择"
                    readonly
                    style="width: 100%; cursor: pointer">
                    <template #suffix>
                      <el-icon color="#3c9cfc" size="20"><CirclePlus @click="openSelectMeetingUser" /></el-icon>
                    </template>
                  </el-input>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="使用地点" prop="gridAreaId">
                  <GridAreaSelect
                    multiple
                    :disabled="!isEditing"
                    v-model="drawerForm.gridAreaId"
                    :params="gridOptionParams"
                    placeholder="请选择"
                    @change="handleCheckResultChange" />
                </el-form-item>
              </el-col>
            </el-row>
          </template>
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item label="具体用途" prop="specificUses">
                <el-input
                  show-word-limit
                  maxlength="10000"
                  :rows="5"
                  :disabled="!isEditing"
                  v-model="drawerForm.specificUses"
                  type="textarea"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item prop="files">
                <template #label
                  >照片
                  <span class="color-[#999999] text-[12px]">仅支持上传.png.jpg.jpeg文件格式</span>
                </template>
                <FileUpload
                  :customModule="'HAZARDOU_EDITUSE'"
                  :disabled="!isEditing"
                  :project-id="''"
                  :org-id="''"
                  :upload-type="'picture'"
                  v-model="drawerForm.files"
                  :limit="99"
                  :file-type="['png', 'jpeg', 'jpg']" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item label="备注" prop="remake">
                <el-input
                  maxlength="10000"
                  show-word-limit
                  size="large"
                  :disabled="!isEditing"
                  v-model="drawerForm.remake"
                  type="textarea"></el-input>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-main>
    </el-scrollbar>
    <WithPermission :menu-code="'systemCenter:hazardousUse:edit'">
      <el-button type="primary" :plain="isEditing ? false : true" @click="toggleEditMode">{{ isEditing ? '保存' : '编辑' }}</el-button>
    </WithPermission>

    <!-- 选择领用人 -->
    <PersonnelSelection :projectId="projectId" :isShowAll="false" :initPersonType="personType" @confirm="confirmSelection" ref="personnelRef" />
  </div>
</template>
<script setup>
import { CirclePlus } from '@element-plus/icons-vue';
import PersonnelSelection from '../PersonnelSelection.vue';
import dayjs from 'dayjs';
import { computed, ref, reactive, onMounted, watch } from 'vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import GridAreaSelect from '@/components/biz/GridAreaSelect.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import { ElMessage } from 'element-plus';
import { useLoading } from '@/composables/useLoading';
// const { loading, wrapLoading } = useLoading();
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import {
  addChemicalLogDetail,
  editChemicalLog,
  getChemicalLogDetail,
  getChemicalsList,
  getRegistrationList,
  getRegistrationDetail,
} from '@/data/hazardous/hazardous';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const { orgList } = storeToRefs(useSectionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId, type, name, id, accountId } = userIdentity.value;

const props = defineProps({
  selectedId: {
    type: String,
  },
  selectedHcId: {
    type: String,
  },
});

const emit = defineEmits(['refreshList']);

// 领用人展示类型
const personType = ref('manager');

const initUsagePerson = [
  {
    name: name,
    orgId: orgId,
    projectId: projectId,
    accountId: accountId,
    identityId: id,
    type: type,
  },
];

const registerList = ref([]);
const getOrgIds = () => (orgList.value?.length ? orgList.value.map((item) => item.id).filter(Boolean) : undefined);
const gridOptionParams = computed(() => ({
  orgId,
  projectId,
  orgIds: getOrgIds(),
}));
const selectedType = ref('');

const isEditing = ref(false);

async function toggleEditMode() {
  if (isEditing.value) {
    saveForm();
  } else {
    isEditing.value = true;
  }
}
const personnelRef = ref(null);
const gasBottleNumberList = ref([]);
const totalNumber = ref();
const gridAreaIds = ref([]);
const createInitState = () => ({
  chemicalsType: '',
  usageNumber: 1,
  unit: '',
  usageDate: dayjs(new Date()).format('YYYY-MM-DD'),
  usagePerson: initUsagePerson.map((item) => ({ ...item })),
  specificUses: '',
  gridAreaId: [],
  steelSealNumber: '',
  files: [],
  code: '',
  remake: '',
  remainingNumber: null,
  gasBottleNumber: [],
  usagePersonName: name,
  baseRemainingNumber: 0,
  lastUsageNumber: 0,
});
const chemicalsTypeList = ref([]);
const drawerForm = ref(createInitState());
const drawerRef = ref();

const validateUsageNumber = (rule, value, callback) => {
  const selectedItem = chemicalsTypeList.value.find((item) => item.chemicalsType === selectedType.value);
  if (!selectedItem) {
    callback(new Error('请先选择正确的危化品类型'));
    return;
  }

  if (value === 0 || value === '0' || value === 0.0) {
    callback(new Error('使用数量不能为0'));
    return;
  }
  const effectiveMax = Number(drawerForm.value.baseRemainingNumber || 0) + Number(drawerForm.value.lastUsageNumber || 0);
  if (value > effectiveMax) {
    callback(new Error('使用数量不能大于剩余数量'));
  } else {
    callback();
  }
};
const rules = reactive({
  chemicalsType: [{ required: true, message: '请选择危化品类型', trigger: 'blur' }],
  remainingNumber: [
    { required: true, message: '请输入剩余数量', trigger: 'blur' },
    { type: 'number', message: '剩余数量必须为数字值', trigger: 'blur' },
  ],
  usageNumber: [
    { required: true, message: '请输入使用数量', trigger: 'blur' },
    { type: 'number', message: '领用数量必须为数字', trigger: 'blur' },
    { validator: validateUsageNumber, trigger: 'blur' },
  ],
  usageDate: [{ required: true, message: '请选择使用日期', trigger: 'blur' }],
  usagePerson: [{ required: true, message: '请选择领用人', trigger: 'blur' }],
  fileIds: [{ type: 'array', required: true, message: '请上传照片', trigger: 'blur' }],
  specificUses: [
    { required: true, message: '请输入具体用途', trigger: 'blur' },
    { max: 10000, message: '具体用途不能超过10000个字符', trigger: 'blur' },
  ],
  code: [{ required: true, message: '请选择批次号', trigger: 'blur' }],
  gasBottleNumber: [{ required: true, message: '请选择气瓶编号', trigger: 'blur' }],
  usagePersonName: [{ required: true, message: '请选择领用人', trigger: 'blur' }],
});

const handleCheckResultChange = (ids) => {
  gridAreaIds.value = ids;
};

// 选择人员
const openSelectMeetingUser = () => {
  if (!personnelRef.value) return;
  const curPersonnel = drawerForm.value.usagePerson;
  personnelRef.value.open(curPersonnel);
};

const confirmSelection = (data) => {
  const { rawData } = data;
  drawerForm.value.usagePersonName = rawData.map((item) => item.displayText).join('、');
  drawerForm.value.usagePerson = rawData;
};

const initAddForm = () => {
  drawerForm.value = createInitState();
  selectedType.value = '';
  gridAreaIds.value = [];
  isEditing.value = true;
};

// 详情
const getDetail = (param) => {
  resetDrawer();
  const id = typeof param === 'object' ? param.id : param;
  const hcId = typeof param === 'object' ? param.hcId : undefined;
  updateTrrLoading(async () => {
    const { data } = await getChemicalLogDetail(id, { hcId });
    Object.assign(drawerForm.value, data);
    drawerForm.value.chemicalsType = data.hcId;
    totalNumber.value = data.remainingNumber;
    drawerForm.value.baseRemainingNumber = Number(data.remainingNumber) || 0;
    drawerForm.value.lastUsageNumber = Number(data.usageNumber) || 0;
    selectedType.value = data.chemicalsType;
    if (data.usagePerson && Array.isArray(data.usagePerson)) {
      const index = drawerForm.value.usagePerson.findIndex((item) => item.type === 'WORKER');
      if (index !== -1) {
        personType.value = 'worker';
      } else {
        personType.value = 'manager';
      }
      drawerForm.value.usagePersonName = data.usagePerson.map((res) => res.name).join(',');
    } else {
      drawerForm.value.usagePerson = name;
      drawerForm.value.usagePerson = initUsagePerson;
    }
    if (data.code) {
      const matchedRegister = registerList.value.find((item) => item.id === data.code);
      if (matchedRegister) {
        getRegistrationDetails(matchedRegister.id);
      }
    }
    if (data.gridAreaId) {
      const selectedIds = data.gridAreaId.split(',');
      drawerForm.value.gridAreaId = selectedIds;
      gridAreaIds.value = selectedIds;
    } else {
      drawerForm.value.gridAreaId = [];
      gridAreaIds.value = [];
    }
    if (!data.usageDate) {
      drawerForm.value.usageDate = dayjs(new Date()).format('YYYY-MM-DD');
    }
    // 使用数量不能为0
    if (data.usageNumber) return;
    drawerForm.value.usageNumber = 1;
  });
};

const resetDrawer = () => {
  if (!drawerRef.value) return;
  drawerRef.value.resetFields();
};

const handleChemicalsType = (selectedId) => {
  const selectedItem = chemicalsTypeList.value.find((item) => item.id === selectedId);
  if (selectedItem) {
    selectedType.value = selectedItem.chemicalsType;
    drawerForm.value.unit = selectedItem.unit;
    totalNumber.value = selectedItem.registrationNumber;
    drawerForm.value.remainingNumber = selectedItem.remainderNumber;
    drawerForm.value.baseRemainingNumber = Number(selectedItem.remainderNumber) || 0;
    drawerForm.value.lastUsageNumber = 0;
  } else {
    resetDrawer();
    // 清空下拉时重建表单对象，避免默认数组对象被后续编辑污染。
    drawerForm.value = createInitState();
  }
};

// 查询危化品统计
const queryChemicalsList = async () => {
  let obj = {
    orgIds: orgList.value?.length ? orgList.value?.map((item) => item?.id ?? '').filter(Boolean) : undefined,
    orgId: orgId,
    projectId: projectId,
  };
  const {
    data: { rows },
  } = await getChemicalsList(obj);
  chemicalsTypeList.value = rows
    .filter((item) => item.registrationNumber !== undefined && item.registrationNumber !== null && item.registrationNumber != 0)
    .map((item) => {
      return {
        ...item,
        chemicalsName: item.chemicalsName,
      };
    });
};

// 危化品登记列表查询;
const queryRegistrationList = async () => {
  const params = {
    orgId: orgId,
    projectId: projectId,
    orgIds: getOrgIds(),
  };
  const { data } = await getRegistrationList(params);
  if (Array.isArray(data) && data) {
    registerList.value = data.filter((item) => {
      return item.code !== null && item.code !== undefined && item.code !== '' && item.chemicalsType == '0';
    });
  }
};

// 选择批次号调危化品气瓶登记详情
const handleSelectCode = (id) => {
  gasBottleNumberList.value = [];
  drawerForm.value.gasBottleNumber = [];
  if (id) {
    getRegistrationDetails(id);
    const selectedItem = registerList.value.find((item) => item.id === id);
    if (selectedItem) {
      drawerForm.value.code = selectedItem.id;
    }
  }
};

// 获取气瓶编号下拉
const getRegistrationDetails = async (id) => {
  const { data } = await getRegistrationDetail(id);
  gasBottleNumberList.value = Array.isArray(data?.bottleRegistrationVOS) ? data.bottleRegistrationVOS : [];
};

const handleUsageNumberChange = (val) => {
  const currentUsage = Number(val) || 0;
  const lastUsage = Number(drawerForm.value.lastUsageNumber || 0);
  const baseRemaining = Number(drawerForm.value.baseRemainingNumber || 0);
  drawerForm.value.remainingNumber = baseRemaining - (currentUsage - lastUsage);
};

// 保存
const saveForm = async () => {
  if (!drawerForm.value.chemicalsType) {
    ElMessage.warning('请选择需要编辑的危化品登记');
    return;
  }

  drawerRef.value?.validate(async (valid) => {
    if (valid) {
      updateTrrLoading(async () => {
        const formData = {
          ...drawerForm.value,
          orgId: orgId,
          id: props.selectedId,
          hcId: drawerForm.value.chemicalsType,
          projectId: projectId,
          chemicalsType: selectedType?.value,
          gridAreaId: gridAreaIds.value.join(','),
          fileIds: Array.isArray(drawerForm.value.files) ? drawerForm.value.files.map((item) => item.id).filter(Boolean) : [],
        };
        delete formData.files;
        delete formData.usagePersonName;
        if (formData.id) {
          await editChemicalLog(formData).then(() => {
            isEditing.value = false;
            ElMessage.success('编辑成功');
          });
        } else {
          const addParams = {
            ...formData,
            usageLogName: `${dayjs(new Date()).format('YYYY-MM-DD')}危化品使用`,
          };
          await addChemicalLogDetail(addParams).then(() => {
            ElMessage.success('新增成功');
            emit('refreshList');
          });
        }
      });
    }
  });
};

watch(
  [() => props.selectedId, () => props.selectedHcId],
  ([newId, newHcId]) => {
    if (newId) {
      isEditing.value = false;
      getDetail(newHcId ? { id: newId, hcId: newHcId } : newId);
    }
  },
  { immediate: true }
);

onMounted(() => {
  queryChemicalsList();
  queryRegistrationList();
});

defineExpose({
  resetDrawer,
  initAddForm,
  queryChemicalsList,
});
</script>
<style scoped lang="scss">
.container {
  display: flex;
}
:deep(.el-aside) {
  padding: 0 !important;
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
