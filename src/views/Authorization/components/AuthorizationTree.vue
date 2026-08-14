<template>
  <div class="w-full h-full flex flex-col">
    <div class="p-3 border-b flex justify-between items-center">
      <el-checkbox v-model="selectAppAll" label="全选" size="large" :disabled="!authVisibility" @change="handleSelectAllChange" />
      <div>
        <el-button class="mr-2" v-if="authVisibility" @click="handleCancel"> 取消 </el-button>
        <el-button type="primary" v-if="authVisibility" @click="handleSave">保存 </el-button>
        <el-button type="primary" :disabled="emptyList" v-permission="'system:permission:editor'" v-if="!authVisibility" @click="handleEdit">
          编辑
        </el-button>
      </div>
    </div>
    <div class="overflow-auto mb-[5px]">
      <!-- 循环这个div为应用菜单权限 -->
      <div v-for="(app, appIndex) in listApp" :key="appIndex" class="w-full flex border-b">
        <div class="border-r flex items-center justify-center pl-4 pr-4">
          <el-checkbox
            :disabled="!authVisibility"
            @change="(val) => handleAppChange(!!val, app)"
            v-model="app.selected"
            :label="app.menuName"
            :value="app.menuId"
            size="large" />
        </div>
        <div class="flex flex-col">
          <div v-for="(subApp, subAppIndex) in app.children" :key="subAppIndex" class="pl-4">
            <el-checkbox
              :disabled="!authVisibility"
              @change="(val) => handleSubAppChange(!!val, subApp, app)"
              v-model="subApp.selected"
              :value="subApp.menuId"
              :label="subApp.menuName"
              size="large" />
            <div class="flex flex-wrap">
              <div v-for="(subSubApp, subSubAppIndex) in subApp.children" :key="subSubAppIndex" class="pl-6">
                <el-checkbox
                  :disabled="!authVisibility"
                  @change="(val) => handleSubSubAppChange(!!val, subSubApp, subApp, app)"
                  v-model="subSubApp.selected"
                  :label="subSubApp.menuName"
                  :value="subSubApp.menuId"
                  size="large" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import type { AppItem, SubAppItem, SubSubAppItem } from './AuthorizationTypes';

// 定义组件的 props
const props = defineProps<{
  listApp: AppItem[];
}>();

const authVisibility = ref(false);
const emptyList = ref(false);
const emptyListFunc = (valType: boolean) => {
  emptyList.value = valType;
};
// 定义组件的 emits
const emit = defineEmits(['update:selectedValues', 'update:authVisibility', 'edit', 'save', 'cancel']);

const selectAppAll = ref(false);
const selectedValues = ref<string[]>([]);

// 全选/取消全选处理
const handleSelectAllChange = (val: CheckboxValueType) => {
  const updateChildrenChecked = (items: AppItem[]) => {
    items.forEach((item) => {
      item.selected = val as boolean;
      if (item.children) {
        updateChildrenChecked(item.children);
      }
    });
  };

  updateChildrenChecked(props.listApp);
  updateSelectedValues();
};

// 应用级复选框变化处理
const handleAppChange = (val: boolean, app: AppItem) => {
  const updateChildrenChecked = (items: AppItem[]) => {
    items.forEach((item) => {
      item.selected = val;
      if (item.children) {
        updateChildrenChecked(item.children);
      }
    });
  };

  if (app.children) {
    updateChildrenChecked(app.children);
  }
  updateSelectedValues();
  updateSelectAllStatus();
};

// 子应用级复选框变化处理
const handleSubAppChange = (val: boolean, subApp: SubAppItem, app: AppItem) => {
  if (subApp.children) {
    subApp.children.forEach((child) => {
      child.selected = val;
    });
  }
  // 更新父级应用状态
  if (app) {
    updateParentCheckedStatus(app);
  }
  updateSelectedValues();
  updateSelectAllStatus();
};

// 子子应用级复选框变化处理
const handleSubSubAppChange = (val: boolean, subSubApp: SubSubAppItem, subApp: SubAppItem, app: AppItem) => {
  subSubApp.selected = val;
  // 更新父级subApp的状态
  if (subApp.children) {
    const someChildrenChecked = subApp.children.some((child) => child.selected);
    subApp.selected = someChildrenChecked;
  }
  // 更新更上一级的app状态
  if (app) {
    updateParentCheckedStatus(app);
  }
  updateSelectedValues();
  updateSelectAllStatus();
};

// 更新父级选中状态
const updateParentCheckedStatus = (parent: AppItem | SubAppItem) => {
  if (parent.children) {
    const someChildrenChecked = parent.children.some((child) => child.selected);
    parent.selected = someChildrenChecked;
  }
};

// 更新选中的值列表
const updateSelectedValues = () => {
  const values: string[] = [];

  const traverse = (items: AppItem[]) => {
    items.forEach((item) => {
      if (item.selected) {
        values.push(item.menuId);
      }
      if (item.children) {
        traverse(item.children);
      }
    });
  };

  traverse(props.listApp);
  selectedValues.value = values;
  emit('update:selectedValues', selectedValues.value);
};

// 更新全选复选框状态
// 定义类型守卫函数，用于判断 item 是否有 children 属性
const hasChildren = (item: AppItem | SubAppItem | SubSubAppItem): item is AppItem | SubAppItem => {
  return 'children' in item && item.children !== undefined;
};
const updateSelectAllStatus = () => {
  const isAllChecked = (items: (AppItem | SubAppItem | SubSubAppItem)[]): boolean => {
    if (items.length === 0) {
      return false; // 如果数组为空，直接返回 false
    }
    return items.every((item) => {
      if (!item.selected) return false;
      if (hasChildren(item) && item.children) {
        return isAllChecked(item.children);
      }
      return true;
    });
  };

  selectAppAll.value = isAllChecked(props.listApp);
};
// 取消按钮处理方法
const handleCancel = () => {
  authVisibility.value = false;
  emit('cancel', { authVisibility: authVisibility.value });
};

// 保存按钮处理方法
const handleSave = () => {
  // 可以在这里添加保存逻辑
  // 触发 save 事件并传递参数
  emit('save', selectedValues.value);
};

// 编辑按钮处理方法
const handleEdit = () => {
  authVisibility.value = true;
  // 可以根据编辑状态修改组件的显示或行为
  // 触发 edit 事件并传递参数
  emit('edit', { authVisibility: authVisibility.value });
};

// 监听所有复选框变化
watch(
  () => props.listApp,
  () => {
    updateSelectAllStatus();
    updateSelectedValues();
  },
  { deep: true }
);
defineExpose({
  authVisibility,
  selectedValues,
  handleEdit,
  handleSave,
  handleCancel,
  emptyListFunc,
});
</script>

<style scoped>
/* 可以添加样式 */
</style>
