<template>
  <div class="bankBox">
    <div style="display: flex" v-if="props.activeTab == 'COMMON'">
      <el-input v-model="keywords" placeholder="题库名称" :suffix-icon="Search" clearable @input="handleSearch" />
      <el-icon :size="30">
        <AddFolder
          v-if="props.activeTab == 'COMMON'"
          v-permission="'system:questionBank:addEditor'"
          @click="handleAddBank"
          style="margin-left: 8px; cursor: pointer"></AddFolder>
      </el-icon>
    </div>
    <!-- 公共题库展示 -->
    <el-scrollbar class="!h-[calc(100%-36px)]" v-if="props.activeTab == 'COMMON'">
      <el-tree
        v-loading="treeLoading"
        style="width: 100%; padding: 20px 0"
        ref="treeRef"
        node-key="id"
        :data="bankOptions"
        :props="{ label: 'fileName', children: 'children', value: 'id' }"
        :expand-on-click-node="false"
        :filter-node-method="filterNode"
        highlight-current
        default-expand-all
        :current-node-key="currentKey">
        <template #default="{ node, data }">
          <div class="custom-tree-node">
            <div class="node-content" @click.stop="handleNodeClick(data)">
              <el-icon :size="20">
                <Folder></Folder>
              </el-icon>
              <el-tooltip
                class="box-item"
                effect="dark"
                :content="`${data.fileName}${data.children?.length ? `（${data.children.length}）` : ''}`"
                placement="left-end">
                <div class="node-label ml-4 mt-2px w-[130px]">
                  {{ data.fileName }}{{ data.children?.length ? `（${data.children.length}）` : '' }}
                </div>
              </el-tooltip>
            </div>
            <el-popover v-if="props.activeTab !== 'PERSONAL'" placement="bottom" :width="80" trigger="click">
              <template #reference>
                <el-button :icon="MoreFilled" class="tree-more-btn" />
              </template>
              <div class="tree-actions">
                <el-button v-permission="'system:questionBank:addEditor'" link type="primary" @click="handleMove(1, data)">移动至</el-button>
                <el-button link type="primary" @click.stop="handleMoveUp(data)">上移</el-button>
                <el-button v-permission="'system:questionBank:addEditor'" link type="primary" @click="handleRename(node, data)">重命名</el-button>
                <el-button v-permission="'system:questionBank:delete'" link type="danger" @click="handleDeleteBank(node, data)">删除</el-button>
              </div>
            </el-popover>
          </div>
        </template>
      </el-tree>
    </el-scrollbar>
    <!-- 项目题库展示 -->
    <el-scrollbar height="74vh" v-if="props.activeTab == 'PROJECT'">
      <LeftProjectCard
        ref="LeftProjectCardRef"
        @handleBack="handleBack"
        @LefthandleNodeClick="handleNodeClick"
        :active-tab="props.activeTab"></LeftProjectCard>
    </el-scrollbar>
    <!-- 标段题库 -->
    <el-scrollbar height="74vh" v-if="props.activeTab == 'SECTION'">
      <LeftOrgidCard
        ref="LeftOrgidCardRef"
        @handleBack="handleBack"
        @LefthandleNodeClick="handleNodeClick"
        :active-tab="props.activeTab"></LeftOrgidCard>
    </el-scrollbar>
    <!-- 监管单位题库展示 -->
    <el-scrollbar height="74vh" v-if="props.activeTab == 'UNIT'">
      <LeftSupervisionCard
        ref="LeftSupervisionCardRef"
        @handleBack="handleBack"
        @LefthandleNodeClick="handleNodeClick"
        :active-tab="props.activeTab"></LeftSupervisionCard>
    </el-scrollbar>
    <!-- 个人题库展示 -->
    <el-scrollbar height="74vh" v-if="props.activeTab == 'PERSONAL'">
      <LeftPersonalCard
        ref="LeftPersonalCardRef"
        @handleBack="handleBack"
        @LefthandleNodeClick="handleNodeClick"
        :active-tab="props.activeTab"></LeftPersonalCard>
    </el-scrollbar>

    <!-- 题库/题目移动对话框 -->
    <DefaultDialog :title="moveDialog.title" v-model="moveDialog.visible" width="600px" append-to-body @close="cancel" destroy-on-close>
      <el-form ref="moveFormRef" :model="moveQuestionForm" :rules="bankRules" label-position="top">
        <el-form-item label="题库目录" prop="fileId">
          <el-select v-if="props.activeTab != 'PERSONAL'" v-model="moveQuestionForm.fileId" placeholder="请选择" style="width: 100%">
            <el-option v-for="item in [...treeData]" :key="item.id" :label="item.fileName" :value="item.id" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center">
          <el-button @click="cancel">取 消</el-button>
          <el-button type="primary" @click="submitMoveForm">确 定</el-button>
        </div>
      </template>
    </DefaultDialog>

    <!-- 添加或修改我的题库对话框 -->
    <DefaultDialog :title="bankDialog.title" v-model="bankDialog.visible" width="600px" append-to-body @close="cancel" destroy-on-close>
      <el-form ref="bankFormRef" :model="bankForm" :rules="bankRules" label-position="top">
        <el-form-item label="题库目录" v-if="bankDisabled">
          <el-tree-select
            v-model="bankForm.parentFileId"
            :data="treeData"
            check-strictly
            :render-after-expand="false"
            style="width: 100%"
            :props="{ value: 'id', label: 'fileName' }" />
        </el-form-item>
        <el-form-item label="题库名称" prop="fileName">
          <el-input v-model="bankForm.fileName" placeholder="请输入" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center">
          <el-button @click="cancel">取 消</el-button>
          <el-button type="primary" @click="submitBankForm">确 定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>

<script setup>
import LeftPersonalCard from './leftPersonalCard.vue';
import LeftSupervisionCard from './leftSupervisionCard.vue';
import LeftOrgidCard from './leftOrgidCard.vue';
import LeftProjectCard from './leftProjectCard.vue';
import { ref, reactive, computed, watchEffect, onMounted, watch } from 'vue';
import { MoreFilled, Search } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import Folder from '@/assets/images/folder.svg?component';
import AddFolder from '@/assets/images/addFolder.svg?component';
import { questionDirectory, addQuestionApi, editQuestionApi, deleteQuestionApi, moveUpQuestionApi } from '@/data/onlineLearningApi/questionMangerApi';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const props = defineProps({
  activeTab: {
    type: String,
    default: 'PERSONAL',
  },
  bankConfig: {
    type: Array,
    default: () => [],
  },
});
const emits = defineEmits(['handleNodeClick', 'update:treeData']);

// 树相关状态
const keywords = ref('');
const treeRef = ref(null);
const bankOptions = ref([]);
const currentKey = ref('');
const currentStoreType = ref('');
const treeLoading = ref(false);
// 题库树数据
const question_bank = ref([]);

// 对话框相关状态
const moveDialog = reactive({
  visible: false,
  title: '',
});
const bankDialog = reactive({
  visible: false,
  title: '',
});
const bankForm = ref({});
const bankFormRef = ref(null);
const moveFormRef = ref(null);
const moveQuestionForm = ref({});
const bankDisabled = ref(true);

const bankRules = ref({
  parentFileId: [{ required: true, message: '题库目录不能为空', trigger: 'change' }],
  fileName: [{ required: true, message: '题库名称不能为空', trigger: 'blur' }],
  fileId: [{ required: true, message: '移动题库不能为空', trigger: 'change' }],
});

const treeData = computed(() => {
  function disableThirdLevel(node, level = 1) {
    if (level === 2) {
      delete node.children;
    }
    if (node.children && node.children.length) {
      node.children.forEach((child) => disableThirdLevel(child, level + 1));
    }
    return node;
  }
  const data = JSON.parse(JSON.stringify(question_bank.value));
  const result = data.map((item) => disableThirdLevel(item));
  return result;
});
// 添加 watch 监听 treeData 变化
watch(
  () => bankOptions.value,
  (newVal) => {
    emits('update:treeData', newVal);
  },
  { deep: true, immediate: true }
);

const filterNode = (value, data) => {
  if (!value) return true;
  return data.fileName.toLowerCase().includes(value.toLowerCase());
};

const handleSearch = () => {
  treeRef.value?.filter(keywords.value);
};

const handleNodeClick = (data) => {
  currentKey.value = data.id;
  treeRef.value?.setCurrentKey(data.id);
  const allIds = [data.id, ...(data.children?.map((item) => item.id) || [])];
  const bankIds = [...allIds]; //为了获取当前点击的题库的所有子题库id以及本身id
  emits('handleNodeClick', currentKey.value, bankIds, paramsListSearch.value);
};

const handleAddBank = () => {
  question_bank.value = [...bankOptions.value];
  bankDisabled.value = true;
  bankDialog.title = '新建题库';
  bankDialog.visible = true;
};

const handleRename = (node, data) => {
  bankForm.value = {
    id: data.id,
    fileName: data.fileName,
  };
  bankDisabled.value = false;
  bankDialog.title = '重命名题库';
  bankDialog.visible = true;
};

// const currentBankConfig = computed(() => {
//   return props.bankConfig.find((item) => item.value === props.activeTab) || {};
// });
const handleMove = (value, data) => {
  if (data?.children?.length > 0) {
    ElMessage({
      message: '存在下级文件夹',
      type: 'error',
    });
    return;
  }
  question_bank.value = bankOptions.value.filter((item) => item.fileName !== data?.fileName);
  // 注：顶级题库 不能再选
  // question_bank.value = [{ fileName: currentBankConfig.value.label, id: currentBankConfig.value.id }, ...question_bank.value];
  question_bank.value = [...question_bank.value];
  moveQuestionForm.value.id = data.id;
  moveDialog.title = '题库移动';
  moveDialog.visible = true;
};

const handleMoveUp = async (data) => {
  try {
    await moveUpQuestionApi({ id: data.id });
    ElMessage.success('操作成功');
    await getQuestionDirectory(paramsListSearch.value);
  } catch (error) {
    console.error('上移失败:', error);
  }
};

const submitMoveForm = () => {
  moveFormRef.value?.validate(async (valid) => {
    if (valid) {
      try {
        const moveQuestionParams = {
          parentId: moveQuestionForm.value.fileId,
          id: moveQuestionForm.value.id,
          storeType: props.activeTab,
          createType: '1',
        };

        await editQuestionApi(moveQuestionParams);
        ElMessage({
          message: '操作成功',
          type: 'success',
        });
        moveDialog.visible = false;
        await getQuestionDirectory();
      } catch (error) {
        console.error('移动失败:', error);
      }
    }
  });
};

const submitBankForm = () => {
  bankFormRef.value?.validate(async (valid) => {
    if (valid) {
      try {
        if (bankForm.value.id) {
          let params = {
            ...bankForm.value,
            // dataType: 'FILE',
            storeType: props.activeTab,
            createType: '1',
          };
          await editQuestionApi({ ...params });
        } else {
          let params = {
            ...bankForm.value,
            // dataType: 'FILE',
            storeType: props.activeTab,
            createType: '1',
          };
          params.parentId = bankForm.value.parentFileId ?? '0';
          await addQuestionApi({
            ...params,
          });
          delete params.parentId;
        }
        ElMessage({
          message: '操作成功',
          type: 'success',
        });

        bankDialog.visible = false;
        await getQuestionDirectory();
      } catch (error) {
        console.error('操作失败:', error);
      }
    }
  });
};

const cancel = () => {
  moveDialog.visible = false;
  bankDialog.visible = false;
  reset();
};

const reset = () => {
  bankForm.value = {};
  moveQuestionForm.value = {};
};
const paramsListSearch = ref({});
const getQuestionDirectory = async (paramsSearch) => {
  // treeLoading.value = true;
  paramsListSearch.value = paramsSearch;
  const params = {
    ...paramsSearch,
    storeType: props.activeTab,
    // queryType: 1,
    createType: props.activeTab === 'COMMON' ? '0' : '1', //公共题库传0 其余传1
  };
  try {
    const res = await questionDirectory(params);
    if (res.data.code === 200 && res.data) {
      bankOptions.value = res.data.data;
      if (bankOptions.value.length > 0) {
        currentKey.value = bankOptions.value[0].id;
        currentStoreType.value = bankOptions.value[0].storeType;
        const allIds = [bankOptions.value[0].id, ...(bankOptions.value[0].children?.map((item) => item.id) || [])];
        const bankIds = [...allIds]; //为了获取当前点击的题库的所有子题库id以及本身id
        emits('handleNodeClick', currentKey.value, bankIds, paramsListSearch.value);
      }
    } else {
      bankOptions.value = [];
      emits('handleNodeClick', '', [], paramsListSearch.value);
    }
  } catch (error) {
    console.error('获取题库目录失败:', error);
    bankOptions.value = [];
  } finally {
    treeLoading.value = false;
  }
};

const handleDeleteBank = (node, data) => {
  if (data?.children?.length > 0) {
    ElMessage({
      message: '存在下级文件夹',
      type: 'error',
    });
  } else {
    ElMessageBox.confirm('是否确认删除该题库？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
      .then(async () => {
        await deleteQuestionApi({ id: data.id });
        ElMessage({
          message: '删除成功',
          type: 'success',
        });
        getQuestionDirectory();
        emits('handleNodeClick', data.parentFileId);
      })
      .catch(() => {});
  }
};
// 项目的返回
const handleBack = () => {
  emits('handleNodeClick', '');
};

const initData = () => {
  if (props.activeTab === 'COMMON') {
    getQuestionDirectory();
  }
};
// 初始化
onMounted(() => {
  initData();
});
watch(
  () => props.activeTab === 'COMMON',
  () => {
    getQuestionDirectory();
  }
);
// watch(
//   () => currentKey.value,
//   () => {
//     emits('handleNodeClick', currentKey.value);
//   }
// );

watchEffect(() => {
  if (treeRef.value) {
    treeRef.value.filter(keywords.value);
  }
});
// 项目里面的题库
const LeftProjectCardRef = ref(null);
const treeProjecRefFunc = (paramsSearch) => {
  LeftProjectCardRef.value.getQuestionDirectory(paramsSearch);
};
// 标段的题库
const LeftOrgidCardRef = ref(null);
const LeftOrgidCardRefFunc = (paramsSearch) => {
  LeftOrgidCardRef.value.getQuestionDirectory(paramsSearch);
};
// 监管单位的题库
const LeftSupervisionCardRef = ref(null);
const LeftSupervisionCardRefFunc = (paramsSearch) => {
  LeftSupervisionCardRef.value.getQuestionDirectory(paramsSearch);
};
// 个人的题库
const LeftPersonalCardRef = ref(null);
const LeftPersonalCardRefFunc = (paramsSearch) => {
  LeftPersonalCardRef.value.getQuestionDirectory(paramsSearch);
};
//抛出getQuestionDirectory方法
defineExpose({
  getQuestionDirectory,
  treeProjecRefFunc,
  LeftOrgidCardRefFunc,
  LeftSupervisionCardRefFunc,
  LeftPersonalCardRefFunc,
});
</script>

<style lang="scss" scoped>
.bankBox {
  width: 100%;
  height: 100%;
  padding: 12px;

  .custom-tree-node {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 14px;
    padding-right: 8px;

    .node-content {
      flex: 1;
      display: flex;
      align-items: center;
      min-width: 0;
      cursor: pointer;

      .node-label {
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
    }

    .tree-more-btn {
      width: 14px;
      border: none;
      padding: 0;
      height: 12px;
      background-color: transparent;
    }
  }
}

.tree-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;

  .el-button {
    margin: 0 0 10px 0;

    &:last-child {
      margin: 0;
    }
  }
}
.active-card {
  background-color: #e3f1fe;
  .name-truncate {
    color: #117ff7;
  }
}
// ::v-deep(.el-tree-node.is-current > .el-tree-node__content) {
//   background-color: transparent !important;
// }

// ::v-deep(.el-tree-node.is-current .node-label) {
//   color: #409eff;
//   font-weight: 500;
// }
</style>
