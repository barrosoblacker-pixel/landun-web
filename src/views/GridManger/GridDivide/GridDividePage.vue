<template>
  <div class="w-full h-full overflow-hidden flex flex-col bg-[#ffffff] rounded-6 px-4 py-3">
    <SearchForm
      :form-config="[]"
      title="网格划分"
      placeholder="请输入网格名称"
      customKey="keywords"
      preserve-single-batch-order
      @search="searchChang"
      @value-change="handleValueChange">
      <template #titleContent>
        <div class="flex gap-4 items-end">
          <div class="flex items-center gap-4">
            <div class="flex items-center gap-1" v-for="(tag, index) in statusTagList" :key="index">
              <div class="dotClass" :style="{ backgroundColor: tag.bgColor }"></div>
              <span :style="{ color: tag.bgColor }">{{ tag.text }}</span>
            </div>
          </div>
        </div>
      </template>
      <template #buttonGroup>
        <div>
          <el-button class="batch-btn" v-permission="'system:gridDivide:addPerson'" type="primary" @click="addPerson" :disabled="disabledBtn"
            >责任人划分</el-button
          >
          <el-button v-permission="'system:gridDivide:add'" type="primary" @click="addGrid('add')" :disabled="disabledBtn">新增</el-button>
        </div>
      </template>
    </SearchForm>
    <!-- <div class="w-full flex items-center justify-between pb-3">
      <div>
        <el-button v-permission="'system:gridDivide:add'" type="primary" @click="addGrid('add')" plain :disabled="disabledBtn">新增</el-button>
        <el-button v-permission="'system:gridDivide:addPerson'" type="primary" plain @click="addPerson" :disabled="disabledBtn">责任人划分</el-button>
      </div>
      <div class="flex gap-4 items-end">
        <div class="flex items-center gap-4">
          <div class="flex items-center gap-1" v-for="(tag, index) in statusTagList" :key="index">
            <div class="dotClass" :style="{ backgroundColor: tag.bgColor }"></div>
            <span :style="{ color: tag.bgColor }">{{ tag.text }}</span>
          </div>
        </div>
        <inputSearch hintText="网格名称" class="search-input" input-width="300px" @search-change="searchChang"></inputSearch>
      </div>
    </div> -->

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
              v-for="(item, idx) in row.items"
              :key="idx"
              popper-class="custom-tooltip-popper"
              :enterable="false"
              class="box-item"
              effect="light"
              :content="formatTooltipContent(item)"
              placement="top-start"
              :disabled="!item.adminList || item.adminList.length === 0">
              <div
                class="p-3 rounded-lg border cursor-pointer transition-all h-[80px] relative"
                :style="{ backgroundColor: getCardClass(item), borderStyle: 'none' }"
                @click.stop="handleDetails(item)">
                <div class="text-sm font-medium text-gray-800 truncate ellipsis-multiline" style="text-align: left">
                  {{ item.gridName }}
                </div>
                <div class="absolute bottom-2 right-2 flex text-xs">
                  <el-button v-permission="'system:gridDivide:edit'" type="primary" :disabled="disabledBtn" link @click.stop="addGrid('edit', item)"
                    >编辑</el-button
                  >
                  <el-button v-permission="'system:gridDivide:delete'" type="danger" :disabled="disabledBtn" link @click.stop="deleteGrid(item)"
                    >删除</el-button
                  >
                </div>
              </div>
            </el-tooltip>
          </div>
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增/编辑网格 -->
    <AddGridDialog ref="dialogRef" @success="getGridAreaData" />
    <!-- 网格责任人 -->
    <GridPerson ref="gridPersonRef" />
    <!-- 详情 -->
    <GridDetails ref="gridDetailsRef" />
  </div>
</template>
<script setup>
import { ref, watch, computed } from 'vue';
import AddGridDialog from '@/views/GridManger/components/AddGridDialog.vue';
import GridDetails from '@/views/GridManger/components/GridDetails.vue';
import GridPerson from '@/views/GridManger/components/GridPerson.vue';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';

import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();

import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const { orgList, sectionId, sectionList } = storeToRefs(useSectionStore());

import { queryGridList, deleteGridCardlist } from '@/data/gridManger/gridManger.js';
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
const queryParams = ref({
  // orgId: orgId,
  projectId: projectId,
  orgIds: orgList.value.map((item) => item.id).length ? orgList.value.map((item) => item.id) : orgId ? [orgId] : [],
  sort: 'ASC',
});
const disabledBtn = ref(false);
const dialogRef = ref();
const gridPersonRef = ref();
const gridDetailsRef = ref();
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

const identityPriority = {
  CONSTRUCTION_SECTION: 1, //'建设单位/现场管理机构',
  SUPERVISOR_SECTION: 2, // '监理标段',
  CONSTRUCTION_COMPANY_SECTION: 3, //'施工标段',
};

const gridGroupData = ref([]);

const getCardClass = (item) => {
  switch (item.preparationType) {
    case 'ASSOCIATED':
      return 'rgba(255, 250, 215, 1)';
    case 'UNASSOCIATED':
      return '#DEEFFF';
    case 'DANGEROUS':
      return '#FFE7D6';
    case 'Extremely_DANGEROUS':
      return '#FFE3E3';
    default:
      return '';
  }
};

const addGrid = (type, item) => {
  dialogRef.value.open(type, item);
};

const isShowBorder = computed(() => {
  return gridGroupData.value?.length > 0 ? true : false;
});

// const sortedRes = (res) => {
//   if (!Array.isArray(res)) return [];
//   return res.sort((a, b) => {
//     const priorityA = identityPriority[a.type];
//     const priorityB = identityPriority[b.type];

//     if (priorityA !== priorityB) {
//       return priorityA - priorityB;
//     }
//     return (a.sort || 0) - (b.sort || 0);
//   });
// };

const deleteGrid = (item) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    const { msg } = await deleteGridCardlist([item.id]);
    ElMessage.success(msg);
    getGridAreaData();
  });
};

// 新增责任人划分
const addPerson = () => {
  gridPersonRef.value.open();
};

// 获取网格详情
const handleDetails = (row) => {
  gridDetailsRef.value.open(row);
};

const searchChang = (gridName) => {
  queryParams.value.gridName = gridName.keywords;

  getGridAreaData();
};
const handleValueChange = (val) => {
  queryParams.value = { ...queryParams.value, ...val };
};
//  查询网格管理列表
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

watch(
  () => sectionId.value,
  (sectionId) => {
    if (orgId === sectionId) {
      disabledBtn.value = false;
    } else {
      disabledBtn.value = true;
    }
  },
  { deep: true, immediate: true }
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

.gap-4 {
  gap: 1rem;
}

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

:deep(.el-table .el-table__cell) {
  padding: 15px 0 !important;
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
</style>
