<template>
  <el-dialog
    v-model="dialogVisible"
    class="jd-custom-dialogPaddingBot"
    header-class="jd-custom-dialog-header"
    footer-class="jd-custom-dialog-footer"
    body-class="jd-custom-dialogBody"
    :title="`${actionType === 'edit' ? '修改监管项目分配' : '新增监管项目分配'}`"
    width="860">
    <div class="w-full flex h-90" v-loading="loadingTree">
      <div class="w-[44%] border-r treeScrollable h-full overflow-scroll">
        <div class="flex">
          <div class="pr-2">选择监管单位</div>
          <div class="text-[#2289F7]">已选择{{ checkedUnitCount }}个监管单位</div>
        </div>
        <el-tree
          node-key="id"
          ref="treeRef"
          default-expand-all
          :check-strictly="true"
          show-checkbox
          style="max-width: 600px"
          :data="dataTree"
          :props="defaultProps"
          @check="handleTreeCheck" />
      </div>
      <div class="w-[56%] px-4">
        <div class="flex pt-2">
          <p class="pr-2">选择项目</p>
          <p class="text-[#2289F7]">已选择{{ checkProjectList.length }}个项目</p>
        </div>
        <div class="w-full h-10 pt-2">
          <el-input
            class="!rounded-10 search-input"
            :prefix-icon="Search"
            v-model="projectName"
            @keyup.enter="searchProjectFunc"
            style="width: 240px"
            placeholder="单位名称" />
        </div>
        <div class="p-2 treeScrollable h-[226px]" style="overflow: scroll">
          <el-checkbox-group v-model="checkProjectList">
            <el-checkbox v-for="(item, index) in projectList" :label="item.name" :value="item.id" :key="index" />
          </el-checkbox-group>
        </div>
        <div class="flex justify-end">
          <div class="w-[30%] flex">
            <el-button class="h-35px" type="" @click="cancelSupervision"> 取消</el-button>
            <el-button class="h-35px" type="primary" @click="submitSupervision"> 保存</el-button>
          </div>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, defineExpose, defineEmits } from 'vue';
import { Search } from '@element-plus/icons-vue';

// import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { supervisionTree, projectQuery, relateProject } from '@/data/userManage/BackendUserManagementPage';
const emits = defineEmits(['supervisionTree']);
const dialogVisible = ref(false);
const actionType = ref('add');
const dataTree = ref([]);
const treeRef = ref(null);

const projectName = ref(''); //项目名称

const defaultProps = {
  children: 'childList',
  label: 'name',
  key: 'id',
};
const loadingTree = ref(false);
const checkedUnitCount = ref(0);

const handleTreeCheck = () => {
  if (treeRef.value) {
    checkedUnitCount.value = treeRef.value.getCheckedKeys().length;
  }
};

const openSupervision = async (type) => {
  checkProjectList.value = [];
  checkedUnitCount.value = 0;
  if (treeRef.value) {
    treeRef.value.setCheckedKeys([]);
  }

  actionType.value = type;
  dataTree.value = [];
  projectList.value = [];
  dialogVisible.value = true; // 所有数据加载完成后显示对话框
  loadingTree.value = true;
  try {
    // 1. 并行执行三个接口（需确保接口无顺序依赖）
    await Promise.all([
      new Promise((resolve) => supervisionTreeFunc(resolve)), // 传递 resolve 回调
      new Promise((resolve) => projectQueryFunc(resolve)),
    ]);
    loadingTree.value = false;
  } catch (err) {
    console.error('接口调用失败:', err);
  }
};
const supervisionTreeFunc = (resolve) => {
  let obj = {
    type: 'INDUSTRY_SUPERVISION', // 行业监管
  };

  supervisionTree(obj).then((res) => {
    dataTree.value = res.data;
    if (typeof resolve === 'function') {
      resolve();
    }
  });
};
// 查询项目
const checkProjectList = ref([]);
const projectList = ref([]);
const originalProjectList = ref([]);
const projectQueryFunc = (resolve) => {
  let obj = {
    type: '', // 行业监管
  };
  projectQuery(obj).then((res) => {
    projectList.value = res.data;
    originalProjectList.value = [...res.data]; // 保存原始数据副本
    if (typeof resolve === 'function') {
      resolve();
    }
  });
};
// 搜索
const searchProjectFunc = () => {
  const keyword = projectName.value.trim().toLowerCase();

  // 如果搜索关键词为空，则显示全部项目
  if (!keyword) {
    projectList.value = [...originalProjectList.value];
    return;
  }
  // 基于原始数据进行模糊搜索
  const filteredProjects = originalProjectList.value.filter((item) => item.name.toLowerCase().includes(keyword));
  // 更新项目列表
  projectList.value = filteredProjects;
};
// 取消
const cancelSupervision = () => {
  dialogVisible.value = false;
};
// 保存
const submitSupervision = () => {
  const selectedIds = treeRef.value.getCheckedKeys();
  if (selectedIds.length === 0) {
    ElMessage.error('请选择行业监管单位');
    return;
  }
  if (checkProjectList.value.length === 0) {
    ElMessage.error('请选择项目');
    return;
  }
  let obj = {
    projectIds: checkProjectList.value, //项目集合
    supervisionId: selectedIds.join(','),
  };
  loadingTree.value = true;
  relateProject(obj).then((res) => {
    ElMessage.success(res.msg);
    loadingTree.value = false;
    dialogVisible.value = false;

    emits('supervisionTree');
  });
};
// 暴露方法
defineExpose({
  openSupervision,
});
</script>

<style lang="scss" scoped>
:deep(.el-overlay .el-overlay-dialog .el-dialog .el-dialog__body) {
  padding: 0 !important;
}
.el-overlay .el-overlay-dialog .jd-custom-dialog {
  // padding: 0 !important;
  padding-bottom: -50px !important;
}
.treeScrollable::-webkit-scrollbar {
  display: none;
}
:deep(.el-checkbox-group) {
  display: flex;
  flex-direction: column;
}
:deep(.el-overlay) {
  .jd-custom-dialogBody.el-dialog__body {
    padding: 0 !important;
  }
}
</style>
