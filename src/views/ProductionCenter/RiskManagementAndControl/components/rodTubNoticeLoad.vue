<template>
  <DefaultDialog
    :lock-scroll="false"
    :title="dialogType == 'add' ? '新增交底通知' : dialogType == 'edit' ? '编辑交底通知' : dialogType == 'detail' ? '交底通知详情' : '变更交底'"
    v-model="dialogVisible"
    destroy-on-close
    append-to-body
    width="800px"
    @close="dialogClosed">
    <!-- change -->
    <div v-loading="visibleLoading">
      <div v-if="dialogType == 'detail'">
        <el-row :gutter="20">
          <el-col :span="12" class="mb-4"> 项目名称： {{ deltaInfo.projectName }} </el-col>
          <el-col :span="12">
            标段号：
            {{ deltaInfo.orgCode }}
          </el-col>
          <el-col :span="12" class="mb-4">
            交底名称：
            {{ deltaInfo.name }}
          </el-col>
          <el-col :span="12">
            交底日期：
            {{ deltaInfo.infoDate }}
          </el-col>
          <el-col :span="24" class="mb-4">
            交底地点：
            {{ deltaInfo.place }}
          </el-col>
          <el-col :span="24" class="!flex mb-4"
            >参会人员：
            <div v-for="(item, index) in deltaInfo.members" :key="index">
              <p>{{ item.orgCode }}：{{ item.fullName }}</p>
            </div>
          </el-col>
          <el-col :span="24" class="!flex mb-4"
            >备注：
            {{ deltaInfo.remark }}
          </el-col>
        </el-row>
      </div>
      <el-form v-else ref="rodFormRef" :model="formInfo" :rules="rules" label-position="top">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="交底名称" prop="name">
              <el-input maxlength="50" show-word-limit v-model="formInfo.name" placeholder="请输入名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="交底时间" prop="infoDate">
              <el-date-picker
                value-format="YYYY-MM-DD hh:mm:ss"
                class="!w-full"
                v-model="formInfo.infoDate"
                type="datetime"
                :disabled-date="disabledDate"
                :disabled-hours="disabledHours"
                :disabled-minutes="disabledMinutes"
                :disabled-seconds="disabledSeconds"
                placeholder="请选择时间" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="交底地点" prop="place">
              <el-input maxlength="50" show-word-limit v-model="formInfo.place" placeholder="请输入交底地点" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="参会人员" prop="members" style="display: block">
              <el-input ref="inputRef" v-model="formInfo.members">
                <!-- <template #suffix>
                  <el-button v-if="!disabled" @click="onFocus" size="small" plain type="primary" icon="el-icon-plus" circle></el-button>
                </template> -->
              </el-input>
              <!-- <PeopleSelectNotice v-model:value="form.deptIdJson" placeholder="请选择" :show-work="false" :custom="customBidsectionsList || []" /> -->
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="备注">
              <el-input
                maxlength="800"
                :autosize="{ minRows: 2, maxRows: 4 }"
                type="textarea"
                show-word-limit
                v-model="formInfo.remark"
                placeholder="请输入备注" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>
    <template #footer>
      <div class="dialog-footer" style="text-align: center; margin-bottom: 20px" v-if="!submitLoading && dialogType != 'detail'">
        <el-button @click="dialogVisible = false">取 消</el-button>
        <el-button @click="submitForm(3)" type="primary" v-if="dialogType == 'change'"> 立即变更</el-button>
        <el-button :disabled="submitLoading" v-if="dialogType != 'change'" type="primary" @click="submitForm(1)">保存</el-button>
        <el-button :disabled="submitLoading" v-if="dialogType != 'change'" type="primary" @click="submitForm(2)">保存并通知</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>

<script setup>
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { pipeLineAdd, pipeLineDetail, pipeLineUpdate, pipeLineRecordChange } from '@/data/productionCenter/riskManagementAndControl';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import dayjs from 'dayjs';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
import { ref, defineExpose } from 'vue';
const emit = defineEmits(['refreshData']);
const rodFormRef = ref(null);
const visibleLoading = ref(false);
const dialogVisible = ref(false);
const submitLoading = ref(false);
const dialogType = ref('');
const disabledDate = (date) => {
  return dayjs(date).isBefore(dayjs(), 'day'); // 判断是否在今天之前
};
// 禁用过去的小时（仅对今天有效）
const disabledHours = () => {
  const now = dayjs();
  const selectedDate = dayjs(formInfo.value.infoDate); // 当前选中的日期

  // 非今天日期：不禁用任何小时
  if (!selectedDate.isSame(now, 'day')) return [];

  const currentHour = now.hour();
  // 禁用 0~currentHour-1 的小时（保留当前小时及之后）
  return Array.from({ length: currentHour }, (_, i) => i);
};
// 禁用过去的分钟（仅对今天且当前小时有效）
const disabledMinutes = (hour) => {
  const now = dayjs();
  const selectedDate = dayjs(formInfo.value.infoDate);

  // 非今天或非当前小时：不禁用任何分钟
  if (!selectedDate.isSame(now, 'day') || hour !== now.hour()) return [];

  const currentMinute = now.minute();
  // 禁用 0~currentMinute-1 的分钟（保留当前分钟及之后）
  return Array.from({ length: currentMinute }, (_, i) => i);
};
// 禁用过去的秒（仅对今天、当前小时、当前分钟有效）
const disabledSeconds = (hour, minute) => {
  const now = dayjs();
  const selectedDate = dayjs(formInfo.value.infoDate);

  // 非今天、非当前小时、非当前分钟：不禁用任何秒
  if (!selectedDate.isSame(now, 'day') || hour !== now.hour() || minute !== now.minute()) return [];

  const currentSecond = now.second();
  // 禁用 0~currentSecond-1 的秒（保留当前秒及之后）
  return Array.from({ length: currentSecond }, (_, i) => i);
};

const rules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  infoDate: [{ required: true, message: '请选择时间', trigger: 'blur' }],
  place: [{ required: true, message: '请输入交底地点', trigger: 'blur' }],
  members: [{ required: true, message: '请选择参会人员', trigger: 'blur' }],
};
const formInfo = ref({
  name: '',
  infoDate: '',
  remark: '',
  members: [
    {
      identityId: '61bcc74356719b3f25122edd4a823643', //参会人员身份id
      fullName: '李登祥', //
    },
  ],
});
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = {};
}
// 详情数据
const deltaInfo = ref({});
const showDialog = (row, value) => {
  dialogType.value = value;
  dialogVisible.value = true;
  if (value == 'edit' || value == 'detail' || value == 'change') {
    visibleLoading.value = true;
    submitLoading.value = true;

    pipeLineDetail(row.id).then((res) => {
      visibleLoading.value = false;
      submitLoading.value = false;
      if (value == 'detail') {
        deltaInfo.value = res.data;
      } else {
        formInfo.value.id = res.data.id;
        formInfo.value.name = res.data.name;
        formInfo.value.infoDate = res.data.infoDate;
        formInfo.value.remark = res.data.remark;
        formInfo.value.members = res.data.members.map((item) => {
          return {
            identityId: item.identityId,
            fullName: item.fullName,
          };
        });
        formInfo.value.place = res.data.place;
      }
    });
  }
  clearValidate();
};
// 清空表单验证
const clearValidate = () => {
  if (!rodFormRef.value) return;
  rodFormRef.value.resetFields();
};
const submitForm = (type) => {
  rodFormRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      let params = {
        ...formInfo.value,
        projectId: projectId,
        orgId: orgId,
      };
      if (type == 1) {
        params.notified = 'WAIT';
        if (dialogType.value == 'add') {
          addPipeline(params);
        } else if (dialogType.value == 'edit') {
          editPipeline(params);
        }
      } else if (type == 2) {
        params.notified = 'NOTIFIED';
        if (dialogType.value == 'add') {
          addPipeline(params);
        } else if (dialogType.value == 'edit') {
          editPipeline(params);
        }
      } else {
        params.notified = 'WAIT';
        changePipeline(params);
      }
    }
  });
};
// 新增
const addPipeline = (params) => {
  visibleLoading.value = true;
  pipeLineAdd(params)
    .then(() => {
      visibleLoading.value = false;
      dialogVisible.value = false;
      emit('refreshData');
      ElMessage.success('提交成功!');
    })
    .finally(() => {
      submitLoading.value = false;
    });
};
// 编辑
const editPipeline = (params) => {
  visibleLoading.value = true;
  pipeLineUpdate(params)
    .then(() => {
      // visibleLoading.value = false;
      // dialogVisible.value = false;
      emit('refreshData');
      ElMessage.success('提交成功!');
    })
    .finally(() => {
      // visibleLoading.value = false;
      dialogVisible.value = false;
      submitLoading.value = false;
    });
};
// 变更
const changePipeline = (params) => {
  visibleLoading.value = true;
  pipeLineRecordChange(params).then(() => {
    visibleLoading.value = false;
    dialogVisible.value = false;
    emit('refreshData');
    ElMessage.success('提交成功!');
  });
};

defineExpose({
  showDialog,
});
</script>

<style lang="scss" scoped></style>
