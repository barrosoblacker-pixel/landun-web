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
          <div class="title-txt">设备列表</div>
        </div>
        <el-input v-model="keywords" placeholder="设备目录" :suffix-icon="Search" clearable @input="handleSearch" />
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
              <div v-if="data.isCamera" class="node-content" @click.stop="handleCameraClick(data)">
                <!-- 设备（摄像头） -->
                <el-icon :size="20">
                  <Camera></Camera>
                </el-icon>
                <div class="node-label ml-4 mt-2px">{{ data.deviceName }}</div>
              </div>
              <div v-else class="node-content" @click.stop="handleNodeClick(data)">
                <!-- 目录 -->
                <el-icon :size="20">
                  <Folder></Folder>
                </el-icon>
                <div class="node-label ml-4 mt-2px">{{ data.deviceDirectoryName }}</div>
              </div>
            </div>
            <div class="custom-tree-node" v-else>
              <!-- 一级 -->
              <div class="node-content" @click.stop="handleNodeClick(data)">
                <div class="node-label mt-2px">{{ data.orgCode }}</div>
              </div>
            </div>
          </template>
        </el-tree>
      </el-scrollbar>
    </transition>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue';
import { Search, ArrowLeft, ArrowRight } from '@element-plus/icons-vue';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
import { debounce } from 'lodash';
import Folder from '@/assets/images/folder.svg?component';
import Camera from '@/assets/images/camera.svg?component';
import { bscDeviceDirectoryList } from '@/data/VideoSurveillance/videoSurveillance';

const emits = defineEmits(['handleNodeClick', 'collapse-change', 'handleCameraClick']);
const { orgList, projectId, sectionId } = storeToRefs(useSectionStore());

// 树相关状态
const keywords = ref('');
const treeRef = ref(null);
const folderOptions = ref([]);
const currentKey = ref('');
const treeLoading = ref(false);
const isCollapsed = ref(false);

const filterNode = (value, data) => {
  if (!value) return true;
  return data.fileName.toLowerCase().includes(value.toLowerCase());
};

const handleNodeClick = (data) => {
  console.log('handleNodeClick data ===>', data);
  resetCurrentKey(data.id);
  treeRef.value?.setCurrentKey(data.id);
  emits('handleNodeClick', data);
};
const handleCameraClick = (data) => {
  console.log('handleCameraClick data ===>', data);
  resetCurrentKey(data.id);
  emits('handleCameraClick', data);
};

const resetCurrentKey = (key) => {
  currentKey.value = key;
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
    keywords: keywords.value || null,
    orgIds: orgList.value.map((item) => item.id),
  };
  try {
    const res = await bscDeviceDirectoryList(params);
    console.log('bscDeviceDirectoryList res ===>', res);
    if (res.code === 200 && res.data) {
      let originData = res.data || [];
      if (originData.length > 0) {
        // 默认取第一个
        currentKey.value = originData[0].children?.[0]?.id || '';
        emits('handleNodeClick', originData[0].children?.[0] || {});
      } else {
        // 清除列表/摄像头数据
        emits('clearTableDataFun', null);
      }
      folderOptions.value = mergeFolderAndCamera(originData);
    } else {
      folderOptions.value = [];
      // 清除列表/摄像头数据
      emits('clearTableDataFun', null);
    }
  } catch (error) {
    console.error('获取知识库分类失败:', error);
    folderOptions.value = [];
    // 清除列表/摄像头数据
    emits('clearTableDataFun', null);
  } finally {
    treeLoading.value = false;
  }
};
const mergeFolderAndCamera = (data) => {
  return data.map((item) => {
    const newItem = { ...item };
    if (Array.isArray(newItem.children)) {
      newItem.children = mergeFolderAndCamera(newItem.children);
    } else {
      newItem.children = [];
    }

    if (Array.isArray(newItem.bscEquipmentManagements)) {
      newItem.children = [
        ...newItem.children,
        ...newItem.bscEquipmentManagements.map((equipment) => ({
          ...equipment,
          isCamera: true,
        })),
      ];
    }

    newItem.children.forEach((child) => {
      if (typeof child.isCamera === 'undefined') {
        child.isCamera = false;
      }
    });

    delete newItem.bscEquipmentManagements;

    return newItem;
  });
};

defineExpose({
  resetCurrentKey,
});

const initFun = () => {
  if (projectId.value || sectionId.value) {
    queryListFun();
  } else {
    // 设备目录 置空
    folderOptions.value = [];
    // 清除列表/摄像头数据
    emits('clearTableDataFun', null);
  }
};

// 初始化
onMounted(() => {
  initFun();
});

// 顶部筛选 改变相关逻辑
watch(
  () => orgList.value,
  () => {
    initFun();
  }
);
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

  .collapse-btn {
    position: absolute;
    top: 50%;
    right: -6px;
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
</style>
