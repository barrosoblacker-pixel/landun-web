<script setup lang="ts">
import { useForm } from '@/composables/useForm';
import { computed, onMounted, ref, watch } from 'vue';
import { useProjectManagement } from './composable';
import { type AddProjectParams } from '@/data/project';
import { sectionTypeOptions, useGetSectionDetail, useGetSectionList, SectionType } from '@/data/org';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import type { UploadItem } from '@/components/biz/FileUpload/composable';

const emit = defineEmits<{
  submit: [value: AddProjectParams];
}>();

const { editingProjectId, editingSectionId } = useProjectManagement();

const { getSectionDetailResult, getSectionDetailLoading, getSectionDetail } = useGetSectionDetail();

const { getSectionListResult, getSectionListLoading, getSectionList } = useGetSectionList();

const fileList = ref<UploadItem[]>([]);

const { formRef, formValues, createRules, submit } = useForm({
  initialValues() {
    return {
      id: editingSectionId.value,
      projectId: editingProjectId.value,
      logoFileId: getSectionDetailResult.value?.data.logoFile?.id ?? '',
      name: getSectionDetailResult.value?.data.name ?? '',
      code: getSectionDetailResult.value?.data.code ?? '',
      type: getSectionDetailResult.value?.data.type ?? '',
      childOrgIds: getSectionDetailResult.value?.data.children?.map((item) => item.id) ?? [],
      orgApplication: false,
      sort: getSectionDetailResult.value?.data.sort ?? 0,
    };
  },
  onSubmit(values) {
    emit('submit', values);
  },
});

const rules = createRules({
  type: [{ required: true, message: '请选择标段类型' }],
  code: [{ required: true, message: '请输入标段号' }],
  name: [{ required: true, message: '请输入单位名称' }],
  childOrgIds: [{ required: true, message: '请选择监理的施工标段' }],
  sort: [{ required: true, message: '请选择监理的施工标段' }],
});
// 构建施工标段opts
function createBidOps() {
  const res = getSectionListResult.value?.data.filter((item) => item.type == 'CONSTRUCTION_COMPANY_SECTION');
  return res;
}

onMounted(async () => {
  getSectionList({ projectId: editingProjectId.value! });

  if (editingSectionId.value) {
    await getSectionDetail({ id: editingSectionId.value });
    if (!getSectionDetailResult.value?.data.logoFile) return;
    fileList.value = [{ ...getSectionDetailResult.value?.data.logoFile }];
  }
});

watch(
  fileList,
  () => {
    formValues.value.logoFileId = fileList.value[0]?.id ?? '';
  },
  {
    deep: true,
    immediate: true,
  }
);

const isLoading = computed(() => getSectionDetailLoading.value || getSectionListLoading.value);

defineExpose({
  submit,
});
</script>

<template>
  <div>
    <el-form v-loading="isLoading" ref="formRef" :model="formValues" :rules="rules" label-position="top">
      <div class="grid grid-cols-2 gap-4">
        <el-form-item label="标段类型" prop="type">
          <el-select v-model="formValues.type" placeholder="请选择">
            <el-option v-for="item of sectionTypeOptions.options" :label="item.label" :value="item.value" :key="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="标段号" prop="code">
          <template #label>
            标段号
            <el-text size="small" type="info">
              {{ formValues.type === SectionType.CONSTRUCTION_SECTION ? '请填写项目办/指挥部' : '如无具体标段号可填写项目部/总监办' }}
            </el-text>
          </template>
          <el-input v-model="formValues.code" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="单位名称" prop="name">
          <el-input v-model="formValues.name" placeholder="请输入" />
        </el-form-item>
        <!-- <el-form-item :class="{ 'col-span-2': formValues.type !== SectionType.SUPERVISOR_SECTION }" label="单位名称" prop="name">
          <el-input v-model="formValues.name" placeholder="请输入" />
        </el-form-item> -->
        <el-form-item label="排序" prop="sort">
          <el-input clearable v-model="formValues.sort" placeholder="请输入" />
        </el-form-item>
        <el-form-item v-if="formValues.type === SectionType.SUPERVISOR_SECTION" label="监理的施工标段" prop="childOrgIds">
          <el-select multiple v-model="formValues.childOrgIds">
            <el-option v-for="item of createBidOps()" :label="item.code" :value="item.id" :key="item.id"></el-option>
          </el-select>
        </el-form-item>

        <el-form-item prop="logoFileId" class="col-span-full">
          <template #label>
            <span>LOGO</span>
            <span class="ml-10px text-[#999999] text-[13px]">仅支持上传.png,.jpg,.jpeg文件格式</span>
          </template>
          <FileUpload
            :uploadType="'picture'"
            v-model="fileList"
            :limit="1"
            :org-id="editingSectionId!"
            class="w-full"
            :fileType="['jpg', 'png', 'jpeg']"
            :project-id="editingProjectId!">
          </FileUpload>
        </el-form-item>
      </div>
    </el-form>
  </div>
</template>
