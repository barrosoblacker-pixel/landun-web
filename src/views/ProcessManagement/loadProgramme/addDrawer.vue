<template>
  <DrawerDialog :model-value="openModel" size="100%" destroy-on-close :show-close="false" :before-close="() => beforeClose()">
    <template #header>
      <div class="flex items-center">
        <el-button dialogRef type="primary" @click="() => beforeClose()">
          <el-icon :size="20"> <Back /> </el-icon> 退出配置
        </el-button>
        <div class="ml-10px text-[#999999]">{{ configRow.approveName ?? '' }}</div>
        <div v-if="!(actionType === 'view')" class="ml-auto">
          <el-button :disabled="loading" @click="() => handleSave('1')">保存</el-button>
          <el-button :disabled="loading" type="primary" @click="() => handleSave('0')">保存并发布</el-button>
          <!-- TODO 待删除 测试引导按钮 -->
          <!-- <el-button type="warning" @click="startGuide" class="ml-2">测试引导</el-button> -->
        </div>
      </div>
    </template>

    <div class="fd-nav-content" v-loading="loading">
      <section>
        <el-row class="dingflow-design" :gutter="20">
          <!-- 引导目标区域 -->
          <div class="set_header" ref="guideTarget">
            <div class="set_box ml-14px">
              <el-button class="h-30px" :icon="Setting" @click="() => GlobalRef.open()">{{ '全局配置' }}</el-button>
            </div>
            <div class="zoom ml-24px">
              <div class="zoom-out" :class="nowVal == 50 && 'disabled'" @click="zoomSize(1)"></div>
              <span>{{ nowVal }}%</span>
              <div class="zoom-in" :class="nowVal == 300 && 'disabled'" @click="zoomSize(2)"></div>
            </div>
          </div>
          <div class="box-scale" :style="`transform: scale(${nowVal / 100});`">
            <nodeWrap v-model:nodeConfig="nodeConfig" :readonly="actionType === 'view'" />
            <div class="end-node">
              <div class="end-node-box">流程结束</div>
            </div>
          </div>
          <div>
            <!-- 发起节点 -->
            <promoterDrawer :readonly="actionType === 'view'" />
            <!-- 审批节点 -->
            <approverDrawer :readonly="actionType === 'view'" />
            <!-- 抄送节点 -->
            <coperDrawer :readonly="actionType === 'view'" />
            <!-- 条件分支 -->
            <conditionDrawer :readonly="actionType === 'view'" />
          </div>
        </el-row>
      </section>
    </div>

    <GlobalConfigDialog ref="GlobalRef" :readonly="actionType === 'view'" />
    <errorDialog ref="errorRef" :list="tipList" @init="() => (tipList = [])" />
  </DrawerDialog>

  <!-- 自定义引导组件 -->
  <CustomGuide v-model:visible="guideVisible" :target="guideTarget" @confirm="handleGuideConfirm" />
</template>
<script setup>
import { Back, Setting } from '@element-plus/icons-vue';
import errorDialog from './components/dialog/errorDialog.vue';
import promoterDrawer from './components/drawer/promoterDrawer.vue';
import approverDrawer from './components/drawer/approverDrawer.vue';
import coperDrawer from './components/drawer/coperDrawer.vue';
import conditionDrawer from './components/drawer/conditionDrawer.vue';
import nodeWrap from './components/nodeWrap.vue';
import GlobalConfigDialog from './globalConfigDialog.vue';
import { madeUUIDidem } from '@/utils/utils';
import { examineDetail, examineSave, processManagementApprovalGuidance } from '@/data/ProcessManagement/ProcessManagementApi';
import { useGlobalAuditStore } from '@/store/globalAudit';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { ref, nextTick } from 'vue';
import { useLoading } from '@/composables/useLoading';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import CustomGuide from '@/components/biz/CustomGuide/CustomGuide.vue';
const { loading, wrapLoading } = useLoading();
const { userAccount, userIdentity } = storeToRefs(useUserStore());
const approverStore = useGlobalAuditStore();
const { updateGlobalConfig } = approverStore;
const { globalConfig } = storeToRefs(approverStore);
const openModel = ref(false);
const actionType = ref('');
const configRow = ref({});

defineProps({
  title: {
    type: String,
    default: () => '新增审批流',
  },
  action: {
    type: String,
    default: () => '',
  },
});
const emits = defineEmits(['init']);
// 全局配置ref
const GlobalRef = ref();
// 校验错误节点列表
const tipList = ref([]);
// 错误提示实例
const errorRef = ref();
// 界面缩放比例
const nowVal = ref(100);
// 初始数据
const processConfig = ref({});
// 配置节点总数据
const nodeConfig = ref({});

const init = async (row) => {
  await examineDetail(row.id).then((res) => {
    if (res?.data) {
      const detailInfo = JSON.parse(res?.data?.json ?? '');
      processConfig.value = detailInfo;
      nodeConfig.value = detailInfo;
      updateGlobalConfig(
        detailInfo?.processGlobalConfiguration ?? {
          remark: 'true',
          timeout: 24,
          reminderStatus: '1',
          repeatedReminderTime: 24,
          type: 'true',
          duplicateApprovalStrategy: '1',
        }
      );
    } else {
      const data = {
        id: 1,
        nodeConfig: {
          name: '发起人',
          error: true,
          processName: '1',
          id: madeUUIDidem(),
        },
      };
      processConfig.value = data;
      let { nodeConfig: nodes } = data;
      nodeConfig.value = nodes;
    }
  });
};

// 递归转子集对象方法
const modifyChildKey = (data) => {
  if (!data || typeof data !== 'object') return;
  // 处理子节点
  if (data.children) {
    const newChildren = data.children;
    data.children = newChildren;
    // 递归调用
    if (String(data.children.processName) === '2') {
      data.examinerNodes = { ...data.children };
      delete data.children;
      modifyChildKey(data.examinerNodes);
    } else if (String(data.children.processName) === '4') {
      data.processCcTo = { ...data.children };
      delete data.children;
      modifyChildKey(data.processCcTo);
    } else if (String(data.children.processName) === '5') {
      data.route = { ...data.children };
      modifyChildKey(data.route);
      delete data.children;
      data.route.conditionNodes?.forEach((element) => {
        modifyChildKey(element);
      });
    } else {
      modifyChildKey(data.children);
    }
  }
};

// 保存/保存发布事件
const handleSave = (type) => {
  reErr(nodeConfig.value);
  if (tipList.value.length != 0) {
    errorRef.value.open();
    return;
  }
  wrapLoading(async () => {
    let objData = JSON.parse(JSON.stringify(nodeConfig.value));
    modifyChildKey(objData);
    objData.processGlobalConfiguration = globalConfig.value;
    objData.orgId = userIdentity.value?.orgId;
    objData.type = type;
    objData.approvalManagementId = configRow.value?.id;
    await examineSave(objData).then(() => {
      beforeClose('save');
    });
  });
};

// 抽屉关闭事件
const beforeClose = (type) => {
  if ((type && type === 'save') || actionType.value === 'view') {
    nodeConfig.value = {};
    processConfig.value = {};
    emits('init');
    openModel.value = false;
    configRow.value = {};
    actionType.value = '';
  } else {
    ElMessageBox.confirm('当前内容未保存，是否确认退出？', { type: 'info' }).then(() => {
      nodeConfig.value = {};
      processConfig.value = {};
      emits('init');
      openModel.value = false;
      configRow.value = {};
      actionType.value = '';
    });
  }
};

const reErr = (nodeConfig) => {
  if (nodeConfig) {
    let { processName, error, name, conditionNodes, children } = nodeConfig;
    if (['1', '2', '4'].includes(processName)) {
      if (error) {
        tipList.value.push({
          name: name,
          processName,
        });
      }
    } else if (processName === '5') {
      for (let i = 0; i < conditionNodes.length; i++) {
        if (conditionNodes[i].error) {
          tipList.value.push({ name: conditionNodes[i].name, processName: conditionNodes[i].processName });
        }
        if (conditionNodes[i].children) reErr(conditionNodes[i].children);
      }
    }
    if (children) reErr(children);
  } else {
    nodeConfig = null;
  }
};

const zoomSize = (type) => {
  if (type == 1) {
    if (nowVal.value == 50) {
      return;
    }
    nowVal.value -= 10;
  } else {
    if (nowVal.value == 300) {
      return;
    }
    nowVal.value += 10;
  }
};

// 引导相关状态
const guideVisible = ref(false);
const guideTarget = ref();
// 启动引导
const startGuide = async () => {
  // console.log('启动引导，目标元素:', guideTarget.value);
  if (!guideTarget.value) {
    console.error('目标元素未找到');
    return;
  }
  // 等待 DOM 更新
  await nextTick();
  // 启动引导
  guideVisible.value = true;
};
// 关闭引导
const closeGuide = () => {
  guideVisible.value = false;
  // console.log('引导已关闭');
};
// 处理引导确认
const handleGuideConfirm = () => {
  processManagementApprovalGuidance().then((res) => {
    if (res.code == 200) {
      // 更新 store 中的 approvalGuidance
      userAccount.value.approvalGuidance = true;
      closeGuide();
    }
  });
};
// 自动启动引导（仅在非查看模式下且用户需要引导时）
const autoStartGuide = () => {
  if (actionType.value !== 'view' && openModel.value) {
    // 延迟启动，确保DOM完全渲染
    setTimeout(() => {
      startGuide();
    }, 500);
  }
};

defineExpose({
  showDrawer: async (type, row) => {
    openModel.value = true;
    configRow.value = row;
    actionType.value = type;
    init(row);
    // 初始化完成后，自动启动引导
    if (userAccount.value?.approvalGuidance === false) {
      nextTick(() => {
        autoStartGuide();
      });
    }
  },
  startGuide,
  closeGuide,
});
</script>
<style lang="scss" scoped>
.error-modal-list {
  width: 455px;
}

.set_box {
  border-radius: 6%;
  align-items: center;
  justify-content: center;
  display: flex;
  position: fixed;
  height: 30px;
  width: 78px;
  // right: 880px;
  left: 20px;
  margin-top: 35px;
  z-index: 11;
  cursor: pointer;
}

.zoom {
  left: 110px;
}
</style>
<style scoped>
.el-radio:last-child {
  margin-right: 46px;
}

.el-dialog__header {
  margin-top: -23px;
}
</style>
