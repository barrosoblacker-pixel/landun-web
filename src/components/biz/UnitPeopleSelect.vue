<script setup lang="ts">
/**
 * 选择人员弹窗组件-----单位下人员
 * @param {Array} modelValue 绑定值
 * @param {String} placeholder 输入框占位符
 * @param {Boolean} showInput 是否显示输入框
 */
import { computed, nextTick, ref, watch } from 'vue';
import { Plus } from '@element-plus/icons-vue';
import type { examinationGroupVo } from '@/data/examination/examinationType';
import { useLoading } from '@/composables/useLoading';
import { professionalOptions } from '@/data/IdentityApplication/IdentityApplication';
import { ElMessage } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { getUnitPersonList } from '@/data/globalData';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import type { PersonInOutType } from '@/enums/global';
const { userIdentity } = storeToRefs(useUserStore());
const { loading, wrapLoading } = useLoading();
const props = withDefaults(
  defineProps<{
    modelValue?: examinationGroupVo[];
    placeholder?: string;
    title?: string;
    showInput?: boolean;
    type?: string;
    limit?: number;
    selectedData?: examinationGroupVo[];
  }>(),
  {
    showInput: true,
    placeholder: '请选择',
    title: '选择人员',
    value: () => [],
  }
);
// 人员表格数据
const tableData = ref<Array<examinationGroupVo>>([]);
const TableRef = ref();
// 右侧选择人员tags数据
const dynamicTags = ref<Array<examinationGroupVo>>([]);
// 输入框标记
const inputRef = ref();
// 弹窗开关
const modelOpen = ref(false);
const { mapper } = professionalOptions;
// table默认勾选
const toggleSelection = (rows: Array<examinationGroupVo>, selectedData: Array<examinationGroupVo>) => {
  const selectKeys = selectedData.map((item) => item.id);
  if (rows) {
    rows.forEach((row: examinationGroupVo) => {
      if (selectKeys.includes(row.id)) {
        // 判断当前行是否为默认回显行  数组多个数据回显情况
        TableRef.value.toggleRowSelection(row, true); // 默认勾选
      } else {
        TableRef.value.toggleRowSelection(row, false); // 不选中
      }
    });
  } else {
    TableRef.value.clearSelection();
  }
};

// 多选框选中数据
const handleSelectionChange = (selection: Array<examinationGroupVo>) => {
  if (props.limit && props.limit < selection.length) return ElMessage.warning(`最多选择${props.limit}个`);
  emits('update:modelValue', selection || []);
  // 同步更新父级tags
  handleDynamicTagsChange(selection);
};

// 选择数据规则事件
const handleSelectRules = (selection: examinationGroupVo[], row: examinationGroupVo) => {
  if (props.limit && props.limit < selection.length) {
    TableRef.value.toggleRowSelection(row, false);
  }
};

// 获取人员数据
const getPeopleData = () => {
  wrapLoading(async () => {
    const params = {
      inOutStatus: userIdentity.value?.type === 'WORKER' ? ['IN' as PersonInOutType] : undefined,
      orgId: userIdentity.value?.id ?? '',
    };
    await getUnitPersonList(params).then((res) => {
      tableData.value = res.data ?? [];
    });
  });
};

watch(
  [() => props.modelValue, () => tableData],
  ([newValue, newOpenState]) => {
    if (newOpenState) {
      nextTick(() => {
        if (tableData.value.length) {
          toggleSelection(tableData.value, newValue || []);
        }
      });
    }
  },
  { deep: true }
);
let emits = defineEmits(['change', 'update:modelValue']);

// 接受子集dynamicTags变化
const handleDynamicTagsChange = (selection: Array<examinationGroupVo>) => {
  const tags = selection.map((item) => ({ id: item.id, name: item?.name }));
  dynamicTags.value = tags || [];
};
// 人员选择输入框value
const inputValue = computed({
  get() {
    const value: Array<examinationGroupVo> = [...(props.modelValue || [])];
    return value?.map((item) => item.name).join(',') || '';
  },
  set(newValue) {
    // 模拟解析字符串到 modelValue
    emits('update:modelValue', newValue);
  },
});

const onFocus = () => {
  inputRef?.value?.blur?.();
  modelOpen.value = true;
  getPeopleData();
};

const handleSelectable = (row: examinationGroupVo) => {
  const keys = props.selectedData?.map((item) => item.id) ?? [];
  return !keys?.includes(row.id);
};

// tag删除操作
const handleClose = (tag: examinationGroupVo) => {
  dynamicTags.value = dynamicTags.value?.filter((item) => item.id !== tag.id);
  toggleSelection(tableData.value, dynamicTags.value?.map((item) => ({ id: item.id })) || []);
};

// 重置函数
const reset = () => {
  dynamicTags.value = [];
};

// dialog确认事件
const saveDialog = () => {
  emits('update:modelValue', dynamicTags.value || []);
  emits('change', tableData.value, dynamicTags.value);
  cancelDialog();
};

// dialog取消事件
const cancelDialog = () => {
  reset();
  modelOpen.value = false;
};

defineExpose<{
  open: (type: string) => void;
  cancel: () => void;
}>({
  open: onFocus,
  cancel: cancelDialog,
});
</script>
<template>
  <el-input v-if="showInput" ref="inputRef" :placeholder="placeholder" v-model="inputValue" @click="onFocus">
    <template #suffix>
      <el-button @click="() => onFocus()" size="small" plain type="primary" circle>
        <template #icon>
          <el-icon><Plus /></el-icon>
        </template>
      </el-button>
    </template>
  </el-input>
  <!-- 选择人员列表弹窗 -->
  <DefaultDialog :title="title" :model-value="modelOpen" :width="850" destroy-on-close :before-close="cancelDialog">
    <div v-loading="loading" class="h-full overflow-hidden">
      <el-row :gutter="20" class="w-full h-full">
        <el-col :span="17" class="w-full h-full flex flex-1">
          <el-table
            ref="TableRef"
            row-key="id"
            :data="tableData"
            :height="'400px'"
            @selection-change="(val: examinationGroupVo[]) => handleSelectionChange(val)"
            @select="handleSelectRules">
            <el-table-column type="selection" width="55" align="center" :selectable="handleSelectable" />
            <el-table-column prop="fullName" label="姓名" align="center" show-overflow-tooltip>
              <template #default="{ row }">
                <span class="truncate">{{ row.fullName }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="profession" label="职称" align="center" show-overflow-tooltip>
              <template #default="{ row }">
                <span class="truncate">{{ mapper[row.profession] ?? '-' }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="major" label="专业" align="center" show-overflow-tooltip>
              <template #default="{ row }">
                <span class="truncate">{{ row.major }}</span>
              </template>
            </el-table-column>
          </el-table>
        </el-col>
        <el-col :span="7">
          <div style="margin-bottom: 10px">
            已选择 <span style="color: #1890ff">{{ dynamicTags.length }}</span
            >人:
          </div>
          <div v-if="dynamicTags.length" class="overflow-y-auto">
            <el-tag
              style="margin-right: 5px"
              round
              v-for="tag in dynamicTags"
              @close="() => handleClose(tag)"
              :key="tag.id"
              closable
              :disable-transitions="false">
              {{ tag.name }}
            </el-tag>
          </div>
        </el-col>
      </el-row>
    </div>
    <template v-if="!loading" #footer>
      <el-button @click="cancelDialog">取 消</el-button>
      <el-button type="primary" @click="saveDialog">确 定</el-button>
    </template>
  </DefaultDialog>
</template>

<style scoped lang="scss">
:deep(.el-dialog__header) {
  padding: 0;
}
</style>
