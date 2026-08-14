<template>
  <div class="">
    <!-- 船机设备-出场登记-dialog -->
    <DefaultDialog title="选择日期" v-model="dialogVisible" destroy-on-close append-to-body width="400px" @close="dialogClosed">
      <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
        <el-form-item prop="recordTime">
          <el-date-picker
            class="!w-full"
            value-format="YYYY-MM-DD"
            :disabled-date="disabledDate"
            v-model="formInfo.recordTime"
            type="date"
            placeholder="请选择" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm">确定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { editDevicesOutService, addDeviceInService } from '@/data/ManMachineManage/deviceManage';
import dayjs from 'dayjs';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const emit = defineEmits(['refreshData']);
let formInfo = ref({});
const rules = {
  recordTime: [{ required: true, message: '请选择日期', trigger: 'blur' }],
};
let deviceRows = ref([]);
let dialogType = ref('');
function showDialog(rows, type) {
  if (type == 'IN') {
    formInfo.value.recordTime = rows[0]?.inTime;
  }
  dialogType.value = type;
  deviceRows.value = rows || [];
  dialogVisible.value = true;
}
const disabledDate = (time) => {
  if (dialogType.value == 'OUT') {
    return time.getTime() > new Date();
  } else {
    let { outTime } = deviceRows.value[0];
    let curTime = outTime ? outTime.split(' ')[0] + ' ' + '00:00:00' : null;
    let cur = curTime ? new Date(curTime).getTime() : null;
    return cur ? time.getTime() > cur : time.getTime() > new Date();
  }
};
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = {};
}
function submitForm() {
  //提交
  formRef.value?.validate((valid) => {
    if (valid) {
      submitLoading.value = true;
      if (dialogType.value == 'OUT') {
        let deviceIds = deviceRows.value.map((item) => item.id);
        let params = { recordType: 'OUT', deviceIds };
        params.recordTime = dayjs(formInfo.value.recordTime).valueOf();
        editDevicesOutService(params)
          .then(() => {
            dialogVisible.value = false;
            ElMessage.success('操作成功!');
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        submitUpdateInTime();
      }
    }
  });
}
// 变更日期的方法
const submitUpdateInTime = () => {
  // 构建参数
  let params = {
    projectId: deviceRows.value[0]?.projectId,
    orgId: deviceRows.value[0]?.orgId, //机构/标段id
    deviceId: deviceRows.value[0]?.id, //设备id
    name: deviceRows.value[0]?.name, //姓名
    recordType: 'IN', //类型 进场 出场IN OUT
    recordTime: dayjs(formInfo.value.recordTime).valueOf(), //记录时间
    updateDevice: true,
  };
  addDeviceInService(params)
    .then(() => {
      ElMessage.success('修改成功');
      // 在调用一遍详情接口
      dialogVisible.value = false;
      emit('refreshData');
    })
    .finally(() => {
      submitLoading.value = false;
    });
};
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss"></style>
