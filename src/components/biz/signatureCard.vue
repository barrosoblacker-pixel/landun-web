<template>
  <div>
    <!-- 签名卡片 -->
    <div class="signatureCard">
      <div class="signture" v-if="defaultSign.url">
        <img :style="{ height, width: '100%' }" :src="defaultSign.url" alt="" />
      </div>
      <div class="signture" v-else>
        <EleName ref="eleNameRef" width="100%" :height="height" :is-show-clear-btn="false" />
      </div>
      <div class="footerBtn">
        <div class="leftBtn">
          <el-button @click="selectAutograph" type="primary" link> 选择签名 </el-button>
        </div>
        <div class="rightBtn">
          <el-button link type="primary" @click="changeSignModel">{{ defaultSign.url ? '重新签' : '清屏' }}</el-button>
          <el-button v-if="!defaultSign.url" link type="primary" @click="cancelSignature">撤销</el-button>
        </div>
      </div>
    </div>
    <autographList ref="autographListRef" @changeAutographs="changeAutographs" />
  </div>
</template>
<script setup>
import { ref } from 'vue';
import EleName from '@/components/biz/EleName/EleNamePage.vue';
import { listUserSignature } from '@/data/userSignture';
import { defile } from '@/utils/jsencrypt';
import { base64toFile } from '@/components/biz/OnlyOfficeEditor/file';
import { uploadFileService } from '@/data/ManMachineManage/deviceManage';
import { useUserStore } from '@/store/userStore';
import autographList from '@/views/Home/components/autographList.vue';
/**
 * 使用方法
 * 1，引入父组件，父组件初始化完成调用initDefaultUrl方法初始化签名版
 *    默认为当前默认签名，点击重新签，则签名版变为可签字状态
 * 2，提交时调用createSignUrl方法,返回当前签名文件对象
 */
const props = defineProps({
  orgId: {
    type: String,
    default: null,
  },
  projectId: {
    type: String,
    default: null,
  },
  height: {
    type: String,
    default: '260px',
  },
});
const eleNameRef = ref(null);
const autographListRef = ref(null);
const defaultSign = ref({});
function selectAutograph() {
  //选择签名
  autographListRef.value.showDialog('select');
}
function changeAutographs(urlObj) {
  //更新签名
  defaultSign.value = urlObj;
}
function initDefaultUrl() {
  let { userAccount } = useUserStore();
  if (userAccount?.id) {
    listUserSignature({ userId: userAccount?.id }).then((res) => {
      if (res?.data?.data.rows) {
        let res2 = res?.data?.data.rows.filter((item) => item.isDefault);
        defaultSign.value = res2[0]?.signatureUrl
          ? { ...res2[0], url: defile(res2[0].signatureUrl), signatureUrl: res2[0].signatureUrl, filePath: res2[0].signatureUrl }
          : {};
        if (!defaultSign.value.url) {
          eleNameRef.value?.resize();
        }
      }
    });
  }
}
function changeSignModel() {
  if (defaultSign.value.url) {
    defaultSign.value = {};
  } else {
    eleNameRef.value.clearSign();
  }
}
function cancelSignature() {
  eleNameRef.value.unDoSign();
}
async function createSignUrl() {
  let imgObj = null;
  if (!defaultSign.value.url) {
    let signature = await eleNameRef.value.saveUploadSign();
    if (signature) {
      const file = base64toFile(signature, '签名.png');
      const formData = new FormData();
      formData.append('file', file);
      formData.append('storageType', 2);
      // 签名模块module
      formData.append('module', 'SIGN_MODULE');
      formData.append('orgId', props.orgId || '0000000');
      formData.append('projectId ', props.projectId || '0000000');
      const res = await uploadFileService(formData);
      imgObj = res?.data ? { signatureId: res.data.id, ...res.data } : null;
    }
  } else {
    // let signature = defaultSign.value.signatureUrl
    imgObj = defaultSign.value;
  }
  return imgObj;
}
defineExpose({
  initDefaultUrl,
  createSignUrl,
});
</script>
<style scoped lang="scss">
.signatureCard {
  position: relative;
  .footerBtn {
    width: 100%;
    display: flex;
    justify-content: space-between;
    .rightBtn {
      display: flex;
      justify-content: end;
    }
  }
}
.signture {
  background-color: #fff;
  border: 1px solid #dcdfe6;
}
</style>
