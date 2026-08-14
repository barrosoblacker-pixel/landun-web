<script setup lang="ts">
import { useForm } from '@/composables/useForm';
import { RegionType, useProjectManagement } from './composable';
import { onMounted, computed, nextTick } from 'vue';
import { SupervisionType } from '@/enums/auth';
import { useGetRegionListFlat } from '@/data/administrativeRegion';
import { useGetSupervisionDetail, useGetSupervisionList, type AddSupervisionParams } from '@/data/supervision';

const props = defineProps<{
  mode: 'add' | 'edit';
}>();

const emit = defineEmits<{
  submit: [value: AddSupervisionParams];
}>();

const { editingSupervisionId } = useProjectManagement();

const { getSupervisionDetailResult, getSupervisionDetailLoading, getSupervisionDetail } = useGetSupervisionDetail({});

const { formRef, formValues, createRules, submit } = useForm<AddSupervisionParams>({
  initialValues: () => ({
    id: editingSupervisionId.value as string,
    provincial: getSupervisionDetailResult.value?.data?.provincial ?? '',
    city: getSupervisionDetailResult.value?.data?.city ?? '',
    county: getSupervisionDetailResult.value?.data?.county ?? '',
    name: getSupervisionDetailResult.value?.data?.name ?? '',
    type: SupervisionType.INDUSTRY_SUPERVISION,
  }),
  onSubmit(values) {
    emit('submit', values);
  },
});

const rules = createRules({
  name: [{ required: true, message: '请输入行业监管单位' }],
  provincial: [{ required: true, message: '请选择省份' }],
  city: [{ message: '请选择市' }],
  county: [{ message: '请选择区/县' }],
});

const {
  getRegionListFlatResult: provincialListResult,
  getRegionListFlatLoading: provincialLoading,
  getRegionListFlat: getProvincialList,
} = useGetRegionListFlat();

const { getRegionListFlatResult: cityListResult, getRegionListFlatLoading: cityLoading, getRegionListFlat: getCityList } = useGetRegionListFlat();

const {
  getRegionListFlatResult: countyListResult,
  getRegionListFlatLoading: countyLoading,
  getRegionListFlat: getCountyList,
} = useGetRegionListFlat();

const { getSupervisionList } = useGetSupervisionList();

const isLoading = computed(() => provincialLoading.value || cityLoading.value || countyLoading.value || getSupervisionDetailLoading.value);

const provincialOptions = computed(() => provincialListResult.value?.data.map((item) => ({ label: item.name, value: item.id })));
const cityOptions = computed(() => cityListResult.value?.data.map((item) => ({ label: item.name, value: item.id })));
const countyOptions = computed(() => countyListResult.value?.data.map((item) => ({ label: item.name, value: item.id })));

function handleProvinceChange(value: string) {
  getCityList({ type: RegionType.CITY, parentId: value });
  formValues.value.city = '';
  formValues.value.county = '';
}

function handleCityChange(value: string) {
  getCountyList({ type: RegionType.COUNTY, parentId: value });
  formValues.value.county = '';
}

function handleProvinceClear() {
  formValues.value.city = '';
  formValues.value.county = '';
}

function handleCityClear() {
  formValues.value.county = '';
}

onMounted(async () => {
  await getProvincialList({ type: RegionType.PROVINCIAL });
  if (props.mode === 'edit') {
    await getSupervisionDetail({ id: editingSupervisionId.value! });

    await nextTick();
    if (formValues.value.provincial) {
      await getCityList({ type: RegionType.CITY, parentId: formValues.value.provincial });
    }

    if (formValues.value.city) {
      await getCountyList({ type: RegionType.COUNTY, parentId: formValues.value.city });
    }
  }
});

async function handleFetchSuggestions(query: string) {
  const res = await getSupervisionList({ type: SupervisionType.INDUSTRY_SUPERVISION, likeName: query });

  const result = res.data.map((item) => ({ value: item.id, name: item.name }));

  return result;
}

defineExpose({
  submit,
});
</script>

<template>
  <div>
    <el-form v-loading="isLoading" ref="formRef" :model="formValues" label-position="top" :rules="rules">
      <el-form-item label="选择地区" prop="provincial">
        <div class="flex gap-2 w-full">
          <el-select
            v-model="formValues.provincial"
            placeholder="选择省份"
            @change="handleProvinceChange"
            clearable
            @clear="handleProvinceClear"
            :disabled="isLoading">
            <el-option v-for="item in provincialOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <el-select v-model="formValues.city" placeholder="市" @change="handleCityChange" clearable @clear="handleCityClear" :disabled="isLoading">
            <el-option v-for="item in cityOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
          <el-select v-model="formValues.county" placeholder="区/县" clearable :disabled="isLoading">
            <el-option v-for="item in countyOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </div>
      </el-form-item>
      <el-form-item label="行业监管单位" prop="name">
        <el-autocomplete v-model="formValues.name" placeholder="请输入" :fetch-suggestions="handleFetchSuggestions" value-key="name" />
      </el-form-item>
    </el-form>
  </div>
</template>
