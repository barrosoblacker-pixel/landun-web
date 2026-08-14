<template>
  <div class="identityDialog">
    <!-- 身份-dialog -->
    <DefaultDialog :title="dialogTitle" v-model="dialogVisible" destroy-on-close append-to-body width="38vw" @close="dialogClosed">
      <el-scrollbar height="60vh" v-if="identityList[0]">
        <div class="identityList" style="display: flex; flex-direction: column; gap: 15px">
          <div
            v-for="(item, index) in identityList"
            :key="index"
            class="identityList_card"
            style="display: flex; align-items: center; background-color: #f9fafb; border-radius: 6px; padding: 14px">
            <div style="width: 40px" class="left"><el-checkbox v-model="item.checked"></el-checkbox></div>
            <div class="right" style="display: flex; flex-wrap: wrap">
              <div class="right_item" style="width: 50%; display: flex; align-items: center; margin-bottom: 5px">
                <div class="label">进/出场状态：</div>
                <div class="value" :style="{ color: STATUS_COLOR[item.status ?? ''], flex: 1 }">{{ IdentityStatus[item.status ?? ''] ?? '-' }}</div>
              </div>
              <div class="right_item" style="width: 50%; display: flex; align-items: center; margin-bottom: 5px">
                <div class="label">项目名称：</div>
                <div class="value" style="flex: 1">{{ item.projectName || '-' }}</div>
              </div>
              <div class="right_item" style="width: 50%; display: flex; align-items: center; margin-bottom: 5px">
                <div class="label">标&nbsp;&nbsp;段&nbsp;&nbsp;号：</div>
                <div class="value" style="flex: 1">{{ item.sectionName || '-' }}</div>
              </div>
              <div class="right_item" style="width: 50%; display: flex; align-items: center; align-items: center; margin-bottom: 5px">
                <div class="label">单位名称：</div>
                <div class="value" style="flex: 1">{{ item.companyName || '-' }}</div>
              </div>
              <div class="right_item" style="width: 50%; display: flex; align-items: center; margin-bottom: 5px">
                <div class="label">作业工种：</div>
                <div class="value" style="flex: 1">{{ item.occupationName || '-' }}</div>
              </div>
              <div class="right_item" style="width: 50%; display: flex; align-items: center; margin-bottom: 5px">
                <div class="label">施工队伍：</div>
                <div class="value" style="flex: 1">{{ item.constructionName || '-' }}</div>
              </div>
              <div class="right_item" style="width: 50%; display: flex; align-items: center; margin-bottom: 5px">
                <div class="label">施工班组：</div>
                <div class="value" style="flex: 1">{{ item.teamName || '-' }}</div>
              </div>
            </div>
          </div>
        </div>
      </el-scrollbar>

      <div v-else>
        <el-empty :description="`该账号下暂无${dialogTitle == '身份停用' ? '可用' : '停用'}身份`" />
      </div>
      <template #footer v-if="identityList.length">
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm">{{ submitText }}</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { STATUS_COLOR } from '../OperativesEmus';
import { getIdentityByAccountService, updateIdentityStatus } from '@/data/accountManage/accountManage';
import { IdentityStatus } from '@/views/SystemByCenter/enums';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ElMessage } from 'element-plus';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const dialogTitle = ref();
const identityList = ref([]);
const emit = defineEmits(['refreshData']);
const submitText = ref();
let enableFlag = false;
function showDialog(type, id) {
  enableFlag = type == 0 ? true : false;
  if (type === 0) {
    dialogTitle.value = '身份停用';
    submitText.value = '确认停用';
  } else {
    dialogTitle.value = '身份启用';
    submitText.value = '确认启用';
  }
  getIdentityListByAccount(id, enableFlag);
  dialogVisible.value = true;
}
// 获取账号下身份
function getIdentityListByAccount(id, enableFlag) {
  getIdentityByAccountService({ accountId: id, enableFlag }).then((res) => {
    identityList.value = res?.data?.identityCards || [];
  });
}
// 弹窗关闭
function dialogClosed() {
  identityList.value = [];
  dialogVisible.value = false;
}
function submitForm() {
  //提交
  let ids = identityList.value.filter((item) => item.checked).map((item) => item.id);
  if (!ids.length) {
    ElMessage.warning('请选择一条数据!');
    return;
  }
  submitLoading.value = true;
  let status = enableFlag ? 'DISABLED' : 'ACTIVE';
  updateIdentityStatus({ ids, status })
    .then(() => {
      emit('refreshData');
      dialogVisible.value = false;
      ElMessage.success('操作成功!');
    })
    .finally(() => {
      submitLoading.value = false;
    });
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss">
.identityDialog {
  .right_item {
    width: 50%;
    display: flex !important;
  }
  .identityList {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }
}
</style>
