<script setup lang="ts">
import { ReportConfigItem } from '@/data/hazardReport/hazard_reportType';
import { useSectionStore } from '@/store/sectionStore';
// import { whenBidLoaded } from '@/utils/bid';
import { ComponentExposed } from 'vue-component-type-helpers';
import { useRequest } from 'vue-request';
import addHazardTypeForm from './addHazardTypeForm.vue';
import { storeToRefs } from 'pinia';
import { computed, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { addTypeConfig, deleteTypeConfig, getTypeConfigList } from '@/data/hazardReport/hazard_reportApi';

// const { userIdentity } = storeToRefs(useUserStore());

// const { orgId, projectId } = userIdentity.value || {};
const { projectId, sectionId } = storeToRefs(useSectionStore());

const props = defineProps<{
  categoryId: string;
}>();

const emit = defineEmits<{
  refresh: [];
}>();

const { data, runAsync, loading, refreshAsync } = useRequest(getTypeConfigList, {
  manual: true,
});

// whenBidLoaded(() => {
runAsync({
  // deptId: departmentId,
  projectId: projectId.value,
  orgId: sectionId.value,
  categoryId: props.categoryId,
});
// });

const originData = computed(() => data.value?.data);

const editingData = ref<ReportConfigItem | null>(null);

const { runAsync: runAddAsync, loading: addLoading } = useRequest(addTypeConfig, {
  manual: true,
  onSuccess: refreshAsync,
});

const { runAsync: runDeleteAsync } = useRequest(deleteTypeConfig, {
  manual: true,
  onSuccess: refreshAsync,
});

const addHazardTypeFormRef = ref<ComponentExposed<typeof addHazardTypeForm>>();

const shouldShowAdd = ref(false);

const status = ref<'new' | 'modify'>('new');

function closeAddType() {
  shouldShowAdd.value = false;
}

async function submitAddType() {
  const isValid = await addHazardTypeFormRef.value?.validate();

  if (isValid) {
    addHazardTypeFormRef.value?.handleSubmit(async (model) => {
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
      closeAddType();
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
  <div>
    <div v-loading="loading" class="w-full flex flex-row gap-2 flex-wrap">
      <el-tag
        v-for="item in originData"
        :key="item.id"
        class="cursor-pointer"
        size="large"
        :closable="!Number(item.general)"
        @click="openEditDialog(item)"
        @close="submitDeleteCategory(item.id!)"
        >{{ item.name }}</el-tag
      >
      <el-button size="default" type="primary" plain @click="openAddDialog">添加</el-button>
      <el-dialog width="450" :title="status === 'new' ? '新增' : '修改'" v-model="shouldShowAdd" destroy-on-close @close="resetEditing">
        <addHazardTypeForm ref="addHazardTypeFormRef" :origin-data="editingData" :category-id="categoryId" />
        <template #footer>
          <div class="flex flex-row justify-center">
            <el-button @click="closeAddType">取消</el-button>
            <el-button :loading="addLoading" type="primary" @click="submitAddType">保存</el-button>
          </div>
        </template>
      </el-dialog>
    </div>
  </div>
</template>
