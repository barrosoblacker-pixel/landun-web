<template>
  <!-- 所有网格 -->
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!-- <div class="flex items-center gap-4 pb-3">
      <div class="flex items-center gap-1" v-for="(tag, index) in statusTagList" :key="index">
        <div class="dotClass" :style="{ backgroundColor: tag.bgColor }"></div>
        <span :style="{ color: tag.bgColor }">{{ tag.text }}</span>
      </div>
    </div> -->
    <SearchForm
      :class="userIdentity.type !== 'ADMIN' ? 'pt-4' : ''"
      :form-config="[]"
      title="所有网格"
      placeholder="请输入网格名称"
      customKey="keywords"
      preserve-single-batch-order
      @search="searchChang"
      @value-change="handleValueChange">
      <template #titleContent>
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-1" v-for="(tag, index) in statusTagList" :key="index">
            <div class="dotClass" :style="{ backgroundColor: tag.bgColor }"></div>
            <span :style="{ color: tag.bgColor }">{{ tag.text }}</span>
          </div>
        </div>
      </template>
    </SearchForm>
    <el-table
      v-loading="loading"
      :border="isShowBorder"
      :data="gridGroupData"
      :show-header="false"
      :cell-style="{ 'font-size': '14px', color: '#A9B9D3', 'text-align': 'center' }"
      style="width: 100%; flex: 1; min-height: 0">
      <template #empty>
        <el-empty class="w-full" description="暂无数据" :image-size="130" />
      </template>
      <el-table-column prop="groupKey" width="100px">
        <template #default="{ row }">
          <div class="text-sm font-semibold text-gray-700">{{ row.groupKey }}</div>
        </template>
      </el-table-column>
      <el-table-column prop="items" width="calc(100% - 100px)">
        <template #default="{ row }">
          <div class="grid grid-cols-5 gap-3 w-full">
            <el-tooltip
              popper-class="custom-tooltip-popper"
              :enterable="false"
              v-for="(item, idx) in row.items"
              :key="idx"
              class="box-item"
              effect="light"
              :content="formatTooltipContent(item)"
              placement="top-start"
              :disabled="!item.adminList || item.adminList.length === 0">
              <div
                class="p-3 rounded-lg border cursor-pointer transition-all h-[80px] relative"
                :style="{ backgroundColor: getCardClass(item), borderStyle: 'none', display: 'flex', alignItems: 'center' }"
                @click.stop="handleDetails(item)">
                <div class="text-sm font-medium text-gray-800 truncate ellipsis-multiline">
                  {{ item.gridName }}
                </div>
              </div>
            </el-tooltip>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <!-- 详情 -->
    <GridDetails ref="gridDetailsRef" />
  </div>
</template>
<script setup>
import { ref, computed, watch } from 'vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';

import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const { orgList, sectionList } = storeToRefs(useSectionStore());

import { queryGridList } from '@/data/gridManger/gridManger.js';

import GridDetails from '@/views/GridManger/components/GridDetails.vue';
const statusTagList = ref([
  {
    bgColor: 'rgba(255, 197, 197, 1)',
    text: '存在超危大工程',
  },
  {
    bgColor: 'rgba(255, 213, 183, 1)',
    text: '存在危大工程',
  },
  {
    bgColor: 'rgba(255, 226, 37, 1)',
    text: '已关联单元划分',
  },
  {
    bgColor: 'rgba(108, 184, 255, 1)',
    text: '未关联单元划分',
  },
]);

const queryParams = ref({
  // orgId: orgId,
  projectId: projectId,
  orgIds: orgList.value.map((item) => item.id).length ? orgList.value.map((item) => item.id) : orgId ? [orgId] : [],
  sort: 'ASC',
  oneself: false,
});

const identityPriority = {
  CONSTRUCTION_SECTION: 1, //'建设单位/现场管理机构',
  SUPERVISOR_SECTION: 2, // '监理标段',
  CONSTRUCTION_COMPANY_SECTION: 3, //'施工标段',
};

const gridDetailsRef = ref();

const gridGroupData = ref([]);

const getCardClass = (item) => {
  switch (item.preparationType) {
    case 'ASSOCIATED': //已关联单元划分
      return 'rgba(255, 250, 215, 1)';
    case 'UNASSOCIATED': //未关联单元划分
      return '#DEEFFF';
    case 'DANGEROUS':
      return '#FFE7D6';
    case 'Extremely_DANGEROUS':
      return '#FFE3E3';
    default:
      return '';
  }
};

const handleDetails = (row) => {
  gridDetailsRef.value.open(row);
};

const isShowBorder = computed(() => {
  return gridGroupData.value?.length > 0 ? true : false;
});

const formatTooltipContent = (item) => {
  if (!item.adminList || item.adminList.length === 0) return '';

  const groupMap = {};
  item.adminList.forEach((admin) => {
    if (!groupMap[admin.groupName]) {
      groupMap[admin.groupName] = [];
    }
    groupMap[admin.groupName].push(admin.name);
  });
  let content = '';
  if (item.orgCode) {
    content += `${item.orgCode}：\n`;
  }
  for (const groupName in groupMap) {
    // 对每个分组的姓名去重
    const uniqueNames = [...new Set(groupMap[groupName])];
    content += `${groupName}（${uniqueNames.join('、')}），`;
  }

  return content.replace(/，$/, '');
};

const getGridAreaData = () => {
  wrapLoading(async () => {
    const params = {
      ...queryParams.value,
    };
    const res = await queryGridList(params);
    const groupList = res.data || [];
    const groupMap = {};

    groupList.forEach((item) => {
      const section = item.orgCode;
      const itemType = item.orgType;
      let finalPreparationType = item.preparationType;
      if (finalPreparationType === null) {
        const isGridRiskUnitEmpty = !item.gridRiskUnitList || (Array.isArray(item.gridRiskUnitList) && item.gridRiskUnitList.length === 0);
        finalPreparationType = isGridRiskUnitEmpty ? 'UNASSOCIATED' : 'ASSOCIATED';
      }
      if (!groupMap[section]) {
        groupMap[section] = {
          groupKey: section,
          items: [],
          type: itemType,
        };
      }
      groupMap[section].items.push({ ...item, preparationType: finalPreparationType });
    });

    const sortedGroupData = Object.values(groupMap).sort((a, b) => {
      const priorityA = identityPriority[a.type] || 4;
      const priorityB = identityPriority[b.type] || 4;
      return priorityA - priorityB;
    });

    // 赋值给渲染数据
    gridGroupData.value = sortedGroupData;
  });
};
const searchChang = (gridName) => {
  queryParams.value.gridName = gridName.keywords;

  getGridAreaData();
};
const handleValueChange = (val) => {
  queryParams.value = { ...queryParams.value, ...val };
};
watch(
  [orgList, sectionList],
  ([newOrgList, sectionList]) => {
    const isJsOrg = newOrgList?.findIndex((item) => item.type === 'CONSTRUCTION_SECTION');
    if (isJsOrg !== -1 && userIdentity.value.type !== 'ADMIN') {
      queryParams.value.orgIds = sectionList?.map((item) => item?.id ?? '').filter(Boolean);
    } else {
      queryParams.value.orgIds = newOrgList?.map((item) => item?.id ?? '').filter(Boolean);
    }
    getGridAreaData();
  },
  { immediate: true, deep: true }
);
</script>
<style scoped lang="scss">
.dotClass {
  width: 10px;
  height: 10px;
  background: inherit;
  border: none;
  border-radius: 2px;
}

// 调整标签和搜索框的对齐
.gap-4 {
  gap: 1rem;
}
// 卡片样式补充
.grid-cols-5 {
  grid-template-columns: repeat(5, 1fr);
}
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}

::v-deep(.el-table tbody tr:hover > td) {
  background-color: transparent !important;
}

.ellipsis-multiline {
  white-space: normal;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  text-overflow: ellipsis;
  word-break: break-word;
}

:deep(.el-table .el-table__cell) {
  padding: 15px 0 !important;
}

:deep(.custom-tooltip-popper) {
  max-width: 300px;
}
</style>
