<template>
  <!-- 消防设施登记(新增/编辑) -->
  <div>
    <DrawerDialog v-model="drawerVisible" :show-close="false" @close="drawerClose">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="drawerClose">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>

      <el-form v-loading="addLoading" class="px-20" ref="fireFacilitiesFormRef" :model="form" :rules="rules" label-position="top">
        <el-row :gutter="40">
          <el-col :span="24">
            <el-form-item label="网格区域" prop="gridAreaId">
              <GridAreaSelect v-model="form.gridAreaId" :params="gridOptionParams" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="40">
          <el-col :span="24">
            <el-form-item label="消防设施" prop="equipmentVo">
              <el-button plain type="primary" @click="handleAddContent">新增</el-button>
              <el-button plain type="danger" :disabled="multiple" @click="handleDeleteContent">删除</el-button>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="40">
          <el-col :span="24">
            <el-table :data="fireTable" @selection-change="handleSelectionChange">
              <el-table-column type="selection" width="55" align="center" />
              <el-table-column label="序号" align="center" width="60" type="index" />
              <el-table-column label="消防设施名称" align="center" prop="equipmentName">
                <template #default="scope">
                  <el-input v-model="scope.row.equipmentName" placeholder="请输入" maxlength="50" @input="handleContentChange(scope.row)" />
                </template>
              </el-table-column>
              <el-table-column label="规格型号" align="center" prop="code">
                <template #default="scope">
                  <el-input v-model="scope.row.code" placeholder="请输入" maxlength="50" @input="handleContentChange(scope.row)" />
                </template>
              </el-table-column>
              <el-table-column label="数量" align="center" prop="equipmentNumber">
                <template #default="scope">
                  <el-input
                    type="number"
                    v-model="scope.row.equipmentNumber"
                    placeholder="请输入"
                    maxlength="50"
                    @input="handleContentChange(scope.row)" />
                </template>
              </el-table-column>
              <el-table-column label="单位" align="center" prop="unit">
                <template #default="scope">
                  <el-input v-model="scope.row.unit" placeholder="请输入" maxlength="50" @input="handleContentChange(scope.row)" />
                </template>
              </el-table-column>
              <el-table-column label="消防责任人" align="center" prop="respPersonText" min-width="150">
                <template #default="scope">
                  <el-input
                    @change="handleContentChange(scope.row)"
                    @click="openSelectMeetingUser(scope.row, scope.$index)"
                    v-model="scope.row.respPersonText"
                    placeholder="请选择"
                    readonly>
                  </el-input>
                  <!-- <el-select @change="() => handleCheckResultChange(scope.row)" v-model="scope.row.respPerson" multiple placeholder="请选择">
                    <el-option v-for="item in personList" :key="item.identityId" :label="item.name" :value="item.identityId" />
                  </el-select> -->
                </template>
              </el-table-column>
              <el-table-column label="备注" align="center" prop="remark" min-width="150">
                <template #default="scope">
                  <el-input @input="handleContentChange(scope.row)" v-model="scope.row.remark" placeholder="请输入" maxlength="800" />
                </template>
              </el-table-column>
            </el-table>
          </el-col>
        </el-row>
        <el-row :gutter="40" class="pt-6">
          <el-col :span="24">
            <el-form-item label="网格区域消防设施平面布置图" class="w-full" prop="fileIds">
              <span class="absolute left-[195px]" style="top: -34px; color: #999999; font-size: 12px"> 仅支持上传jpg/jpeg/png/psd/cdr格式</span>
              <FileUpload class="w-full" :limit="1" :showTips="false" :file-type="['jpg', 'jpeg', 'png', 'psd', 'cdr']" v-model="form.fileIds">
                <template #default>
                  <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                    <el-icon color="#dce3ec" size="35" class="el-icon--upload"><upload-filled /></el-icon>
                    <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                  </div>
                </template>
              </FileUpload>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="40" class="pt-6">
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input :rows="5" maxlength="800" show-word-limit type="textarea" v-model="form.remark" placeholder="请输入" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center">
          <el-button @click="drawerClose">取 消</el-button>
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </DrawerDialog>

    <!-- 选择消防责任人弹窗 -->
    <PersonnelSelection :initPersonType="initPersonType" :isShowAll="false" @confirm="confirmSelection" ref="personnelSelectionRef" />
  </div>
</template>
<script setup>
import PersonnelSelection from '@/views/SystemByCenter/Hazardous/HazardousManage/component/PersonnelSelection.vue';
import { ref, reactive } from 'vue';
import { UploadFilled } from '@element-plus/icons-vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import GridAreaSelect from '@/components/biz/GridAreaSelect.vue';
// import Fa6SolidReply from '~icons/fa6-solid/reply';
// import { Back } from '@element-plus/icons-vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { useLoading } from '@/composables/useLoading';
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import { addFireFacility, editFireFacility, getFireFacilityDetail } from '@/data/fireFacilities/fireFacilities';

const emit = defineEmits(['closeDrawer']);
const multiple = ref(true);
const listId = ref(''); // 列表id
const ids = ref([]);
const gridOptionParams = ref({});
const fireTable = ref([]);
const fireFacilitiesScheduleFormRef = ref();
const scheduleForm = ref({});
const drawerVisible = ref(false);
const drawerTitle = ref('');
const sortList = ref([]);
const initFireFormData = {
  equipmentNumber: null,
  equipmentName: '',
  unit: '',
  code: '',
  orgId: '',
  gridAreaId: [],
};
const initPersonType = ref('manager');
const currentTargetRow = ref(null);
const currentTargetIndex = ref(-1);
const fireFacilitiesFormRef = ref();
// const fire_num_unit = [
//   { value: '具', label: '具' },
//   { value: '个', label: '个' },
//   { value: '只', label: '只' },
//   { value: '台', label: '台' },
//   { value: '瓶', label: '瓶' },
//   { value: '套', label: '套' },
// ];

//新增设备集合
const insertEquipmentVo = ref([]);
//修改设备集合
const updateEquipmentVo = ref([]);
//删除设备集合
const deleteEquipmentVo = ref([]);
const initFormData = {
  id: '',
  remark: '',
  orgId: '',
  equipmentVo: [],
  fileIds: [],
};
const form = ref({ ...initFormData });
const resetForm = () => {
  form.value = { ...initFormData };
  fireFacilitiesFormRef.value?.resetFields();
  insertEquipmentVo.value = [];
  updateEquipmentVo.value = [];
  deleteEquipmentVo.value = [];
};
const personnelSelectionRef = ref(null);

const fireReset = () => {
  scheduleForm.value = { ...initFireFormData };
  fireFacilitiesScheduleFormRef.value?.resetFields();
};

const setDrawerGridOptionParams = ({ orgId, projectId, orgIds }) => {
  gridOptionParams.value = {
    orgId,
    projectId,
    orgIds: orgIds?.length ? orgIds : orgId ? [orgId] : [],
  };
};

// 获取详情
const editFireFacilityDetail = async (val) => {
  updateTrrLoading(async () => {
    const { data } = await getFireFacilityDetail([val.id]);
    const { equipments, gridAreaId, remark, id, projectId, orgId } = data;
    form.value.projectId = projectId;
    form.value.orgId = orgId;
    form.value.id = id;
    form.value.fileIds = data.files;
    form.value.gridAreaId = gridAreaId;

    fireTable.value = equipments.map((item) => {
      return {
        ...item,
        respPersonText: item.respPerson.map((res) => res.name),
      };
    });

    form.value.remark = remark;
  });
};

const handleAddContent = () => {
  const newContent = reactive({
    id: '',
    code: '',
    equipmentNumber: '',
    unit: '',
    respPerson: [],
    remark: '',
    fireFacilityId: listId.value ? listId.value : undefined,
    sort: fireTable.value.length > 0 ? fireTable.value[fireTable.value.length - 1].sort + 1 : 1,
  });
  fireTable.value.push(newContent);
  insertEquipmentVo.value.push(newContent);
};

/** 取消按钮 */
// const cancel = async () => {
//   resetForm();
// };

const rules = reactive({
  gridAreaId: [{ required: true, message: '请选择网格区域', trigger: 'change' }],
  selectedPersonName: [{ required: true, message: '消防责任人不能为空', trigger: 'change' }],
  equipmentVo: [
    {
      required: true,
      trigger: 'change',
      validator(rule, value, callback) {
        if (fireTable.value.length > 0) {
          callback(undefined);
        } else {
          callback(new Error('请新增消防设施'));
        }
      },
    },
  ],
  fileIds: [
    {
      required: true,
      trigger: 'blur',
      validator(rule, value, callback) {
        if (form.value.fileIds.length > 0) {
          callback(undefined);
        } else {
          callback(new Error('请上传文件'));
        }
      },
    },
  ],
});

// const goBack = () => {
//   drawerVisible.value = false;
//   listId.value = '';
// };

/** 多选框选中数据 */
const handleSelectionChange = (selection) => {
  ids.value = selection.map((item) => item.id);
  sortList.value = selection.map((item) => item.sort);
  multiple.value = !selection.length;
};

const confirmSelection = (data) => {
  const { rawData } = data;
  if (!currentTargetRow.value) return;

  currentTargetRow.value.respPerson = rawData;
  const newText = rawData.map((item) => item.displayText).join('、');
  currentTargetRow.value.respPersonText = newText;

  handleContentChange(currentTargetRow.value);
};

const openSelectMeetingUser = (row, index) => {
  currentTargetRow.value = row;
  currentTargetIndex.value = index;
  if (!personnelSelectionRef.value) return;

  const personType = row.respPerson.findIndex((item) => item.type === 'WORKER');
  if (personType !== -1) {
    initPersonType.value = 'worker';
  } else {
    initPersonType.value = 'manager';
  }
  personnelSelectionRef.value.open(row.respPerson);
};

// 删除检测内容
const handleDeleteContent = () => {
  // 获取对应数据的下标
  const dataIndices = fireTable.value
    .map((item, index) => ({
      isMatch: sortList.value.some((sort) => item.sort === sort),
      index,
    }))
    .filter(({ isMatch }) => isMatch)
    .map(({ index }) => index);

  // 将要删除的数据存入 deleteContents
  const deletedItems = dataIndices.map((index) => fireTable.value[index]);
  deleteEquipmentVo.value.push(...deletedItems);

  // 删除对应索引的元素
  fireTable.value = fireTable.value.filter((item, index) => {
    return !dataIndices.includes(index);
  });
};

async function openDrawer(row, title, val) {
  fireReset();
  form.value.orgId = row.orgId;
  form.value.projectId = row.projectId;
  drawerTitle.value = title;

  setDrawerGridOptionParams(row);
  if (val && val?.id) {
    listId.value = val?.id;
    await editFireFacilityDetail(val);
  }
  drawerVisible.value = true;
}

const drawerClose = () => {
  fireReset();
  resetForm();
  listId.value = '';
  fireTable.value = [];
  drawerVisible.value = false;
  insertEquipmentVo.value = [];
  updateEquipmentVo.value = [];
  deleteEquipmentVo.value = [];
};

const formatEquipmentList = (list) => {
  return list.map((item) => {
    const relatedPersons = item.respPerson
      .map((person) => {
        if (!person) return null;
        return {
          userId: person.userId || person.accountId || '',
          identityId: person.identityId || person.id || '',
          name: person.name || person.fullName || person.displayText || '',
          displayText: person.displayText || person.name || '',
          orgId: person.orgId,
          projectId: person.projectId,
        };
      })
      .filter(Boolean);

    return {
      ...item,
      respPerson: relatedPersons,
      respPersonText: undefined,
    };
  });
};

// 保存消防设施登记
const submitForm = () => {
  fireFacilitiesFormRef.value?.validate(async (valid) => {
    if (!valid) return;
    await updateTrrLoading(async () => {
      form.value.fileIds = form.value.fileIds.map((item) => item.id);
      try {
        if (form.value.id) {
          const newObj = {
            ...form.value,
            updateEquipmentVo: updateEquipmentVo.value,
            deleteEquipmentVo: formatEquipmentList(deleteEquipmentVo.value),
            insertEquipmentVo: formatEquipmentList(insertEquipmentVo.value),
            equipmentVo: undefined,
          };
          await editFireFacility(newObj);
        } else {
          // 新增场景
          form.value.equipmentVo = fireTable.value;
          await addFireFacility(form.value);
        }

        // 统一处理成功后的逻辑
        drawerVisible.value = false;
        drawerClose();
        emit('closeDrawer');
      } catch (error) {
        console.error('提交失败:', error);
      }
    });
  });
};

const formatRowData = (row) => {
  const relatedPersons = row.respPerson
    .map((item) => ({
      userId: item.userId || item.accountId,
      identityId: item.identityId || item.id,
      name: item.name || item.fullName,
      displayText: item.displayText,
      orgId: item.orgId,
      projectId: item.projectId,
    }))
    .filter(Boolean);

  return {
    ...row,
    respPerson: relatedPersons,
  };
};

// 监听内容变化
const handleContentChange = (row) => {
  if (row.equipmentNumber < 0) {
    row.equipmentNumber = 0;
  }
  addToUpdateContents(row);
};

const addToUpdateContents = (row) => {
  if (!row.id) return;
  const rowIndex = fireTable.value.findIndex((item) => item.id === row.id);
  if (rowIndex === -1) return;
  const formattedRow = formatRowData(fireTable.value[rowIndex]);
  const existingIndex = updateEquipmentVo.value.findIndex((item) => item.id === row.id);
  if (existingIndex === -1) {
    updateEquipmentVo.value.push(formattedRow);
  } else {
    updateEquipmentVo.value[existingIndex] = formattedRow;
  }
};

defineExpose({
  openDrawer,
  drawerClose,
});
</script>
<style scoped lang="scss">
.container {
  display: flex;
}
:deep(.el-upload) {
  width: 100% !important;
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

.infoRow:hover {
  color: #54acfc;
}
</style>
