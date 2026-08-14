<script setup>
import { useLoading } from '@/composables/useLoading';
import { questionBankQueryActivityList } from '@/data/onlineLearningApi/eventManagementApi';
import { ref, onMounted, watch } from 'vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
import { useSectionStore } from '@/store/sectionStore';
const { projectId, sectionId } = storeToRefs(useSectionStore());

const { loading, wrapLoading } = useLoading();

const props = defineProps({
  checkData: {
    type: Array,
    default: () => [],
  },
  readonly: {
    type: Boolean,
    default: false,
  },
  activityPage: {
    type: String,
    default: '',
  },
});
const emits = defineEmits(['update']);

// 初始化选择数据
const initSelected = () => {
  // 遍历 dataOne 的第一级数组
  questionBankTree.value.forEach((item) => {
    // 初始化 checkedNodes 字段为数组
    if (!item.checkedNodes) {
      item.checkedNodes = [];
      item.checkedKeys = [];
      item.checkAll = false;
    }

    // 遍历 dataTwo 查找匹配项
    props.checkData.forEach((item2) => {
      // 如果 dataOne 的 id 或其子节点的 id 匹配 dataTwo 的 bankId
      const matched = findMatch(item, item2.bankId);
      if (matched) {
        // 提取需要的字段并添加到 checkedNodes 数组
        item.checkedNodes.push({
          type: matched.storeType,
          bankId: item2.bankId,
          projectId: projectId.value ?? userIdentity.value?.projectId,
          orgId: sectionId.value ?? userIdentity.value?.orgId,
        });
        item.checkedKeys.push(item2.bankId);
      }
    });
    // 确保勾选回显
    mineRefList.value[item.id]?.setCheckedKeys(item.checkedKeys);
  });
};
// 递归查找匹配的节点
const findMatch = (node, bankId) => {
  if (node.id === bankId) {
    return node;
  }
  if (node.children && node.children.length > 0) {
    for (const child of node.children) {
      const matched = findMatch(child, bankId);
      if (matched) {
        return matched;
      }
    }
  }
  return null;
};

// 全选事件
const handleAll = (_val, questionBank) => {
  if (_val) {
    // 获取所有可选择子节点 拍平树结构 仅获取最后一级（无 children 的）
    const allNodes = questionBank.children.map((item) => (item.children?.length ? (item.children ?? []) : [{ ...item }])).flat() ?? [];
    // 生成选中的数据
    const nodes = allNodes.map((item) => {
      return {
        type: item.storeType,
        bankId: item.id,
        projectId: userIdentity.value?.projectId ?? projectId.value,
        orgId: userIdentity.value?.orgId ?? sectionId.value,
      };
    });
    questionBank.checkedNodes = nodes;
    questionBank.checkedKeys = nodes.map((item) => item.bankId);
  } else {
    // 全部置空
    questionBank.checkedNodes = [];
    questionBank.checkedKeys = [];
    mineRefList.value[questionBank.id]?.setCheckedNodes([]);
  }

  hanleUpdate();
};
// 树ref集合
const mineRefList = ref({});
const getMineRef = (el, questionBank) => {
  if (el) {
    mineRefList.value[questionBank.id] = el;
  }
};

// 选中事件
const checkedKeysChange = (_val, data, questionBank) => {
  // 获取当前树选中的节点
  const nodes = data.checkedNodes
    .filter((item) => !item.children?.length)
    .map((item) => {
      return {
        type: item.storeType,
        bankId: item.id,
        projectId: userIdentity.value?.projectId ?? projectId.value,
        orgId: userIdentity.value?.orgId ?? sectionId.value,
      };
    });
  // 节点 赋值
  questionBank.checkedNodes = nodes;
  questionBank.checkedKeys = nodes.map((item) => item.bankId);
  questionBank.checkAll = false;
  // console.log('checkedKeysChange nodes ===>', nodes);

  hanleUpdate();
  // console.log('checkedKeysChange checkedKeys ===>', checkedKeys.values);
};
const hanleUpdate = () => {
  // 同步 当前选择的所有节点
  let updataNodes = [];
  questionBankTree.value.map((item) => {
    updataNodes = [...item.checkedNodes, ...updataNodes];
  });
  emits('update', updataNodes);
};

// 题库目录数据
const questionBankTree = ref([]);
const getQuestionData = async () => {
  wrapLoading(async () => {
    await questionBankQueryActivityList({
      type: true, // 仅 定期考核-题库配置需要传此入参
      fileName: null,
      projectId: userIdentity.value?.projectId ?? projectId.value,
      orgId: userIdentity.value?.orgId ?? sectionId.value,
      accountId: userIdentity.value?.accountId || '',
      supervisionId: ['INDUSTRY_SUPERVISION'].includes(userIdentity.value?.type || '') ? userIdentity.value?.supervisionId : null, // 注意当登录人为行业监管的时传 其他身份为null
    }).then((res) => {
      if (res.code == 200) {
        questionBankTree.value = res.data.map((item) => {
          return {
            ...item,
            checkedNodes: [],
            checkedKeys: [],
            checkAll: false,
          };
        });
      }
    });
  });
};

const needInit = ref(true);
watch([() => props.checkData, () => questionBankTree.value], async ([newCheckData, newQuestionBankTree]) => {
  if (newCheckData.length > 0 && newQuestionBankTree.length > 0 && needInit.value) {
    needInit.value = false;
    initSelected();
  }
});

onMounted(() => {
  getQuestionData();
});
</script>
<template>
  <div class="w-full h-full overflow-hidden flex flex-col gap-y-24px application-content" v-loading="loading">
    <div v-if="props.activityPage === 'regularly'" class="title-box">系统会根据当前选择的题库作为定期考核考试题目来源！</div>
    <div class="tree-box">
      <div class="tree-item" v-for="questionBank in questionBankTree" :key="questionBank.id">
        <p class="tree-item-title">{{ questionBank.fileName }}</p>
        <el-checkbox :disabled="readonly" v-model="questionBank.checkAll" @change="(_val) => handleAll(_val, questionBank)">全部</el-checkbox>
        <el-tree
          class="question-bank-tree"
          :data="questionBank?.children"
          show-checkbox
          node-key="id"
          :ref="(el) => getMineRef(el, questionBank)"
          default-expand-all
          :default-checked-keys="questionBank.checkedKeys"
          :props="{ label: 'fileName', children: 'children', disabled: () => readonly }"
          @check="(_val, data) => checkedKeysChange(_val, data, questionBank)">
          <template #default="{ data }">
            <span class="tree-node-text">
              <el-tooltip :content="data.fileName" placement="top" :show-after="300">
                <span class="tree-node-label">{{ data.fileName }}</span>
              </el-tooltip>
            </span>
          </template>
        </el-tree>
      </div>
    </div>
  </div>
</template>
<style scoped lang="scss">
.application-content {
  .title-box {
    color: #409eff;
  }

  .tree-box {
    flex: 1;
    min-height: 0;
    overflow-x: auto;
    overflow-y: hidden;
    display: flex;
    flex-wrap: nowrap;
    // margin: 0 -10px; /* 修正左右边距 */

    .tree-item {
      flex: 0 0 calc(33.333% - 26px);
      display: flex;
      flex-direction: column;
      height: 100%;
      min-width: 0;
      min-height: 0;
      margin: 0 10px 20px;

      padding-left: 16px;
      padding-right: 16px;
      padding-bottom: 20px;
      box-sizing: border-box;
      background-color: #f7f7f7;
      border-radius: 10px;

      &-title {
        padding: 12px 0 6px;
      }

      :deep(.el-tree) {
        background-color: transparent;
      }

      .question-bank-tree {
        width: 100%;
        max-width: 100%;
        flex: 1;
        min-height: 0;
        overflow: auto;
      }

      :deep(.el-tree-node__content) {
        width: 100%;
        max-width: 100%;
        min-width: 0;
        box-sizing: border-box;
        display: flex;
        overflow: hidden;
      }

      :deep(.el-tree-node__label) {
        flex: 1;
        display: block;
        width: 0;
        min-width: 0;
        overflow: hidden;
      }

      :deep(.el-tooltip__trigger) {
        display: block;
        width: 100%;
        min-width: 0;
        overflow: hidden;
      }

      .tree-node-text {
        display: block;
        width: 100%;
        min-width: 0;
        overflow: hidden;
      }
      .tree-node-label {
        display: block;
        width: 100%;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        vertical-align: middle;
      }
    }
  }
}
</style>
