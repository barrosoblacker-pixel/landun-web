<script setup lang="ts">
import { useSectionStore } from '@/store/sectionStore';
// import { whenBidLoaded } from '@/utils/bid';
import { useRequest } from 'vue-request';
import addHazardCategoryForm from '../components/addHazardCategoryForm.vue';
import { ComponentExposed } from 'vue-component-type-helpers';
import { storeToRefs } from 'pinia';
import { computed, ref } from 'vue';
import { ReportConfigItem } from '@/data/hazardReport/hazard_reportType';
import { ElMessage, ElMessageBox } from 'element-plus';
import { addCategoryConfig, deleteCategoryConfig, getCategoryConfigList } from '@/data/hazardReport/hazard_reportApi';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';

const props = withDefaults(
  defineProps<{
    type: string;
    labelName: string;
    disabled?: boolean;
  }>(),
  {
    disabled: false,
  }
);

const emit = defineEmits<{
  refresh: [];
}>();

// const { userIdentity } = storeToRefs(useUserStore());
// const { orgId, projectId } = userIdentity.value || {};
const { projectId, sectionId } = storeToRefs(useSectionStore());

const { data, runAsync, refreshAsync, loading } = useRequest(getCategoryConfigList, {
  manual: true,
});

const { runAsync: runAddAsync, loading: addLoading } = useRequest(addCategoryConfig, {
  manual: true,
  onSuccess: refreshAsync,
});

const { runAsync: runDeleteAsync } = useRequest(deleteCategoryConfig, {
  manual: true,
  onSuccess: refreshAsync,
});

const originData = computed(() => data.value?.data);

const editingData = ref<ReportConfigItem | null>(null);

const addHazardCategoryFormRef = ref<ComponentExposed<typeof addHazardCategoryForm>>();

// whenBidLoaded(() => {
runAsync({
  // deptId: departmentId,
  projectId: projectId.value,
  orgId: sectionId.value,
  type: props.type,
});
// });

/** ----------------------------- */

const shouldShowAdd = ref(false);

const status = ref<'new' | 'modify'>('new');

function closeAddCategory() {
  shouldShowAdd.value = false;
}

async function submitAddCategory() {
  const isValid = await addHazardCategoryFormRef.value?.validate();

  if (isValid) {
    addHazardCategoryFormRef.value?.handleSubmit(async (model) => {
      await runAddAsync({
        // deptId: departmentId,
        projectId: projectId.value,
        orgId: sectionId.value,
        ...model,
      });
      ElMessage({
        message: `${status.value === 'new' ? '添加' : '修改'}成功`,
        type: 'success',
      });
      emit('refresh');
      closeAddCategory();
    });
  }
}

async function submitDeleteCategory(id: string) {
  await ElMessageBox.confirm('确认删除？');
  await runDeleteAsync(id);
  ElMessage({
    message: '删除成功',
    type: 'success',
  });
  emit('refresh');
}

function openAddDialog() {
  status.value = 'new';
  shouldShowAdd.value = true;
}

function openEditDialog(item: ReportConfigItem) {
  status.value = 'modify';
  shouldShowAdd.value = true;
  editingData.value = item;
}

function resetEditing() {
  editingData.value = null;
}
</script>

<template>
  <div v-loading="loading" class="w-full flex flex-row gap-2">
    <el-tag
      v-for="item in originData"
      :key="item.id"
      class="cursor-pointer"
      size="large"
      :closable="!disabled && !Number(item.general)"
      @click="!disabled && !Number(item.general) ? openEditDialog(item) : undefined"
      @close="submitDeleteCategory(item.id ?? '')"
      >{{ item.name }}</el-tag
    >
    <el-button size="default" type="primary" plain @click="openAddDialog">添加</el-button>
  </div>
  <DefaultDialog width="450" :title="status === 'new' ? '新增' : '修改'" v-model="shouldShowAdd" destroy-on-close @close="resetEditing">
    <addHazardCategoryForm :type="type" ref="addHazardCategoryFormRef" :origin-data="editingData" />
    <template #footer>
      <div class="flex flex-row justify-center">
        <el-button @click="closeAddCategory">取消</el-button>
        <el-button :loading="addLoading" type="primary" @click="submitAddCategory">保存</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>
