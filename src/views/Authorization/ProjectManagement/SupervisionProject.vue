<script setup lang="ts">
import Fa6SolidReply from '~icons/fa6-solid/reply';
import SvgIcon from '@/components/base/SvgIcon.vue';
// import EpPlus from '~icons/ep/plus';
import BlockItemGroup from '@/components/base/BlockItemGroup/BlockItemGroup.vue';
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue';
import EditProject from './EditProject.vue';
import { useAddProject, useDeleteProject, useGetProjectList, useUpdateProject, type AddProjectParams } from '@/data/project';
import ProjectDetail from './ProjectDetail.vue';
import { useProjectManagement } from './composable';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useGetSupervisionDetail } from '@/data/supervision';
import BackendUserManagement from '@/views/UserManagement/components/BackendUserManagement.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import WithPermission from '@/components/base/WithPermission.vue';

const editMode = ref<'add' | 'edit'>('add');
const { navIndex, editingSupervisionId, editingProjectId } = useProjectManagement();
const editingId = ref<string>('');

// const ProjectDetailRef = useTemplateRef('ProjectDetailRef');
const EditProjectRef = useTemplateRef('EditProjectRef');

const { getSupervisionDetailResult, getSupervisionDetailLoading, getSupervisionDetail } = useGetSupervisionDetail();

const { getProjectListResult, getProjectListLoading, getProjectList, refreshProjectList } = useGetProjectList();

const { addProject, addProjectLoading } = useAddProject({
  onSuccess(data) {
    ElMessage.success(data.msg);
    shouldShowEdit.value = false;
    refreshProjectList();
    editingId.value = '';
  },
});

const { updateProject, updateProjectLoading } = useUpdateProject({
  onSuccess(data) {
    ElMessage.success(data.msg);
    shouldShowEdit.value = false;
    refreshProjectList();
    editingId.value = '';
  },
});

const userManagementId = ref('');
const projectId = ref('');

const { deleteProject, deleteProjectLoading } = useDeleteProject({
  onSuccess(data) {
    ElMessage.success(data.msg);
    shouldShowEdit.value = false;
    refreshProjectList();
    editingId.value = '';
  },
});

function openEdit(id = '') {
  if (id) {
    editMode.value = 'edit';
  } else {
    editMode.value = 'add';
  }

  editingProjectId.value = id;
  shouldShowEdit.value = true;
}

function openDetail(id: string) {
  editingProjectId.value = id;
  shouldShowDetail.value = true;
}

async function handleDelete(id: string) {
  await ElMessageBox.confirm('是否确认删除本条数据?');
  deleteProject({ id });
}

const shouldShowEdit = ref(false);
const shouldShowDetail = ref(false);

function goBack() {
  navIndex.value--;
}

function handleSubmit(value: AddProjectParams) {
  if (editMode.value === 'add') {
    addProject(value);
  } else {
    updateProject(value);
  }
}

function handleSave() {
  EditProjectRef.value?.submit();
}

const isLoading = computed(
  () =>
    getSupervisionDetailLoading.value ||
    getProjectListLoading.value ||
    addProjectLoading.value ||
    updateProjectLoading.value ||
    deleteProjectLoading.value
);

onMounted(() => {
  getProjectList({ supervisionId: editingSupervisionId.value });
  getSupervisionDetail({ id: editingSupervisionId.value! });
});

function handleDoubleClick() {
  editingProjectId.value = activeProjectId.value!;
  navIndex.value++;
}

const activeIndex = ref(0);
const activeProjectId = computed(() => {
  return getProjectListResult.value?.data[activeIndex.value]?.id;
});

watch(activeProjectId, (value) => {
  if (value) {
    userManagementId.value = value; // 标段id
    projectId.value = value; // 项目id
  }
});
</script>

<template>
  <div class="w-full h-full flex flex-row gap-2 justify-center overflow-hidden">
    <div class="w-64 flex flex-col gap-2 border-r p-2">
      <div class="w-full flex flex-row justify-between">
        <el-button type="primary" link :icon="Fa6SolidReply" @click="goBack"> 返回</el-button>
        <WithPermission :menu-code="'system:projectManagement:addProject'">
          <SvgIcon :icon="'acceptanceRecordAdd'" @click="openEdit()" style="width: 19px; height: 19px" />
          <!-- <el-button type="primary" size="small" :icon="EpPlus" round @click="openEdit()"></el-button> -->
        </WithPermission>
      </div>
      <div class="w-full">
        <el-tooltip placement="top-start">
          <el-text class="w-full inline-block overflow-hidden whitespace-nowrap text-ellipsis pr-[44px]"
            >当前监管单位：{{ getSupervisionDetailResult?.data.name }}</el-text
          >
          <template #content> 当前监管单位：{{ getSupervisionDetailResult?.data.name }} </template>
        </el-tooltip>
      </div>
      <el-scrollbar class="overflow-y-auto">
        <div class="flex flex-col gap-2 w-full" v-loading="isLoading">
          <BlockItemGroup
            class="w-full"
            item-class="w-60"
            :data="[{ label: '', value: getProjectListResult?.data || [] }]"
            content-key="name"
            value-key="id"
            v-model:active-index="activeIndex"
            @double-click="handleDoubleClick">
            <template #menu="{ row }">
              <div class="flex flex-col items-start gap-1">
                <div>
                  <WithPermission :menu-code="'system:projectManagement:editProject'">
                    <el-button type="primary" link @click="openEdit(row?.id)">编辑</el-button>
                  </WithPermission>
                </div>
                <div>
                  <WithPermission :menu-code="'system:projectManagement:detailProject'">
                    <el-button type="primary" link @click="openDetail(row?.id)">详情</el-button>
                  </WithPermission>
                </div>
                <div>
                  <WithPermission :menu-code="'system:projectManagement:delProject'">
                    <el-button type="danger" link @click="handleDelete(row?.id)">删除</el-button>
                  </WithPermission>
                </div>
              </div>
            </template>
          </BlockItemGroup>
        </div>
      </el-scrollbar>
    </div>
    <DefaultDialog
      width="40%"
      :title="editMode === 'add' ? '新增项目' : '修改项目'"
      v-model="shouldShowEdit"
      destroy-on-close
      @close="editingProjectId = ''">
      <EditProject ref="EditProjectRef" @submit="handleSubmit" />
      <template #footer>
        <div class="flex flex-row justify-center gap-2">
          <el-button @click="shouldShowEdit = false">取消</el-button>
          <el-button type="primary" @click="handleSave">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
    <DefaultDialog title="详情" v-model="shouldShowDetail" destroy-on-close @close="editingProjectId = ''">
      <ProjectDetail ref="ProjectDetailRef" />
    </DefaultDialog>
    <BackendUserManagement
      :pageType="'project'"
      :activeSupervisionId="userManagementId"
      :activeProjectId="activeProjectId"
      :isShowBtn="false"
      style="width: calc(100% - 280px)"
      class="px-2" />
  </div>
</template>
