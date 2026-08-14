<script setup lang="ts">
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { useLoading } from '@/composables/useLoading';
import {
  getProjectList,
  getSupervisionBidList,
  submitBidSectionApply,
  type BidSectionApplicationVo,
  type projectListVo,
  type supervisionsBidVo,
} from '@/data/projectAccess';
import { BidSectionType } from '@/enums/global';
import { objectToEnum } from '@/utils/utils';
import { ElForm, ElMessage } from 'element-plus';
import { onMounted, reactive, ref } from 'vue';
const { loading, wrapLoading } = useLoading();
/**
 * @description 标段申请form组件
 * @author renYangLong
 */
const emits = defineEmits(['callback']);
// 标段申请form实例
const form = ref<BidSectionApplicationVo>({});
// 标段申请form实例ref
const formRef = ref<InstanceType<typeof ElForm>>();
// 项目列表
const projectList = ref<projectListVo[]>([]);
// 监理的施工标段列表
const supervisionBidList = ref<supervisionsBidVo[]>([]);
// 表单校验规则
const rules: ElFormRules = reactive({
  projectId: [{ required: true, message: '请选择项目', trigger: 'blur' }],
  type: [{ required: true, message: '请选择标段类型', trigger: 'blur' }],
  code: [{ required: true, message: '标段号不能为空', trigger: 'change' }],
  name: [{ required: true, message: '单位名称不能为空', trigger: 'change' }],
  childOrgIds: [{ required: true, message: '请选择监理的施工标段', trigger: 'change' }],
});

// 获取监理的施工标段列表
const querySupervisionBidList = async () => {
  if (form.value.projectId && form.value.type) {
    const params = {
      projectId: form.value.projectId,
      type: form.value.type === 'CONSTRUCTION_SECTION' ? form.value.type : 'CONSTRUCTION_COMPANY_SECTION',
    };
    await getSupervisionBidList(params).then((res) => {
      supervisionBidList.value = res.data ?? [];
    });
  } else {
    supervisionBidList.value = [];
  }
};

// 选择监理的施工标段
const handleChangeChildOrgIds = () => {
  if (!(form.value.projectId && form.value.type)) return ElMessage.warning('请先选择项目和标段类型');
};

// 标段申请提交事件
const handleSubmit = () => {
  wrapLoading(async () => {
    await formRef.value?.validate();
    const params = { ...form.value, logoFileId: form.value.logoFileId?.[0]?.id ?? '', orgApplication: true };
    await submitBidSectionApply(params).then(() => {
      ElMessage.success('提交成功');
      emits('callback');
    });
  });
};

onMounted(async () => {
  await getProjectList().then((res) => {
    projectList.value = res.data ?? [];
  });
});
</script>
<template>
  <el-form :model="form" label-position="top" ref="formRef" :rules="rules" class="mt-24px">
    <el-form-item prop="projectId" label="选择项目">
      <el-select v-model="form.projectId" filterable @change="querySupervisionBidList">
        <el-option v-for="item in projectList" :key="item.id" :value="item.id" :label="item.name" />
      </el-select>
    </el-form-item>
    <el-form-item prop="type" label="标段类型">
      <el-select v-model="form.type" @change="querySupervisionBidList">
        <el-option v-for="item in objectToEnum(BidSectionType)" :key="item.value" :value="item.value" :label="item.label" />
      </el-select>
    </el-form-item>
    <el-form-item prop="code">
      <template #label>
        <span>{{ '标段号' }}</span>
        <span v-if="form.type === 'CONSTRUCTION_SECTION'" class="ml-10px text-12px text-[#9CA0AD]">{{ '请填写项目办/指挥部' }}</span>
        <span v-else class="ml-10px text-12px text-[#9CA0AD]">{{ '如无具体标段号可填写项目部/总监办' }}</span>
      </template>
      <el-input v-model="form.code" placeholder="请输入" />
    </el-form-item>
    <el-form-item prop="name" label="单位名称">
      <el-input v-model="form.name" placeholder="请输入" />
    </el-form-item>
    <el-form-item prop="childOrgIds" label="监理的施工标段" v-if="form.type === 'SUPERVISOR_SECTION'">
      <el-select v-model="form.childOrgIds" filterable multiple @click="handleChangeChildOrgIds" :disabled="!(form.projectId && form.type)">
        <el-option v-for="item in supervisionBidList" :key="item.id" :value="item.id" :label="`${item?.code}-${item.name}`" />
      </el-select>
    </el-form-item>
    <el-form-item prop="logoFileId" label="LOGO">
      <template #label>
        <span>{{ 'LOGO' }}</span>
        <span class="ml-10px text-11px text-[#999999]">{{ '仅支持上传.png.jpg.jpeg文件格式' }}</span>
      </template>
      <!-- <FileUpload :upload-type="'picture'" v-model="form.logoFileId" :limit="1" :file-type="['jpg', 'jpeg', 'png']" /> -->
      <FileUpload :upload-type="'picture'" v-model="form.logoFileId" :limit="1" :fileType="['jpg', 'jpeg', 'png']" />
    </el-form-item>
    <el-form-item class="mt-40px">
      <el-button :loading="loading" class="w-full h-35px" type="primary" @click="handleSubmit">{{ '提交审核' }}</el-button>
    </el-form-item>
  </el-form>
</template>
