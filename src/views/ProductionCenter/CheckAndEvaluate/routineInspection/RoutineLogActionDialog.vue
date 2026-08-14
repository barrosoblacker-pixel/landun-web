<template>
  <DefaultDialog v-model="dialogOpen" :title="title" width="760px" append-to-body destroy-on-close @close="handleClose">
    <el-form
      ref="routineInspectionFormRef"
      class="routine-log-form"
      :inline="true"
      style="width: 100%"
      :model="form"
      :rules="rules"
      label-position="top"
      v-loading="loading">
      <el-row :gutter="12">
        <el-col :span="6">
          <el-form-item label="巡查日期" prop="routineDate">
            <el-date-picker
              v-model="form.routineDate"
              :disabled-date="disabledAfterToday"
              type="date"
              value-format="YYYY-MM-DD"
              placeholder="请选择"
              style="width: 100%" />
          </el-form-item>
        </el-col>
        <el-col :span="6">
          <el-form-item label="天气状况" prop="weatherCondition">
            <el-input v-model="form.weatherCondition" maxLength="50" placeholder="请输入" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="检查人" prop="inspector">
            <el-select
              class="inspector-select"
              v-model="form.inspector"
              placeholder="请选择"
              multiple
              collapse-tags
              collapse-tags-tooltip
              :max-collapse-tags="1"
              @change="handleInspectorChange">
              <el-option v-for="item in userList" :key="item.userId" :label="item.name" :value="item.userId ?? ''" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="工作内容" prop="workContent">
            <div style="position: relative; width: 100%">
              <el-input
                class="work-content-textarea"
                v-model="form.workContent"
                type="textarea"
                :autosize="{ minRows: 4, maxRows: 6 }"
                show-word-limit
                maxlength="10000"
                placeholder="请输入" />
              <el-icon v-if="form.workContent" class="work-content-clear" @click="form.workContent = ''">
                <CircleClose />
              </el-icon>
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="巡查内容">
            <el-checkbox-group v-model="form.inspectionContentCodes" class="inspection-content-group">
              <el-row :gutter="20" class="w-full">
                <el-col v-for="item in inspectionContentOptions" :key="item.code" :span="12">
                  <el-checkbox :label="item.code">{{ item.label }}（{{ item.desc }}）</el-checkbox>
                </el-col>
              </el-row>
            </el-checkbox-group>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <div class="dialog-footer" style="text-align: center">
        <el-button @click="handleClose" :disabled="loading">取 消</el-button>
        <el-button type="primary" :disabled="loading" @click="submitForm">确 定</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>

<script setup>
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLoading } from '@/composables/useLoading';
import { getUnitPersonAll } from '@/data/globalData';
import { addRoutineInspection, getRoutineInspection, updateRoutineInspection } from '@/data/productionCenter/routineInspection/routineInspectionApi';
import { useUserStore } from '@/store/userStore';
import { formatPersonList } from '@/utils/utils';
import { CircleClose } from '@element-plus/icons-vue';
import { dayjs, ElMessage } from 'element-plus';
import { storeToRefs } from 'pinia';
import { reactive, ref } from 'vue';
import { inspectionContentOptions, normalizeInspectionContent } from './inspectionContent';

const props = defineProps({
  logType: {
    type: String,
    required: true,
  },
  addTitle: {
    type: String,
    required: true,
  },
  editTitle: {
    type: String,
    required: true,
  },
});
const emits = defineEmits(['init']);
const { userIdentity, userAccount } = storeToRefs(useUserStore());
const { loading, wrapLoading } = useLoading();
const dialogOpen = ref(false);
const actionType = ref('add');
const title = ref('');
const form = ref({});
const detailInfo = ref(null);
const routineInspectionFormRef = ref();
const userList = ref([]);
const checkedUser = ref([]);

const rules = reactive({
  weatherCondition: [{ required: true, message: '天气状况不能为空', trigger: 'blur' }],
  routineDate: [{ required: true, message: '巡查日期不能为空', trigger: 'change' }],
  inspector: [{ required: true, message: '检查人不能为空', trigger: 'change' }],
  workContent: [{ required: true, message: '工作内容不能为空', trigger: 'blur' }],
});

const disabledAfterToday = (time) => {
  const today = new Date();
  today.setHours(23, 59, 59, 999);
  return time.getTime() > today.getTime();
};

const loadUserList = async () => {
  const userListRes = await getUnitPersonAll({ orgIds: [userIdentity.value?.orgId ?? ''], status: 'ACTIVE', approveStatus: 'APPROVAL' });
  userList.value = userListRes?.data?.map((item) => ({ userId: item?.id, name: item?.name })) || [];
};

const getDefaultInspector = () => {
  const currentUser = {
    userId: userIdentity.value?.id || userAccount.value?.id || '',
    name: userIdentity.value?.name || userAccount.value?.userName || userAccount.value?.accountName || '',
  };
  if (!currentUser.userId || !currentUser.name) {
    return { inspector: [], checkedUser: [] };
  }
  const matchedUser = userList.value.find((item) => item.userId === currentUser.userId) || currentUser;
  if (!userList.value.some((item) => item.userId === matchedUser.userId)) {
    userList.value = [matchedUser, ...userList.value];
  }
  return {
    inspector: [matchedUser.userId],
    checkedUser: [{ userId: matchedUser.userId, name: matchedUser.name }],
  };
};

const open = async (type, sid) => {
  actionType.value = type;
  title.value = type === 'add' ? props.addTitle : props.editTitle;
  dialogOpen.value = true;
  await wrapLoading(async () => {
    await loadUserList();
    if (type === 'add') {
      const defaultInspector = getDefaultInspector();
      form.value = {
        routineDate: dayjs(new Date()).format('YYYY-MM-DD'),
        inspectionContentCodes: [],
        inspector: defaultInspector.inspector,
      };
      checkedUser.value = defaultInspector.checkedUser;
      detailInfo.value = null;
      return;
    }
    if (sid) {
      const res = await getRoutineInspection(sid);
      detailInfo.value = res?.data;
      form.value = {
        ...res?.data,
        inspectionContentCodes: normalizeInspectionContent(res?.data?.inspectionContentCodes),
        inspector: formatPersonList(res?.data?.inspector, userList.value, 'userId', 'name', ',').split(',').filter(Boolean) || [],
      };
      checkedUser.value = res?.data?.inspector ?? [];
    }
  });
};

const handleInspectorChange = (val) => {
  const list = userList.value?.filter((item) => val?.includes(item?.userId ?? ''));
  checkedUser.value = list?.map((item) => ({ userId: item?.userId, name: item?.name }));
};

const submitForm = async () => {
  await routineInspectionFormRef.value?.validate();
  await wrapLoading(async () => {
    const params = {
      ...form.value,
      inspectionContentCodes: normalizeInspectionContent(form.value.inspectionContentCodes),
      type: props.logType,
      inspector: checkedUser.value?.length ? checkedUser.value : [],
    };
    if (actionType.value === 'add') {
      await addRoutineInspection({ ...params, orgId: userIdentity.value?.orgId });
      ElMessage.success('操作成功');
    } else {
      await updateRoutineInspection({ ...params, id: detailInfo.value?.id, orgId: detailInfo.value?.orgId });
      ElMessage.success('修改成功');
    }
    handleClose();
    emits('init');
  });
};

const handleClose = () => {
  routineInspectionFormRef.value?.resetFields();
  dialogOpen.value = false;
  form.value = {};
  checkedUser.value = [];
  detailInfo.value = null;
};

defineExpose({ open });
</script>

<style lang="scss" scoped>
.work-content-textarea :deep(.el-input__count) {
  right: 42px !important;
  background: transparent !important;
}

.routine-log-form {
  :deep(.el-form-item) {
    width: 100%;
    margin-right: 0;
  }

  :deep(.el-date-editor),
  :deep(.el-input),
  :deep(.el-select) {
    width: 100%;
  }
}

.work-content-clear {
  position: absolute;
  right: 20px;
  bottom: 5px;
  cursor: pointer;
  color: #a8abb2;
  z-index: 10;
  font-size: 14px;
}

.inspector-select {
  width: 100%;

  :deep(.el-select__wrapper) {
    min-height: 32px;
  }
}

.inspection-content-group {
  width: 100%;
  line-height: 1.8;
}
</style>
