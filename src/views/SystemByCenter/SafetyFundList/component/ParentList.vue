<template>
  <div class="flex flex-col h-full w-full">
    <SearchForm
      title="安全经费清单"
      :form-config="[]"
      @search="handleSearch"
      placeholder="子目编码/子目分类"
      search-input-mode="hover"
      button-group-position="after-search">
    </SearchForm>
    <el-table
      v-if="tableConfigReady"
      class="flex-1 no-border-table"
      :data="tableData"
      v-loading="loading"
      @header-dragend="handleHeaderDragend"
      border>
      <!-- <el-table-column type="selection" width="55" /> -->
      <el-table-column
        align="left"
        class="name"
        label="子目编码"
        key="code"
        prop="code"
        column-key="code"
        :width="colWidths.code"
        min-width="120"
        fixed
        show-overflow-tooltip />
      <el-table-column
        align="left"
        label="子目分类"
        min-width="300"
        key="name"
        prop="name"
        column-key="name"
        :width="colWidths.name"
        show-overflow-tooltip>
        <template #default="{ row }">
          <el-text @click="changeList(row)" class="mx-1 cursor-pointer" type="primary">{{ row.name }}</el-text>
        </template>
      </el-table-column>
      <el-table-column align="left" label="启用状态" min-width="100" key="type" prop="name" column-key="type" :width="colWidths.type">
        <template #default="{ row }">
          <el-switch v-model="row.type" :active-value="true" :inactive-value="false" @change="changeType(row)" />
        </template>
      </el-table-column>
      <el-table-column
        label="创建时间"
        align="left"
        key="createTime"
        prop="createTime"
        column-key="createTime"
        :width="colWidths.createTime"
        min-width="180" />
      <template #empty>
        <el-empty :image-size="140">
          <template #description>
            <el-text class="cursor-pointer" type="primary" @click="addSafetyFunds">点击获取安全经费清单</el-text>
          </template>
        </el-empty>
      </template>
    </el-table>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, reactive, computed } from 'vue';
import { useLoading } from '@/composables/useLoading';
import { queryList, addProjectList, updateType } from '@/data/safetyFundList/safetyFundList';
const { loading, wrapLoading } = useLoading();
import { ElMessage } from 'element-plus';
import { useSectionStore } from '@/store/sectionStore';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import SearchForm from '@/components/biz/SearchForm/SearchForm.vue';
import { useTableColStore } from '@/store/tableColStore';

const TABLE_CONFIG_CODE = 'SAFETYFUNDLIST_FATHER_TABLE';
const tableConfigReady = ref(false);
const tableColStore = useTableColStore();
const colWidths = computed(() => tableColStore.allTableColWidths[TABLE_CONFIG_CODE] || {});
const handleHeaderDragend = (newWidth, oldWidth, column) => {
  const columnKey = column.columnKey || column.property;
  if (columnKey) {
    tableColStore.updateColWidth(TABLE_CONFIG_CODE, columnKey, newWidth);
  }
};
const { userIdentity } = storeToRefs(useUserStore());
const { projectId, provincial } = userIdentity.value;
const { regionId, projectId: pullProjectId, areaList } = storeToRefs(useSectionStore());
const emit = defineEmits(['change']);
const tableData = ref([]);
const searchName = ref('');
const handleSearch = (params) => {
  searchName.value = params?.keywords || '';
  getList();
};

const form = reactive({
  provincial: '',
  areaId: '',
  parentId: '',
  code: '',
  name: '',
  units: '',
});

const changeList = (value) => {
  emit('change', value);
};

const getList = () => {
  wrapLoading(async () => {
    const { data } = await queryList({
      provincial: form.provincial,
      likeName: searchName.value ? searchName.value : undefined,
      // orgIds: (orgList.value?.length ? orgList.value : []).map((item) => item.id ?? '').filter((id) => id !== 'NOT_FOUND'),
      projectId: form.projectId ? form.projectId : projectId,
    });
    tableData.value = data;
  });
};

const addSafetyFunds = () => {
  wrapLoading(async () => {
    const { msg } = await addProjectList({
      provincial: form.areaId,
      projectId: form.projectId || projectId || '',
    });
    ElMessage.success(`${msg}`);
    getList();
  });
};
const changeType = (row) => {
  wrapLoading(async () => {
    try {
      const { msg } = await updateType({
        id: row.id,
        type: row.type,
      });
      ElMessage.success(`${msg}`);
      getList();
    } catch (error) {
      getList();
      ElMessage.error(`${error}`);
    }
  });
};

onMounted(async () => {
  await tableColStore.initTable(TABLE_CONFIG_CODE);
  tableConfigReady.value = true;
  getList();
});

const getAreaIdFromList = (list, targetId) => {
  if (!list || !list.length) return null;
  for (const node of list) {
    if (String(node.sysAdministrativeRegionId) === String(targetId)) {
      return node.areaId;
    }
    if (node.children && node.children.length > 0) {
      const found = getAreaIdFromList(node.children, targetId);
      if (found) return found;
    }
  }
  return null;
};

watch(
  [() => pullProjectId.value, () => regionId.value, () => provincial, () => areaList.value],
  ([newPullProjectId, newRegionId, newProvincial, newAreaList]) => {
    let shouldGetList = false;

    // 处理项目ID变化
    if (newPullProjectId !== form.projectId) {
      form.projectId = newPullProjectId || '';
      shouldGetList = true;
    }

    // 处理区域ID变化
    if (newRegionId) {
      const provinceId = newRegionId.split('/')[0];
      if (provinceId !== form.provincial) {
        form.provincial = provinceId;
        shouldGetList = true;
      }
      const foundAreaId = getAreaIdFromList(newAreaList, provinceId) || newProvincial || '';
      if (foundAreaId !== form.areaId) {
        form.areaId = foundAreaId;
        shouldGetList = true;
      }
    }
    // 处理provincial变化（仅当regionId未设置时）
    else if (newProvincial !== form.provincial || newProvincial !== form.areaId) {
      form.provincial = newProvincial || '';
      form.areaId = newProvincial || '';
    }

    if (shouldGetList) {
      getList();
    }
  },
  { deep: true, immediate: true }
);
</script>
<style scoped lang="scss">
.search-input {
  :deep(.el-input__wrapper) {
    border-radius: 20px;
  }
}
:deep(.tableHead .cell) {
  text-align: center !important;
}
</style>
