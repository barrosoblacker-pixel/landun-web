<template>
  <div class="download-page">
    <!-- 微信环境：显示链接供用户手动操作 -->
    <div v-if="isWechatBrowser()" class="downloadBox">
      <h2>请转到浏览器打开</h2>
    </div>

    <!-- 非浏览器环境：自动下载（页面加载即触发） -->
    <div v-else style="display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 10px">
      <div style="display: flex; flex-direction: column; justify-content: center; align-items: center">
        <img src="../../assets/images/logo_40.png" mode="scaleToFill" />
        <div>{{ fileName }}</div>
      </div>
      <el-button type="primary" @click="triggerDownload">立即下载</el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import { appVersionGetLast } from '@/data/OperationManage/dataManage';
import { defile } from '@/utils/jsencrypt';
// import useClipboard from 'vue-clipboard3';
// const { toClipboard } = useClipboard();
// 配置你的文件下载地址
const fileUrl = ref('');
// 复制链接函数（用于微信环境）
// const copyLink = async () => {
//   toClipboard(fileUrl.value);
//   alert('链接已复制！请在浏览器中打开');
// };
function isWechatBrowser() {
  const ua = navigator.userAgent.toLowerCase();
  return /micromessenger/.test(ua);
}
let fileName = ref('');
// 自动下载函数（仅非微信环境调用）
const triggerDownload = () => {
  const a = document.createElement('a');
  a.href = fileUrl.value;
  a.download = fileName.value; // 建议指定文件名
  // 不要设置 target="_blank"
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
};
function getAppPath() {
  appVersionGetLast('bluefield-app-andorid').then((res) => {
    let obj = res.data || {};
    if ((obj?.fileList || [])?.length > 0) {
      fileUrl.value = defile(obj?.fileList[0]?.filePath || '');
      fileName.value = obj?.fileList[0]?.fileName;
    }
  });
}
// 页面加载时判断环境并执行对应逻辑
onMounted(() => {
  getAppPath();
});
</script>

<style scoped>
.download-page {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  gap: 15px;
  align-items: center;
  padding-top: 100px;
  /* justify-content: center; */
}
.downloadBox {
  display: flex;
  flex-direction: column;
  gap: 15px;
  align-items: center;
}
.link-input {
  width: 70%;
  padding: 10px;
  font-size: 14px;
  border: 1px solid #ccc;
  border-radius: 4px;
  margin-right: 10px;
}
.copy-btn {
  padding: 10px 16px;
  background-color: #07c160; /* 微信绿 */
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
.copy-btn:hover {
  opacity: 0.9;
}
.tip {
  margin-top: 15px;
  /* color: #f5f5f5; */
  font-size: 14px;
}
</style>
