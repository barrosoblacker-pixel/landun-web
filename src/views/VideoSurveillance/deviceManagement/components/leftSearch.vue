<template>
  <div class="bankBox" :class="{ collapsed: isCollapsed }">
    <!-- 收起/展开按钮 -->
    <div class="collapse-btn" @click="toggleCollapse">
      <el-icon :size="16">
        <ArrowLeft v-if="!isCollapsed" />
        <ArrowRight v-else />
      </el-icon>
    </div>
    <transition name="collapse-fade">
      <el-scrollbar v-show="!isCollapsed" height="74vh">
        <div class="left-search-title">
          <div class="title-txt">设备目录</div>
        </div>
        <div class="flex">
          <el-input v-model="keywords" placeholder="设备目录名称" :suffix-icon="Search" clearable @input="handleSearch" />
          <!-- 按钮 必须在顶部筛选项选择标段 才能显示 -->
          <el-icon v-show="sectionId" v-permission="'system:videoDeviceManagement:addFolder'" :size="30">
            <AddFolder @click="() => handleAddBank(null)" style="margin-left: 8px; cursor: pointer"></AddFolder>
          </el-icon>
        </div>
        <!-- TODO tree 空状态 要显示 点击新建 -->
        <el-tree
          v-loading="treeLoading"
          style="width: 100%; padding: 20px 0"
          ref="treeRef"
          node-key="id"
          :data="folderOptions"
          :props="{ label: 'deviceDirectoryName', children: 'children', value: 'id' }"
          :expand-on-click-node="false"
          :filter-node-method="filterNode"
          highlight-current
          default-expand-all
          :current-node-key="currentKey">
          <template #default="{ data }">
            <div class="custom-tree-node" v-if="data.parentId !== null">
              <!-- 二、三级 -->
              <div class="node-content" @click.stop="handleNodeClick(data)">
                <el-icon :size="20">
                  <Folder></Folder>
                </el-icon>
                <div class="node-label ml-4 mt-2px">{{ data.deviceDirectoryName }}</div>
              </div>
              <el-popover placement="bottom" :width="80" trigger="click" v-if="hasPermission">
                <template #reference>
                  <el-button :icon="MoreFilled" class="tree-more-btn" />
                </template>
                <div class="tree-actions">
                  <!-- 仅第二级目录有 新增目录 按钮 -->
                  <el-button
                    v-show="data.parentId == '0'"
                    v-permission="'system:videoDeviceManagement:addFolder'"
                    link
                    type="primary"
                    @click="handleAddBank(data)"
                    >新增目录</el-button
                  >
                  <el-button v-permission="'system:videoDeviceManagement:renameFolder'" link type="primary" @click="handleRename(data)"
                    >重命名</el-button
                  >
                  <el-button v-permission="'system:videoDeviceManagement:deleteFolder'" link type="danger" @click="handleDelete(data)"
                    >删除</el-button
                  >
                </div>
              </el-popover>
            </div>
            <div class="custom-tree-node" v-else>
              <!-- 一级 -->
              <div class="node-content" @click.stop="handleNodeClick(data)">
                <div class="node-label ml-4 mt-2px">{{ data.orgCode }}</div>
              </div>
            </div>
          </template>
        </el-tree>
      </el-scrollbar>
    </transition>

    <!-- 新建目录 -->
    <DefaultDialog :title="operateDialog.title" v-model="operateDialog.visible" width="400px" append-to-body @close="cancel" destroy-on-close>
      <el-form ref="operateFormRef" :model="operateForm" :rules="operateRules" label-position="top">
        <el-form-item label="" prop="deviceDirectoryName">
          <el-input v-model="operateForm.deviceDirectoryName" placeholder="请输入" maxlength="50" />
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
import { ref, reactive, computed, onMounted, watch } from 'vue';
import { MoreFilled, Search, ArrowLeft, ArrowRight } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { debounce } from 'lodash';
import Folder from '@/assets/images/folder.svg?component';
import AddFolder from '@/assets/images/addFolder.svg?component';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import {
  bscDeviceDirectoryList,
  bscDeviceDirectoryAdd,
  bscDeviceDirectoryUpdate,
  bscDeviceDirectoryDelete,
} from '@/data/VideoSurveillance/videoSurveillance';
const { orgList, projectId, sectionId } = storeToRefs(useSectionStore());
import { usePermissionStore } from '@/store/permissionStore';
const { permissions } = storeToRefs(usePermissionStore());

const hasPermission = computed(() =>
  permissions.value?.includes(
    'system:videoDeviceManagement:addFolder',
    'system:videoDeviceManagement:renameFolder',
    'system:videoDeviceManagement:deleteFolder'
  )
);

const emits = defineEmits(['setNodes', 'handleNodeClick', 'clearTableDataFun', 'collapse-change']);

// 树相关状态
const keywords = ref('');
const treeRef = ref(null);
const folderOptions = ref([]);
const currentKey = ref('');
const treeLoading = ref(false);
const isCollapsed = ref(false);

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
  // console.log('handleNodeClick data ===>', data);
  emits('handleNodeClick', data);
  currentKey.value = data.id;
  treeRef.value?.setCurrentKey(data.id);
};

const handleAddBank = (data) => {
  // console.log('handleAddBank data ===>', data);
  if (!data) {
    operateForm.value = {
      deviceDirectoryName: '',
      parentId: '0',
      projectId: projectId.value,
      orgId: sectionId.value,
    };
  } else {
    operateForm.value = {
      deviceDirectoryName: '',
      parentId: data.id,
      projectId: data.projectId,
      orgId: data.orgId,
    };
  }
  operateDialog.title = '新建目录';
  operateDialog.visible = true;
};

const handleRename = (data) => {
  operateForm.value = {
    id: data.id,
    deviceDirectoryName: data.deviceDirectoryName,
    parentId: data.parentId,
  };
  operateDialog.title = '重命名';
  operateDialog.visible = true;
};

const submitOperateForm = () => {
  operateFormRef.value?.validate(async (valid) => {
    if (valid) {
      try {
        if (operateForm.value.id) {
          await bscDeviceDirectoryUpdate(operateForm.value);
        } else {
          await bscDeviceDirectoryAdd({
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

const handleDelete = (data) => {
  if (data.children?.length > 0 || data.bscEquipmentManagements?.length > 0) {
    ElMessage({
      message: '当前目录下存在子级目录及设备不支持删除',
      type: 'error',
    });
    return;
  }
  ElMessageBox.confirm('是否确认删除该目录？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(async () => {
      await bscDeviceDirectoryDelete({
        id: data.id,
      });
      ElMessage({
        message: '删除成功',
        type: 'success',
      });
      queryListFun();
    })
    .catch(() => {});
};

const handleSearch = debounce(() => {
  queryListFun();
}, 300);

// 切换收起/展开
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
  emits('collapse-change', isCollapsed.value);
};
const queryListFun = async () => {
  treeLoading.value = true;
  const params = {
    name: keywords.value,
    orgIds: orgList.value.map((item) => item.id),
  };
  try {
    const res = await bscDeviceDirectoryList(params);
    // console.log('bscDeviceDirectoryList res ===>', res);
    if (res.code === 200 && res.data) {
      const originData = res.data;
      if (originData.length > 0) {
        // 去掉最外层的一级 将所有一级项的 children 扁平化合并
        const newData = originData.flatMap((item) => item.children || []);
        folderOptions.value = newData;
        if (folderOptions.value.length > 0) {
          currentKey.value = folderOptions.value[0].id;
          emits('handleNodeClick', folderOptions.value[0]);
          emits('setNodes', folderOptions.value);
        }
      } else {
        folderOptions.value = [];
      }
    } else {
      folderOptions.value = [];
    }
  } catch (error) {
    console.error('获取知识库分类失败:', error);
    folderOptions.value = [];
  } finally {
    treeLoading.value = false;
  }
};

const initFun = () => {
  if (sectionId.value) {
    queryListFun();
  } else {
    // 设备目录 置空
    folderOptions.value = [];
    // 设备列表 置空
    emits('clearTableDataFun', null);
  }
};

// 顶部筛选 改变相关逻辑
watch(
  () => orgList.value,
  () => {
    initFun();
  },
  { deep: true }
);
// 初始化
onMounted(() => {
  initFun();
});
</script>

<style lang="scss" scoped>
.bankBox {
  width: 100%;
  height: 100%;
  padding: 12px;
  position: relative;

  &.collapsed {
    padding: 0;
  }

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

  .collapse-btn {
    position: absolute;
    top: 50%;
    right: 0;
    transform: translate(50%, -50%);
    width: 20px;
    height: 40px;
    background-color: #f5f7fa;
    border: 1px solid #dcdfe6;
    border-left: none;
    border-radius: 0 4px 4px 0;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    z-index: 10;
    transition: background-color 0.3s;

    &:hover {
      background-color: #e4e7ed;
    }

    .el-icon {
      color: #606266;
    }
  }

  :deep(.collapse-fade-enter-active),
  :deep(.collapse-fade-leave-active) {
    transition:
      opacity 0.2s ease,
      transform 0.2s ease;
  }
  :deep(.collapse-fade-enter-from),
  :deep(.collapse-fade-leave-to) {
    opacity: 0;
    transform: translateX(-8px);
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
</style>
