<template>
  <DrawerDialog v-model="drawerVisible" :show-close="false" :lock-scroll="false" :before-close="handleClose" :destroy-on-close="true">
    <template #header>
      <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="handleClose">
        <img style="width: 24px; height: 24px" src="@/assets/images/backIcon.png" alt="" />
        <div style="color: #027efa">{{ '返回' }}</div>
      </div>
    </template>
    <el-row class="h-full">
      <el-col :span="3" class="h-full">
        <div class="w-[100%] h-full">
          <el-menu :default-active="selectValue" @select="handleSelect">
            <!-- :disabled="index != 0 && subcontractingId == ''" -->
            <el-menu-item :index="item.value" v-for="(item, index) in PersonnelEnum" :key="index" :disabled="index != 0 && subcontractingId == ''">
              {{ item.label }}
            </el-menu-item>
          </el-menu>
        </div>
      </el-col>
      <el-col :span="21" class="h-full">
        <!-- 根据选中的菜单渲染不同的内容 并且传入parameterType 是编辑还是详情还是新增 -->
        <!-- 协议文件 -->
        <agreementContent
          v-if="selectValue === '0'"
          @subcontracting-id="gopersonnelIdFunc"
          :fatherSubcontractingId="subcontractingId"></agreementContent>
        <!-- 拟投入主要管理人员 -->
        <proposedinvestmentContent v-if="selectValue === '1'" :fatherSubcontractingId="subcontractingId"></proposedinvestmentContent>
        <!-- 工程量清单 -->
        <engineeringContent v-if="selectValue === '2'" :fatherSubcontractingId="subcontractingId"></engineeringContent>
        <!-- 主要机械设备表 -->
        <machineryContent v-if="selectValue === '3'" :fatherSubcontractingId="subcontractingId"></machineryContent>
        <!-- 承包人供应材料清单 -->
        <contractingContent v-if="selectValue === '4'" :fatherSubcontractingId="subcontractingId"></contractingContent>
        <!-- 分包人供应材料清单 -->
        <subcontractingContent v-if="selectValue === '5'" :fatherSubcontractingId="subcontractingId"></subcontractingContent>
      </el-col>
    </el-row>
  </DrawerDialog>
</template>

<script setup>
import subcontractingContent from '../component/subcontracting/subcontractingContent.vue';
import contractingContent from './contracting/contractingContent.vue';
import machineryContent from '../component/machinery/machineryContent.vue';
import engineeringContent from '../component/engineeringQuantity/engineeringContent.vue';
import proposedinvestmentContent from '../component/proposedinvestment/proposedinvestmentContent.vue';
import agreementContent from '../component/agreement/agreementContent.vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { ref, provide } from 'vue';
const emit = defineEmits(['obtainList']);
// 菜单枚举
const PersonnelEnum = [
  {
    value: '0',
    label: '协议文件',
  },
  {
    value: '1',
    label: '拟投入主要管理人员',
  },
  {
    value: '2',
    label: '工程量清单',
  },
  {
    value: '3',
    label: '主要机械设备表',
  },
  {
    value: '4',
    label: '承包人供应材料清单',
  },
  {
    value: '5',
    label: '分包人供应材料清单',
  },
];
const subcontractingId = ref(''); //分包项目ID
// 选中的菜单
const selectValue = ref('0');
const handleSelect = (item) => {
  selectValue.value = item;
};
// 抽屉
const drawerVisible = ref(false);
const parameterType = ref(''); // 是 新增 编辑 详情 参数类型 add/edit/detail
const showDrawer = (parameter, row) => {
  parameterType.value = parameter;
  if (parameter === 'add') {
    subcontractingId.value = '';
  } else if (parameter === 'edit' || parameter === 'detail') {
    subcontractingId.value = row.id;
  }
  drawerVisible.value = true;
};
provide('parameterType', parameterType); // 提供参数类型给子组件来判断是 新增 编辑 详情
// 关闭抽屉 恢复默认值
const handleClose = () => {
  selectValue.value = '0';
  drawerVisible.value = false;
  // formInfo.value = {};
  // 刷新列表
  emit('obtainList');
};

// 赋值分包项目ID
const gopersonnelIdFunc = (val) => {
  subcontractingId.value = val;
};

// 抛出抽屉可见事件
defineExpose({
  showDrawer,
});
</script>

<style lang="scss" scoped>
:deep(.el-menu-item) {
  height: 40px;

  /* 选中状态背景色 */
  /* &.is-active {
    background-color: var(--el-color-primary-light-9);
  } */
}
.el-menu {
  border-radius: 10px;
  height: 100%;
  background-color: #f6f6f6;
  border-right: 0px;
}
</style>
