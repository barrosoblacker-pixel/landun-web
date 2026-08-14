<template>
  <div class="personnel-input-actions flex items-center gap-2">
    <el-button class="batch-btn" type="primary" :loading="startLoading" plain @click="startEnter"
      >{{ startLoading ? '录入中...' : '读卡器录入' }}
    </el-button>
    <el-button class="batch-btn" type="primary" :disabled="!startLoading" plain @click="endEnter">录入结束 </el-button>
  </div>
</template>
<script setup>
import { onUnmounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
const nationalityMap = {
  '01': '汉族',
  '02': '满族',
  '03': '回族',
  '04': '蒙古族',
  '05': '藏族',
  '06': '苗族',
  '07': '彝族',
  '08': '壮族',
  '09': '布依族',
  10: '朝鲜族',
  11: '土家族',
  12: '哈尼族',
  13: '傣族',
  14: '白族',
  15: '哈萨克族',
  16: '傈僳族',
  17: '傣族',
  18: '塔吉克族',
  19: '怒族',
  20: '保安族',
  21: '俄罗斯族',
  22: '布朗族',
  23: '毛南族',
  24: '羌族',
  25: '达斡尔族',
  26: '普米族',
  27: '基诺族',
  28: '德昂族',
  29: '撒拉族',
  30: '布依族',
  31: '乌孜别克族',
  32: '俄罗斯族',
  33: '塔塔尔族',
  34: '独龙族',
  35: '鄂伦春族',
  36: '赫哲族',
  37: '门巴族',
  38: '珞巴族',
  39: '塔吉克族',
  40: '鄂温克族',
  41: '傈僳族',
  42: '布朗族',
  43: '撒拉族',
  44: '毛南族',
  45: '锡伯族',
  46: '阿昌族',
  47: '普米族',
  48: '基诺族',
  49: '德昂族',
  50: '京族',
  51: '塔塔尔族',
  52: '独龙族',
  53: '鄂伦春族',
  54: '赫哲族',
  55: '门巴族',
  56: '珞巴族',
};

const emit = defineEmits(['enterSuccess']);
const startLoading = ref(false); //开始录入-loading
function startEnter() {
  //开始录入
  conWS();
  startLoading.value = true;
}
function endEnter() {
  //结束录入
  startLoading.value = false;
  ElMessage.success('连接断开，录入已结束...');
  disconWS();
}

function hex2a(hex) {
  let str_list = '';
  for (let i = 0; i < hex.length && hex.substr(i, 2) !== '00'; i += 2) {
    const a = hex.charCodeAt(i);
    const b = hex.charCodeAt(i + 1);
    const c = b * 256 + a;
    str_list += String.fromCharCode(c);
  }

  return str_list.toString();
}

let ws = null;
function setDocumentInfo(szparam) {
  let nationNum = hex2a(window.atob(szparam.CardInfo.Nation));
  let info = {
    SN: szparam.CardInfo.SN,
    name: hex2a(window.atob(szparam.CardInfo.Name)).trim(),
    idNumber: hex2a(window.atob(szparam.CardInfo.No)),
    gender: hex2a(window.atob(szparam.CardInfo.Sex)) == 1 ? '男' : '女',
    birthday: createBirthday(hex2a(window.atob(szparam.CardInfo.Birthday))),
    nation: nationalityMap[nationNum] ? nationalityMap[nationNum] : '未知种族',
    address: hex2a(window.atob(szparam.CardInfo.Address)),
    image: szparam.BmpInfo, //base64
  };
  emit('enterSuccess', info);
}
function createBirthday(Birthday) {
  let res = parseDateString(Birthday, '.', true).split('.');
  return res[0] + '-' + res[1] + '-' + res[2];
}
let timer = null;
function conWS() {
  const webUrl = 'ws://' + '127.0.0.1:30004' + '/ws';
  ws = new WebSocket(webUrl);
  ws.onopen = function () {
    // let szhelp = 'websocket连接成功，开始读取身份证...'
    timer = setTimeout(() => {
      ElMessage.success('连接成功，开始读卡...');
    }, 500);
  };
  ws.onclose = function () {
    disconWS();
    startLoading.value = false;
    //  ElMessage.error('读卡程序未打开...')
  };
  ws.onmessage = function (messageEvent) {
    const jsonobject = JSON.parse(messageEvent.data);
    if (jsonobject.Ret == 0) {
      if (jsonobject.Cmd == 10001) {
        const szparam = JSON.parse(window.atob(jsonobject.UserParam));
        setDocumentInfo(szparam);
      } else if (jsonobject.Cmd == 30401) {
        const szparam = JSON.parse(window.atob(jsonobject.UserParam));
        console.log('websocket 协议 读取A卡SN成功：' + szparam.SN);
      } else if (jsonobject.Cmd == 20401) {
        const szparam = JSON.parse(window.atob(jsonobject.UserParam));
        console.log('websocket 协议 读取身份证卡片SN成功：' + szparam.SN);
      } else if (jsonobject.Cmd == 20511) {
        const szparam = JSON.parse(window.atob(jsonobject.UserParam));
        console.log('websocket 协议 读卡器唯一号：' + szparam.SN);
      } else if (jsonobject.Cmd == 1000) {
        const szparam = JSON.parse(window.atob(jsonobject.UserParam));
        if (szparam.State == 0) {
          ElMessage.warning('读卡器已被拔出,请插入读卡器后开始！');
          startLoading.value = false;
          disconWS();
        } else {
          console.log('读卡器已插入');
        }
      }
    } else {
      console.log('websocket 协议调用失败，原因：' + jsonobject.ErrInfo);
    }
  };
}

function disconWS() {
  if (ws) {
    ws.close();
    ElMessage.warning('websocket已断开!');
    console.log('websocket已断开');
    if (timer) {
      clearTimeout(timer);
    }
  }
}

onUnmounted(() => {
  disconWS();
});
function parseDateString(str, deco, zero) {
  let year = str.substr(0, 4);
  let month = str.substr(4, 2);
  let date = str.substr(6);
  if (zero) {
    month = month.substr(0, 1) === '0' ? month.substr(1) : month;
    date = date.substr(0, 1) === '0' ? date.substr(1) : date;
  }
  return `${year}${deco}${month}${deco}${date}`;
}
defineExpose({
  disconWS,
});
</script>
<style lang="scss" scoped>
.personnel-input-actions {
  :deep(.el-button) {
    margin-left: 0 !important;
  }
}
</style>
