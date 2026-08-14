<script setup lang="ts">
import Fa6SolidReply from '~icons/fa6-solid/reply';
// import EpPlus from '~icons/ep/plus';
import SvgIcon from '@/components/base/SvgIcon.vue';
import BlockItemGroup from '@/components/base/BlockItemGroup/BlockItemGroup.vue';
import { computed, onMounted, ref, useTemplateRef, watch } from 'vue';
import { useGetProjectDetail } from '@/data/project';
import { useProjectManagement } from './composable';
import { ElMessage, ElMessageBox } from 'element-plus';
import { SectionType, useAddSection, useDeleteSection, useGetSectionList, useUpdateSection, type AddSectionParams } from '@/data/org';
import EditSection from './EditSection.vue';
import SectionDetail from './SectionDetail.vue';
import BackendUserManagement from '@/views/UserManagement/components/BackendUserManagement.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';

const editMode = ref<'add' | 'edit'>('add');
const { navIndex, editingProjectId, editingSectionId } = useProjectManagement();
const editingId = ref<string>();

// const SectionDetailRef = useTemplateRef('SectionDetailRef');
const EditSectionRef = useTemplateRef('EditSectionRef');

const { getSectionListResult, getSectionListLoading, getSectionList, refreshSectionList } = useGetSectionList();

const constructionSectionList = computed(() => getSectionListResult.value?.data.filter((item) => item.type === SectionType.CONSTRUCTION_SECTION));
const supervisorSectionList = computed(() => getSectionListResult.value?.data.filter((item) => item.type === SectionType.SUPERVISOR_SECTION));
const constructionCompanySectionList = computed(() =>
  getSectionListResult.value?.data.filter((item) => item.type === SectionType.CONSTRUCTION_COMPANY_SECTION)
);
// 左侧数据
const leftData = computed(() => [
  ...(constructionSectionList.value || []),
  ...(supervisorSectionList.value || []),
  ...(constructionCompanySectionList.value || []),
]);
const { getProjectDetailResult, getProjectDetailLoading, getProjectDetail } = useGetProjectDetail();

const { addSection, addSectionLoading } = useAddSection({
  onSuccess(data) {
    ElMessage.success(data.msg);
    shouldShowEdit.value = false;
    refreshSectionList();
    editingId.value = '';
  },
});

const { updateSection, updateSectionLoading } = useUpdateSection({
  onSuccess(data) {
    ElMessage.success(data.msg);
    shouldShowEdit.value = false;
    refreshSectionList();
    editingId.value = '';
  },
});

const { deleteSection, deleteSectionLoading } = useDeleteSection({
  onSuccess(data) {
    ElMessage.success(data.msg);
    shouldShowEdit.value = false;
    refreshSectionList();
    editingId.value = '';
  },
});

function openEdit(id = '') {
  if (id) {
    editMode.value = 'edit';
  } else {
    editMode.value = 'add';
  }

  editingSectionId.value = id;
  shouldShowEdit.value = true;
}

function openDetail(id: string) {
  editingSectionId.value = id;
  shouldShowDetail.value = true;
}

async function handleDelete(id: string) {
  await ElMessageBox.confirm('是否确认删除本条数据?');
  deleteSection({ id });
}

const shouldShowEdit = ref(false);
const shouldShowDetail = ref(false);

function goBack() {
  navIndex.value--;
}

function handleSubmit(value: AddSectionParams) {
  if (editMode.value === 'add') {
    addSection(value);
  } else {
    updateSection(value);
  }
}
const userManagementId = ref('');
function handleSave() {
  EditSectionRef.value?.submit();
}

const isLoading = computed(
  () =>
    getProjectDetailLoading.value ||
    getSectionListLoading.value ||
    addSectionLoading.value ||
    updateSectionLoading.value ||
    deleteSectionLoading.value
);

onMounted(() => {
  getSectionList({ projectId: editingProjectId.value! });
  getProjectDetail({ id: editingProjectId.value! });
});

// function handleProjectChange(item: ProjectItem) {
//   console.log(item);
// }
// 项目名称点击
function projectClick() {
  pageType.value = 'project';
  userManagementId.value = getProjectDetailResult?.value?.data?.id || '';
  activeIndex.value = undefined;
}
const activeIndex = ref<number | undefined>(0);
const pageType = ref('');
const activeSectionId = computed(() =>
  typeof activeIndex.value != 'undefined'
    ? leftData.value && leftData.value[activeIndex.value]
      ? leftData.value[activeIndex.value].id
      : undefined
    : undefined
);
const activeSectionObject = computed(() =>
  typeof activeIndex.value != 'undefined'
    ? leftData.value && leftData.value[activeIndex.value]
      ? leftData.value[activeIndex.value]
      : undefined
    : undefined
);
const activeSectionProjectId = ref('');
const userActiveSectionObject = ref({});
watch(activeSectionId, (value) => {
  if (value) {
    pageType.value = 'section';
    userManagementId.value = value;
    activeSectionProjectId.value = editingProjectId.value!;
  }
});
// projectId 就是activeSectionId
// orgId 就是userActiveSectionObject.id
watch(activeSectionObject, (value) => {
  if (value) {
    userActiveSectionObject.value = value;
  }
});
</script>

<template>
  <div class="w-full h-full flex flex-row gap-2 justify-center overflow-hidden">
    <div class="w-64 flex flex-col gap-2 border-r p-2">
      <div class="w-full flex flex-row justify-between">
        <el-button type="primary" link :icon="Fa6SolidReply" @click="goBack"> 返回</el-button>
        <WithPermission :menu-code="'system:projectManagement:addSection'">
          <SvgIcon :icon="'acceptanceRecordAdd'" @click="openEdit()" style="width: 19px; height: 19px" />
          <!-- <el-button type="primary" size="small" :icon="EpPlus" round @click="openEdit()"></el-button> -->
        </WithPermission>
      </div>
      <div class="w-full">
        <el-tooltip placement="top-start">
          <el-text
            @click="projectClick"
            :style="{ color: pageType == 'project' ? '#409eff' : '' }"
            class="w-full inline-block overflow-hidden whitespace-nowrap text-ellipsis"
            ><span style="cursor: pointer">当前项目：{{ getProjectDetailResult?.data.name }}</span></el-text
          >
          <template #content> 当前项目：{{ getProjectDetailResult?.data.name }} </template>
        </el-tooltip>
      </div>
      <el-scrollbar class="overflow-y-auto">
        <div class="flex flex-col gap-2 w-full" v-loading="isLoading">
          <BlockItemGroup
            class="w-full"
            item-class="w-60"
            :data="[
              { label: '建设单位', value: constructionSectionList || [] },
              { label: '监理单位', value: supervisorSectionList || [] },
              { label: '施工单位', value: constructionCompanySectionList || [] },
            ]"
            content-key="name"
            value-key="id"
            v-model:active-index="activeIndex">
            <template #menu="{ row }">
              <div class="flex flex-col items-start gap-1">
                <div>
                  <WithPermission :menu-code="'system:projectManagement:editSection'">
                    <el-button type="primary" link @click="openEdit(row?.id)">编辑</el-button>
                  </WithPermission>
                </div>
                <div>
                  <WithPermission :menu-code="'system:projectManagement:detailSection'">
                    <el-button type="primary" link @click="openDetail(row?.id)">详情</el-button>
                  </WithPermission>
                </div>
                <div>
                  <WithPermission :menu-code="'system:projectManagement:delSection'">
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
      :title="editMode === 'add' ? '新增标段' : '修改标段'"
      v-model="shouldShowEdit"
      destroy-on-close
      @close="editingSectionId = ''">
      <EditSection ref="EditSectionRef" @submit="handleSubmit" />
      <template #footer>
        <div class="flex flex-row justify-center gap-2">
          <el-button @click="shouldShowEdit = false">取消</el-button>
          <el-button type="primary" @click="handleSave">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
    <DefaultDialog title="详情" v-model="shouldShowDetail" destroy-on-close>
      <SectionDetail ref="SectionDetailRef" />
    </DefaultDialog>
    <BackendUserManagement
      :data="getProjectDetailResult?.data"
      :pageType="pageType"
      :activeSectionProjectId="activeSectionProjectId"
      :activeSupervisionId="userManagementId"
      :activeSectionObject="userActiveSectionObject"
      :isShowBtn="pageType == 'section'"
      style="width: calc(100% - 280px)"
      class="px-2" />
  </div>
</template>
