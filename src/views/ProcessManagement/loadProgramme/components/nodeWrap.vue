<template>
  <div class="node-wrap" v-if="Number(nodeConfig.processName) < 5 && Number(nodeConfig.processName) !== 3">
    <div
      class="node-wrap-box"
      :class="String(nodeConfig.processName) === '1' ? 'second-node' : '' + (isTried && nodeConfig.error ? 'active error' : '')">
      <div class="title flex items-center gap-x-3px" :style="`background: rgb(${bgColors[String(nodeConfig.processName)]});`">
        <el-icon v-if="String(nodeConfig.processName) === '1'" :size="15"><CcTo /></el-icon>
        <el-icon v-else color="#fff" :size="15"><ProcessUser /></el-icon>
        <input v-if="isInput" type="text" class="ant-input editable-title-input" @blur="blurEvent()" v-model="nodeName" />
        <span v-else class="editable-title" @click="clickEvent()">{{ nodeName }}</span>
        <i v-if="!(String(nodeConfig.processName) === '1' || disabled)" class="anticon anticon-close close" @click="delNode"></i>
      </div>
      <div class="content flex justify-between items-center" @click="setPerson">
        <div class="text">
          <!-- 发起人 -->
          <span v-if="String(nodeConfig.processName) === '1'">
            <span v-if="nodeConfig.eventType !== 'ALL_TYPES_OF_EVENTS' && !nodeConfig?.nodeUserList?.length">
              <span class="placeholder">请选择{{ defaultText(1) }}</span>
            </span>
            <template v-if="nodeConfig.eventType === 'ALL_TYPES_OF_EVENTS'">
              <el-tag :closable="false" type="primary">全部人员</el-tag>
            </template>
            <template v-else>
              <el-tag
                style="margin-right: 5px"
                v-for="i in nodeConfig.nodeUserList"
                :key="i[fieldEnum[nodeConfig.eventType]]"
                :closable="false"
                type="primary">
                <span>{{ i[fieldEnum[nodeConfig.eventType]] }}</span>
              </el-tag>
            </template>
          </span>
          <!-- 审核人 -->
          <span v-else-if="String(nodeConfig.processName) === '2'">
            <span v-if="!nodeConfig.nodeUserList?.length">
              <span class="placeholder">{{ `请选择${defaultText(2)}` }}</span>
            </span>
            <template v-else>
              <el-tag
                class="mr-5px mb-5px"
                @close="handleCoperClose(i)"
                v-for="i in nodeConfig.nodeUserList"
                :key="i.id"
                :closable="false"
                type="primary">
                {{ i.name }}
              </el-tag>
            </template>
          </span>
          <!-- 抄送人 -->
          <span v-else-if="String(nodeConfig.processName) === '4'">
            <span v-if="!nodeConfig.nodeUserList?.length" class="placeholder">{{ `请选择${defaultText(4)}` }}</span>
            <template v-else>
              <el-tag
                class="mr-5px mb-5px"
                @close="handleCoperClose(i)"
                v-for="i in nodeConfig.nodeUserList"
                :key="i.id"
                :closable="false"
                type="primary">
                {{ i.name }}
              </el-tag>
            </template>
          </span>
          <span class="placeholder" v-else>{{ `请选择${defaultText(3)}` }}</span>
        </div>
        <el-icon :size="15" color="#999"><ArrowRight /></el-icon>
      </div>
      <div class="error_tip" v-if="isTried && nodeConfig.error">
        <i class="anticon anticon-exclamation-circle"></i>
      </div>
    </div>
    <addNode :readonly="readonly" v-model:childNodeP="childNodeP" :nodeConfig="nodeConfig" />
  </div>
  <div class="branch-wrap" v-if="String(nodeConfig.processName) === '5'">
    <div class="branch-box-wrap">
      <div class="branch-box">
        <el-button class="add-branch" @click="addTerm" :disabled="readonly">添加条件</el-button>
        <div class="col-box" v-for="(item, index) in nodeConfig.conditionNodes" :key="index">
          <div class="condition-node">
            <div class="condition-node-box">
              <div class="auto-judge" :class="isTried && item.error ? 'error active' : ''">
                <div class="sort-left" v-if="index != 0 && !readonly" @click="arrTransfer(index, -1)">&lt;</div>
                <div class="title-wrapper">
                  <input v-if="isInputList[index]" type="text" class="ant-input editable-title-input" @blur="blurEvent(index)" v-model="item.name" />
                  <span v-else class="editable-title" @click="clickEvent(index)">{{ item.name }}</span>
                  <span class="priority-title" @click="setPerson(item.priorityLevel)">优先级{{ item.priorityLevel }}</span>
                  <i v-if="!readonly" class="anticon anticon-close close" @click="delTerm(index)"></i>
                </div>
                <div class="sort-right" v-if="index != nodeConfig.conditionNodes.length - 1 && !readonly" @click="arrTransfer(index)">&gt;</div>
                <div class="content" @click="setPerson(item.priorityLevel)">
                  <span v-if="item.nodeUserList.length" class="truncate">{{ $func.conditionStr(nodeConfig, index) }}</span>
                  <span class="placeholder" v-else>{{ $func.conditionStr(nodeConfig, index) }}</span>
                </div>
                <div class="error_tip" v-if="isTried && item.error">
                  <i class="anticon anticon-exclamation-circle"></i>
                </div>
              </div>
              <addNode :readonly="readonly" v-model:childNodeP="item.children" :nodeConfig="nodeConfig" />
            </div>
          </div>
          <nodeWrap v-if="item.children" v-model:nodeConfig="item.children" :readonly="readonly" />
          <template v-if="index == 0">
            <div class="top-left-cover-line"></div>
            <div class="bottom-left-cover-line"></div>
          </template>
          <template v-if="index == nodeConfig.conditionNodes.length - 1">
            <div class="top-right-cover-line"></div>
            <div class="bottom-right-cover-line"></div>
          </template>
        </div>
      </div>
      <addNode :readonly="readonly" v-model:childNodeP="childNodeP" :nodeConfig="nodeConfig" />
    </div>
  </div>
  <nodeWrap v-if="nodeConfig.children" v-model:nodeConfig="childNodeP" :readonly="readonly" />
</template>
<script setup>
import $func from '@/utils/approval';
import addNode from './addNode.vue';
import { useApprovalStore } from '@/store/approval';
import { bgColors, placeholderList } from '@/utils/approvalStatic';
import ProcessUser from '@/assets/images/processPeople.svg?component';
import CcTo from '@/assets/images/CcToIcon.svg?component';
import { madeUUIDidem } from '@/utils/utils';
import { computed, onMounted, reactive, watch, ref } from 'vue';
import { storeToRefs } from 'pinia';
import { cloneDeep } from 'lodash';
import { ArrowRight } from '@element-plus/icons-vue';

const _uid = madeUUIDidem();

const props = defineProps({
  nodeConfig: {
    type: Object,
    default: () => ({}),
  },
  applyConfig: {
    type: Object,
    default: () => {},
  },
  readonly: {
    type: Boolean,
    default: () => false,
  },
});

const disabled = computed(() => props?.readonly ?? false);

// 字段name枚举
const fieldEnum = reactive({
  SOME_PERSONNEL_TYPES_OF_EVENTS: 'name',
  ACCORDING_ROLES_TYPES_OF_EVENTS: 'name',
  ACCORDING_POSITION_TYPES_OF_EVENTS: 'postName',
  ACCORDING_DEPARTMENT_TYPES_OF_EVENTS: 'departmentName',
});

const defaultText = (type) => {
  return placeholderList[type];
};

const isInputList = ref([]);
const isInput = ref(false);

onMounted(() => {
  if (!props.nodeConfig.id) {
    emits('update:nodeConfig', {
      ...props.nodeConfig,
      id: _uid,
    });
  }
});

const emits = defineEmits(['update:applyConfig', 'update:nodeConfig']);
const store = useApprovalStore();
const { setNodeChangeId, setOpenModelType, setLaunchConfig, setApproverConfig, setCoperConfig, setConditionsConfig } = store;
const { launchConfig1, approverConfig1, coperConfig1, conditionsConfig1 } = storeToRefs(store);
const isTried = computed(() => store.isTried);
watch(launchConfig1, (flow) => {
  if (flow.flag && flow.id === _uid) {
    emits('update:nodeConfig', flow.value);
  }
});
watch(approverConfig1, (approver) => {
  if (approver.flag && approver.id === _uid) {
    emits('update:nodeConfig', approver.value);
  }
});
watch(coperConfig1, (newCopyErConfig1) => {
  if (newCopyErConfig1.flag && newCopyErConfig1.id === _uid) {
    emits('update:nodeConfig', newCopyErConfig1.value);
  }
});
watch(conditionsConfig1, (condition) => {
  if (condition.flag && condition.id === _uid) {
    emits('update:nodeConfig', condition.value);
  }
});
// 抄送人tag节点删除
const handleCoperClose = (node) => {
  const newCopy = props.nodeConfig.nodeUserList.filter((item) => item.userId !== node.userId);
  emits('update:nodeConfig', { ...props.nodeConfig, nodeUserList: newCopy });
};

// 为name创建计算属性
const nodeName = computed({
  get() {
    return props.nodeConfig.name;
  },
  set(value) {
    emits('update:nodeConfig', { ...props.nodeConfig, name: value });
  },
});

// 为children创建计算属性
const childNodeP = computed({
  get() {
    return props.nodeConfig.children;
  },
  set(value) {
    emits('update:nodeConfig', { ...props.nodeConfig, children: value });
  },
});

// title点击事件
const clickEvent = (index) => {
  if (index || index === 0) {
    isInputList.value[index] = true;
  } else {
    isInput.value = true;
  }
};
// title内容定义失焦事件
const blurEvent = (index) => {
  if (index || index === 0) {
    isInputList.value[index] = false;
    const newNodeConfig = cloneDeep(props.nodeConfig);
    newNodeConfig.conditionNodes[index].name = props.nodeConfig.conditionNodes[index].name || '条件';
    emits('update:nodeConfig', { ...newNodeConfig });
  } else {
    isInput.value = false;
    const newNodeName = props.nodeConfig.name || defaultText;
    emits('update:nodeConfig', { ...props.nodeConfig, name: newNodeName });
  }
};
const delNode = () => {
  emits('update:nodeConfig', props.nodeConfig.children);
};
const addTerm = () => {
  let len = props.nodeConfig.conditionNodes.length + 1;
  const newNodeConfig = cloneDeep(props.nodeConfig);
  newNodeConfig.conditionNodes.push({
    name: '条件' + len,
    processName: '3',
    priorityLevel: len,
    error: true,
    conditionList: [],
    nodeUserList: [],
    children: null,
  });
  // resetConditionNodesErr()
  emits('update:nodeConfig', { ...newNodeConfig });
};
const delTerm = (index) => {
  const newNodeConfig = cloneDeep(props.nodeConfig);
  newNodeConfig.conditionNodes.splice(index, 1);
  newNodeConfig.conditionNodes.map((item, index) => {
    item.priorityLevel = index + 1;
    item.name = `条件${index + 1}`;
  });
  // resetConditionNodesErr()
  emits('update:nodeConfig', { ...newNodeConfig });
  if (props.nodeConfig.conditionNodes.length == 1) {
    if (props.nodeConfig.children) {
      if (props.nodeConfig.conditionNodes[0].children) {
        reData(props.nodeConfig.conditionNodes[0].children, props.nodeConfig.children);
      } else {
        const newNodeConfig = cloneDeep(props.nodeConfig);
        newNodeConfig.conditionNodes[0].children = cloneDeep(props.nodeConfig.children);
        emits('update:nodeConfig', { ...newNodeConfig });
      }
    }
    emits('update:nodeConfig', props.nodeConfig.conditionNodes[0].children);
  }
};
const reData = (data, addData) => {
  if (!data.children) {
    const newData = cloneDeep(data);
    newData.children = cloneDeep(addData);
    emits('update:nodeConfig', { ...newData });
  } else {
    reData(data.children, addData);
  }
};

// 打开对应drawer开关
const setPerson = (priorityLevel) => {
  const { processName } = props.nodeConfig;
  setOpenModelType(String(processName));
  switch (String(processName)) {
    case '1':
      setLaunchConfig({
        value: JSON.parse(JSON.stringify(props.nodeConfig)),
        flag: false,
        id: _uid,
      });
      setNodeChangeId(props.nodeConfig.id);
      break;
    case '2':
      setApproverConfig({
        value: JSON.parse(JSON.stringify(props.nodeConfig)),
        flag: false,
        id: _uid,
      });
      setNodeChangeId(props.nodeConfig.id);
      break;
    case '4':
      setCoperConfig({
        value: JSON.parse(JSON.stringify(props.nodeConfig)),
        flag: false,
        id: _uid,
      });
      setNodeChangeId(props.nodeConfig.id);
      break;
    case '5':
      setConditionsConfig({
        value: JSON.parse(JSON.stringify(props.nodeConfig)),
        priorityLevel: priorityLevel,
        flag: false,
        id: _uid,
      });
      setNodeChangeId(props.nodeConfig.conditionNodes[priorityLevel - 1].id);
      break;
  }
};
const arrTransfer = (index, type = 1) => {
  const newNodeConfig = cloneDeep(props.nodeConfig);
  //向左-1,向右1
  newNodeConfig.conditionNodes[index] = newNodeConfig.conditionNodes.splice(index + type, 1, props.nodeConfig.conditionNodes[index])[0];
  props.nodeConfig.conditionNodes.map((item, index) => {
    item.priorityLevel = index + 1;
  });
  // resetConditionNodesErr()
  emits('update:nodeConfig', props.nodeConfig);
};
</script>
<style lang="scss" scoped>
.error_tip {
  position: absolute;
  top: 0px;
  right: 0px;
  transform: translate(150%, 0px);
  font-size: 24px;
}

.promoter_person .el-dialog__body {
  padding: 10px 20px 14px 20px;
}

.selected_list {
  margin-bottom: 20px;
  line-height: 30px;
}

.selected_list span {
  margin-right: 10px;
  padding: 3px 6px 3px 9px;
  line-height: 12px;
  white-space: nowrap;
  border-radius: 2px;
  border: 1px solid rgba(220, 220, 220, 1);
}

.selected_list img {
  margin-left: 5px;
  width: 7px;
  height: 7px;
  cursor: pointer;
}

.dingflow-design .auto-judge {
  min-height: 0;
}

.dingflow-design .auto-judge .content {
  padding: 10px !important;
}

.editable-title-input {
  color: #333;
}
</style>
