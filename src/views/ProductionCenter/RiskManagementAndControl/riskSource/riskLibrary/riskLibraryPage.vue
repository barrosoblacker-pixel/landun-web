<template>
  <div class="libraryPage w-full h-full flex" v-loading="loading">
    <!-- 风险辨识库 -->
    <div class="leftBox">
      <el-scrollbar height="82vh">
        <div>单元划分</div>
        <el-tree
          v-loading="treeLoading"
          style="width: 100%; padding: 20px 0"
          ref="treeRef"
          node-key="id"
          :data="riskLibraryTree"
          :props="{ label: 'name', children: 'childrenList', value: 'id' }"
          :expand-on-click-node="false"
          highlight-current
          :current-node-key="currentKey">
          <template #default="{ node, data }">
            <div class="custom-tree-node">
              <div class="node-content" @click.stop="handleNodeClick(data, node)">
                <el-icon :size="20">
                  <Folder></Folder>
                </el-icon>
                <div class="node-label ml-4 mt-2px flex align-center">
                  <el-tooltip :content="data.name" placement="top">
                    {{ data.name || '-' }}
                  </el-tooltip>
                </div>
                <span style="margin-left: 6px">
                  (<span class="color-[#268cff]">{{ data.listNum || 0 }}</span
                  >)
                </span>
              </div>
            </div>
          </template>
          <template #empty>
            <el-text>暂无数据、</el-text>
            <el-text type="primary" class="cursor-pointer" @click="router.push({ path: '/systemCenter/unitDivision' })" tag="ins">立即创建</el-text>
          </template>
        </el-tree>
      </el-scrollbar>
    </div>
    <el-divider direction="vertical" class="divider-full-height" />
    <riskEntryPage @resetTree="resetTree" ref="riskEntryPageRef" @refreshTree="getRiskLibraryTree" class="rightBox" />
  </div>
</template>
<script setup>
import { useRouter } from 'vue-router';
const router = useRouter();
import { ref, watch, onMounted } from 'vue';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import riskEntryPage from './riskEntryPage.vue';
import Folder from '@/assets/images/folder.svg?component';
import { getRiskUnitList } from '@/data/riskSource/index';
import { filterTreeByMaxDepth } from '../tool';
const { userIdentity } = storeToRefs(useUserStore());
const { orgList, sectionId } = storeToRefs(useSectionStore());
const currentKey = ref(null);
const treeRef = ref(null);
const treeLoading = ref(false);
const riskLibraryTree = ref([]);
const riskEntryPageRef = ref(null);
// 获取辨识库树
function getRiskLibraryTree() {
  wrapLoading(async () => {
    const params = {
      orgIds: orgList.value.map((item) => item.id),
      // orgId: userIdentity.value.orgId, // orgId 不用传
      projectId: userIdentity.value.projectId,
    };
    const { data } = await getRiskUnitList(params);
    riskLibraryTree.value = filterTreeByMaxDepth(data.data || [], 3, false);
    if (!currentKey.value) {
      // 默认获取所有 风险辨识库新增、编辑、删除时也会刷新树 此时不需要默认获取
      riskEntryPageRef.value?.initPageData(null);
    }
  });
}
//重置树状态
function resetTree() {
  currentKey.value = null;
  getRiskLibraryTree();
}
// 树节点点击
const handleNodeClick = (data) => {
  currentKey.value = data.id;
  treeRef.value?.setCurrentKey(data.id);
  riskEntryPageRef.value?.initPageData(data);
};
watch(
  () => sectionId.value,
  () => {
    currentKey.value = null;
    if (!sectionId.value) {
      riskLibraryTree.value = [];
      riskEntryPageRef.value?.clearPageData();
    } else {
      getRiskLibraryTree();
    }
  },
  { deep: true }
);
onMounted(async () => {
  if (sectionId.value) {
    getRiskLibraryTree();
  }
});
</script>
<style lang="scss" scoped>
.divider-full-height {
  height: 100%;
}
.libraryPage {
  .leftBox {
    flex-shrink: 0;
    min-width: 260px;
    max-width: 300px;
    height: 85.7vh;
    padding: 12px 0;
    // border-right: 1px solid red;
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
          display: inline-block;
          width: 152px;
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
  .rightBox {
    flex: 1;
  }
}
</style>
