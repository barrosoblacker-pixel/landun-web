<template>
  <div class="bankBox">
    <el-scrollbar height="74vh">
      <div class="left-search-title">
        <div class="title-txt">知识库分类</div>
        <div v-permission="'system:knowledgeBase:add'" class="add-bank" @click="handleAddBank">新增分类</div>
      </div>
      <el-input v-model="keywords" placeholder="题库名称" :suffix-icon="Search" clearable @input="handleSearch" />
      <el-tree
        v-loading="treeLoading"
        style="width: 100%; padding: 20px 0"
        ref="treeRef"
        node-key="id"
        :data="knowledgeOptions"
        :props="{ label: 'name', children: 'children', value: 'id' }"
        :expand-on-click-node="false"
        :filter-node-method="filterNode"
        highlight-current
        default-expand-all
        :current-node-key="currentKey">
        <template #default="{ data }">
          <div class="custom-tree-node">
            <div class="node-content" @click.stop="handleNodeClick(data)">
              <el-icon :size="20">
                <Folder></Folder>
              </el-icon>
              <div class="node-label ml-4 mt-2px">{{ data.name }}</div>
            </div>
            <el-popover placement="bottom" :width="80" trigger="click">
              <template #reference>
                <el-button :icon="MoreFilled" class="tree-more-btn" />
              </template>
              <div class="tree-actions">
                <el-button link type="primary" @click="handleRename(data)">重命名</el-button>
                <el-button link type="primary" @click="handleDownload(data)">下载</el-button>
                <el-button link type="danger" @click="handleDelete(data)">删除</el-button>
              </div>
            </el-popover>
          </div>
        </template>
      </el-tree>
    </el-scrollbar>

    <!-- 新增 知识库 -->
    <DefaultDialog :title="operateDialog.title" v-model="operateDialog.visible" width="600px" append-to-body @close="cancel" destroy-on-close>
      <el-form ref="operateFormRef" :model="operateForm" :rules="operateRules" label-position="top">
        <el-form-item label="知识库名称" prop="name">
          <el-input v-model="operateForm.name" placeholder="请输入" />
        </el-form-item>
        <el-form-item v-if="!operateForm.id" label="解析文件类型" prop="fileType">
          <el-select v-model="operateForm.fileType" placeholder="请选择" style="width: 100%">
            <el-option v-for="item in objectToEnum(FILE_TYPE_MAP)" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item v-if="!operateForm.id" label="解析方法" prop="analyticMethod">
          <el-select v-model="operateForm.analyticMethod" placeholder="请选择" style="width: 100%">
            <el-option v-for="item in objectToEnum(ANALYTIC_METHOD_MAP)" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer" style="text-align: center">
          <el-button @click="cancel">取 消</el-button>
          <el-button type="primary" @click="submitOperateForm">确 定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue';
import { MoreFilled, Search } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox, ElLoading } from 'element-plus';
import { debounce } from 'lodash';
import { download } from '@/utils/file';
import { objectToEnum } from '@/utils/utils';
import Folder from '@/assets/images/folder.svg?component';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { knowledgeQueryList, knowledgeAdd, knowledgeRename, knowledgeDelete } from '@/data/KnowledgeBase/knowledgeBase';
import { FILE_TYPE_MAP, ANALYTIC_METHOD_MAP } from '../constants';
const emits = defineEmits(['handleNodeClick']);

// 树相关状态
const keywords = ref('');
const treeRef = ref(null);
const knowledgeOptions = ref([]);
const currentKey = ref('');
const treeLoading = ref(false);

// 对话框相关状态
const operateDialog = reactive({
  visible: false,
  title: '',
});
const operateForm = ref({});
const operateFormRef = ref(null);

const operateRules = ref({
  name: [{ required: true, message: '知识库名称不能为空', trigger: 'blur' }],
  fileType: [{ required: true, message: '文件类型不能为空', trigger: 'change' }],
  analyticMethod: [{ required: true, message: '解析方法不能为空', trigger: 'change' }],
});

const filterNode = (value, data) => {
  if (!value) return true;
  return data.fileName.toLowerCase().includes(value.toLowerCase());
};

const handleNodeClick = (data) => {
  console.log('handleNodeClick data ===>', data);
  currentKey.value = data.id;
  treeRef.value?.setCurrentKey(data.id);
  emits('handleNodeClick', data);
};

const handleAddBank = () => {
  operateDialog.title = '新增知识库';
  operateDialog.visible = true;
};

const handleRename = (data) => {
  operateForm.value = {
    id: data.id,
    name: data.name,
  };
  operateDialog.title = '重命知识库';
  operateDialog.visible = true;
};

const submitOperateForm = () => {
  operateFormRef.value?.validate(async (valid) => {
    if (valid) {
      try {
        if (operateForm.value.id) {
          await knowledgeRename(operateForm.value);
        } else {
          await knowledgeAdd({
            ...operateForm.value,
          });
        }
        ElMessage({
          message: '操作成功',
          type: 'success',
        });
        operateDialog.visible = false;
        await queryListFun();
      } catch (error) {
        console.error('操作失败:', error);
      }
    }
  });
};

const cancel = () => {
  operateDialog.visible = false;
  reset();
};

const reset = () => {
  operateForm.value = {};
};

const loadingInstance = ref(null);
// 下载知识库文件压缩包
const handleDownload = async (data) => {
  loadingInstance.value = ElLoading.service({ text: '正在请求压缩包数据，请稍候', background: 'rgba(0, 0, 0, 0.7)' });
  await download(`/rag/flow/knowledge/download?id=${data?.id}`, `${data?.name}.zip`).finally(() => {
    loadingInstance.value?.close();
  });
};

const handleDelete = (data) => {
  ElMessageBox.confirm('是否确认删除该知识库？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      await knowledgeDelete(data.id);
      ElMessage({
        message: '删除成功',
        type: 'success',
      });
      queryListFun();
      // emits('handleNodeClick', data.parentFileId);
    })
    .catch(() => {});
};

const handleSearch = debounce(() => {
  queryListFun();
}, 300);
const queryListFun = async () => {
  treeLoading.value = true;
  const params = {
    name: keywords.value,
  };
  try {
    const res = await knowledgeQueryList(params);
    // console.log('knowledgeQueryList res ===>', res);
    if (res.code === 200 && res.data) {
      knowledgeOptions.value = res.data;
      if (knowledgeOptions.value.length > 0) {
        currentKey.value = knowledgeOptions.value[0].id;
        emits('handleNodeClick', knowledgeOptions.value[0]);
      }
    } else {
      knowledgeOptions.value = [];
    }
  } catch (error) {
    console.error('获取知识库分类失败:', error);
    knowledgeOptions.value = [];
  } finally {
    treeLoading.value = false;
  }
};

// 初始化
onMounted(() => {
  queryListFun();
});
</script>

<style lang="scss" scoped>
.bankBox {
  width: 100%;
  height: 100%;
  padding: 12px;

  .left-search-title {
    display: flex;
    justify-content: space-between;
    line-height: 20px;
    padding: 10px 0;

    .title-txt {
      font-size: 16px;
    }

    .add-bank {
      color: #409eff;
      cursor: pointer;
    }
  }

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

// ::v-deep(.el-tree-node.is-current > .el-tree-node__content) {
//   background-color: transparent !important;
// }

// ::v-deep(.el-tree-node.is-current .node-label) {
//   color: #409eff;
//   font-weight: 500;
// }
</style>
