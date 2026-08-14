<template>
  <div class="">
    <!-- 账号-dialog -->
    <DefaultDialog title="查看账号" v-model="dialogVisible" destroy-on-close append-to-body width="450px" @close="dialogClosed">
      <el-form ref="formRef" label-position="left">
        <el-row :gutter="20">
          <el-col :span="24" v-if="!showIdNumber">
            <el-form-item label="验证码" prop="accountStr">
              <el-input @input="codeInput" maxlength="6" v-model="code" placeholder="请输入账号">
                <template #suffix>
                  <div style="color: #2692ff">（{{ countdown + 's' }}）<span v-if="!isCounting" @click="sendCode">重新发送</span></div>
                </template>
              </el-input>
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="showIdNumber">
            <div style="font-size: 16px">身份证号：{{ curIdNumber || '-' }}</div>
          </el-col>
        </el-row>
      </el-form>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { debounceFn } from '../../AccountManage/tool';
import { sendIdentityCodeService, checkIdNumberCodeService } from '@/data/accountManage/accountManage';
import { ElMessage } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const dialogVisible = ref(false);
const formRef = ref();
const countdown = ref(60);
const curIdNumber = ref('');
const showIdNumber = ref(false);
// const emit = defineEmits(['refreshData']);
const code = ref('');
let countdownInterval = null; // 用于存储定时器ID
const isCounting = ref(false);
/**
 * 开始验证码倒计时
 * @param seconds 倒计时秒数
 * @param onTick 每次倒计时时触发的回调函数（例如更新按钮文本）
 * @param onComplete 倒计时结束时触发的回调函数
 */
function startCountdown(seconds, onTick, onComplete) {
  let remainingTime = seconds;

  // 清除之前的定时器（如果存在）
  if (countdownInterval !== null) {
    clearInterval(countdownInterval);
  }

  // 更新倒计时
  const tick = () => {
    onTick(remainingTime); // 触发回调更新界面
    remainingTime--;

    // 倒计时结束
    if (remainingTime < 0) {
      clearInterval(countdownInterval);
      countdownInterval = null;
      onComplete(); // 触发完成回调
    }
  };

  // 立即执行一次 tick，然后每秒执行一次
  tick();
  countdownInterval = setInterval(tick, 1000);
}
const sendCode = () => {
  sendIdentityCodeService().then(() => {
    isCounting.value = true;
    ElMessage.success('验证码发送成功!');
    // 开始倒计时 60 秒
    startCountdown(
      60, // 倒计时秒数
      (remainingTime) => {
        countdown.value = remainingTime; // 更新倒计时显示
      },
      () => {
        isCounting.value = false; // 倒计时结束，恢复按钮状态
      }
    );
  });
};
// 验证码输入
const codeInput = debounceFn(checkCode, 800);
// 验证码校验
function checkCode() {
  // 满足六位开启校验
  if (code.value.length == 6) {
    checkIdNumberCodeService({ code: code.value }).then((res) => {
      if (res.data.enableFlag) {
        curIdNumber.value = res.data.idNumber;
        showIdNumber.value = true;
        ElMessage.success('验证成功!');
      } else {
        ElMessage.success('验证码不正确!');
      }
    });
  }
}
function showDialog() {
  dialogVisible.value = true;
  // 检查是否在时效内
  checkIdNumberCodeService().then((res) => {
    if (res.data.enableFlag) {
      // 在有时效内
      curIdNumber.value = res.data.idNumber;
      showIdNumber.value = true;
    } else {
      sendCode();
    }
  });
}
// 弹窗关闭
function dialogClosed() {
  isCounting.value = false;
  code.value = '';
  curIdNumber.value = '';
  dialogVisible.value = false;
  if (countdownInterval) {
    clearInterval(countdownInterval);
    countdownInterval = null;
  }
}
defineExpose({
  showDialog,
});
</script>
<style scoped></style>
