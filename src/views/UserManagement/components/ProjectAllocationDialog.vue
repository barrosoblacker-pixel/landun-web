<template>
  <DefaultDialog destroy-on-close :lock-scroll="false" title="项目分配" @close="handleClose" v-model="dialogVisible" width="750px">
    <div class="project-allocation-content" v-loading="loading">
      <!-- 标题与已选择统计 -->
      <div class="flex items-center justify-between mb-4">
        <div class="flex items-center gap-2">
          <span class="text-sm font-medium text-[#333]">选择项目</span>
          <span v-if="selectedCount > 0" class="text-xs text-[#2289F7] bg-[#ECF5FF] px-2 py-0.5 rounded"> 已选择{{ selectedCount }}个项目 </span>
        </div>
      </div>

      <!-- 省、市、行业监管机构三级联动下拉选择 -->
      <div class="flex w-full justify-between gap-3 mb-6">
        <el-select v-model="form.provincial" placeholder="选择省" clearable class="flex-1" @change="handleProvincialChange">
          <el-option v-for="item in provincialList" :key="item.id" :value="item.id" :label="item.name" />
        </el-select>
        <el-select v-model="form.city" placeholder="市" clearable class="flex-1" @change="handleCityChange">
          <el-option v-for="item in cityList" :key="item.id" :value="item.id" :label="item.name" />
        </el-select>
        <el-select @change="getProjectTreeFunc" v-model="form.supervisionId" placeholder="行业监管机构" clearable filterable class="flex-1">
          <el-option v-for="item in supervisionList" :key="item.id" :value="item.id" :label="item.name" />
        </el-select>
      </div>

      <!-- 项目与标段树节点组件 -->
      <div class="tree-container border border-solid border-[#E4E7ED] rounded-lg p-4 h-[280px] overflow-y-auto bg-white">
        <el-tree
          ref="treeRef"
          :data="projectTreeData"
          show-checkbox
          node-key="id"
          default-expand-all
          :check-strictly="true"
          :props="treeProps"
          @check="handleCheck">
          <template #default="{ data }">
            <span class="text-sm text-[#303133]">
              {{ data.code ? data.code : data.name }}
            </span>
          </template>
        </el-tree>
      </div>
    </div>
    <template #footer>
      <div class="flex justify-center gap-4 pt-2">
        <el-button @click="handleClose" class="w-24">取消</el-button>
        <el-button type="primary" @click="handleSave" class="w-24 bg-[#2289F7] border-[#2289F7] hover:bg-[#409EFF]">保存</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>

<script setup>
import { ref, computed } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { getDistrictTree, getSupervisionList, getProjectTree } from '@/data/projectAccess';
import { allocateProjects } from '@/data/userManage/UserManagementInterface';
import { ElMessage } from 'element-plus';

const emit = defineEmits(['success']);

// 弹框显示与隐藏状态
const dialogVisible = ref(false);
// 表单与接口加载状态
const loading = ref(false);

// 表单选择的省、市及监督单位ID
const form = ref({
  provincial: undefined,
  city: undefined,
  supervisionId: undefined,
});

// 省份列表数据
const provincialList = ref([]);
// 行业监管单位列表数据
const supervisionList = ref([]);

// 树节点组件实例引用
const treeRef = ref(null);
// 项目与标段树节点列表数据
const projectTreeData = ref([]);
// 已选择节点个数
const selectedCount = ref(0);

// 树属性定义：父级（项目）渲染 name，子级（标段）渲染 code 的配置
const treeProps = {
  label: (data) => (data.code ? data.code : data.name),
  children: 'children',
};

// 树复选框选中状态变化触发事件：实现父子节点联动（全选/取消全选），并更新已选择节点总数
const handleCheck = (data, checkedInfo) => {
  if (!treeRef.value) return;

  // 判断当前点击的节点是否处于选中状态
  const isChecked = checkedInfo.checkedKeys.includes(data.id);
  let currentKeys = [...treeRef.value.getCheckedKeys()];

  // 情况一：点击的是父级节点（含有子节点）
  if (data.children && data.children.length > 0) {
    const childIds = data.children.map((child) => child.id);
    if (isChecked) {
      // 父节点被勾选 -> 勾选所有子节点
      childIds.forEach((id) => {
        if (!currentKeys.includes(id)) {
          currentKeys.push(id);
        }
      });
    } else {
      // 父节点被取消勾选 -> 取消勾选所有子节点
      currentKeys = currentKeys.filter((id) => !childIds.includes(id));
    }
    treeRef.value.setCheckedKeys(currentKeys);
  } else {
    // 情况二：点击的是子级节点（标段）
    // 在项目树数据中寻找对应的父节点
    const parentNode = projectTreeData.value.find((project) => project.children && project.children.some((child) => child.id === data.id));
    if (parentNode) {
      const childIds = parentNode.children.map((child) => child.id);
      const checkedChildren = childIds.filter((id) => currentKeys.includes(id));

      if (checkedChildren.length > 0) {
        // 只要有任意子节点被勾选，则自动勾选父节点
        if (!currentKeys.includes(parentNode.id)) {
          currentKeys.push(parentNode.id);
        }
      } else {
        // 没有任何子节点被勾选，则取消勾选父节点
        currentKeys = currentKeys.filter((id) => id !== parentNode.id);
      }
      treeRef.value.setCheckedKeys(currentKeys);
    }
  }

  // 更新已选中的总节点数量（仅计算父节点数量）
  const checkedKeys = treeRef.value.getCheckedKeys();
  selectedCount.value = projectTreeData.value.filter((project) => checkedKeys.includes(project.id)).length;
};

// 联动计算：根据已选的省份ID计算并过滤出下属的城市列表
const cityList = computed(() => {
  if (!form.value.provincial) return [];
  const selectedProv = provincialList.value.find((item) => item.id === form.value.provincial);
  return selectedProv?.children ?? [];
});

// 省份切换事件：清空市与监督单位的选择，并重新请求监督单位列表
const handleProvincialChange = () => {
  form.value.city = undefined;
  form.value.supervisionId = undefined;
  supervisionList.value = [];
  projectTreeData.value = [];
  selectedCount.value = 0;
  if (treeRef.value) {
    treeRef.value.setCheckedKeys([]);
  }
  getSupervisionListByAddress();
};

// 城市切换事件：清空监督单位的选择，并重新请求监督单位列表
const handleCityChange = () => {
  form.value.supervisionId = undefined;
  supervisionList.value = [];
  projectTreeData.value = [];
  selectedCount.value = 0;
  if (treeRef.value) {
    treeRef.value.setCheckedKeys([]);
  }
  getSupervisionListByAddress();
};

// 根据已选省、市信息异步获取行业监管单位数据列表
const getSupervisionListByAddress = async () => {
  if (!form.value.provincial && !form.value.city) {
    supervisionList.value = [];
    return;
  }
  loading.value = true;
  try {
    const res = await getSupervisionList({
      likeName: '',
      provincial: form.value.provincial ?? '',
      city: form.value.city ?? '',
      type: 'INDUSTRY_SUPERVISION',
      isSubset: true,
    });
    supervisionList.value = res?.data ?? [];
  } catch (error) {
    console.error('获取监督单位列表失败:', error);
  } finally {
    loading.value = false;
  }
};

// 获取项目和标段树
const getProjectTreeFunc = async () => {
  if (treeRef.value) {
    treeRef.value.setCheckedKeys([]);
  }
  selectedCount.value = 0;

  if (!form.value.supervisionId) {
    projectTreeData.value = [];
    return;
  }
  loading.value = true;
  try {
    const res = await getProjectTree({
      supervisionId: form.value.supervisionId,
    });
    projectTreeData.value = res.data ?? [];
  } catch (error) {
    console.error('获取项目和标段树失败:', error);
  } finally {
    loading.value = false;
  }
};

// 初始化获取行政区划省市树列表数据
const initData = async () => {
  loading.value = true;
  try {
    const districtTree = await getDistrictTree();
    provincialList.value = districtTree?.data?.[0]?.children ?? [];
  } catch (error) {
    console.error('获取省市树失败:', error);
  } finally {
    loading.value = false;
  }
};

// 打开弹窗的暴露方法：清空历史表单状态并重新初始化行政区划数据
const selectedUsersList = ref([]); // 选中的用户列表
const openDialog = (selectedUsers) => {
  selectedUsersList.value = selectedUsers;
  dialogVisible.value = true;
  form.value = {
    provincial: undefined,
    city: undefined,
    supervisionId: undefined,
  };
  supervisionList.value = [];
  projectTreeData.value = [];
  selectedCount.value = 0;
  initData();
};

// 关闭弹窗
const handleClose = () => {
  dialogVisible.value = false;
};

// 保存表单提交
const handleSave = async () => {
  if (!treeRef.value) return;
  const checkedKeys = treeRef.value.getCheckedKeys();
  const dataList = [];

  projectTreeData.value.forEach((project) => {
    if (project.children && Array.isArray(project.children)) {
      project.children.forEach((child) => {
        if (checkedKeys.includes(child.id)) {
          dataList.push({
            projectId: project.id,
            orgId: child.id,
          });
        }
      });
    }
  });

  if (dataList.length === 0) {
    ElMessage.warning('请选择项目和标段');
    return;
  }

  loading.value = true;
  try {
    const ids = selectedUsersList.value.map((user) => user.id);
    const res = await allocateProjects({
      supervisionId: form.value.supervisionId,
      identityId: ids,
      dataList,
    });
    if (res.code === 200) {
      ElMessage.success('保存成功');
      dialogVisible.value = false;
      emit('success');
    } else {
      ElMessage.error(res.message || '保存失败');
    }
  } catch (error) {
    console.error('分配项目失败:', error);
  } finally {
    loading.value = false;
  }
};

// 暴露 openDialog 方法供父级调用
defineExpose({
  openDialog,
});
</script>

<style lang="scss" scoped>
.project-allocation-content {
  padding: 10px 0;
}
.tree-container {
  border: 1px solid #e4e7ed;
}
</style>
