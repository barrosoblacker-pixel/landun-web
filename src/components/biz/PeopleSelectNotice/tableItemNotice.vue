<template>
  <el-row :gutter="20">
    <el-col :span="12" v-if="bidSectionInfo?.orgCode !== 'w'">
      <div class="keyWords">
        <div class="label">{{ '关键字:' }}</div>
        <el-input clearable @keydown.enter="handleChange" @input="handleChange" v-model="queryParams.searchValue" placeholder="关键字" />
      </div>
    </el-col>
    <template v-else>
      <el-col :span="10">
        <div class="keyWords">
          <div class="label">{{ '施工队伍:' }}</div>
          <el-select clearable @change="selectConstructionTeam" v-model="queryParams.departmentName" placeholder="请选择">
            <el-option v-for="item in constructionTeamOpts" :key="item.value" :label="item.label" :value="item.value"></el-option>
          </el-select>
        </div>
      </el-col>
      <el-col :span="10">
        <div class="keyWords">
          <div class="label">{{ '施工班组:' }}</div>
          <el-select
            v-model="queryParams.postName"
            placeholder="请选择"
            @change="handleChange"
            :loading="selectLoading"
            clearable
            style="width: 240px">
            <el-option v-for="item in classGroupOpts" :key="item.value" :label="item.label" :value="item.value"></el-option>
          </el-select>
        </div>
      </el-col>
    </template>
    <el-col :span="24">
      <el-table
        ref="TableRef"
        row-key="id"
        v-loading="loading"
        :data="tableData"
        :max-height="300"
        @select="(val: Array<innerListItem>, row: innerListItem) => handleSelectionChange(data?.orgName || '', val, row)"
        @select-all="handleSelectionAll">
        <el-table-column type="selection" width="55" align="center" />
        <el-table-column prop="name" label="姓名" align="center"></el-table-column>
        <template v-if="data?.orgCode === 'w'">
          <el-table-column prop="departmentName" label="施工队伍" align="center">
            <template #default="{ row }">{{ row?.departmentName || '-' }}</template>
          </el-table-column>
          <el-table-column v-if="data?.orgCode === 'w'" prop="postName" label="施工班组" align="center">
            <template #default="{ row }">{{ row?.postName || '-' }}</template>
          </el-table-column>
        </template>
        <template v-else>
          <el-table-column prop="departmentName" label="部门" align="center">
            <template #default="{ row }">{{ row?.departmentName || '-' }}</template>
          </el-table-column>
          <el-table-column prop="postName" label="岗位" align="center">
            <template #default="{ row }">{{ row?.postName || '-' }}</template>
          </el-table-column>
        </template>
      </el-table>
    </el-col>
  </el-row>
</template>

<script setup lang="ts">
import { useLoading } from '@/composables/useLoading';
import { getWorkCrewList } from '@/data/bidSectionGroup/bidSectionGroup';
import { getUnitUserList } from '@/data/globalData';
import { PeopleSelectOrgType } from '@/types/global';
import { debounce, uniqBy } from 'lodash';
import { watch, inject, nextTick, onMounted, ref } from 'vue';
const { loading, wrapLoading } = useLoading();
interface innerListItem {
  id?: string | number;
  name?: string;
  departmentName?: string;
  postName?: string;
  orgCode?: string;
}

interface QueryParams {
  departmentName?: string;
  postName?: string;
  searchValue?: string;
}

interface OptionsTypes {
  value: string;
  label: string;
}

interface EnumParams {
  id: string;
  name: string;
}
const props = defineProps({
  data: {
    type: Object as () => PeopleSelectOrgType,
    default: () => {},
  },
  innerValue: {
    type: Array as () => Array<innerListItem>,
    default: () => [],
  },
});

const emits = defineEmits(['update:innerValue']);
// 人员表格数据
const tableData = ref<Array<innerListItem>>([]);
const modelOpen = inject('modelOpen', ref(false));
const changeTags: (type: string, selection: Array<innerListItem>) => void = inject('changeTags')!;
const TableRef = ref();
const tableTotal = ref(0);
const bidSectionInfo = ref<PeopleSelectOrgType>({});

// 施工队伍枚举
const constructionTeamOpts = ref<Array<OptionsTypes>>([]);
// 施工班组枚举
const classGroupOpts = ref<Array<OptionsTypes>>([]);
const paginationParams = ref<{ pageNumber: number; pageSize: number }>({ pageNumber: 1, pageSize: 10 });
// 查询参数
const queryParams = ref<QueryParams>({});
const selectLoading = ref(false);
const selectedUserList = ref<Array<innerListItem>>();
// 全选数据
const allSelect = ref<Array<innerListItem>>([]);
// 查询参数变化事件
const handleChange = debounce(async () => {
  handleGetUserListByOrg();
  toggleSelection(tableData.value || [], selectedUserList.value || []);
  emits('update:innerValue', selectedUserList.value || []);
}, 800);

// table默认勾选
const toggleSelection = (rows: Array<innerListItem>, selectedData: Array<innerListItem>) => {
  const selectKeys = selectedData.map((item) => item.id);
  if (rows) {
    rows.forEach((row: innerListItem) => {
      if (selectKeys.includes(row.id)) {
        // 判断当前行是否为默认回显行  数组多个数据回显情况
        TableRef.value.toggleRowSelection(row, true); // 默认勾选
      } else {
        TableRef.value.toggleRowSelection(row, false); // 不选中
      }
    });
  } else {
    TableRef.value.clearSelection();
  }
};

onMounted(() => {
  nextTick(async () => {
    bidSectionInfo.value = JSON.parse(JSON.stringify(props.data));
    if (bidSectionInfo.value?.orgCode === 'w') {
      const res = await getWorkCrewList({ status: true });
      constructionTeamOpts.value = (res.data as Array<EnumParams>).map((item) => {
        return {
          value: item.id,
          label: item.name,
        };
      });
    }
    const initTableList = await handleGetUserListByOrg();
    if (bidSectionInfo.value?.initData?.length) {
      const ids = bidSectionInfo.value?.initData.map((item) => item?.id || '');
      const newData = initTableList?.filter((item) => ids.includes(item.id || ''));
      emits('update:innerValue', newData || []);
    }
  });
});

const handleGetUserListByOrg = () => {
  return wrapLoading(async () => {
    const result = await getUnitUserList({
      ...queryParams.value,
      ...paginationParams.value,
      orgId: props.data?.orgId,
    });
    tableData.value = (result?.rows || []).map((item) => ({
      id: item?.id,
      name: item?.name,
      departmentName: item?.departmentName,
      postName: item?.postName,
      orgId: item?.orgId,
      orgName: item?.orgName,
      orgCode: item?.orgCode,
    }));
    tableTotal.value = result?.rows?.length || 0;
    return result?.rows ?? [];
  });
};

// 选择施工队伍
const selectConstructionTeam = async (val: string) => {
  queryParams.value.postName = undefined;
  handleChange();
  if (!val) return (classGroupOpts.value = []);
  // 查询施工班组
  selectLoading.value = true;
  const res = await getWorkCrewList({ status: true }).finally(() => (selectLoading.value = false));
  classGroupOpts.value = res.data.map((item) => {
    return {
      value: item.id,
      label: item.name,
    };
  });
};

// 多选框选中数据
const handleSelectionChange = (type: string, selection: Array<innerListItem>, row: innerListItem) => {
  let list: Array<innerListItem>;
  const allData: Array<innerListItem> = uniqBy([...(selectedUserList.value || [])], 'id');
  if (allData.some((item) => item?.id === row?.id)) {
    list = allData.filter((item) => item?.id !== row?.id);
  } else {
    list = uniqBy([...(selection || []), ...(allData || [])], 'id');
  }
  // 更新 selectedUserList
  selectedUserList.value = selection || [];
  // emits('update:innerValue', list || []);
  // 同步更新父级tags
  changeTags(type, list);
};

// 全选事件
const handleSelectionAll = (selection: Array<innerListItem>) => {
  if (selection?.length) {
    allSelect.value = selection || [];
  }
  if (selection?.length) {
    const list = uniqBy([...(selectedUserList.value || []), ...allSelect.value], 'id');
    // emits('update:innerValue', list || []);
    // 同步更新父级tags
    changeTags(props?.data?.orgName || '', list);
  } else {
    const keys = allSelect.value.map((item) => item?.id) || [];
    const list = selectedUserList.value?.filter((item) => !keys.includes(item?.id));
    // emits('update:innerValue', list || []);
    // 同步更新父级tags
    changeTags(props?.data?.orgName || '', list || []);
  }
};

watch(
  [() => props.innerValue, () => modelOpen.value, () => tableData.value],
  ([newValue, newOpenState, list]) => {
    if (newOpenState && list?.length) {
      nextTick(() => {
        if (tableData.value.length) {
          toggleSelection(tableData.value, newValue || []);
          if (props?.data?.orgName) changeTags(props?.data?.orgName, newValue || []);
          selectedUserList.value = newValue || [];
        }
      });
    }
  },
  { deep: true }
);
</script>
<style scoped lang="scss">
.keyWords {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  padding-bottom: 20px;

  .label {
    // min-width: 80px;
    font-weight: bold;
    width: auto;
    white-space: nowrap;
    padding-right: 8px;
  }
}
</style>
