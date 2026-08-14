<template>
  <div class="card-item">
    <div class="flex items-center">
      <el-checkbox v-model="isChecked" @click.stop class="mr-3 flex-shrink-0" />
      <div class="flex-1 min-w-0" @click="handleClick">
        <div class="flex items-baseline">
          <div class="flex-shrink-0 mr-2">
            <span class="font-medium">【{{ getQuestionTypeLabel(question.questionType) }}】</span>
            <!-- <span class="text-gray-600">{{ question.score }}分</span> -->
          </div>
          <div class="truncate">
            {{ question.description }}
          </div>
        </div>
      </div>
      <div class="flex">
        <el-button link type="primary" v-permission="'system:questionBank:addEditor'" @click="handleCommand('edit')">编辑</el-button>
        <el-button link type="danger" v-permission="'system:questionBank:delete'" @click="handleCommand('delete')">删除</el-button>
      </div>
      <!-- <el-dropdown @command="handleCommand" trigger="click" @click.stop>
        <el-icon class="cursor-pointer flex-shrink-0"><MoreFilled /></el-icon>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="edit">
              <div v-permission="'system:questionBank:addEditor'">编辑</div>
            </el-dropdown-item>
            <el-dropdown-item command="detail">
              <div v-permission="'system:questionBank:forDetails'">详情</div>
            </el-dropdown-item>
            <el-dropdown-item command="delete" divided style="color: var(--el-color-danger)">
              <div v-permission="'system:questionBank:delete'">删除</div>
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown> -->
    </div>
  </div>
</template>

<script setup>
// import { MoreFilled } from '@element-plus/icons-vue';
import { ref, watch, computed } from 'vue';
import { usePermissionStore } from '@/store/permissionStore';
import { storeToRefs } from 'pinia';
const { permissions } = storeToRefs(usePermissionStore());
const props = defineProps({
  question: {
    type: Object,
    required: () => {},
  },
  typeOptions: {
    type: Array,
    default: () => [
      { label: '单选题', value: 'SINGLE' },
      { label: '多选题', value: 'MULTIPLE' },
      { label: '判断题', value: 'JUDGE' },
      { label: '看图/视频答题', value: 'RESOURCE' },
    ],
  },
  // 新增 selected 属性，用于外部控制选中状态
  selected: {
    type: Boolean,
    default: false,
  },
  // 是否显示按钮
  showBtn: {
    type: Boolean,
    default: false,
  },
  // 新增 checkedIds 属性，用于同步选中状态
  checkedIds: {
    type: Array,
    default: () => [],
  },
});

const emits = defineEmits(['command', 'click', 'detail', 'selectChange', 'update:checkedIds']);

// 内部选中状态
const checked = ref('');

// 监听外部 selected 变化
watch(
  () => props.selected,
  (newVal) => {
    checked.value = newVal;
  }
);
// 计算是否选中
const isChecked = computed({
  // 修改get方法，兼容对象数组和字符串数组
  get: () => {
    return props.checkedIds.some((item) => (typeof item === 'string' ? item : item.id) === props.question.id);
  },
  set: (val) => {
    // 统一处理为对象数组格式
    const currentIds = Array.isArray(props.checkedIds)
      ? props.checkedIds.map((item) => (typeof item === 'string' ? { id: item, dataType: 'QUESTION' } : item))
      : [];

    const newCheckedIds = [...currentIds];
    const questionId = props.question.id;

    if (val) {
      if (!newCheckedIds.some((item) => item.id === questionId)) {
        newCheckedIds.push({ id: questionId, dataType: 'QUESTION' });
      }
    } else {
      const index = newCheckedIds.findIndex((item) => item.id === questionId);
      if (index > -1) {
        newCheckedIds.splice(index, 1);
      }
    }
    emits('update:checkedIds', newCheckedIds);
    emits('selectChange', val, props.question);
  },
});
// 获取问题类型标签
const getQuestionTypeLabel = (val) => {
  const item = props.typeOptions.find((i) => i.value === val);
  return item ? item.label : '';
};

// 处理下拉菜单命令
const handleCommand = (command) => {
  emits('command', command, props.question);
};

// 点击卡片事件
const handleClick = () => {
  // 判断权限是否存在
  if (permissions.value.includes('system:questionBank:forDetails')) {
    handleCommand('detail');
    return;
  }
  emits('click', props.question);
};
</script>

<style scoped>
.card-item {
  background-color: #f9f9f9;
  border-radius: 12px;
  padding: 12px 16px;
  margin-bottom: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  transition: all 0.2s;
  cursor: pointer;
}
.card-item:hover {
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
}
</style>
