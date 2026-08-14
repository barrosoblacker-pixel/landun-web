<!-- 网格管理 网格卡片 -->
<script setup>
import { ref, watchEffect, nextTick, onMounted, watch, computed } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import AddGridDialog from './addGridDialog.vue';
import { MoreFilled, ArrowDown, ArrowUp } from '@element-plus/icons-vue';
import GridDetail from './gridDetail.vue';
import { useUserStore } from '@/store/userStore';
import { usePermissionStore } from '@/store/permissionStore';
import { storeToRefs } from 'pinia';
import { IdentityTypeEnum } from '@/enums/global';
const userStore = useUserStore();
const userData = storeToRefs(userStore);
const permissionStore = usePermissionStore();
const { permissions } = storeToRefs(permissionStore);
const permissionList = permissions.value || [];

const userType = userData.userIdentity.value.type;
const gridDetailPropsData = ref({});
const radioValue = ref('1');
const dialogRef = ref();
const gridDetailRef = ref();
const props = defineProps({
  data: {
    type: Object,
    required: true,
    default: () => {},
  },
  isSelected: {
    // 新增：接收是否选中的状态
    type: Boolean,
    default: false,
  },
});
// 行业 企业 项目监管 系统管理 建设 监理 可以查看施工标段
const hiddenProjectName = computed(() => {
  if (
    [
      IdentityTypeEnum.INDUSTRY_SUPERVISION,
      IdentityTypeEnum.ENTERPRISE_SUPERVISION,
      IdentityTypeEnum.PROJECT_SUPERVISION,
      IdentityTypeEnum.ADMIN,
    ].includes(userType)
  ) {
    return true;
  }
  return false;
});
const workerShow = computed(() => {
  if (IdentityTypeEnum.CONSTRUCTION_COMPANY === userType) {
    return false;
  }
  return true;
});
const radioShow = computed(() => {
  const hasPermission = permissionList.some((permission) =>
    ['systemCenter:gridManger:editStatus', 'systemCenter:gridManger:viewStatus'].includes(permission)
  );
  if (hasPermission) {
    return true;
  }
  return false;
});
// 建设单位 监理单位 可以查看施工标段号
const hiddenOrg = computed(() => {
  if ([IdentityTypeEnum.CONSTRUCTION, IdentityTypeEnum.SUPERVISOR_UNIT].includes(userType)) {
    return true;
  }
  return false;
});

// 施工 建设 监理 查看作业内容
const hiddenContent = computed(() => {
  if ([IdentityTypeEnum.CONSTRUCTION_COMPANY, IdentityTypeEnum.CONSTRUCTION, IdentityTypeEnum.SUPERVISOR_UNIT].includes(userType)) {
    return true;
  }
  return false;
});
const handleCommand = (command) => {
  switch (command) {
    case 'edit':
      handleEdit();
      break;
    case 'config':
      handleConfig();
      break;
    case 'detail':
      handleDetail();
      break;
    case 'delete':
      handleDelete();
      break;
  }
};

const handleEdit = () => {
  dialogRef.value.open('edit', props.data);
  emit('edit', props.data); // 通知父组件更新操作
};

const handleConfig = () => {
  emit('config', props.data);
};

const handleDetail = () => {
  gridDetailRef.value.open(props.data);
};

const handleDelete = () => {
  ElMessageBox.confirm('确定删除吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    emit('delete', props.data); // 通知父组件删除操作
    ElMessage({
      type: 'success',
      message: '删除成功!',
    });
  });
};

const emit = defineEmits(['update', 'delete', 'select', 'config', 'success']);

const handleClick = () => {
  emit('select', props.data); // 通知父组件选中当前卡片
};
// 控制文本超出长度展开
const isContentExpanded = ref(false);
const canExpand = ref(false);
const contentRef = ref(null);
// 检查内容是否需要展开/收起
const checkContentOverflow = () => {
  nextTick(() => {
    if (contentRef.value) {
      canExpand.value = contentRef.value.scrollHeight > contentRef.value.clientHeight;
    }
  });
};
// 展开/收起切换
const toggleContent = () => {
  isContentExpanded.value = !isContentExpanded.value;
};

// 根据后端status同步radio1的值
watchEffect(() => {
  if (!props.data.status) return;
  const statusToValueMap = {
    UNDER_CONSTRUCTION: '1',
    SUSPENDED: '2',
    RESUMED: '3',
    COMPLETED: '4',
  };
  radioValue.value = statusToValueMap[props.data.status] || '1';
});
const valueToStatusMap = {
  1: 'UNDER_CONSTRUCTION',
  2: 'SUSPENDED',
  3: 'RESUMED',
  4: 'COMPLETED',
};
// 状态变化时触发事件
const handleStatusChange = (value) => {
  const newStatus = valueToStatusMap[value];
  emit('update:status', newStatus); // 通知父组件状态变化
};

const handleEditSuccess = () => {
  emit('success'); // 通知父组件更新操作
};

onMounted(() => {
  gridDetailPropsData.value = props.data;
  nextTick(() => {
    checkContentOverflow();
  });
});
watch(
  () => props.data.workContent,
  (newVal, oldVal) => {
    if (newVal !== oldVal) {
      nextTick(checkContentOverflow);
    }
  }
);
</script>
<template>
  <div class="grid-card ml-1 position-relative" @click="handleClick" :class="{ 'active-card': isSelected }">
    <!-- 项目名称 -->
    <el-dropdown trigger="click" @command="handleCommand" class="position-absolute right-4 top-4 el-dropdown-xmNm">
      <el-icon class="cursor-pointer" @click.stop><MoreFilled /></el-icon>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item command="edit">
            <el-button link type="primary" v-permission="'systemCenter:gridManger:editgrid'">编辑</el-button>
          </el-dropdown-item>
          <el-dropdown-item command="config">
            <el-button link type="primary" v-permission="'systemCenter:gridManger:config'">配置</el-button>
          </el-dropdown-item>
          <el-dropdown-item command="detail">
            <el-button link type="primary">详情</el-button>
          </el-dropdown-item>
          <el-dropdown-item command="delete">
            <el-button link type="danger" v-permission="'systemCenter:gridManger:delGrid'">删除</el-button>
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
    <!-- 项目名称 -->
    <div v-if="hiddenProjectName">{{ props.data.projectName }}</div>
    <!-- 施工标段号 -->
    <div v-if="hiddenOrg || hiddenProjectName" class="mb-1">{{ props.data.orgCode }}</div>
    <!-- 网格区域 -->
    <div class="mb-1 pr-15px break-all whitespace-pre-wrap">{{ props.data.gridName }}</div>
    <!-- 作业内容 - 修改这部分 -->
    <div v-if="hiddenContent || hiddenOrg" class="mb-1 work-content-container">
      <div ref="contentRef" class="work-content" :class="{ expanded: isContentExpanded }">
        {{ props.data.workContent }}
      </div>
      <div v-if="canExpand" class="expand-btn" @click.stop="toggleContent">
        {{ isContentExpanded ? '收起' : '展开' }}
        <el-icon :size="12">
          <ArrowUp v-if="isContentExpanded" />
          <ArrowDown v-else />
        </el-icon>
      </div>
    </div>
    <!-- <div class="flex items-center">
      <div class="mr-30px">隐患数量:10</div>
      <div>风险源数量:10</div>
    </div> -->
    <div>
      <el-radio-group v-model="radioValue" @change="handleStatusChange" v-if="radioShow" :disabled="workerShow">
        <el-radio value="1" size="large" class="construction-radio">施工</el-radio>
        <el-radio value="2" size="large" class="stop-radio">停工</el-radio>
        <el-radio value="3" size="large" class="resume-radio">复工</el-radio>
        <el-radio value="4" size="large" class="complete-radio">完工</el-radio>
      </el-radio-group>
    </div>
    <AddGridDialog ref="dialogRef" :detailData="gridDetailPropsData" :type="'edit'" @success="handleEditSuccess" />
    <GridDetail ref="gridDetailRef" :detailData="gridDetailPropsData" />
  </div>
</template>

<style scoped>
:deep(.el-dropdown-xmNm) {
  position: absolute;
}
.grid-card {
  border: 1px solid #ebeef5;
  border-radius: 4px;
  padding: 16px;
  margin-bottom: 16px;
  /* min-height: 200px; */
  background-color: #f7f7f7;
  /* box-shadow: 0 1px 6px rgba(0, 0, 0, 0.1); */
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.cursor-pointer {
  cursor: pointer;
}
:deep(.el-dropdown-menu__item) {
  padding: 0 10px;
}
.active-card {
  background-color: #fff; /* 激活时白色背景 */
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15); /* 激活时更强的阴影 */
  /* border-color: var(--el-color-primary);  */
}

/* 按钮颜色 */
/* 施工 - 青色 */
:deep(.construction-radio .el-radio__input.is-checked + .el-radio__label) {
  color: #08c4a3; /* 青色文字 */
}
:deep(.construction-radio .el-radio__input.is-checked .el-radio__inner) {
  background-color: #08c4a3;
  border-color: #08c4a3;
}

/* 停工 - 红色 */
:deep(.stop-radio .el-radio__input.is-checked + .el-radio__label) {
  color: #e63946; /* 红色文字 */
}
:deep(.stop-radio .el-radio__input.is-checked .el-radio__inner) {
  background-color: #e63946;
  border-color: #e63946;
}

/* 复工 - 橙色 */
:deep(.resume-radio .el-radio__input.is-checked + .el-radio__label) {
  color: #f77f00; /* 橙色文字 */
}
:deep(.resume-radio .el-radio__input.is-checked .el-radio__inner) {
  background-color: #f77f00;
  border-color: #f77f00;
}

/* 完工 - 绿色 */
:deep(.complete-radio .el-radio__input.is-checked + .el-radio__label) {
  color: #6c8390; /* 绿色文字 */
}
:deep(.complete-radio .el-radio__input.is-checked .el-radio__inner) {
  background-color: #6c8390;
  border-color: #6c8390;
}

/* 控制超出长度文本展开 */
.work-content-container {
  position: relative;
}

.work-content {
  line-height: 1.8em;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  line-clamp: 2;
  -webkit-box-orient: vertical;
  transition: all 0.3s ease;

  overflow-wrap: break-word;
  word-wrap: break-word;
  word-break: break-word;

  overflow-wrap: break-word;
  word-wrap: break-word;
  word-break: break-word;
}

.work-content.expanded {
  -webkit-line-clamp: unset;
  line-clamp: unset;
}

.expand-btn {
  display: inline-flex;
  align-items: center;
  color: var(--el-color-primary);
  font-size: 12px;
  cursor: pointer;
  margin-top: 4px;
}

.expand-btn .el-icon {
  margin-left: 2px;
  transition: transform 0.3s;
}

/* 悬停效果 */
.expand-btn:hover {
  text-decoration: underline;
}
</style>
