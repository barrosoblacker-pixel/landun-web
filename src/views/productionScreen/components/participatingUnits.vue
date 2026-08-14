<template>
  <div style="overflow: hidden" class="flex flex-col">
    <div class="tableHeader">
      <div class="tableHeader_item num">序号</div>
      <div class="tableHeader_item">项目名称</div>
      <div class="tableHeader_item org">标段号</div>
      <div class="tableHeader_item">单位名称</div>
    </div>
    <div style="overflow: hidden" class="flex-1">
      <Vue3SeamlessScroll v-if="dataList?.length > 0" :list="dataList" class="seamless-warp" :step="0.15" direction="up" :hover="true">
        <ul>
          <div :class="{ tableItem: true, evenItem: getIndexType(index) }" v-for="(item, index) in dataList" :key="item.id">
            <div class="infoItem num">{{ index + 1 }}</div>
            <div class="infoItem">{{ item.projectName }}</div>
            <div class="infoItem org">{{ item.code }}</div>
            <div class="infoItem">{{ item.name }}</div>
          </div>
        </ul>
      </Vue3SeamlessScroll>
      <div class="h-full flex justify-center items-center" v-else style="position: relative">
        <div class="empty-text">
          <div style="position: absolute; top: 0.1rem; left: 1rem">暂无数据</div>
          <img src="@/assets/icons/screenIcons/empty.png" alt="" />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, defineProps, watch } from 'vue';
import { Vue3SeamlessScroll } from 'vue3-seamless-scroll';
import { querySelectionList } from '@/data/IdentityInterface';

const props = defineProps({
  selectProjectId: {
    type: [String, Number],
    default: null,
    required: false,
  },
});

const dataList = ref([]);

function getIndexType(index) {
  return index % 2 == 0;
}

const identityPriority = {
  CONSTRUCTION_SECTION: 1, //'建设单位/现场管理机构',
  SUPERVISOR_SECTION: 2, // '监理标段',
  CONSTRUCTION_COMPANY_SECTION: 3, //'施工标段',
};

// 按照进行排列，建设、监理、施工
const sortedRes = (res) => {
  if (!Array.isArray(res)) return [];
  return res.sort((a, b) => {
    const priorityA = identityPriority[a.type];
    const priorityB = identityPriority[b.type];

    if (priorityA !== priorityB) {
      return priorityA - priorityB;
    }
    return (a.sort || 0) - (b.sort || 0);
  });
};

// 查询当前项目下的标段
const getSelectionList = (projectId) => {
  const targetId = projectId;
  if (!targetId) return;
  querySelectionList({
    projectId,
  }).then((res) => {
    dataList.value = sortedRes(res);
  });
};

watch(
  () => props.selectProjectId,
  (id) => {
    getSelectionList(id);
  },
  { immediate: true, deep: true }
);
</script>
<style scoped lang="scss">
.tableHeader {
  display: flex;
  background-color: #063d6d;
  color: rgba(255, 255, 255, 0.8);
  padding: 0.3rem 0;
  &_item {
    flex: 3;
    text-align: center;
  }
  .num {
    flex: 1;
  }
  .org {
    flex: 2;
  }
}
.tableItem {
  display: flex;
  background-color: #255783;
  color: rgba(255, 255, 255, 0.8);
  .infoItem {
    flex: 3;
    padding: 0.3rem 0;

    text-align: center;
    white-space: nowrap; /* 禁止换行 */
    overflow: hidden; /* 隐藏溢出内容 */
    text-overflow: ellipsis; /* 溢出部分用省略号代替 */
  }
  .num {
    flex: 1;
  }
  .org {
    flex: 2;
  }
}
.evenItem {
  background-color: #144a79;
}

.empty-text {
  text-align: center;
  position: absolute;
  color: #098cff;
}
</style>
