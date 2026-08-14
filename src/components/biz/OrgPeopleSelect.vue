<script setup lang="ts">
import { nextTick, ref } from 'vue';
import { uniqBy } from 'lodash';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { getUnitUserList } from '@/data/globalData';
import { useLoading } from '@/composables/useLoading';
import DefaultDialog from './DefaultDialog.vue';
import BasePagination from '../base/BasePagination.vue';
import InputSearch from './inputSearch.vue';
import { UserManage } from '@/data/userManage/userManage';
const { userIdentity } = storeToRefs(useUserStore());
const { loading: tableLoading, wrapLoading: wrapTableLoading } = useLoading();
let emits = defineEmits(['change']);
const props = defineProps({
  customOrg: {
    type: String,
    default: () => '',
  },
  excludeIdentityTypes: {
    type: Array<string>,
    default: () => ['WORKER'],
  },
});
// 人员表格数据
const peopleData = ref<UserManage[]>([]);
const multipleTableRef = ref();
const peopleTotal = ref(0);
const modelOpen = ref(false);
const paginationParams = ref<{ pageNumber: number; pageSize: number }>({ pageNumber: 1, pageSize: 10 });
const allSelect = ref<UserManage[]>([]);
// 表格选中数据右侧tag列表
const dynamicTags = ref<UserManage[]>([]);
// 选中人员数据
const selectedUserList = ref<UserManage[]>([]);

// tag删除操作
const handleClose = (tag: UserManage) => {
  dynamicTags.value = dynamicTags.value.filter((item) => item?.id !== tag.id);
  selectedUserList.value = selectedUserList.value.filter((item) => item?.id !== tag?.id);
  if (multipleTableRef.value) {
    peopleData.value.forEach((item) => {
      if (item?.id === tag?.id) {
        multipleTableRef.value.toggleRowSelection(item, false);
      }
    });
  }
};

const reset = () => {
  dynamicTags.value = [];
  selectedUserList.value = [];
  peopleData.value = [];
};

// dialog关闭前
const beforeClose = () => {
  modelOpen.value = false;
  reset();
};

// 表格回显选中事件
const handleToggleRow = (sectionData: UserManage[]) => {
  nextTick(() => {
    const keys = (sectionData || []).map((item) => item?.id);
    peopleData.value.forEach((row) => {
      if (keys.includes(row.id)) {
        // 判断当前行是否为默认回显行  数组多个数据回显情况
        multipleTableRef.value.toggleRowSelection(row, true); // 默认勾选
      } else {
        multipleTableRef.value.toggleRowSelection(row, false);
      }
    });
  });
};

const getPeopleList = (keyWords?: string) => {
  wrapTableLoading(async () => {
    if (keyWords || keyWords?.length) paginationParams.value.pageNumber = 1;
    const result = await getUnitUserList({
      ...paginationParams.value,
      searchValue: keyWords,
      orgId: (props.customOrg || userIdentity.value?.orgId) ?? '',
      status: 'ACTIVE',
      excludeIdentityTypes: props.excludeIdentityTypes ?? [],
    });
    peopleData.value = result.rows ?? [];
    peopleTotal.value = result?.total ?? 0;
    handleToggleRow(selectedUserList.value || []);
  });
};

// 多选框选中数据
const handleSelectionChange = (selection: UserManage[], row: UserManage) => {
  let list: UserManage[] = [];
  const allData: UserManage[] = uniqBy([...(selectedUserList.value || [])], 'id');
  if (allData.some((item) => item?.id === row?.id)) {
    list = allData.filter((item) => item?.id !== row?.id);
  } else {
    list = uniqBy([...(selection || []), ...(allData || [])], 'id');
  }
  // 更新 selectedUserList
  selectedUserList.value = list || [];
  // 更新 dynamicTags
  dynamicTags.value = list || [];
};

// 全选事件
const handleSelectionAll = (selection: UserManage[]) => {
  if (selection?.length) {
    allSelect.value = selection || [];
  }
  if (selection?.length) {
    const list = uniqBy([...selectedUserList.value, ...allSelect.value], 'id');
    selectedUserList.value = list || [];
    dynamicTags.value = list || [];
  } else {
    const keys = allSelect.value.map((item) => item?.id) || [];
    const list = selectedUserList.value?.filter((item) => !keys.includes(item?.id));
    selectedUserList.value = list || [];
    dynamicTags.value = list || [];
  }
};

// 分页器变化事件
const handleChange = async () => {
  getPeopleList();
  selectedUserList.value = selectedUserList.value || [];
};

// dialog确认事件
let saveDialog = () => {
  const data = selectedUserList.value?.map((item) => ({
    accountId: item?.accountId,
    departmentName: item?.departmentName,
    departmentId: item?.departmentId,
    id: item?.id,
    orgId: item.orgId,
    orgName: item?.orgName,
    name: item?.name,
    postName: item?.postName,
    postId: item?.postId,
    roleName: item?.roleName,
    roleId: item?.roleId,
    status: item?.status,
    type: item?.type,
    phoneNumber: item?.phoneNumber,
    idNumber: item?.idNumber,
    approveStatus: item?.approveStatus,
  }));
  emits('change', data);
  beforeClose();
};

defineExpose({
  open: async (data: UserManage[]) => {
    modelOpen.value = true;
    dynamicTags.value = data ?? [];
    selectedUserList.value = data ?? [];
    getPeopleList();
  },
});
</script>
<template>
  <!-- 选择人员列表弹窗 -->
  <DefaultDialog
    title="选择人员"
    :model-value="modelOpen"
    :width="950"
    :close-delay="300"
    :open-delay="300"
    destroy-on-close
    append-to-body
    :before-close="beforeClose">
    <div class="w-full h-full overflow-hidden flex flex-col gap-y-10px">
      <InputSearch
        class="!rounded-10 search-input"
        hintText="名称"
        @search-change="getPeopleList"
        @search-click="getPeopleList"
        input-width="300px" />
      <div class="flex-1 flex gap-x-20px overflow-hidden w-full h-full">
        <div class="flex-1 flex flex-col overflow-hidden">
          <el-table
            class="flex-1 max-h-400px"
            ref="multipleTableRef"
            row-key="id"
            :data="peopleData"
            @select="handleSelectionChange"
            @select-all="handleSelectionAll"
            v-loading="tableLoading">
            <el-table-column type="selection" width="55" align="center" />
            <el-table-column prop="name" label="姓名" align="center" />
            <el-table-column prop="postName" label="岗位" align="center" />
            <el-table-column prop="departmentName" label="部门" align="center" />
          </el-table>
          <BasePagination
            v-show="peopleTotal > 0"
            :total="peopleTotal"
            :pager-count="3"
            v-model:page="paginationParams.pageNumber"
            v-model:limit="paginationParams.pageSize"
            @change="handleChange" />
        </div>
        <div class="h-full overflow-hidden w-30%">
          <div style="margin-bottom: 10px">
            已选择 <span style="color: #1890ff">{{ dynamicTags.length }}</span
            >:
          </div>
          <div>
            <el-tag
              style="margin-right: 5px"
              round
              v-for="tag in dynamicTags"
              :key="tag.id"
              closable
              :disable-transitions="false"
              @close="handleClose(tag)">
              {{ tag.name || '' }}
            </el-tag>
          </div>
        </div>
      </div>
    </div>
    <template #footer>
      <div class="w-full h-full flex justify-center">
        <el-button @click="beforeClose">取 消</el-button>
        <el-button type="primary" @click="saveDialog">确 定</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>
