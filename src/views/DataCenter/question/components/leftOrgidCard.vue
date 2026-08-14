<template>
  <div class="h-full bankBoxLef">
    <!-- 标段题库 -->
    <div class="title mb-10px cursor-pointer flex items-center" @click="handleBack" v-if="leftOrgidCard">
      <el-icon size="20" color="#3F97F8" class="">
        <workInfoBack />
      </el-icon>
      <span style="margin-left: 15px; color: #3f97f8">{{ '返回' }}</span>
    </div>
    <div style="display: flex">
      <el-input v-if="leftOrgidCard" v-model="keywords" placeholder="题库名称" :suffix-icon="Search" clearable />
      <el-input v-else v-model="keywords" placeholder="项目名称" :suffix-icon="Search" clearable />
      <!-- <el-icon :size="30">
        <AddFolder v-if="props.activeTab == 'COMMON'" @click="handleAddBank" style="margin-left: 8px; cursor: pointer"></AddFolder>
      </el-icon> -->
    </div>
    <div class="mt-10px">
      <div v-if="leftOrgidCard">
        <div v-for="item in bankOptions" :key="item.id">
          <div class="my-10px">{{ item.orgName }}</div>
          <el-tree
            ref="treeOrgidRef"
            v-loading="treeLoading"
            style="width: 100%"
            node-key="id"
            :data="item.bankList"
            :props="{ label: 'fileName', children: 'children', value: 'id' }"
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
                  <el-tooltip
                    class="box-item"
                    effect="dark"
                    :content="`${data.fileName}${data.children?.length ? `（${data.children.length}）` : ''}`"
                    placement="left-end">
                    <div class="node-label ml-4 mt-2px w-[164px]">
                      {{ data.fileName }}{{ data.children?.length ? `（${data.children.length}）` : '' }}
                    </div>
                  </el-tooltip>
                  <!-- <div class="node-label ml-4 mt-2px">{{ data.fileName }}</div> -->
                </div>
              </div>
            </template>
          </el-tree>
        </div>
      </div>
      <div v-else>
        <div
          class="text-sm mb-2 bg-[#fafbfb] rounded-md p-2 cursor-pointer"
          v-for="row in leftProjectList"
          :key="row.id"
          @click="handleItemClick(row)"
          :class="{ 'active-card': leftProject === row.id }">
          <div class="'flex flex-col justify-between gap-y-1'">
            <div class="flex justify-between items-center mb-1">
              <el-text class="name-truncate"> {{ row.name }} </el-text>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import { Search } from '@element-plus/icons-vue';
import Folder from '@/assets/images/folder.svg?component';
import { onMounted, ref, watchEffect, computed, nextTick } from 'vue';
import { queryProjectWithQuestionsApi, querySectionWithQuestionsApi } from '@/data/onlineLearningApi/questionMangerApi.js';
const emit = defineEmits(['LefthandleNodeClick', 'handleBack']);
const props = defineProps({
  activeTab: {
    type: String,
    default: 'COMMON',
  },
});
const keywords = ref('');
const leftProjectListRaw = ref([]);
const leftProjectList = computed(() => {
  if (!keywords.value) return leftProjectListRaw.value;
  return leftProjectListRaw.value.filter((item) => (item.name || '').toLowerCase().includes(keywords.value.toLowerCase()));
});
const leftProject = ref('');
const leftOrgidCard = ref(false);
const queryProjectWithQuestionsApiFunc = async () => {
  if (!leftOrgidCard.value) {
    queryProjectWithQuestionsApi({ storeType: props.activeTab }).then((res) => {
      if (res.data.code === 200) {
        leftProjectListRaw.value = res.data.data || [];
      }
    });
  }
};
const handleItemClick = (row) => {
  leftOrgidCard.value = true;
  leftProject.value = row.id;
  getQuestionDirectory();
};
// 树相关状态
const treeOrgidRef = ref(null);
// const keywords = ref('');
const bankOptions = ref([]);
const currentKey = ref('');
// const currentStoreType = ref('');
const treeLoading = ref(false);
// 题库树数据
// const question_bank = ref([]);
const filterNode = (value, data) => {
  if (!value) return true;
  return data.fileName.toLowerCase().includes(value.toLowerCase());
};
// 项目里面的题库参数搜索用的
const paramsListSearch = ref({});
const getQuestionDirectory = async (paramsSearch) => {
  treeLoading.value = true;
  paramsListSearch.value = paramsSearch;

  const params = {
    ...paramsSearch,
    storeType: props.activeTab,
    // queryType: 1,
    projectId: leftProject.value,
    createType: props.activeTab === 'COMMON' ? '0' : '1', //公共题库传0 其余传1
  };
  try {
    const res = await querySectionWithQuestionsApi(params);
    if (res.data.code === 200 && res.data) {
      bankOptions.value = res.data.data;
      if (bankOptions.value.length > 0) {
        currentKey.value = bankOptions.value[0].bankList[0].id;
        emit('LefthandleNodeClick', bankOptions.value[0].bankList[0]);
        // currentStoreType.value = bankOptions.value[0].storeType;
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
// 点击树节点抛出事件
const handleNodeClick = (data) => {
  currentKey.value = data.id;
  emit('LefthandleNodeClick', data);

  // 确保在 Vue 的响应式更新后再执行
  nextTick(() => {
    if (treeOrgidRef.value && Array.isArray(treeOrgidRef.value)) {
      treeOrgidRef.value.forEach((tree) => {
        if (tree && typeof tree.setCurrentKey === 'function') {
          // tree.getNode(data.id) 用于判断被点击的节点是否存在于当前这棵树中
          if (tree.getNode && tree.getNode(data.id)) {
            // 如果存在，则设置当前树的选中节点高亮
            tree.setCurrentKey(data.id);
          } else {
            // 如果不存在，则明确调用 setCurrentKey(null) 取消该树的高亮状态，防止多棵树同时高亮
            tree.setCurrentKey(null);
          }
        }
      });
    } else if (treeOrgidRef.value && typeof treeOrgidRef.value.setCurrentKey === 'function') {
      treeOrgidRef.value.setCurrentKey(data.id);
    }
  });
};
// 返回上一级 抛出事件
const handleBack = () => {
  // leftProject.value = '';
  leftOrgidCard.value = false;
  keywords.value = '';
  // getQuestionDirectory();
  emit('handleBack', {});
};
onMounted(() => {
  queryProjectWithQuestionsApiFunc();
});

watchEffect(() => {
  if (leftOrgidCard.value && treeOrgidRef.value) {
    if (Array.isArray(treeOrgidRef.value)) {
      treeOrgidRef.value.forEach((tree) => {
        if (tree && typeof tree.filter === 'function') {
          tree.filter(keywords.value);
        }
      });
    } else {
      treeOrgidRef.value.filter(keywords.value);
    }
  }
});
//抛出getQuestionDirectory方法
defineExpose({
  getQuestionDirectory,
});
</script>

<style lang="scss" scoped>
.bankBoxLef {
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
</style>
