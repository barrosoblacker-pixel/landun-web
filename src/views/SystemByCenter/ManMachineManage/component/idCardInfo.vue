<template>
  <div>
    <DefaultDialog v-model="dialogVisible" destroy-on-close append-to-body title="身份信息" width="500px" @closed="cancelDialog">
      <div class="idCardInfo">
        <div class="info" style="width: 80%">
          <div class="info_row">姓&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;名：{{ idCardInfo.name }}</div>
          <div class="info_row">
            <div class="info_row_item">性&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;别：{{ idCardInfo.gender }}</div>
            <div class="info_row_item">年龄：{{ idCardInfo.age }}</div>
          </div>
          <div class="info_row">
            <div class="info_row_item">出生日期：{{ idCardInfo.birthday }}</div>
            <div class="info_row_item">民族：{{ idCardInfo.nation }}</div>
          </div>
          <div class="info_row">身份证号：{{ idCardInfo.idNumber }}</div>
          <div class="info_row">地&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;址：{{ idCardInfo.address }}</div>
        </div>
        <div>
          <el-image style="width: 100px; height: 120px" :src="'data:image/png;base64,' + idCardInfo.image" fit="cover" />
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="cancelDialog">取消</el-button>
          <el-button type="primary" @click="enterInfo"> 录入 </el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref, inject } from 'vue';
import { base64toFile } from '@/components/biz/OnlyOfficeEditor/file';
import { ElMessage } from 'element-plus';
import { useRoute } from 'vue-router';
import { uploadFileService } from '@/data/ManMachineManage/deviceManage';
import { orgPersonAdd } from '@/data/ManMachineManage/PersonnelManagementPage';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
let route = useRoute();
let uploadModule = ref(String(route.name || '').toUpperCase());
const emit = defineEmits(['refreshList']);
const dialogVisible = ref(false);
const idCardInfo = ref({});
function showDialog(info) {
  idCardInfo.value = info;
  idCardInfo.value.age = checkIdNumber(idCardInfo.value.idNumber);
  dialogVisible.value = true;
}
function cancelDialog() {
  dialogVisible.value = false;
  idCardInfo.value = {};
}
// 检查身份证号并计算年龄
const checkIdNumber = (idNumber) => {
  if (idNumber && idNumber.length === 18) {
    const birthday = idNumber.substr(6, 4) + '-' + idNumber.substr(10, 2) + '-' + idNumber.substr(12, 2);
    const age = calculateAge(birthday);
    return age;
  }
};
const calculateAge = (birthday) => {
  const birthDate = new Date(birthday);
  const today = new Date();
  let age = today.getFullYear() - birthDate.getFullYear();
  const m = today.getMonth() - birthDate.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
async function enterInfo() {
  //信息录入
  let { name, gender, age, idNumber, nation, address, image } = idCardInfo.value;
  let params = { fullName: name, sex: gender == '男' ? 'MAN' : gender == '女' ? 'FEMALE' : null, age, nation: nation, address, idNo: idNumber };
  let imageUrl = 'data:image/png;base64,' + image;
  const file = base64toFile(imageUrl, name + '.jpeg');
  let { orgId, projectId } = getCurOrgAndProjectId(2);
  const formData = new FormData();
  formData.append('file', file);
  formData.append('storageType', 2);
  formData.append('module', uploadModule.value);
  formData.append('orgId', orgId || '0000000');
  formData.append('projectId ', projectId || '0000000');

  //   'IDCARDPHOTO'

  const res = await uploadFileService(formData);
  params.photoId = res.data.id || null;
  params.inTime = Date.now();
  orgPersonAdd({ ...params, orgId, projectId }).then(() => {
    cancelDialog();
    ElMessage.success('录入成功!');
    emit('refreshList');
  });
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss">
:deep(.el-dialog__header) {
  display: flex;
}
.idCardInfo {
  display: flex;
  justify-content: space-between;
}
.info {
  &_row {
    display: flex;
    height: 30px;
    align-items: center;
    &_item {
      width: 50%;
    }
  }
}
</style>
