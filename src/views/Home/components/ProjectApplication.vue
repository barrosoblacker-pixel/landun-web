<script setup lang="ts">
import { useLoading } from '@/composables/useLoading';
import { getProjectTypeList, type ProjectType } from '@/data/globalData';
import {
  getDistrictTree,
  getSupervisionList,
  submitProjectApply,
  type ProjectApplicationVo,
  type RegionVo,
  type supervisionVo,
} from '@/data/projectAccess';
import { arrayToTree } from '@/utils/utils';
import { ElMessage, type ElForm } from 'element-plus';
import { computed, onMounted, reactive, ref } from 'vue';
const { loading, wrapLoading } = useLoading();
/**
 * @description 项目申请form组件
 * @author renYangLong
 */

const emits = defineEmits<{
  (e: 'callback'): void;
}>();
// 项目申请form实例
const form = ref<ProjectApplicationVo>({});
// 表单实例引用
const formRef = ref<InstanceType<typeof ElForm> | null>(null);
// 省份列表
const provincialList = ref<RegionVo[]>([]);
// 行业监管单位列表
const supervisionList = ref<supervisionVo[]>([]);
// 项目类型列表
const projectTypeList = ref<ProjectType[]>([]);
// 市级列表
const cityList = computed(() => {
  const data = provincialList.value.find((item) => item.id === form.value.provincial);
  return data?.children ?? [];
});
// 表单校验规则
const rules: ElFormRules = reactive({
  provincial: [{ required: true, message: '请选择省份' }],
  supervisionId: [{ required: true, message: '行业监管单位不能为空' }],
  type: [{ required: true, message: '请选择项目类型' }],
  // regulatoryUnit: [{ required: true, message: '请选择项目监管单位' }],
  name: [{ required: true, message: '请输入项目名称' }],
});
// 省份选择事件
const handleProvincialChange = () => {
  form.value.city = undefined;
  form.value.county = undefined;
  getSupervisionListByAddress();
  // 清除相关字段的校验状态
  formRef.value?.clearValidate(['supervisionId', 'type']);
};

// 市选择事件
const handleCityChange = () => {
  form.value.county = undefined;
  getSupervisionListByAddress();
  // 清除相关字段的校验状态
  formRef.value?.clearValidate(['supervisionId', 'type']);
};

// 项目申请提交事件
const handleSubmit = () => {
  wrapLoading(async () => {
    await formRef.value?.validate();
    await submitProjectApply({ ...form.value, projectApplication: true }).then(() => {
      ElMessage.success('提交成功');
      emits('callback');
    });
  });
};

// 获取行业监管单位列表
const getSupervisionListByAddress = async () => {
  await getSupervisionList({
    likeName: '', //行业监管名称/监管项目名称
    provincial: form.value?.provincial ?? '', //省份
    city: form.value?.city ?? '', //城市
    type: 'INDUSTRY_SUPERVISION',
    isSubset: true,
  }).then((res) => {
    supervisionList.value = res?.data ?? [];
    // 有值才清空
    if (!!form.value.supervisionId) {
      form.value.supervisionId = ''; // 行业监管单位 清空
    }
    if (!!form.value.type) {
      form.value.type = ''; // 项目类型 清空
    }
  });
};

onMounted(async () => {
  const [DistrictTree, projectType] = await Promise.all([getDistrictTree(), getProjectTypeList()]);
  provincialList.value = DistrictTree?.data?.[0]?.children ?? [];
  projectTypeList.value = projectType.data ?? [];
});
</script>
<template>
  <el-form :model="form" label-position="top" ref="formRef" :rules="rules" class="mt-24px">
    <el-form-item prop="provincial" label="地区">
      <div class="flex w-full justify-between gap-10px">
        <el-select v-model="form.provincial" placeholder="选择省份" clearable @change="handleProvincialChange">
          <el-option v-for="item in provincialList" :key="item.id" :value="item.id" :label="item.name" />
        </el-select>
        <el-select v-model="form.city" placeholder="市" clearable @change="handleCityChange">
          <el-option v-for="item in cityList" :key="item.id" :value="item.id" :label="item.name" />
        </el-select>
      </div>
    </el-form-item>
    <el-form-item prop="supervisionId" label="质量安全监督单位">
      <el-select v-model="form.supervisionId" clearable filterable>
        <el-option v-for="item in supervisionList" :key="item.id" :value="item.id" :label="item.name" />
      </el-select>
    </el-form-item>
    <el-form-item prop="type" label="项目类型">
      <el-tree-select
        v-model="form.type"
        :data="arrayToTree<ProjectType>(projectTypeList)"
        :props="{ value: 'id', label: 'managementTypeName', children: 'children' }"
        value-key="id"
        placeholder="请选择"
        check-strictly
        clearable
        filterable />
    </el-form-item>
    <el-form-item prop="regulatoryUnit" label="项目监管单位（项目法人）">
      <el-input v-model="form.regulatoryUnit" placeholder="项目法人名称" />
    </el-form-item>
    <el-form-item prop="name" label="项目名称">
      <el-input v-model="form.name" placeholder="请输入" />
    </el-form-item>
    <el-form-item class="mt-40px">
      <el-button :loading="loading" class="w-full h-35px" type="primary" @click="handleSubmit">{{ '提交审核' }}</el-button>
    </el-form-item>
  </el-form>
</template>
