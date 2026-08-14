<template>
  <div class="bankBox">
    <div class="bank-search-row">
      <el-input class="searchBorder" v-model="keywords" placeholder="题库名称" :suffix-icon="Search" clearable @input="handleSearch" />
      <el-tooltip class="box-item" effect="light" content="新建题库" placement="top-start" v-if="showBtn">
        <el-icon :size="28" class="bank-add-icon">
          <AddFolder @click="handleAddBank"></AddFolder>
        </el-icon>
      </el-tooltip>
    </div>
    <el-scrollbar class="!h-[calc(100%-36px)]">
      <el-tree
        v-loading="treeLoading"
        class="question-bank-tree"
        ref="treeRef"
        node-key="id"
        :data="bankOptions"
        :props="{ label: 'fileName', children: 'children' }"
        :expand-on-click-node="true"
        :filter-node-method="filterNode"
        highlight-current
        default-expand-all
        :current-node-key="currentKey"
        :check-strictly="true">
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
            <el-tooltip trigger="click" placement="bottom" effect="light" v-if="showBtn">
              <template #content>
                <div class="flex flex-col items-start gap-1">
                  <div>
                    <el-button link type="primary" @click="handleMove(1, data)">移动至</el-button>
                  </div>
                  <div>
                    <el-button link type="primary" @click.stop="handleMoveUp(data)">上移</el-button>
                  </div>
                  <div>
                    <el-button link type="primary" @click="handleRename(node, data)">重命名</el-button>
                  </div>
                  <div>
                    <el-button link type="danger" @click="handleDeleteBank(node, data)">删除</el-button>
                  </div>
                </div>
              </template>
              <el-icon :size="14" @click.stop>
                <MoreFilled class="cursor-pointer" />
              </el-icon>
            </el-tooltip>
          </div>
        </template>
      </el-tree>
    </el-scrollbar>

    <!-- 题库/题目移动对话框 -->
    <DefaultDialog :title="moveDialog.title" v-model="moveDialog.visible" width="600px" append-to-body @close="cancel" destroy-on-close>
      <el-form ref="moveFormRef" :model="moveQuestionForm" :rules="bankRules" label-position="top">
        <el-form-item label="题库目录" prop="fileId">
          <el-select v-model="moveQuestionForm.fileId" placeholder="请选择" style="width: 100%">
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
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId, accountId, supervisionId } = userIdentity.value;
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
  isProjectAction: Boolean,
  isSectionAction: Boolean,
  isAction: {
    type: Boolean,
    default: false,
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

const showBtn = computed(() => {
  switch (props.activeTab) {
    case 'PERSONAL':
      return true; // 个人题库默认有权限
    case 'UNIT':
      return true;
    case 'PROJECT':
      return props.isProjectAction; // 使用项目权限判断
    case 'SECTION':
      return props.isSectionAction; // 使用标段权限判断
    default:
      return false;
  }
});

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
  const allIds = data.children?.flatMap((item) => item.id) || [data.id];
  const bankIds = [...allIds]; //为了获取当前点击的题库的所有子题库id
  emits('handleNodeClick', currentKey.value, bankIds, paramsListSearch.value);
};

const handleAddBank = () => {
  // question_bank.value = [{ fileName: currentBankConfig.value.label, id: currentBankConfig.value.id }, ...bankOptions.value];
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
  // moveQuestionForm.value.ids = [data.id];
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
  // console.log('1111', moveQuestionForm.value, props.activeTab);
  // return;
  moveFormRef.value?.validate(async (valid) => {
    if (valid) {
      try {
        // const params = {
        //   ...moveQuestionForm.value,
        //   storeType: props.activeTab,
        // };
        let moveQuestion = {};
        moveQuestion.parentId = moveQuestionForm.value.fileId;
        moveQuestion.id = moveQuestionForm.value.id;
        // moveQuestion.dataType = 'FILE';
        moveQuestion.storeType = props.activeTab;
        moveQuestion.createType = '0';
        await editQuestionApi(moveQuestion);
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
          // createType 因为不是公共题库 所以传0
          await editQuestionApi({ ...bankForm.value, storeType: props.activeTab, createType: '0' });
        } else {
          const baseParams = {
            ...bankForm.value,
            // dataType: 'FILE',
            storeType: props.activeTab,
            createType: '0',
          };
          const dynamicParams = {};
          if (props.activeTab === 'SECTION') {
            dynamicParams.projectId = projectId;
            dynamicParams.orgId = orgId;
          } else if (props.activeTab === 'PROJECT') {
            dynamicParams.projectId = projectId;
          } else if (props.activeTab === 'UNIT') {
            // 单位题库传监管
            dynamicParams.supervisionId = supervisionId;
          } else if (props.activeTab === 'PERSONAL') {
            // 个人题库传
            dynamicParams.accountId = accountId;
          }

          const params = { ...baseParams, ...dynamicParams };
          params.parentId = bankForm.value.parentFileId ?? '0';
          await addQuestionApi(params);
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
  treeLoading.value = true;
  paramsListSearch.value = paramsSearch;

  const baseParams = {
    ...paramsSearch,
    storeType: props.activeTab,
    // queryType: 0,
    createType: props.activeTab === 'COMMON' ? '1' : '0', //公共题库传0 其余传1
  };
  const dynamicParams = {};
  if (props.activeTab === 'SECTION') {
    dynamicParams.orgId = orgId;
  } else if (props.activeTab === 'PROJECT') {
    dynamicParams.projectId = projectId;
  } else if (props.activeTab === 'UNIT') {
    // 单位题库传监管
    dynamicParams.supervisionId = supervisionId;
  } else if (props.activeTab === 'PERSONAL') {
    // 个人题库传
    dynamicParams.accountId = accountId;
  }
  const params = { ...baseParams, ...dynamicParams };
  try {
    const res = await questionDirectory(params);
    if (res.data.code === 200 && res.data) {
      bankOptions.value = res.data.data;
      // currentKey.value = bankOptions.value?.[0]?.id ?? null;
      // currentStoreType.value = bankOptions.value?.[0]?.storeType ?? null;
      if (bankOptions.value.length > 0) {
        currentKey.value = bankOptions.value[0].id;
        currentStoreType.value = bankOptions.value[0].storeType;
        const allIds = bankOptions.value[0].children?.flatMap((item) => item.id) || [bankOptions.value[0].id];
        const bankIds = [...allIds]; //为了获取当前点击的题库的所有子题库id
        emits('handleNodeClick', currentKey.value, bankIds, paramsListSearch.value);
      }
    } else {
      bankOptions.value = [];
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

const initData = () => {
  getQuestionDirectory();
};
defineExpose({
  getQuestionDirectory,
});
// 初始化
onMounted(() => {
  initData();
});
watch(
  () => props.activeTab,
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
</script>

<style lang="scss" scoped>
.bankBox {
  width: 100%;
  height: 100%;
  padding: 10px 12px 12px;

  .bank-search-row {
    display: flex;
    align-items: center;
    gap: 8px;
  }

  .bank-add-icon {
    flex: 0 0 auto;
    cursor: pointer;
  }

  .searchBorder {
    flex: 1;
    min-width: 0;

    :deep(.el-input__wrapper) {
      border-radius: 95px;
    }
  }

  .question-bank-tree {
    width: 100%;
    padding: 12px 0 0;

    :deep(.el-tree-node__content) {
      height: 28px;
      border-radius: 4px;
    }

    :deep(.el-tree-node.is-current > .el-tree-node__content) {
      background-color: #edf5ff;
    }
  }

  .custom-tree-node {
    width: 100%;
    display: flex;
    align-items: center;
    justify-content: space-between;
    font-size: 14px;
    padding-right: 6px;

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

// ::v-deep(.el-tree-node.is-current > .el-tree-node__content) {
//   background-color: transparent !important;
// }

// ::v-deep(.el-tree-node.is-current .node-label) {
//   color: #409eff;
//   font-weight: 500;
// }
</style>
