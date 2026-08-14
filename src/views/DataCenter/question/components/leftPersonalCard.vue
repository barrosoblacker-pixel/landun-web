<template>
  <div class="h-full bankBoxLef">
    <!-- 个人题库展示 -->
    <div class="title mb-10px cursor-pointer flex items-center" @click="handleBack" v-if="leftAccountIdCard">
      <el-icon size="20" color="#3F97F8" class="">
        <workInfoBack />
      </el-icon>
      <span style="margin-left: 15px; color: #3f97f8">{{ '返回' }}</span>
    </div>
    <div style="display: flex">
      <el-input v-if="leftAccountIdCard" v-model="keywords" placeholder="题库名称" :suffix-icon="Search" clearable />
      <el-input v-else v-model="keywords" placeholder="姓名" :suffix-icon="Search" clearable />
      <!-- <el-icon :size="30">
        <AddFolder v-if="props.activeTab == 'COMMON'" @click="handleAddBank" style="margin-left: 8px; cursor: pointer"></AddFolder>
      </el-icon> -->
    </div>
    <div class="mt-10px">
      <div v-if="leftAccountIdCard">
        <el-tree
          v-loading="treeLoading"
          style="width: 100%"
          ref="treePersonalRef"
          node-key="id"
          :data="bankOptions"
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
      <div v-else>
        <div
          class="text-sm mb-2 bg-[#fafbfb] rounded-md p-2 cursor-pointer"
          v-for="row in leftProjectList"
          :key="row.id"
          @click="handleItemClick(row)"
          :class="{ 'active-card': leftAccountId === row.id }">
          <div class="'flex flex-col justify-between gap-y-1'">
            <div class="flex justify-between items-center mb-1">
              <el-text class="name-truncate"> {{ row.userName }} </el-text>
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
import { onMounted, ref, watchEffect, computed } from 'vue';
import { queryUserBankApi, questionDirectory } from '@/data/onlineLearningApi/questionMangerApi.js';
const emit = defineEmits(['LefthandleNodeClick', 'handleBack']);
const props = defineProps({
  activeTab: {
    type: String,
    default: 'COMMON',
  },
});
const keywords = ref('');
const leftPersonalListRaw = ref([]);
const leftProjectList = computed(() => {
  if (!keywords.value) return leftPersonalListRaw.value;
  return leftPersonalListRaw.value.filter((item) => (item.userName || '').toLowerCase().includes(keywords.value.toLowerCase()));
});
const leftAccountId = ref('');
const leftAccountIdCard = ref(false);
const queryProjectWithQuestionsApiFunc = async () => {
  if (!leftAccountIdCard.value) {
    queryUserBankApi({}).then((res) => {
      if (res.data.code === 200) {
        leftPersonalListRaw.value = res.data.data || [];
      }
    });
  }
};
const handleItemClick = (row) => {
  leftAccountIdCard.value = true;
  leftAccountId.value = row.id;
  getQuestionDirectory();
};
// 树相关状态
// const keywords = ref('');
const treePersonalRef = ref(null);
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
    accountId: leftAccountId.value,
    // queryType: 1,
    // projectId: leftAccountId.value,
    createType: props.activeTab === 'COMMON' ? '0' : '1', //公共题库传0 其余传1
  };
  try {
    const res = await questionDirectory(params);
    if (res.data.code === 200 && res.data) {
      bankOptions.value = res.data.data;
      if (bankOptions.value.length > 0) {
        currentKey.value = bankOptions.value[0].id;
        emit('LefthandleNodeClick', bankOptions.value[0]);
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
  treePersonalRef.value?.setCurrentKey(data.id);
  emit('LefthandleNodeClick', data);
};
// 返回上一级 抛出事件
const handleBack = () => {
  leftAccountIdCard.value = false;
  // leftAccountId.value = '';
  keywords.value = '';
  emit('handleBack', {});
};
onMounted(() => {
  queryProjectWithQuestionsApiFunc();
});

watchEffect(() => {
  if (leftAccountIdCard.value && treePersonalRef.value) {
    treePersonalRef.value.filter(keywords.value);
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
