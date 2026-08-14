<!-- <template>
  <el-row class="mt-2" v-for="(row, rowIndex) in formRows" :key="rowIndex">
    <el-col :span="12" v-for="(item, index) in row" :key="index">
      <el-input v-if="item.type === 'input'" v-model="formValues[item.key]" style="max-width: 700px" placeholder="请输入"
        class="input-with-select">
        <template #prepend>
          <div class="w-40">{{ item.name }}</div>
        </template>
      </el-input>
      <div class="flex items-center" v-if="item.type === 'checkbox'">
        <div style="" class="w-53 issueType">
          <div class="issueTypeText"> {{ item.name }} </div>
        </div>
        <div class="checkbox-group w-180 pl-4">
          <el-checkbox-group v-model="formValues[item.key]">
            <el-checkbox label="待发放">待发放</el-checkbox>
            <el-checkbox label="已发放">已发放</el-checkbox>
          </el-checkbox-group>
        </div>
      </div>
      <div class="flex items-center" v-if="item.type === 'date'">
        <div style="" class="w-53 issueType">
          <div class="issueTypeText"> {{ item.name }} </div>
        </div>
        <div class="checkbox-group w-180 pl-4">
          <el-date-picker v-model="formValues[item.key]" type="daterange" range-separator="--" value-format="YYYY-MM-DD"
            start-placeholder="开始日期" end-placeholder="结束日期" />
        </div>
      </div>
    </el-col>
  </el-row>
  <el-row class="mt-2">
    <el-col :span="4" :offset="20" class="pl-6">
      <el-button @click="clearForm">清空</el-button>
      <el-button type="primary" @click="handleSearch">查询</el-button>
    </el-col>
  </el-row>
</template>

<script lang="ts" setup>
import { computed, ref, watch } from 'vue';

// 接收的表单配置数据
/**
 * key:绑定的的key值
 * name:显示的名称
 * type:input:输入框 checkbox:复选框 date:时间
 */
const props = defineProps<{
  formConfig: {
    name: string;
    key: string;
    type: 'input' | 'checkbox' | 'date';
  }[][];
  initialValues: { [key: string]: any };
}>();

const emit = defineEmits<{
  (e: 'search', data: any): void;
}>();
// 存储表单值
const formValues = ref<{ [key: string]: any }>({});
const formRows = computed(() => props.formConfig);

// 清空表单
const clearForm = () => {
  formValues.value = {};
};

// 处理查询
const handleSearch = () => {
  console.log('查询数据:', formValues.value);
  emit('search', formValues.value);
};
// 监听 initialValues 的变化
watch(
  () => props.initialValues,
  (newValues) => {
    formValues.value = { ...newValues };
  },
  { immediate: true, deep: true }
);
</script>

<style lang="scss" scoped>
.has,
.el-tag.el-tag--success.is-hit {
  border-color: #08c4a3 !important;
  color: #08c4a3;
}

.input-class {
  width: 340px;
  border-radius: 30px !important;
}

.input-class {
  :deep(.el-input__wrapper) {
    border-radius: 30px !important;
  }
}

.searchBoxClass {
  background-color: #f7f7f8;
}

:deep(.el-input-group__prepend) {
  background-color: #ffff !important;
}

.issueType {
  display: inline-flex;
  justify-content: center;
  border-radius: 4px 0 0 4px;
  background-color: #ffffff;
  height: 32px;
  line-height: 32px;
  border-top: 1px solid #dcdfe6;
  border-bottom: 1px solid #dcdfe6;
  border-left: 1px solid #dcdfe6;

  // border: 1px solid #dcdfe6;
  .issueTypeText {
    color: #909399;
    width: 120px;
  }
}

.checkbox-group {
  height: 32px;
  background-color: #ffffff;
  border: 1px solid #dcdfe6;
  border-radius: 0 4px 4px 0;
}

:deep(.el-date-editor.el-input__wrapper) {
  box-shadow: none;
  height: 30px;
}
</style> -->

<template>
  <div class="">21</div>
</template>
<script setup></script>
<style lang="scss" scoped></style>
