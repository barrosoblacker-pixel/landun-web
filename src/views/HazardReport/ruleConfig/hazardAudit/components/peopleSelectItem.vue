<script setup lang="ts">
// import { getBuildPart, getBuildTeam, queryPeopleListBboutBidSection } from '@/api/system/people';
// import { BidSectionGroupType } from '@/api/system/people/types';
import { debounce, uniqBy } from 'lodash';
import { inject, nextTick, onMounted, Ref, ref, watch } from 'vue';
interface innerListItem {
  id?: string | number;
  nickName?: string;
  departmentName?: string;
  postName?: string;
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

// interface EnumParmas {
//   id: string;
//   name: string;
// }
const props = defineProps({
  data: {
    type: Object,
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
// 表格loading开关
const loading = ref(false);
const modelOpen = inject('modelOpen', ref(false));
const selectAllowed = inject('selectAllowed') as Ref<boolean>;
const parentSelected = inject('selectedUserList') as Ref<innerListItem[]>;
const changeTags: (type: string, selection: Array<innerListItem>) => void = inject('changeTags')!;
const TableRef = ref();
// const tableTotal = ref(0);
// const bidSecitonInfo = ref<BidSectionGroupType>({});
// 施工队伍枚举
const constructionTeamOpts = ref<Array<OptionsTypes>>([]);
// 施工班组枚举
const classGroupOpts = ref<Array<OptionsTypes>>([]);
// 查询参数
const queryParams = ref<QueryParams>({});
const selectloading = ref(false);
const selectedUserList = ref<Array<innerListItem>>();
// 全选数据
const allSelect = ref<Array<innerListItem>>([]);
// 查询参数变化事件
const handleChange = debounce(async () => {
  // const bidSectionId =
  //   bidSecitonInfo.value?.bidSectionType === 'w'
  //     ? String(`${bidSecitonInfo.value.deptId}${bidSecitonInfo.value.bidSectionType}`)
  //     : String(bidSecitonInfo.value.deptId);
  // const params = { ...queryParams.value, deptIds: [bidSectionId] };
  // await queryPeopleListBboutBidSection(params)
  //   .then((res) => {
  //     tableData.value = ((res?.data as Array<innerListItem>) || []).map((item) => ({
  //       id: item?.id,
  //       nickName: item?.nickName,
  //       departmentName: item?.departmentName,
  //       postName: item?.postName,
  //     }));
  //     tableTotal.value = res?.data?.length || 0;
  //   })
  //   .finally(() => {
  //     loading.value = false;
  //     toggleSelection(tableData.value || [], selectedUserList.value || []);
  //     emits('update:innerValue', selectedUserList.value || []);
  //   });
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
    loading.value = true;
    // bidSecitonInfo.value = JSON.parse(JSON.stringify(props.data));
    // const bidSectionId =
    //   bidSecitonInfo.value?.bidSectionType === 'w'
    //     ? String(`${bidSecitonInfo.value.deptId}${bidSecitonInfo.value.bidSectionType}`)
    //     : String(bidSecitonInfo.value.deptId);
    // if (bidSecitonInfo.value?.bidSectionType === 'w') {
    // const res = await getBuildPart(String(bidSecitonInfo.value?.bidSectionId || ''));
    // constructionTeamOpts.value = (res.data as Array<EnumParmas>).map((item) => {
    //   return {
    //     value: item.id,
    //     label: item.name,
    //   };
    // });
    // }
    // const params = { ...queryParams.value, deptIds: [bidSectionId] };
    // await queryPeopleListBboutBidSection(params)
    //   .then((res) => {
    //     tableData.value = ((res?.data as Array<innerListItem>) || []).map((item) => ({
    //       id: item?.id,
    //       nickName: item?.nickName,
    //       departmentName: item?.departmentName,
    //       postName: item?.postName,
    //     }));
    //     tableTotal.value = res?.data?.length || 0;
    //     if (bidSecitonInfo.value?.initData?.length) {
    //       const ids = bidSecitonInfo.value?.initData.map((item) => item?.id || '');
    //       const newData = ((res?.data as Array<innerListItem>) || []).filter((item) => ids.includes(item.id || ''));
    //       emits('update:innerValue', newData || []);
    //     }
    //   })
    //   .finally(() => {
    //     loading.value = false;
    //   });
  });
});

// 选择施工队伍
const selectConstructionTeam = async (val: string) => {
  queryParams.value.postName = undefined;
  handleChange();
  if (!val) return (classGroupOpts.value = []);
  // 查询施工班组
  selectloading.value = true;
  // const res = await getBuildTeam(val).finally(() => (selectloading.value = false));
  // classGroupOpts.value = (res.data as Array<EnumParmas>).map((item) => {
  //   return {
  //     value: item.id,
  //     label: item.name,
  //   };
  // });
};

// 多选框选中数据
const handleSelectionChange = (type: string, selection: Array<innerListItem>, row: innerListItem) => {
  let list: Array<innerListItem> = [];
  const allData: Array<innerListItem> = uniqBy([...(selectedUserList.value || [])], 'id');
  if (allData.some((item) => item?.id === row?.id)) {
    list = allData.filter((item) => item?.id !== row?.id);
  } else {
    list = uniqBy([...(selection || []), ...(allData || [])], 'id');
  }
  // 更新 selectedUserList
  selectedUserList.value = selection || [];
  emits('update:innerValue', list || []);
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
    emits('update:innerValue', list || []);
    // 同步更新父级tags
    changeTags(props?.data?.bidSectionName || '', list);
  } else {
    const keys = allSelect.value.map((item) => item?.id) || [];
    const list = selectedUserList.value?.filter((item) => !keys.includes(item?.id));
    emits('update:innerValue', list || []);
    // 同步更新父级tags
    changeTags(props?.data?.bidSectionName || '', list || []);
  }
};

watch(
  [() => props.innerValue, () => modelOpen.value, () => tableData.value],
  ([newValue, newOpenState, list]) => {
    if (newOpenState && list?.length) {
      nextTick(() => {
        if (tableData.value.length) {
          toggleSelection(tableData.value, newValue || []);
          changeTags(props?.data?.bidSectionName || '', newValue || []);
          selectedUserList.value = newValue || [];
        }
      });
    }
  },
  { deep: true }
);
</script>

<template>
  <el-row :gutter="20">
    <!-- <el-col :span="12" v-if="bidSecitonInfo?.bidSectionType !== 'w'">
      <div class="keyWords">
        <div class="label">{{ '关键字:' }}</div>
        <el-input clearable @keydown.enter="handleChange" @input="handleChange" v-model="queryParams.searchValue" placeholder="关键字" />
      </div>
    </el-col> -->
    <!-- v-else -->
    <template>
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
            :loading="selectloading"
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
        @select="(val: Array<innerListItem>, row: innerListItem) => handleSelectionChange(data?.bidSectionName || '', val, row)"
        @select-all="handleSelectionAll">
        <el-table-column
          :selectable="(row) => selectAllowed || !!~parentSelected.findIndex((item) => item.id === row.id)"
          type="selection"
          width="55"
          align="center" />
        <el-table-column prop="nickName" label="姓名" align="center"></el-table-column>
        <template v-if="data?.bidSectionType === 'w'">
          <el-table-column prop="departmentName" label="施工队伍" align="center">
            <template #default="{ row }">{{ row?.departmentName || '-' }}</template>
          </el-table-column>
          <el-table-column v-if="data?.bidSectionType === 'w'" prop="postName" label="施工班组" align="center">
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
