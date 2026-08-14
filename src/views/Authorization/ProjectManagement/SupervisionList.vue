<script setup lang="ts">
import {
  useAddSupervision,
  useDeleteSupervision,
  useGetSupervisionList,
  useUpdateSupervision,
  type AddSupervisionParams,
  type SupervisionParams,
} from '@/data/supervision';
import { ElMessage, ElMessageBox, type TreeNodeData } from 'element-plus';
import EpSearch from '~icons/ep/search';
import { computed, ref, watch } from 'vue';
import EditSupervision from './EditSupervision.vue';
import { RegionType, useProjectManagement } from './composable';
import type { RegionItemWithChildren } from '@/data/administrativeRegion';
import { useDebounceFn } from '@vueuse/core';
import { SupervisionType } from '@/enums/auth';
import RegionTree from './RegionTree.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import WithPermission from '@/components/base/WithPermission.vue';

const filterText = ref('');
const editSupervisionVisible = ref(false);
const editMode = ref<'add' | 'edit'>('add');
const EditSupervisionRef = ref<typeof EditSupervision>();
const currentNode = ref<RegionItemWithChildren[]>();
const searchParams = ref<SupervisionParams>({
  type: SupervisionType.INDUSTRY_SUPERVISION,
  likeName: '',
});

function handleRegionChange(value: TreeNodeData | undefined) {
  const node = value as TreeNodeData;
  let searchLevel = '';
  switch (node.type) {
    case RegionType.COUNTRY:
      searchLevel = '';
      break;
    case RegionType.PROVINCIAL:
      searchLevel = 'provincial';
      break;
    case RegionType.CITY:
      searchLevel = 'city';
      break;
    case RegionType.COUNTY:
      searchLevel = 'county';
      break;
    default:
      break;
  }

  searchParams.value = {
    likeName: '',
    type: SupervisionType.INDUSTRY_SUPERVISION,
    ...(searchLevel && {
      [searchLevel]: node.id,
    }),
  };

  handleSearch();
}

const handleSearch = useDebounceFn(() => {
  // 在这里更新searchParams的likeName
  searchParams.value.likeName = filterText.value;

  getSupervisionList(searchParams.value);
}, 500);

const { navIndex, editingSupervisionId } = useProjectManagement();

const { getSupervisionListResult, getSupervisionListLoading, getSupervisionList, refreshSupervisionList } = useGetSupervisionList({
  onError(error) {
    ElMessage.error(error.message);
  },
});

const { addSupervision, addSupervisionLoading } = useAddSupervision({
  onSuccess(data) {
    ElMessage.success(data.msg);
    refreshSupervisionList();
    editSupervisionVisible.value = false;
    editingSupervisionId.value = '';
  },
});
const { updateSupervision, updateSupervisionLoading } = useUpdateSupervision({
  onSuccess(data) {
    ElMessage.success(data.msg);
    refreshSupervisionList();
    editSupervisionVisible.value = false;
    editingSupervisionId.value = '';
  },
});

const { deleteSupervision, deleteSupervisionLoading } = useDeleteSupervision({
  onSuccess(data) {
    ElMessage.success(data.msg);
    refreshSupervisionList();
    editSupervisionVisible.value = false;
    editingSupervisionId.value = '';
  },
});

const isLoading = computed(() => addSupervisionLoading.value || updateSupervisionLoading.value || deleteSupervisionLoading.value);

function openEditSupervision(id = '') {
  editingSupervisionId.value = id;
  if (id) {
    editMode.value = 'edit';
  } else {
    editMode.value = 'add';
  }
  editSupervisionVisible.value = true;
}

function handleSubmit(values: AddSupervisionParams) {
  if (editMode.value === 'add') {
    addSupervision(values);
  } else {
    updateSupervision(values);
  }
}

async function handleDelete(id: string) {
  await ElMessageBox.confirm('确定要删除吗？');
  await deleteSupervision({ id });
}

async function handleSave() {
  EditSupervisionRef.value?.submit();
}

function handleProject(id: string) {
  navIndex.value = 1;
  editingSupervisionId.value = id;
}
watch(
  () => navIndex.value,
  () => {
    if (navIndex.value == 0) {
      // 刷新监管单位数据
      refreshSupervisionList();
    }
  }
);
</script>

<template>
  <div class="w-full h-full flex flex-row">
    <RegionTree v-show="navIndex === 0" v-model="currentNode" @change="handleRegionChange" />
    <div class="w-full h-full flex flex-col p-4 gap-2">
      <div class="flex flex-row justify-between">
        <WithPermission :menu-code="'system:projectManagement:addSupervision'">
          <el-button type="primary" plain @click="openEditSupervision()">新增监管单位</el-button>
        </WithPermission>
        <el-input class="w-xs rounded-input" v-model="filterText" clearable placeholder="行业监管名称/监管项目名称" @keyup.enter="handleSearch">
          <template #prefix>
            <EpSearch />
          </template>
        </el-input>
      </div>
      <el-table v-loading="getSupervisionListLoading" :data="getSupervisionListResult?.data">
        <el-table-column label-class-name="tableHead" prop="name" min-width="200" label="行业监管单位" show-overflow-tooltip></el-table-column>
        <el-table-column align="center" label="监管项目" min-width="100">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleProject(row.id)">{{ row.count }}</el-button>
          </template>
        </el-table-column>
        <el-table-column align="center" prop="createBy.name" min-width="150" label="创建人">
          <template #default="{ row }">
            <span>{{ row.createBy.name ?? '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column align="center" prop="createTime" min-width="150" show-overflow-tooltip label="创建时间"></el-table-column>
        <el-table-column align="center" label="操作" min-width="160" fixed="right">
          <template #default="{ row }">
            <WithPermission :menu-code="'system:projectManagement:editSupervision'">
              <el-button type="primary" link @click="openEditSupervision(row.id)">编辑</el-button>
            </WithPermission>
            <el-divider direction="vertical"></el-divider>
            <WithPermission :menu-code="'system:projectManagement:delSupervision'">
              <el-button type="danger" link @click="handleDelete(row.id)">删除</el-button>
            </WithPermission>
          </template>
        </el-table-column>
      </el-table>
      <DefaultDialog
        width="40%"
        destroy-on-close
        class="min-h-3/6"
        v-model="editSupervisionVisible"
        :title="editMode === 'add' ? '新增监管单位' : '编辑监管单位'"
        @closed="editingSupervisionId = ''">
        <EditSupervision ref="EditSupervisionRef" :mode="editMode" @submit="handleSubmit" />
        <template #footer>
          <div class="flex flex-row justify-center gap-2">
            <el-button @click="editSupervisionVisible = false">取消</el-button>
            <el-button :loading="isLoading" type="primary" @click="handleSave">保存</el-button>
          </div>
        </template>
      </DefaultDialog>
    </div>
  </div>
</template>

<style scoped>
.rounded-input {
  &:deep(.el-input__wrapper) {
    @apply rounded-15px;
  }
}
:deep(.tableHead .cell) {
  text-align: center !important;
}
</style>
