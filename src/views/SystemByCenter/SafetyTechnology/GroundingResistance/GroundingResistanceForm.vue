<template>
  <!-- 新增/编辑接地电阻检测 -->
  <div class="drawerDialog">
    <DrawerDialog v-model="drawerVisible" :show-close="false">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="closeDrawer">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>
      <el-form ref="resistanceCheckFormRef" v-loading="addLoading" :model="form" :rules="rules" label-position="top" class="px-40">
        <el-row :gutter="40">
          <el-col :span="12">
            <el-form-item label="接地类别" prop="resistanceType">
              <el-select v-model="form.resistanceType" placeholder="请选择">
                <el-option v-for="item of ResistanceTypeOptions.options" :label="item.label" :value="item.value" :key="item.value"></el-option>
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="仪表型号" prop="instrumentCode">
              <el-input maxlength="50" v-model="form.instrumentCode" placeholder="请输入检测工具型号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="40" v-if="form.resistanceType == 'REPEATED_GROUNDING'">
          <el-col :span="12">
            <el-form-item label="电箱编号" prop="electricBoxCode">
              <el-input maxlength="50" v-model="form.electricBoxCode" placeholder="请输入" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="网格区域" prop="areaId">
              <GridAreaSelect v-model="form.areaId" :params="gridOptionParams" style="width: 100%" />
              <!-- <el-input maxlength="50" v-model="form.areaId" placeholder="请输入" /> -->
              <!-- <el-select multiple v-model="regionIdList" placeholder="请选择" clearable style="width: 100%">
                <el-option v-for="dict in cutSiteList" :key="dict.value" :label="dict.label" :value="dict.value" />
              </el-select> -->
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="40" v-if="form.resistanceType == 'LIGHTNING_GROUNDING'">
          <el-col :span="12">
            <el-form-item label="区域位置" prop="areaLocation">
              <el-input maxlength="50" v-model="form.areaLocation" placeholder="请输入" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="40" v-if="form.resistanceType == 'WORKING_GROUNDING'">
          <el-col :span="12">
            <el-form-item label="电源位置和编号" prop="electricityAreaCode">
              <el-input maxlength="50" v-model="form.electricityAreaCode" placeholder="请输入" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="40">
          <el-col :span="24">
            <el-form-item label="检测内容" prop="contents">
              <el-row :gutter="10" class="mb5">
                <el-col :span="1.5">
                  <el-button type="primary" @click="handleAddContent">新增</el-button>
                </el-col>
                <el-col :span="1.5">
                  <el-button type="primary" plain @click="handleGetContent">获取上次检测内容</el-button>
                </el-col>
                <el-col :span="1.5">
                  <el-button type="danger" plain :disabled="multiple" @click="handleDeleteContent">删除</el-button>
                </el-col>
              </el-row>
              <el-table :data="resistanceCheckContentList" @selection-change="handleSelectionChange">
                <el-table-column type="selection" width="55" align="center" />
                <el-table-column label="序号" align="center" width="60" type="index" />
                <el-table-column label="检测部位" align="center" prop="checkName">
                  <template #default="scope">
                    <el-input type="textarea" v-model="scope.row.checkName" placeholder="请输入" @input="handleContentChange(scope.row)" />
                  </template>
                </el-table-column>
                <el-table-column label="规定电阻值（Ω）" align="center" prop="appointResistance">
                  <template #default="scope">
                    <el-input type="textarea" v-model="scope.row.appointResistance" placeholder="请输入" @input="handleContentChange(scope.row)" />
                  </template>
                </el-table-column>
                <el-table-column label="实测电阻值（Ω）" align="center" prop="actualResistance">
                  <template #default="scope">
                    <el-input type="textarea" v-model="scope.row.actualResistance" placeholder="请输入" @input="handleContentChange(scope.row)" />
                  </template>
                </el-table-column>
                <el-table-column label="检测结果" align="center" prop="checkResult" min-width="120">
                  <template #default="scope">
                    <el-radio-group v-model="scope.row.checkResult" @change="() => handleCheckResultChange(scope.row)">
                      <el-radio value="1">合格</el-radio>
                      <el-radio value="0">不合格</el-radio>
                    </el-radio-group>
                  </template>
                </el-table-column>
                <el-table-column label="整改措施及意见" align="center" prop="idea">
                  <template #default="scope">
                    <el-input :disabled="scope.row.checkResult == 1" type="textarea" v-model="scope.row.idea" placeholder="请输入" />
                  </template>
                </el-table-column>
                <el-table-column label="备注" align="center" prop="remark">
                  <template #default="scope">
                    <el-input maxlength="10000" show-word-limit type="textarea" v-model="scope.row.remark" placeholder="请输入" />
                  </template>
                </el-table-column>
              </el-table>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="40">
          <el-col :span="12">
            <el-form-item label="检测日期" prop="checkDate">
              <el-date-picker
                v-model="form.checkDate"
                type="date"
                placeholder="请选择"
                value-format="YYYY-MM-DD"
                style="width: 100%"
                :disabled-date="disabledDate" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="检测人" prop="checkPeople">
              <el-autocomplete
                v-model="form.checkPeople"
                :fetch-suggestions="querySearchAsync"
                placeholder="请输入"
                @select="handleSelect"
                clearable
                class="w-full" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="40">
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input maxlength="10000" show-word-limit type="textarea" v-model="form.remark" placeholder="请输入" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center">
          <el-button @click="cancel" class="mr-3">取 消</el-button>
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </DrawerDialog>
  </div>
</template>
<script setup>
import { ref, reactive } from 'vue';
// import Fa6SolidReply from '~icons/fa6-solid/reply';
import dayjs from 'dayjs';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import GridAreaSelect from '@/components/biz/GridAreaSelect.vue';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId, type, name: userName } = userIdentity.value;
import { ResistanceTypeOptions } from '@/views/SystemByCenter/enums';
import { useLoading } from '@/composables/useLoading';
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import {
  addGroundingDetection,
  editGroundingDetection,
  getLastTimeContent,
  detailGroundingDetection,
} from '@/data/temporaryElectricityUse/groundingResistance/groundingResistance';
import { useSectionStore } from '@/store/sectionStore';
const { orgList } = storeToRefs(useSectionStore());
const emit = defineEmits(['update']);
const resistanceCheckContentList = ref([]);
const gridOptionParams = ref({});
const initFormData = {
  orgId: '',
  projectId: '',
  id: '',
  resistanceType: '',
  instrumentCode: '',
  electricBoxCode: '',
  electricityAreaCode: '',
  remark: '',
  areaLocation: '',
  checkName: '',
  checkPeople: userName,
  actualResistance: '',
  checkDate: dayjs().format('YYYY-MM-DD'),
  selectedPersonName: userName,
  insertContents: [],
  deleteContents: [],
  updateContents: [],
};
const gndResCheckId = ref('');
const resistanceCheckFormRef = ref();
const checkType = ref('');
const form = ref({ ...initFormData });
const drawerVisible = ref(false);
const sortList = ref([]);
const ids = ref([]);
const multiple = ref(true);
const title = ref('');
const rules = reactive({
  resistanceType: [{ required: true, message: '接地类型不能为空', trigger: 'change' }],
  instrumentCode: [{ required: true, message: '仪表型号不能为空', trigger: 'blur' }],
  contents: [
    {
      required: true,
      trigger: 'change',
      validator(rule, value, callback) {
        if (resistanceCheckContentList.value.length > 0) {
          callback(undefined); // 校验成功，不传错误信息
        } else {
          callback(new Error('检测内容不能为空'));
        }
      },
    },
  ],
  checkPeople: [{ required: true, message: '检测人不能为空', trigger: 'blur' }],
  checkDate: [{ required: true, message: '检测日期不能为空', trigger: 'change' }],
  electricBoxCode: [{ required: true, message: '电箱编号不能为空', trigger: 'change' }],
  areaId: [
    {
      required: true,
      trigger: 'change',
      message: '网格区域不能为空',
    },
  ],
  areaLocation: [{ required: true, message: '区域位置不能为空', trigger: 'change' }],
  electricityAreaCode: [{ required: true, message: '电源位置不能为空', trigger: 'change' }],
  electricityCode: [{ required: true, message: '电源编号不能为空', trigger: 'change' }],
});

const closeDrawer = () => {
  reset();
  drawerVisible.value = false;
};

const handleAddContent = () => {
  const newContent = reactive({
    id: '',
    checkName: '',
    appointResistance: '',
    actualResistance: '',
    checkResult: '',
    idea: '',
    remark: '',
    gndResCheckId: gndResCheckId.value,
    sort: resistanceCheckContentList.value.length > 0 ? resistanceCheckContentList.value[resistanceCheckContentList.value.length - 1].sort + 1 : 1,
  });
  resistanceCheckContentList.value.push(newContent);
  form.value.insertContents.push(newContent);
};

// 删除检测内容
const handleDeleteContent = () => {
  // 获取对应数据的下标
  const dataIndices = resistanceCheckContentList.value
    .map((item, index) => ({
      isMatch: sortList.value.some((sort) => item.sort === sort),
      index,
    }))
    .filter(({ isMatch }) => isMatch)
    .map(({ index }) => index);

  // 将要删除的数据存入 deleteContents
  const deletedItems = dataIndices.map((index) => resistanceCheckContentList.value[index]);
  form.value.deleteContents.push(...deletedItems);

  // 删除对应索引的元素
  resistanceCheckContentList.value = resistanceCheckContentList.value.filter((item, index) => {
    return !dataIndices.includes(index);
  });
};

// 监听内容变化
const handleContentChange = (row) => {
  addToUpdateContents(row);
};

// 修改验收结果
const handleCheckResultChange = (row) => {
  addToUpdateContents(row);
};

const addToUpdateContents = (row) => {
  if (!row.id) {
    return;
  }
  const existing = form.value.updateContents.find((item) => item.id === row.id);
  if (!existing) {
    form.value.updateContents.push({ ...row });
  } else {
    Object.assign(existing, row);
  }
};

/** 多选框选中数据 */
const handleSelectionChange = (selection) => {
  ids.value = selection.map((item) => item.id);
  sortList.value = selection.map((item) => item.sort);
  multiple.value = !selection.length;
};

// 获取上次检测内容
const handleGetContent = async () => {
  if (form.value.resistanceType) {
    const { data } = await getLastTimeContent(form.value.resistanceType, orgId, projectId, form.value.id ? form.value.id : undefined);
    if (data && data.length > 0) {
      data.forEach((item) => {
        resistanceCheckContentList.value.push({
          ...item,
          id: form.value.id ? form.value.id : '',
          sort:
            resistanceCheckContentList.value.length > 0 ? resistanceCheckContentList.value[resistanceCheckContentList.value.length - 1].sort + 1 : 1,
        });
      });
    } else {
      ElMessage.warning('暂无检测内容');
    }
  } else {
    ElMessage.warning('请先选择接地类别');
  }
};

const handleSelect = (item) => {
  form.value.checkPeople = item.name;
  // form.value.checkPeople = [
  //   {
  //     userId: item.accountId,
  //     name: item.name,
  //     identityId: item.id,
  //   },
  // ];
};
const reset = () => {
  form.value = { ...initFormData };
  form.value.deleteContents = [];
  form.value.insertContents = [];
  form.value.updateContents = [];
  resistanceCheckFormRef.value?.resetFields();
  resistanceCheckContentList.value = [];
  sortList.value = [];
};

/** 取消按钮 */
const cancel = () => {
  reset();
  drawerVisible.value = false;
};

const setGridOptionParams = () => {
  gridOptionParams.value = {
    orgId,
    projectId,
    orgIds: orgList.value?.length ? orgList.value.map((item) => item.id ?? '') : orgId ? [orgId] : [],
  };
};

const submitForm = () => {
  resistanceCheckFormRef.value?.validate((valid) => {
    if (valid) {
      updateTrrLoading(async () => {
        if (form.value.id) {
          await editGroundingDetection(form.value);
          ElMessage({
            message: '修改成功',
            type: 'success',
          });
        } else {
          form.value.insertContents = resistanceCheckContentList.value.map((item) => {
            return {
              orgId: orgId,
              projectId: projectId,
              id: undefined,
              selectedPersonName: undefined,
              ...item,
            };
          });
          await addGroundingDetection(form.value);
          ElMessage({
            message: '新增成功',
            type: 'success',
          });
          // form.value.areaId = regionIdList.value.join(',');
        }
        drawerVisible.value = false;
        emit('update');
      });
    }
  });
};

// 获取详情
const handleView = (row) => {
  updateTrrLoading(async () => {
    const { data } = await detailGroundingDetection(row.id);
    Object.assign(form.value, data);
    resistanceCheckContentList.value = data.contents;
    const type = ResistanceTypeOptions.options.find((option) => option.value === form.value.resistanceType)?.value;
    if (type !== 'REPEATED_GROUNDING') return;
  });
};

const querySearchAsync = async (queryString, cb) => {
  const res = await getIdentityList({
    name: queryString,
    orgId: orgId,
    projectId: projectId,
    approveStatus: 'APPROVAL',
    status: 'ACTIVE',
    includeIdentityTypes: [type],
    excludeIdentityTypes: ['WORKER'],
  });
  const list = res.rows || [];
  const suggestions = list.map((item) => ({
    value: item.name,
    ...item,
  }));
  cb(suggestions);
};
const disabledDate = (time) => {
  return time.getTime() > Date.now();
};
function openDrawer(obj, row, type) {
  reset();
  setGridOptionParams();
  Object.assign(form.value, row);
  drawerVisible.value = true;
  title.value = obj;
  checkType.value = type;
  if (row?.id) {
    gndResCheckId.value = row.id;
    handleView(row);
  }
}
defineExpose({
  openDrawer,
});
</script>
