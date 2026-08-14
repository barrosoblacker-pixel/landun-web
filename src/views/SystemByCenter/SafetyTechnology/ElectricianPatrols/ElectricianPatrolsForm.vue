<template>
  <!-- 新增/编辑电工巡查记录 -->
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
            <el-form-item label="巡查日期" prop="patrolDate">
              <el-date-picker
                v-model="form.patrolDate"
                type="date"
                placeholder="请选择"
                value-format="YYYY-MM-DD"
                style="width: 100%"
                :disabled-date="disabledDate" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="巡查人" prop="selectedPersonName">
              <el-input
                @click="openSelectMeetingUser"
                v-model="form.selectedPersonName"
                placeholder="请选择"
                readonly
                style="width: 100%; cursor: pointer">
                <template #suffix>
                  <el-icon color="#3c9cfc" size="20" @click="openSelectMeetingUser"><CirclePlus /></el-icon>
                </template>
              </el-input>
              <!-- <el-autocomplete
                maxlength="50"
                show-word-limit
                v-model="form.patrolPeople"
                :fetch-suggestions="querySearchAsync"
                placeholder="请输入"
                @select="handleSelect"
                clearable
                class="w-full" /> -->
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="40">
          <el-col :span="24">
            <el-form-item label="巡查内容" prop="contents">
              <el-row :gutter="10" class="mb5">
                <el-col :span="1.5">
                  <el-button type="primary" @click="handleAddContent">新增</el-button>
                </el-col>
                <el-col :span="1.5">
                  <el-button type="primary" plain @click.once="handleGetContent" :disabled="isDisabled">获取上次巡查内容</el-button>
                </el-col>
                <el-col :span="1.5">
                  <el-button type="danger" plain :disabled="multiple" @click="handleDeleteContent">删除</el-button>
                </el-col>
              </el-row>
              <el-table :data="resistanceCheckContentList" @selection-change="handleSelectionChange">
                <el-table-column type="selection" width="55" align="center" />
                <el-table-column label="序号" align="center" width="60" type="index" />
                <el-table-column label="项目" align="center" prop="patrolName" min-width="100" show-overflow-tooltip>
                  <template #default="scope">
                    <el-input
                      maxlength="10000"
                      show-word-limit
                      type="textarea"
                      v-model="scope.row.patrolName"
                      placeholder="请输入"
                      @input="handleContentChange(scope.row)" />
                  </template>
                </el-table-column>
                <el-table-column label="巡查内容" align="center" prop="patrolContent" min-width="200" show-overflow-tooltip>
                  <template #default="scope">
                    <el-input
                      maxlength="10000"
                      show-word-limit
                      type="textarea"
                      v-model="scope.row.patrolContent"
                      placeholder="请输入"
                      @input="handleContentChange(scope.row)" />
                  </template>
                </el-table-column>
                <el-table-column label="发现隐患" align="center" prop="patrolResult" min-width="120" show-overflow-tooltip>
                  <template #default="scope">
                    <el-radio-group v-model="scope.row.patrolResult" @change="() => handleCheckResultChange(scope.row)">
                      <el-radio value="1">有</el-radio>
                      <el-radio value="0">无</el-radio>
                    </el-radio-group>
                  </template>
                </el-table-column>
                <el-table-column label="隐患描述" align="center" prop="description" min-width="200" show-overflow-tooltip>
                  <template #default="scope">
                    <el-input
                      maxlength="10000"
                      show-word-limit
                      @change="() => handleCheckResultChange(scope.row)"
                      :autosize="{ minRows: 2, maxRows: 10 }"
                      clearable
                      :disabled="scope.row.patrolResult != '1' || scope.row.patrolResult == ''"
                      v-model="scope.row.description"
                      type="textarea"
                      placeholder="请输入" />
                  </template>
                </el-table-column>
              </el-table>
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
          <el-button @click="cancel">取 消</el-button>
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </DrawerDialog>

    <PersonnelSelection
      :isShowAll="false"
      :initPersonType="initPersonType"
      @confirm="confirmSelection"
      ref="personnelSelectionRef"
      :project-id="projectId" />
  </div>
</template>
<script setup>
import { ref, reactive } from 'vue';
import { CirclePlus } from '@element-plus/icons-vue';
import PersonnelSelection from '@/views/SystemByCenter/Hazardous/HazardousManage/component/PersonnelSelection.vue';
// import Fa6SolidReply from '~icons/fa6-solid/reply';
// import { Back } from '@element-plus/icons-vue';
import dayjs from 'dayjs';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
import { useLoading } from '@/composables/useLoading';
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import {
  addElecInspection,
  editElecInspection,
  getLastTimeContent,
  detailElecInspection,
} from '@/data/temporaryElectricityUse/electricianPatrols/electricianPatrols';
const emit = defineEmits(['update']);
const resistanceCheckContentList = ref([]);
const initFormData = {
  id: '',
  patrolPeople: [],
  patrolDate: dayjs().format('YYYY-MM-DD'),
  selectedPersonName: '',
  insertContents: [],
  deleteContents: [],
  updateContents: [],
};
const personnelSelectionRef = ref(null);
const initPersonType = ref('manager');
const isDisabled = ref(false);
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
  patrolDate: [{ required: true, message: '巡查日期不能为空', trigger: 'blur' }],
  selectedPersonName: [{ required: true, message: '巡查人名称不能为空', trigger: 'blur' }],
  contents: [
    {
      required: true,
      trigger: 'change',
      validator(rule, value, callback) {
        if (resistanceCheckContentList.value.length > 0) {
          callback(undefined); // 校验成功，不传错误信息
        } else {
          callback(new Error('巡查内容不能为空'));
        }
      },
    },
  ],
});

const confirmSelection = (data) => {
  const { rawData } = data;
  form.value.selectedPersonName = rawData.map((item) => item.displayText);
  form.value.patrolPeople = rawData;
};

const handleAddContent = () => {
  const newContent = reactive({
    id: '',
    checkName: '',
    appointResistance: '',
    actualResistance: '',
    checkResult: '',
    idea: '',
    description: '',
    elecInspectionId: '',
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
  const params = {
    orgId,
    projectId,
  };
  const { data } = await getLastTimeContent({ ...params, id: form.value.id ? form.value.id : undefined });
  if (data && data.length > 0) {
    isDisabled.value = true;
    data.forEach((item) => {
      resistanceCheckContentList.value.push({
        ...item,
        id: form.value.id ? form.value.id : '',
        sort:
          resistanceCheckContentList.value.length > 0 ? resistanceCheckContentList.value[resistanceCheckContentList.value.length - 1].sort + 1 : 1,
      });
    });
  } else {
    isDisabled.value = true;
    ElMessage.warning('暂无检测内容');
  }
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

const closeDrawer = () => {
  isDisabled.value = false;
  drawerVisible.value = false;
  initPersonType.value = 'manager';
};

/** 取消按钮 */
const cancel = () => {
  reset();
  drawerVisible.value = false;
};

const submitForm = () => {
  resistanceCheckFormRef.value?.validate((valid) => {
    if (valid) {
      updateTrrLoading(async () => {
        delete form.value.selectedPersonName;
        if (form.value.id) {
          await editElecInspection(form.value);
          ElMessage({
            message: '编辑成功',
            type: 'success',
          });
        } else {
          form.value.insertContents = resistanceCheckContentList.value.map((item) => {
            return {
              id: undefined,
              ...item,
              orgId: orgId,
              projectId: projectId,
            };
          });

          await addElecInspection(form.value);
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
    const { data } = await detailElecInspection(row.id);
    Object.assign(form.value, data);
    // 详情中的操作列表不属于本次编辑，只提交用户当前产生的增删改。
    form.value.insertContents = [];
    form.value.deleteContents = [];
    form.value.updateContents = [];
    form.value.patrolPeople = JSON.parse(form.value.patrolPeople);
    form.value.selectedPersonName = form.value.patrolPeople.map((item) => item.name).join(',');
    resistanceCheckContentList.value = data.contents;
    if (form.value.patrolPeople?.length > 0) {
      const index = form.value.patrolPeople.findIndex((item) => item.type === 'WORKER');
      if (index !== -1) {
        initPersonType.value = 'worker';
      } else {
        initPersonType.value = 'manager';
      }
    }
  });
};

const openSelectMeetingUser = () => {
  if (!personnelSelectionRef.value) return;
  const curPersonnel = form.value.patrolPeople;
  personnelSelectionRef.value.open(curPersonnel);
};

const disabledDate = (time) => {
  return time.getTime() > Date.now();
};
function openDrawer(obj, row, type) {
  drawerVisible.value = true;
  title.value = obj;
  checkType.value = type;
  if (row) {
    gndResCheckId.value = row.id;
    handleView(row);
  } else {
    reset();
  }
  if (type) {
    form.value.orgId = type.orgId;
    form.value.projectId = type.projectId;
    // form.value.selectedPersonName = type.accountName;
  }
}
defineExpose({
  openDrawer,
});
</script>
