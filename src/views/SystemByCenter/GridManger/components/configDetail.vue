<!-- card点击配置 配置详情页面 -->
<script setup>
import { ref, onMounted, computed, watch } from 'vue';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import GridCommonCard from './gridCommonCard.vue';
import AddFieldDIalog from './configComponents/addFieldDIalog.vue';
import AddLevelDialog from './configComponents/addLevelDialog.vue';
import { addConfig, editConfig, copyConfig } from '@/data/gridManger/gridManger.js';
const props = defineProps({
  unitTreeList: {
    type: Array,
    default: () => [],
  },
  configData: {
    type: Array,
    default: () => [],
  },
  gridData: {
    type: Array,
    default: () => [],
  },
  configListItem: {
    type: Object,
    default: () => ({}),
  },
  onRefresh: Function,
});
const fieldDialogRef = ref();
const levelDialogRef = ref();
const emit = defineEmits(['back']); // 定义返回事件

const handleClose = () => {
  emit('back'); // 触发返回事件
};

// 转换接口数据为需要的格式
const transformApiData = (configData) => {
  return configData.map((item) => {
    const children =
      item.childrenConfig?.map((child) => ({
        id: child.id,
        type: child.type,
        code: child.code,
        name: child.name,
        note: child.note,
        switchValue: child.status === '1', // 小Switch状态
        chargePerson: child.chargePerson,
      })) || [];

    return {
      id: item.id,
      levelName: item.name,
      switchValue: item.status === '1', // 大Switch状态
      visible: true,
      children,
      rawData: item,
    };
  });
  // .sort((a, b) => a.rawData.levelSort - b.rawData.levelSort);
};
// 根据子项索引获取卡片标题
const getCardTitle = (level, index) => {
  if (index < level.children.length) {
    return level.children[index].name;
  }
  return '新增字段';
};

const handleRename = async (level) => {
  levelDialogRef.value.open(level, true);
};

const handleSwitchChange = async (value, level) => {
  try {
    const params = {
      id: level.id,
      status: value ? '1' : '0', // 1: 启用, 0: 禁用
      name: level.levelName,
      gridMgmtId: props.configListItem.id,
      projectId: props.configListItem.projectId,
      orgId: props.configListItem.orgId,
    };
    const res = await editConfig(params);
    if (res.code === 200 && props.onRefresh) {
      await props.onRefresh({ type: 'config', item: props.configListItem });
    }
  } catch (error) {
    console.log(error, '配置config按钮切换失败');
  }
};

const handleChildSwitchChange = async (value, child, level) => {
  console.log('handleChildSwitchChange', value, child, level);
  try {
    const params = {
      id: child.id,
      status: value ? '1' : '0',
      chargePerson: child.chargePerson,
      note: child.note,
      type: child.type,
      name: child.name,
      gridMgmtId: props.configListItem.id,
      parentId: child.parentId,
      projectId: props.configListItem.projectId,
      orgId: props.configListItem.orgId,
    };

    const res = await editConfig(params);
    if (res.code === 200) {
      child.switchValue = value; // 更新本地状态
      if (props.onRefresh) {
        // 传递config参数
        await props.onRefresh({
          type: 'config',
          item: props.configListItem,
        });
      }
    }
  } catch (error) {
    console.error('更新子项状态失败:', error);
  }
};

const handleAddCard = (level) => {
  fieldDialogRef.value.open(level, 'add');
};
const handleAddLevelCard = (level) => {
  levelDialogRef.value.open(level);
};

// addLevelDialog  新增级别
const handleLevelSave = async (level, isEdit = false) => {
  const params = {
    gridMgmtId: props.configListItem.id,
    name: level.levelName,
    orgId: props.configListItem.orgId,
    projectId: props.configListItem.projectId,
  };

  try {
    if (isEdit && level.id) {
      params.id = level.id; // 添加ID用于编辑
      await editConfig(params);
    } else {
      await addConfig(params);
    }
    if (props.onRefresh) {
      // 传递config参数
      await props.onRefresh({
        type: 'config',
        item: props.configListItem,
      });
    }
  } catch (error) {
    console.error('操作失败:', error);
  }
};

const handleAddGrid = async (fieldForm, type) => {
  const params = {
    gridMgmtId: props.configListItem.id,
    projectId: props.configListItem.projectId,
    parentId: fieldForm.parentId,
    orgId: props.configListItem.orgId,
    chargePerson: fieldForm.chargePerson,
    note: fieldForm.note,
    type: fieldForm.type,
    name: fieldForm.name,
    code: fieldForm.code,
    id: null,
  };
  // type为edit的时候调用editConfig
  if (type === 'edit') {
    params.id = fieldForm.id;
  }
  const res = type === 'edit' ? await editConfig(params) : await addConfig(params);
  if (res.code === 200) {
    if (props.onRefresh) {
      // 传递config参数
      await props.onRefresh({
        type: 'config',
        item: props.configListItem,
      });
    }
  }
};

const selectedGridId = ref('');
const gridOptions = computed(() => {
  return props.gridData
    .filter((item) => item.id !== props.configListItem.id) // 过滤掉当前配置的网格
    .map((item) => ({
      value: item.id,
      label: item.gridName,
    }));
});
const handleGridSelect = async (value) => {
  selectedGridId.value = value;
  const params = {
    sourceGridMgmtId: selectedGridId.value,
    gridMgmtId: props.configListItem.id,
  };
  const res = await copyConfig(params);
  if (res.code === 200) {
    await props.onRefresh({
      type: 'config',
      item: props.configListItem,
    });
  }
};

const currentEditItem = ref(null);

// 打开编辑弹窗
const handleEdit = (item) => {
  currentEditItem.value = item;
  // 转换数据结构以适应AddFieldDialog的表单
  const formData = {
    id: item.id,
    name: item.name,
    note: item.note,
    type: item.type,
    code: item.code,
    chargePerson: item.chargePerson || '',
    // 如果chargePerson需要特殊处理（如JSON字符串转对象）
    chargePersonData: item.chargePerson ? JSON.parse(item.chargePerson) : null,
  };
  fieldDialogRef.value.open(formData, 'edit');
};
const levelData = ref([]);
onMounted(() => {
  levelData.value = transformApiData(props.configData);
});

watch(
  () => props.configData,
  (newConfigData) => {
    levelData.value = transformApiData(newConfigData);
  },
  { deep: true }
);
</script>

<template>
  <div class="main-container">
    <div class="header-section">
      <div class="title cursor-pointer flex items-center" @click="handleClose">
        <el-icon size="20" color="#3F97F8">
          <workInfoBack />
        </el-icon>
        <span style="margin-left: 15px; color: #3f97f8">返回</span>
      </div>
      <div class="w-full flex justify-start items-center mt-4 pl-4">
        <el-select @change="handleGridSelect" placeholder="选择复制网格配置" style="width: 200px; margin-right: 200px">
          <el-option v-for="item in gridOptions" :key="item.value" :label="item.label" :value="item.value" />
        </el-select>
      </div>
    </div>

    <div class="content-section">
      <div class="level-container">
        <div v-for="(level, index) in levelData" :key="level.id + index" class="level-item">
          <div class="level-header">
            <h3 class="level-title mr-4">{{ level.levelName }}</h3>
            <span class="text-primary cursor-pointer mr-2" @click="handleRename(level)">重命名</span>
            <el-switch v-model="level.switchValue" @change="(val) => handleSwitchChange(val, level)"></el-switch>
          </div>

          <div class="card-grid" v-if="level.switchValue">
            <!--   :responsible-person="getResponsiblePerson(level, childIndex)" -->
            <GridCommonCard
              :is-config="true"
              :status="true"
              v-for="(child, childIndex) in level.children"
              :key="child.id"
              :title="getCardTitle(level, childIndex)"
              :note="child.note"
              :charge-person="child"
              :show-special-button="childIndex === 0"
              :switch-value="child.switchValue"
              :disabled="index === 0 && childIndex === 0"
              @update:switchValue="(val) => handleChildSwitchChange(val, child, level)"
              @view="handleView(child)"
              @edit="handleEdit(child)"
              @special="handleSpecial(child)">
              {{ child.switchValue }}
            </GridCommonCard>
            <div class="dashed-box" @click="handleAddCard(level)">
              <span>新增字段</span>
            </div>
          </div>
        </div>
        <div class="dashed-box2" @click="handleAddLevelCard(level)">
          <span>新增级别</span>
        </div>
      </div>
    </div>

    <AddFieldDIalog ref="fieldDialogRef" :configListItem="props.configListItem" @addGrid="handleAddGrid"></AddFieldDIalog>
    <AddLevelDialog ref="levelDialogRef" @save="handleLevelSave"></AddLevelDialog>
  </div>
</template>

<style scoped>
/* 样式保持不变 */
.main-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding-bottom: 50px;
  border-radius: 20px;
}

.header-section {
  padding: 16px 20px;
  background: white;
  z-index: 1;
}

.content-section {
  flex: 1;
  overflow-y: auto;
  padding: 0 20px 20px;
}

.configTxt {
  color: red;
  font-size: 12px;
}

.level-container {
  width: 100%;
  padding: 20px 0;
}

.level-item {
  margin-bottom: 24px;
}

.level-header {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-bottom: 16px;
  position: sticky;
  top: 0;
  background: white;
  padding: 8px 0;
  z-index: 1;
}

.level-title {
  font-size: 16px;
  font-weight: bold;
  color: #333;
}

.card-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 16px;
  width: 100%;
}

.dashed-box {
  border: 2px dashed #3f97f8;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  min-height: 100px;
  cursor: pointer;
  transition: all 0.3s;
  color: #3f97f8;
  background-color: rgba(63, 151, 248, 0.05);
}
.dashed-box2 {
  border: 2px dashed #3f97f8;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  margin-top: 10px;
  min-height: 60px;
  cursor: pointer;
  transition: all 0.3s;
  color: #3f97f8;
  background-color: rgba(63, 151, 248, 0.05);
}

.dashed-box:hover {
  background-color: rgba(63, 151, 248, 0.1);
  transform: scale(1.02);
}

.dashed-box span {
  font-size: 14px;
  font-weight: 500;
}
.dashed-box2:hover {
  background-color: rgba(63, 151, 248, 0.1);
  transform: scale(1.02);
}

.dashed-box2 span {
  font-size: 14px;
  font-weight: 500;
}
.text-primary {
  color: var(--el-color-primary);
}
</style>
