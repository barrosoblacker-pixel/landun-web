<template>
  <div class="">
    <!-- 领导/应急小组 -->
    <DefaultDialog :title="dialogTitle" v-model="dialogVisible" destroy-on-close height="40vh" append-to-body width="500px" @close="dialogClosed">
      <el-scrollbar max-height="35vh" ref="scrollbarRef">
        <div class="dialogContent" v-if="configList.length">
          <div class="dialogContent_row" v-for="(item, index) in configList" :key="index">
            <div class="dialogContent_row_left">
              <el-input size="large" maxlength="50" show-word-limit style="width: 100%" v-model="item.groupName" placeholder="请输入" />
            </div>
            <div class="dialogContent_row_right">
              <el-button @click="delConfig(index)" :disabled="item.id && item.canDelete == 0" type="danger" link>
                <el-icon :size="20" :class="['custom-delete-icon', { 'is-disabled': item.id && item.canDelete == 0 }]">
                  <Delete />
                </el-icon>
              </el-button>
            </div>
          </div>
        </div>
        <div class="dialogContent" v-else>
          <el-empty description="暂无配置" />
        </div>
      </el-scrollbar>
      <div class="footer" @click="addConfig()">
        <div class="btn">
          <el-icon color="#0d81eb"><Plus /></el-icon>新增
        </div>
      </div>
      <template #footer v-if="configList.length">
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref, inject, nextTick } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Delete, Plus } from '@element-plus/icons-vue';
import { getEmergencyTeamService, editEmergencyTeamService, editLeaderTeamService, getLeaderTeamService } from '@/data/responsibilitySystem/index';
import { storeToRefs } from 'pinia';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useSectionStore } from '@/store/sectionStore';
const { orgList } = storeToRefs(useSectionStore());
const dialogVisible = ref(false);
const submitLoading = ref(false);
const emit = defineEmits(['refreshData']);
const dialogTitle = ref('');
const configList = ref([]);
const titleMap = {
  leader: '领导小组配置',
  emergency: '应急岗位配置', // 原 应急小组配置
};
const dialogType = ref('');
function showDialog(row, type) {
  dialogType.value = type;
  dialogTitle.value = titleMap[type];
  dialogVisible.value = true;
  if (dialogType.value == 'leader') {
    getLeaderConfig();
  } else {
    getEmergencyConfig();
  }
}
// 获取领导小组配置
function getLeaderConfig() {
  let { orgId, projectId } = getCurOrgAndProjectId(2);
  getLeaderTeamService({ orgId, projectId }).then((res) => {
    configList.value = res.data || [];
  });
}
// 获取应急小组配置
function getEmergencyConfig() {
  let orgIds = orgList.value.map((item) => item.id);
  let { orgId, projectId } = getCurOrgAndProjectId(2);
  getEmergencyTeamService({ orgIds, orgId, projectId }).then((res) => {
    configList.value = res.data || [];
  });
}
// 弹窗关闭
function dialogClosed() {
  configList.value = [];
  dialogVisible.value = false;
}
function addConfig() {
  //新增配置
  configList.value.push({
    groupName: '',
  });
  nextTick(() => {
    scrollToBottom();
  });
}
const scrollbarRef = ref(null);
function scrollToBottom() {
  const wrap = scrollbarRef.value?.wrapRef;
  if (!wrap) return;
  wrap.scrollTop = wrap.scrollHeight;
}
// 删除
function delConfig(index) {
  ElMessageBox.confirm('确定要删除该配置吗?', '提示', { type: 'warning' }).then(async () => {
    ElMessage.success('操作成功!');
    configList.value.splice(index, 1);
  });
}
function validateTableData() {
  const emptyContentIndices = configList.value
    .map((item, index) => (item.groupName == null || item.groupName.trim() === '' ? index + 1 : -1))
    .filter((index) => index !== -1);
  return emptyContentIndices;
}
const validatePassContent = () => {
  //验收内容校验
  if (configList.value.length < 1) {
    ElMessage.error('配置不能为空');
    return false;
  } else if (validateTableData().length > 0) {
    let indexStr = String(validateTableData());
    ElMessage.error(`第${indexStr}条配置名称不能为空!`);
    return false;
  }
  return true;
};
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
function submitForm() {
  if (validatePassContent()) {
    let { orgId, projectId } = getCurOrgAndProjectId(2);
    let params = configList.value.map((item) => {
      return { ...item, orgId: item.orgId || orgId, projectId: item.projectId || projectId };
    });
    submitLoading.value = true;
    if (dialogType.value == 'leader') {
      // 领导小组
      editLeaderTeamService(params)
        .then(() => {
          ElMessage.success('操作成功!');
          dialogVisible.value = false;
          emit('refreshData');
        })
        .finally(() => {
          submitLoading.value = false;
        });
    } else {
      editEmergencyTeamService(params)
        .then(() => {
          ElMessage.success('操作成功!');
          dialogVisible.value = false;
          emit('refreshData');
        })
        .finally(() => {
          submitLoading.value = false;
        });
    }
  }
  //提交
}

defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss">
.custom-delete-icon {
  color: #ff4c4c;
  width: 20px;
  height: 20px;
  transition: all 0.3s ease;
  cursor: pointer;
}

.custom-delete-icon.is-disabled {
  color: #fababa; /* 禁用时的颜色 */
  cursor: not-allowed;
  pointer-events: none; /* 禁止点击 */
}
.dialogContent {
  min-height: 33vh;
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-bottom: 10px;
  &_row {
    display: flex;
    align-items: center;
    &_left {
      flex: 1;
    }
    &_right {
      width: 15%;
      display: flex;
      justify-content: center;
      cursor: pointer;
    }
  }
}
.footer {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  border: 2px dashed #3a98ef;
  border-radius: 4px;
  cursor: pointer;
  .btn {
    display: flex;
    align-items: center;
    gap: 5px;
    color: #3a98ef;
  }
}
</style>
