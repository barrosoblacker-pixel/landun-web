<template>
  <div class="h-96 overflow-auto" style="overflow-x: hidden">
    <el-form ref="formRef" :model="formData" :rules="rules" label-width="auto" label-position="top">
      <el-row :gutter="20" v-if="fields.length">
        <template v-for="(item, index) in fields" :key="index">
          <el-col :span="12">
            <el-form-item :label="item.statName" :prop="getProp(index)">
              <component
                :is="getComponent(item.type!)"
                v-model="formData[getProp(index)]"
                :disabled="rawDataMap[getProp(index)]?.disabled"
                :placeholder="item.instruction"
                v-bind="
                  item.type === '1'
                    ? { type: 'textarea', row: 2, maxlength: 800, showWordLimit: true }
                    : item.type === '2'
                      ? {
                          format: 'YYYY-MM-DD',
                          valueFormat: 'YYYY-MM-DD',
                        }
                      : { maxlength: 50, showWordLimit: true }
                "
                clearable
                class="w-full" />
            </el-form-item>
          </el-col>
        </template>
      </el-row>
      <div v-else>
        <el-empty description="暂无字段配置" />
      </div>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { ElDatePicker, ElInput, ElMessage } from 'element-plus';

interface FieldItem {
  statName: string;
  id?: string;
  planId?: string;
  parentId?: string;
  type: string;
  must: string;
  instruction: string;
  disabled?: boolean;
}
interface ValueItem {
  contentName: string;
  content: string;
  disabled?: boolean;
}

const props = defineProps<{
  fields: FieldItem[];
  defaultValue?: ValueItem[];
}>();

const formData = ref<Record<string, string>>({});
const rawDataMap = ref<Record<string, FieldItem | ValueItem>>({});
const formRef = ref();

const rules = ref<Record<string, { required: boolean; message: string; trigger: string }[]>>({});

// 获取字段 key
const getProp = (index: number) => `field_${index}`;

// 根据类型返回组件
const getComponent = (type: string) => {
  switch (type) {
    case '0':
      return ElInput;
    case '1':
      return ElInput;
    case '2':
      return ElDatePicker;
    default:
      return ElInput;
  }
};

// 初始化表单数据
const initForm = () => {
  props.fields.forEach((field, index) => {
    const key = `field_${index}`;
    const match = props.defaultValue?.find((d) => d.contentName === field.statName);
    formData.value[key] = match?.content ?? '';
    rawDataMap.value[key] = match ?? field; // 优先编辑数据，否则用字段结构
    if (field.must === '1') {
      rules.value[key] = [{ required: true, message: `${field.statName}为必填项`, trigger: 'blur' }];
    }
  });
};

// 监听 fields 和 defaultValue 变化
watch(
  () => [props.fields, props.defaultValue],
  () => {
    initForm();
  },
  { immediate: true, deep: true }
);

// 提交
const handleSubmit = (): Promise<ValueItem[]> => {
  return new Promise((resolve, reject) => {
    formRef.value?.validate((valid: boolean) => {
      if (!valid) {
        ElMessage.error('请填写完整');
        reject('校验失败');
        return;
      }

      const result = props.fields.map((field, index) => {
        const key = `field_${index}`;
        const raw = rawDataMap.value[key] || {};

        return {
          ...raw,
          contentName: field.statName,
          content: formData.value[key],
        };
      });

      resolve(result);
    });
  });
};

defineExpose({ handleSubmit });
</script>
