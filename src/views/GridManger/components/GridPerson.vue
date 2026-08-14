<!-- 网格责任人 -->
<script setup>
import { ref, reactive, watch } from 'vue';
import { Delete } from '@element-plus/icons-vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
const { loading: positionLoading, wrapLoading: positionWrapLoading } = useLoading();
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import {
  queryGroupList,
  queryGridPersonList,
  subGridPersons,
  deleteGroupList,
  addGroupList,
  editGroupList,
  queryGridList,
} from '@/data/gridManger/gridManger.js';
import { storeToRefs } from 'pinia';
import { ElMessage } from 'element-plus';
import { useUserStore } from '@/store/userStore';
import PersonnelSelection from '@/components/biz/PersonnelSelection/PersonnelSelection.vue';
import ConstructionSelection from '@/views/SystemByCenter/Hazardous/HazardousManage/component/PersonnelSelection.vue';

const formRef = ref(null);
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId, type: userType } = userIdentity.value;
import { useSectionStore } from '@/store/sectionStore';
const { sectionList } = storeToRefs(useSectionStore());
const dialogVisible = ref(false);

const queryParams = ref({
  orgIds: [],
  projectId: projectId,
  sort: 'ASC',
});

const currentIndex = ref(0);
const titleMap = {
  edit: '重命名',
  add: '新增',
};
const selectResponsibleRef = ref();

const renameVisible = reactive({
  visible: false,
  title: '新增',
});

const initParams = ref({
  projectId: projectId,
  orgId: orgId,
});

const renameForm = ref({ name: '', ...initParams.value, init: 1 });
const form = ref({
  projectId: '',
  orgId: '',
  groupId: '',
  detailList: [],
});

const positionList = ref([]); // 所有岗位 [{ id, name }, ...]
const selectedPositionId = ref(null); // 右侧管理分组id
const positionPersonnelMap = ref({});

const selectedResponsibleData = ref([]);
const constructionRef = ref();
const personList = ref([]);

// 新增一行
const addRow = () => {
  const newIndx = form.value.detailList.length;
  form.value.detailList.push({
    indx: newIndx,
    userName: '',
    gridMgmtList: [],
  });
};

// 删除一行
const deleteRow = (index) => {
  form.value.detailList.splice(index, 1);
};

// 删除左侧管理组
const handleDel = (item) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    deleteGroupList([item.id]).then(({ msg }) => {
      ElMessage.success(msg);
      getGroupList();
    });
  });
};

const handleClose = (done) => {
  done();
};

const handleRename = (type, row) => {
  renameVisible.title = titleMap[type];
  renameVisible.visible = true;
  if (row) {
    renameForm.value = JSON.parse(JSON.stringify(row));
  } else {
    renameForm.value = { name: '', ...initParams.value, init: 1 };
  }
};

const handleSelectPosition = (id) => {
  selectedPositionId.value = id;
  getGridPersonList();
  if (!positionPersonnelMap.value[id]) {
    positionPersonnelMap.value[id] = [];
  }
};

let userMap = new Map();
const addPersonnel = (index, item) => {
  currentIndex.value = index;
  let users = item.userList ?? userMap.get(currentIndex.value);
  if (['CONSTRUCTION_COMPANY'].includes(userType)) {
    constructionRef.value.open(users, item?.rowPersonType);
  } else {
    selectResponsibleRef.value.open(users);
  }
};

const treeProps = {
  label: (node) => {
    if (node.level === 1) {
      return node.orgCode;
    } else {
      return node.gridName;
    }
  },
  value: 'id',
  children: 'children',
  disabled: (node) => {
    return node.level === 1 && (!node.children || node.children.length === 0);
  },
};

// 新增、编辑管组名称
const submitForm = async () => {
  const apiMethod = renameForm.value.id ? editGroupList : addGroupList;
  apiMethod({ ...renameForm.value }).then(({ msg, code }) => {
    if (code === 200) {
      ElMessage.success(msg);
      getGroupList();
      renameVisible.visible = false;
    }
  });
};

const handleSubmit = () => {
  wrapLoading(async () => {
    try {
      if (!formRef.value) return;
      await formRef.value.validate(async (valid, fields) => {
        if (valid) {
          const params = {
            ...form.value,
            projectId: projectId,
            orgId: orgId,
            groupId: selectedPositionId.value,
          };
          await subGridPersons({ ...params });
          ElMessage.success('保存成功');
        } else {
          console.log('error submit!', fields);
        }
      });
    } catch (error) {
      console.error(error);
      ElMessage.error('保存失败');
    }
  });
};

// 获取右侧人员表单详情
const getGridPersonList = () => {
  wrapLoading(async () => {
    try {
      const { data } = await queryGridPersonList({
        groupId: selectedPositionId.value,
      });

      form.value = {
        projectId: '',
        orgId: '',
        groupId: '',
        detailList: [],
      };

      if (Array.isArray(data) && data.length > 0) {
        data.forEach((item) => {
          const userName = item.accountIdentityList ? item.accountIdentityList.map((user) => user.name).join(',') : '';
          const gridMgmtList = item.gridMgmtGroupDetailList ? item.gridMgmtGroupDetailList.map((grid) => grid.id) : [];
          const identityList = item.accountIdentityList ? item.accountIdentityList.map((item) => item.id) : [];
          form.value.projectId = item.projectId || form.value.projectId;
          form.value.orgId = item.orgId || form.value.orgId;
          form.value.groupId = item.groupId || form.value.groupId;
          form.value.detailList.push({
            userName,
            gridMgmtList,
            identityList,
            userList: item.accountIdentityList,
            rowPersonType: item.accountIdentityList?.some((i) => i.type === 'WORKER') ? 'worker' : 'manager',
          });
        });
      }
    } catch (error) {
      ElMessage.error(error);
      form.value.detailList = [];
    }
  });
};

// 获取左侧管理列表
const getGroupList = () => {
  positionWrapLoading(async () => {
    const { data } = await queryGroupList({
      orgId: orgId,
    });
    positionList.value = data;

    positionList.value.forEach((pos) => {
      positionPersonnelMap.value[pos.id] = [];
    });

    if (positionList.value.length > 0) {
      selectedPositionId.value = positionList.value[0].id;
      getGridPersonList();
    }
  });
};

// 构建人员选择tab
function createSectionDta(data) {
  return data.filter((i) => i.orgId == userIdentity.value?.orgId);
}

// 处理选人组件的确认事件
const handleResponsibleConfirm = (data) => {
  selectedResponsibleData.value = JSON.parse(JSON.stringify(data.rawData));
  userMap.set(currentIndex.value, selectedResponsibleData.value);
  form.value.detailList[currentIndex.value].userName = selectedResponsibleData.value.map((item) => item.displayText).join(',');
  form.value.detailList[currentIndex.value].identityList = selectedResponsibleData.value.map((item) => item.id);
};

const handleConstructionConfirm = (data) => {
  selectedResponsibleData.value = JSON.parse(JSON.stringify(data.rawData));
  userMap.set(currentIndex.value, selectedResponsibleData.value);
  form.value.detailList[currentIndex.value].userName = selectedResponsibleData.value.map((item) => item.displayText).join(',');
  form.value.detailList[currentIndex.value].identityList = selectedResponsibleData.value.map((item) => item.identityId);
};

const addNodeLevel = (treeData, level = 1) => {
  if (!Array.isArray(treeData) || treeData.length === 0) return [];
  return treeData.map((node) => {
    const newNode = {
      ...node,
      level: level,
    };
    if (newNode.children && newNode.children.length > 0) {
      newNode.children = addNodeLevel(newNode.children, level + 1);
    }
    return newNode;
  });
};

const getGridAreaData = async () => {
  wrapLoading(async () => {
    try {
      const params = {
        ...queryParams.value,
      };
      const res = await queryGridList(params);
      const gridList = res.data || [];

      const orgCodeMap = {};
      gridList.forEach((gridItem) => {
        const { orgCode } = gridItem;
        if (!orgCodeMap[orgCode]) {
          orgCodeMap[orgCode] = {
            orgCode: orgCode,
            id: orgCode,
            children: [],
          };
        }
        orgCodeMap[orgCode].children.push({
          ...gridItem,
          id: gridItem.id,
        });
      });

      const groupList = Object.values(orgCodeMap);

      personList.value = addNodeLevel(groupList);
    } catch (error) {
      ElMessage.error(error.message);
      personList.value = [];
    }
  });
};

watch(
  [sectionList],
  ([newSectionList]) => {
    const orgIds = newSectionList?.filter((item) => item?.type === 'CONSTRUCTION_COMPANY_SECTION').map((i) => i?.id);
    queryParams.value.orgIds = orgIds;
    // getGridAreaData();
  },
  { immediate: true, deep: true }
);

// 暴露方法
defineExpose({
  open: () => {
    getGroupList();
    getGridAreaData();
    dialogVisible.value = true;
  },
});
</script>
<template>
  <div>
    <DefaultDialog :title="'网格责任人'" v-model="dialogVisible" width="47%" destroy-on-close :before-close="handleClose" style="height: 60%">
      <div class="flex gap-4 h-full">
        <!-- 左侧层级列表 -->
        <div class="w-[30%] left rounded-[8px] flex flex-col" v-loading="positionLoading">
          <el-scrollbar class="flex-1 p-2">
            <div v-for="pos in positionList" :key="pos.id" @click="handleSelectPosition(pos.id)" class="positionList">
              <div :class="{ 'active-card': selectedPositionId === pos.id }" class="flex justify-between items-center cursor-pointer">
                <el-tooltip effect="light" :content="pos.name" placement="top-start">
                  <div class="p-1 name-truncate">{{ pos.name }}</div>
                </el-tooltip>
                <div style="flex-shrink: 0">
                  <el-button type="primary" @click.stop="handleRename('edit', pos)" link>重命名</el-button>
                  <el-button class="del-btn" type="danger" link @click="handleDel(pos)">删除</el-button>
                </div>
              </div>
            </div>
          </el-scrollbar>
          <div class="justify-end px-2" @click="handleRename('add', null)">
            <div
              class="flex w-full border-dashed cursor-pointer rounded-lg border-[#409EFF] h-[28px] border-2 justify-center items-center bg-[#fff] mb-3 rename">
              <p class="text-[#409EFF] px-2"><b>+</b> 新增</p>
            </div>
          </div>
        </div>

        <!-- 右侧动态表单 -->
        <el-form class="flex-1" ref="formRef" :model="form" label-position="top" @keyup.enter="handleSubmit" v-loading="loading">
          <!-- 循环渲染每一行 -->
          <div class="flex flex-col h-full">
            <el-scrollbar>
              <div v-for="(item, index) in form.detailList" :key="index" class="overflow-x-hidden">
                <el-row :gutter="5">
                  <el-col :span="11">
                    <el-form-item
                      :prop="`detailList.${index}.userName`"
                      label="姓名"
                      :rules="[{ required: true, message: '请选择姓名', trigger: 'change' }]">
                      <el-input
                        v-model="item.userName"
                        placeholder="请选择"
                        readonly
                        style="width: 100%"
                        @click="addPersonnel(index, item)"></el-input>
                    </el-form-item>
                  </el-col>
                  <el-col :span="11">
                    <el-form-item
                      :prop="`detailList.${index}.gridMgmtList`"
                      label="责任网格"
                      :rules="[{ required: true, message: '请选择责任网格', trigger: 'change' }]">
                      <el-tree-select
                        show-checkbox
                        multiple
                        collapse-tags
                        collapse-tags-tooltip
                        :max-collapse-tags="1"
                        filterable
                        clearable
                        :data="personList"
                        node-key="id"
                        :props="treeProps"
                        v-model="item.gridMgmtList"
                        style="width: 100%" />
                    </el-form-item>
                  </el-col>
                  <el-col :span="2" style="display: flex; align-items: center">
                    <el-button text @click.stop="deleteRow(index)">
                      <el-icon color="red"><Delete /></el-icon>
                    </el-button>
                  </el-col>
                </el-row>
              </div>

              <!-- 新增按钮 -->
              <div
                class="flex w-full border-dashed cursor-pointer rounded-lg border-[#409EFF] h-[28px] border-2 justify-center items-center bg-[#fff] mb-3"
                @click="addRow">
                <p class="text-[#409EFF] px-2"><b>+</b> 新增</p>
              </div>
            </el-scrollbar>
            <div class="justify-end flex justify-center pb-[3px]">
              <el-button @click="dialogVisible = false">取消</el-button>
              <el-button type="primary" @click="handleSubmit">保存</el-button>
            </div>
          </div>
        </el-form>
      </div>
    </DefaultDialog>

    <!-- 重命名 -->
    <DefaultDialog destroy-on-close :show-close="true" :title="renameVisible.title" v-model="renameVisible.visible" width="15%">
      <el-form :model="renameForm" label-position="top">
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item prop="ppeName">
              <el-input clearable :maxlength="50" v-model="renameForm.name" placeholder="请输入" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer flex justify-center">
          <el-button @click="renameVisible.visible = false">取 消</el-button>
          <el-button type="primary" @click="submitForm">保 存</el-button>
        </div>
      </template>
    </DefaultDialog>

    <PersonnelSelection
      ref="selectResponsibleRef"
      :showSearchGroup="false"
      :project-id="userIdentity.projectId"
      :customSection="true"
      :createSectionDta="createSectionDta"
      @confirm="handleResponsibleConfirm" />

    <!-- 施工身份选人组件 -->
    <ConstructionSelection ref="constructionRef" :isShowAll="false" @confirm="handleConstructionConfirm" />
  </div>
</template>
<style scoped lang="scss">
.active-card {
  color: #409eff;
  font-weight: 500;
}
.left {
  background-color: rgba(247, 247, 247, 1);
  .positionList:hover {
    background-color: rgba(24, 144, 255, 0.0980392156862745);
    border-radius: 5px;
  }
}
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  /* gap: 12px; */
}

:deep(.el-form-item__label) {
  /* font-weight: 600; */
  padding-bottom: 0;
  margin-bottom: 4px;
}

.name-truncate {
  display: inline-block;
  max-width: 180px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
