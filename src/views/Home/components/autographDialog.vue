<template>
  <div class="autographDialog">
    <!-- 签名 -->
    <DefaultDialog destroy-on-close @closed="closedDialog" @opened="openedDialog" v-model="dialogVisible" title="个人签名" width="420">
      <div class="autographDialog_content">
        <div class="signBox">
          <EleName ref="eleNameRef" width="520px" height="280px" :is-show-clear-btn="false" />
        </div>
        <div class="clearBtn">
          <div class="btnGroup">
            <el-button @click="cancelSignature" type="primary" link> 撤销 </el-button>
            <el-button @click="resetCanvas" type="primary" link> 清屏 </el-button>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="loading" @click="saveSignature()">保存</el-button>
      </template>
    </DefaultDialog>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { base64toFile } from '@/components/biz/OnlyOfficeEditor/file';
import { uploadFileService } from '@/data/ManMachineManage/deviceManage';
import { useUserStore } from '@/store/userStore';
import EleName from '@/components/biz/EleName/EleNamePage.vue';
import { addUserSignature } from '@/data/userSignture';
import { useRoute } from 'vue-router';
import { useLoading } from '@/composables/useLoading.js';
const { loading, wrapLoading } = useLoading();
let route = useRoute();
const eleNameRef = ref(null);
const dialogVisible = ref(false);
function showDialog() {
  dialogVisible.value = true;
}
let uploadModule = ref(String(route.name || '').toUpperCase());
function saveSignature() {
  wrapLoading(async () => {
    const res = await eleNameRef.value.saveUploadSign();
    let { userAccount } = useUserStore();
    let name = userAccount?.accountName ? userAccount?.accountName : '签名';
    const file = base64toFile(res, name + '.png');
    const formData = new FormData();
    formData.append('file', file);
    formData.append('storageType', 2);
    formData.append('module', uploadModule.value);
    formData.append('orgId', '0000000');
    formData.append('projectId ', '0000000');
    const res2 = await uploadFileService(formData);
    let params = { signatureUrl: res2.data.filePath, signatureUrlId: res2.data.id, files: [res2.data.id] };
    await addUserSignature(params).then(() => {
      ElMessage.success('签名新增成功');
      dialogVisible.value = false;
    });
  });
}

function resetCanvas() {
  if (eleNameRef.value) {
    eleNameRef.value.clearSign();
  }
}
function cancelSignature() {
  if (eleNameRef.value) {
    eleNameRef.value.unDoSign();
  }
}
function openedDialog() {
  eleNameRef.value.resize();
}
function closedDialog() {
  resetCanvas();
}
defineExpose({
  showDialog,
});
</script>

<style scoped lang="scss">
.autographDialog {
  &_content {
    // height: 30vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    .signBox {
      border: 1px solid #dcdfe6;
      border-radius: 6px;
      overflow: hidden;
    }
  }
  .clearBtn {
    display: flex;
    justify-content: end;
    width: 520px;
    .btnGroup {
      display: flex;
      gap: 10px;
    }
  }
}
</style>
