<template>
  <div class="px-6 pt-6 pb-6 h-full flex flex-col overflow-hidden box-border">
    <div class="flex justify-center demo-tabs" v-if="!drillDownObj.id">
      <el-tabs class="flex justify-center" v-model="activeName" type="card" @tab-click="handleClick">
        <el-tab-pane label="行业监管" name="INDUSTRY_SUPERVISION"> </el-tab-pane>
        <el-tab-pane label="项目监管" name="PROJECT_SUPERVISION"></el-tab-pane>
        <el-tab-pane label="企业监管" name="ENTERPRISE_SUPERVISION"></el-tab-pane>
      </el-tabs>
    </div>
    <div v-if="!drillDownObj.id">
      <div class="pb-2 flex justify-between">
        <div class="w-82%">
          <el-button type="primary" plain @click="opPointsRef" v-show="activeName == 'INDUSTRY_SUPERVISION'" v-permission="'system:jiangou:allocAuth'"
            >监管项目分配</el-button
          >
          <el-button
            class="!ml-0px"
            type="primary"
            plain
            v-show="activeName == 'PROJECT_SUPERVISION'"
            @click="addProject"
            v-permission="'system:associationjgAdd'"
            >新增</el-button
          >
          <el-button type="primary" plain v-show="activeName == 'PROJECT_SUPERVISION'" @click="associationXmQy" v-permission="'system:associationjg'"
            >关联项目监管单位</el-button
          >
          <el-button
            class="!ml-0px"
            type="primary"
            plain
            v-show="activeName == 'ENTERPRISE_SUPERVISION'"
            @click="addProject"
            v-permission="'system:associationSg'"
            >新增</el-button
          >
          <el-button
            type="primary"
            plain
            v-show="activeName == 'ENTERPRISE_SUPERVISION'"
            @click="associationXmQy"
            v-permission="'system:associationSgAdd'"
            >关联施工单位</el-button
          >
        </div>
        <inputSearch
          ref="inputSearchRef"
          hintText="请输入名称"
          @search-change="supervisionTreeFunc"
          @search-click="supervisionTreeFunc"
          input-width="300px"></inputSearch>
      </div>

      <el-table v-loading="loading" :tree-props="{ children: 'childList' }" :data="supervisionData" row-key="id" default-expand-all max-height="660">
        <el-table-column fixed prop="name" label-class-name="tableHead" label="单位名称" min-width="160" />
        <el-table-column prop="projectCount" align="center" label="已关联单位" v-if="activeName != 'INDUSTRY_SUPERVISION'">
          <template #default="{ row }">
            <div @click="openAlreadyDetailsFunc(row.id)" class="!text-[#3F97F8] cursor-pointer">{{ row?.count || '0' }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="projectCount" align="center" :label="activeName == 'INDUSTRY_SUPERVISION' ? '监管项目' : '项目管理'">
          <template #default="{ row }">
            <div @click="openDetailsFunc(row.id)" class="!text-[#3F97F8] cursor-pointer">{{ row?.projectCount || '0' }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="identityCount" align="center" label="身份管理">
          <template #default="{ row }">
            <div @click="drillDown(row)" class="!text-[#3F97F8] cursor-pointer">{{ row?.identityCount || '0' }}</div>
          </template>
        </el-table-column>
        <el-table-column prop="createBy" align="center" label="创建人">
          <template #default="{ row }">
            <p>{{ row?.createBy?.name || '-' }}</p>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" align="center" label="创建时间">
          <template #default="{ row }">
            <p>{{ row?.createTime || '-' }}</p>
          </template>
        </el-table-column>
        <el-table-column fixed="right" align="center" label="操作" min-width="100">
          <template #default="{ row }">
            <el-button link type="primary" @click="supervisionEditorFunc(row)" v-permission="'system:associationjgEdit'"> 编辑 </el-button>
            <el-button
              link
              type="danger"
              :disabled="row.childList?.length != 0"
              @click="supervisionDeleteFunc(row)"
              v-permission="'system:associationjgDel'"
              >删除</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </div>
    <SupervisionPoints @supervisionTree="supervisionTreeFunc" ref="supervisionPointsRef" />
    <!-- 项目详情  -->
    <DefaultDialog destroy-on-close :lock-scroll="false" :title="titleTypeDetail" v-model="dialogDetailsVisible" width="35%" @close="dialogClosed">
      <div class="h-[300px]" style="overflow-y: auto" v-loading="defaultLoading">
        <!-- projectDetailsList -->
        <div v-for="(item, index) in projectDetailsList" :key="index" class="pt-2 flex items-center">
          <div class="h-12 bg-[#F3F5FA] flex items-center rounded-2 w-[90%]">
            <p class="pl-4">{{ item.name }}</p>
          </div>
          <div class="pl-2 cursor-pointer" @click="releasePlay(item)" v-if="item.allowCancel">
            <el-icon class="w-5 h-5">
              <broken />
            </el-icon>
          </div>
        </div>
      </div>
    </DefaultDialog>
    <!-- 身份管理 -->
    <div v-if="drillDownObj.id" class="flex-1 flex flex-col overflow-hidden min-h-0">
      <div class="cursor-pointer pb-2">
        <div class="flex items-center">
          <p @click="handleBack">{{ drillDownObj.name }}</p>
          /
          <p class="text-[#3F97F8]">身份列表</p>
        </div>
      </div>
      <div class="flex-1 min-h-0 w-full">
        <DataPermissionsIdentity
          :supervisionId="departmentId"
          :activeSupervisionId="drillDownObj.id"
          :activeSectionObject="drillDownObj"
          :supervision="activeName"
          :pageType="'数据权限'" />
      </div>
    </div>
    <!-- 编辑名称 -->
    <DefaultDialog destroy-on-close @close="dialogNameClosed" :lock-scroll="false" :title="titleValue" v-model="supervisionEditorDialog" width="35%">
      <div>
        <el-form ref="supervisionFormRef" label-position="top" label-width="auto" :model="supervisionForm" style="max-width: 600px">
          <el-form-item
            label="名称"
            prop="name"
            label-position="right"
            :rules="[
              {
                required: true,
                message: '请输入名称',
                trigger: 'blur',
              },
            ]">
            <el-input v-model="supervisionForm.name" maxlength="50" />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="flex justify-end"></div>
        <el-button type="" @click="supervisionEditorDialog = false"> 取消</el-button>
        <el-button type="primary" @click="saveNameFunc"> 保存</el-button>
      </template>
    </DefaultDialog>
    <!-- 项目监管 和企业监管的关联弹框-->
    <DefaultDialog
      destroy-on-close
      @close="dialogAssociationClosed"
      :lock-scroll="false"
      :title="titleValue"
      v-model="xmQySupervisionDialog"
      width="35%">
      <div>
        <el-form ref="xmQySupervisionFormRef" label-position="top" label-width="auto" :model="xmQySupervisionForm" style="max-width: 600px">
          <el-form-item
            :label="labelList[activeName]"
            prop="region"
            :rules="[
              {
                required: true,
                message: '请选择',
                trigger: 'change',
              },
            ]">
            <el-select filterable v-model="xmQySupervisionForm.region" placeholder="请选择">
              <el-option v-for="item in supervisionList" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item
            prop="supervisionUnit"
            :rules="[
              {
                required: true,
                message: '请选择',
                trigger: 'change',
              },
            ]">
            <template #label>
              <span>{{ labelListTwo[activeName] }}</span>
              <span v-if="activeName == 'PROJECT_SUPERVISION'" class="text-[#999999]"> 关联后项目监管单位将支持查看关联单位下所有项目信息</span>
              <span v-if="activeName == 'ENTERPRISE_SUPERVISION'" class="text-[#999999]">
                关联后企业监管单位将支持查看关联单位所有项目（施工标段）</span
              >
            </template>
            <el-select filterable v-model="xmQySupervisionForm.supervisionUnit" multiple placeholder="请选择">
              <el-option v-for="item in optionsListUnit" :key="item.id" :label="item.name" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="flex justify-end"></div>
        <el-button type="" @click="xmQySupervisionDialog = false"> 取消</el-button>
        <el-button type="primary" @click="saveXmQySupervisionFunc"> 保存</el-button>
      </template>
    </DefaultDialog>
  </div>
</template>

<script setup>
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import DataPermissionsIdentity from './components/DataPermissionsIdentity.vue';
import SupervisionPoints from './components/SupervisionPoints.vue';
// import { Search } from '@element-plus/icons-vue';
import inputSearch from '@/components/biz/inputSearch.vue';
import {
  supervisionTree,
  newProjectQuery,
  disRelateProject,
  supervisionDelete,
  supervisionUpdate,
  supervisionAdd,
  goSupervisionList,
  supervisionRelate,
  supervisionQueryTreee,
  enterpriseSupervisionAdd,
  enterpriseSupervisionQueryTreee,
  querySupervisionRelates,
  queryEnterpriseSupervisionRelates,
  supervisionDisRelate,
  enterpriseSupervisionDisRelate,
  queryProjectRelates,
  queryEnterpriseProjectRelates,
} from '@/data/userManage/BackendUserManagementPage';
import { querySelectionList } from '@/data/IdentityInterface';
import broken from '@/assets/images/broken.svg?component';
import { ElMessage, ElMessageBox } from 'element-plus';
import { ref, onMounted } from 'vue';
const dialogDetailsVisible = ref(false);
const defaultLoading = ref(false);
const activeName = ref('INDUSTRY_SUPERVISION');
const supervisionPointsRef = ref(null);
const likeName = ref('');
const inputSearchRef = ref(null);
const departmentId = ref('');
const handleClick = (tabName) => {
  // 清空搜索
  // inputSearchRef.value.clearFun();
  // likeName.value = '';

  activeName.value = tabName.paneName;
  if (activeName.value == 'INDUSTRY_SUPERVISION') {
    // 行业监管
    supervisionTreeFunc();
  }
  if (activeName.value == 'PROJECT_SUPERVISION') {
    // 查询项目监管树结构
    supervisionQueryTreeeFunc();
  }
  if (activeName.value == 'ENTERPRISE_SUPERVISION') {
    // 查询企业监管树结构
    enterpriseSupervisionQueryTreeeFunc();
  }
};
const titleTypeDetail = ref('监管项目详情'); //已关联单位详情 // 监管项目详情

const titleValue = ref('');
const loading = ref(false);
const supervisionData = ref([]);
const supervisionTreeFunc = (searchName) => {
  likeName.value = searchName;
  supervisionData.value = [];
  let obj = {
    type: activeName.value,
    likeName: likeName.value, //搜索的单位名称
  };
  loading.value = true;
  if (activeName.value == 'INDUSTRY_SUPERVISION') {
    supervisionTree(obj).then((res) => {
      loading.value = false;
      supervisionData.value = res.data;
    });
  }
  if (activeName.value == 'PROJECT_SUPERVISION') {
    // 查询项目监管树结构
    supervisionQueryTreeeFunc();
  }
  if (activeName.value == 'ENTERPRISE_SUPERVISION') {
    // 查询企业监管树结构
    enterpriseSupervisionQueryTreeeFunc();
  }
};
// 打开监管项目分配
const projectDetailsList = ref([]);
const opPointsRef = () => {
  supervisionPointsRef.value.openSupervision('add');
};
// 打开监管项目详情
const supervisionId = ref(); // 监管单位id
const openDetailsFunc = (id) => {
  titleTypeDetail.value = '监管项目详情';
  defaultLoading.value = true;
  supervisionId.value = id;
  // 行业
  if (activeName.value == 'INDUSTRY_SUPERVISION') {
    newProjectQuery({ supervisionId: id }).then((res) => {
      projectDetailsList.value = res.data;
      defaultLoading.value = false;
    });
  }
  // 项目
  if (activeName.value == 'PROJECT_SUPERVISION') {
    queryProjectRelates({ supervisionId: id }).then((res) => {
      projectDetailsList.value = res.data;
      defaultLoading.value = false;
    });
  }
  // 企业
  if (activeName.value == 'ENTERPRISE_SUPERVISION') {
    queryEnterpriseProjectRelates({ supervisionId: id }).then((res) => {
      projectDetailsList.value = res.data;
      defaultLoading.value = false;
    });
  }

  dialogDetailsVisible.value = true;
};

// 项目监管和企业监管的关联弹框关闭
const dialogAssociationClosed = () => {
  dialogDetailsVisible.value = false;
  xmQySupervisionForm.value = {};
  xmQySupervisionFormRef.value.resetFields();
};
//已关联单位 （项目，企业
const openAlreadyDetailsFunc = (id) => {
  titleTypeDetail.value = '已关联单位详情';
  defaultLoading.value = true;
  dialogDetailsVisible.value = true;
  supervisionId.value = id;
  // 项目
  if (activeName.value == 'PROJECT_SUPERVISION') {
    querySupervisionRelates({ supervisionId: id }).then((res) => {
      projectDetailsList.value = res.data;
      defaultLoading.value = false;
    });
  }
  // 企业
  if (activeName.value == 'ENTERPRISE_SUPERVISION') {
    queryEnterpriseSupervisionRelates({ supervisionId: id }).then((res) => {
      projectDetailsList.value = res.data;
      defaultLoading.value = false;
    });
  }
};
// 编辑
const supervisionEditorDialog = ref(false);
const supervisionForm = ref({});
const supervisionEditorFunc = (row) => {
  titleValue.value = '编辑名称';

  supervisionForm.value = JSON.parse(JSON.stringify(row));
  supervisionEditorDialog.value = true;
};
// 编辑的弹窗关闭
const dialogNameClosed = () => {
  supervisionForm.value = {};
  if (activeName.value == 'PROJECT_SUPERVISION') {
    // 查询项目监管树结构
    supervisionQueryTreeeFunc();
  }
  if (activeName.value == 'ENTERPRISE_SUPERVISION') {
    // 查询企业监管树结构
    enterpriseSupervisionQueryTreeeFunc();
  }
};
//新增，编辑保存 名称
const supervisionFormRef = ref(null);
const saveNameFunc = async () => {
  if (!supervisionFormRef.value) return;
  await supervisionFormRef.value.validate((valid, fields) => {
    if (valid) {
      if (activeName.value == 'INDUSTRY_SUPERVISION') {
        supervisionUpdate(supervisionForm.value).then((res) => {
          ElMessage.success(res.msg);
          supervisionTreeFunc();
          supervisionEditorDialog.value = false;
        });
      }
      if (activeName.value == 'PROJECT_SUPERVISION' || activeName.value == 'ENTERPRISE_SUPERVISION') {
        if (supervisionForm.value.id) {
          supervisionUpdate({
            id: supervisionForm.value.id,
            type: activeName.value,
            name: supervisionForm.value.name,
          }).then((res) => {
            ElMessage.success(res.msg);
            supervisionEditorDialog.value = false;
          });
        } else {
          // 项目，企业 监管
          supervisionAdd({ name: supervisionForm.value.name, type: activeName.value }).then((res) => {
            ElMessage.success(res.msg);
            supervisionEditorDialog.value = false;
          });
        }
      }
    } else {
      console.log('error submit!', fields);
    }
  });
};
// 删除
const supervisionDeleteFunc = async (row) => {
  ElMessageBox.confirm('是否确认删除本条数据?', '提示', { type: 'warning' }).then(async () => {
    await supervisionDelete({ id: row.id }).then((res) => {
      ElMessage.success(res.msg);
      if (activeName.value == 'INDUSTRY_SUPERVISION') {
        supervisionTreeFunc();
      }
      if (activeName.value == 'PROJECT_SUPERVISION') {
        // 查询项目监管树结构
        supervisionQueryTreeeFunc();
      }
      if (activeName.value == 'ENTERPRISE_SUPERVISION') {
        // 查询企业监管树结构
        enterpriseSupervisionQueryTreeeFunc();
      }
    });
  });
};
// 已关联的单位弹窗关闭 解除项目关联
const dialogClosed = () => {
  if (activeName.value == 'PROJECT_SUPERVISION') {
    // 查询项目监管树结构
    supervisionQueryTreeeFunc();
  }
  if (activeName.value == 'ENTERPRISE_SUPERVISION') {
    // 查询企业监管树结构
    enterpriseSupervisionQueryTreeeFunc();
  }
};

// 解除项目关联
const releasePlay = (item) => {
  ElMessageBox.confirm('是否断开当前项目链接，断开后将无法查看当前项目信息', '提示', { type: 'warning' }).then(async () => {
    defaultLoading.value = true;
    if (activeName.value == 'INDUSTRY_SUPERVISION') {
      // 行业监管
      await disRelateProject({
        projectIds: [item.id],
        supervisionId: supervisionId.value, // 监管单位id
      }).then((res) => {
        ElMessage.success(res.msg);
        openDetailsFunc(supervisionId.value);
        supervisionTreeFunc();
      });
    }

    if (activeName.value == 'PROJECT_SUPERVISION') {
      // 项目监管
      // 项目管理的解除绑定传 supervisionId和disRelateProject。
      // 关联单位的解除绑定传 projectIds
      let obj = {};
      if (titleTypeDetail.value == '已关联单位详情') {
        obj.relateIds = [item.id];
        obj.supervisionId = supervisionId.value; // 监管单位id
      } else {
        obj.projectId = item.id;
        obj.supervisionId = supervisionId.value; // 监管单位id
        obj.disRelateProject = true; //取消关联项目，true是，false否，默认false
      }
      await supervisionDisRelate({
        ...obj,
        // projectId: item.id,
        // supervisionId: supervisionId.value, // 监管单位id
        // disRelateProject: true, //取消关联项目，true是，false否，默认false
      }).then((res) => {
        ElMessage.success(res.msg);
        querySupervisionRelates({ supervisionId: supervisionId.value }).then((res) => {
          projectDetailsList.value = res.data;
          defaultLoading.value = false;
        });
      });
    }
    // 企业
    if (activeName.value == 'ENTERPRISE_SUPERVISION') {
      await enterpriseSupervisionDisRelate({
        id: item.id,
        supervisionId: supervisionId.value, // 监管单位id
        // disRelateProject: true, //取消关联标段 false，  //取消监管的项目 true
        disRelateProject: titleTypeDetail.value == '已关联单位详情' ? false : true, //取消关联标段 false，  //取消监管的项目 true
      }).then((res) => {
        ElMessage.success(res.msg);
        if (titleTypeDetail.value == '已关联单位详情') {
          queryEnterpriseSupervisionRelates({ supervisionId: supervisionId.value }).then((res) => {
            projectDetailsList.value = res.data;
            defaultLoading.value = false;
          });
        } else {
          queryEnterpriseProjectRelates({ supervisionId: supervisionId.value }).then((res) => {
            projectDetailsList.value = res.data;
            defaultLoading.value = false;
          });
        }
      });
    }
  });
};

const supervisionList = ref([]);
const goSupervisionListFunc = () => {
  goSupervisionList({ type: activeName.value, isSubset: false }).then((res) => {
    supervisionList.value = res.data;
    // 项目管理
    if (activeName.value == 'PROJECT_SUPERVISION') {
      optionsListUnit.value = res.data;
    }
  });
  if (activeName.value == 'ENTERPRISE_SUPERVISION') {
    // 企业
    querySelectionList({ type: 'ENTERPRISE_SUPERVISION' }).then((res) => {
      optionsListUnit.value = res;
    });
  }
};
const optionsListUnit = ref([]);
const xmQySupervisionDialog = ref(false);
const xmQySupervisionForm = ref({});
const labelList = ref({
  PROJECT_SUPERVISION: '项目监管',
  ENTERPRISE_SUPERVISION: '企业监管',
});
const labelListTwo = ref({
  PROJECT_SUPERVISION: '选择项目监管单位',
  ENTERPRISE_SUPERVISION: '选择施工单位',
});
// 项目监管
const addProject = () => {
  supervisionForm.value.name = '';
  titleValue.value = '新增';
  supervisionEditorDialog.value = true;
};
// 关联项目单位
const associationXmQy = () => {
  supervisionForm.value.name = '';
  if (activeName.value == 'PROJECT_SUPERVISION') {
    // 项目
    titleValue.value = '关联项目监管单位';
  } else if (activeName.value == 'ENTERPRISE_SUPERVISION') {
    //企业
    titleValue.value = '关联施工单位';
  } else {
    titleValue.value = '新增';
  }
  goSupervisionListFunc();
  xmQySupervisionDialog.value = true;
};
// 项目监管树结构列表
const supervisionQueryTreeeFunc = () => {
  supervisionData.value = [];
  loading.value = true;
  supervisionQueryTreee({
    type: activeName.value,
    likeName: likeName.value, //搜索的单位名称
  }).then((res) => {
    loading.value = false;
    supervisionData.value = [res.data];
  });
};
// 企业监管树结构
const enterpriseSupervisionQueryTreeeFunc = () => {
  supervisionData.value = [];
  loading.value = true;
  enterpriseSupervisionQueryTreee({
    type: activeName.value,
    likeName: likeName.value, //搜索的单位名称
  }).then((res) => {
    loading.value = false;
    supervisionData.value = [res.data];
  });
};
//保存
const xmQySupervisionFormRef = ref(null);
const saveXmQySupervisionFunc = async () => {
  if (!xmQySupervisionFormRef.value) return;
  await xmQySupervisionFormRef.value.validate((valid) => {
    if (valid) {
      if (activeName.value == 'PROJECT_SUPERVISION') {
        supervisionRelate({
          supervisionId: xmQySupervisionForm.value.region, //项目监管id
          relateIds: xmQySupervisionForm.value.supervisionUnit, //项目id
        }).then((res) => {
          ElMessage.success(res.msg);
          xmQySupervisionDialog.value = false;
          supervisionQueryTreeeFunc();
        });
      }
      // 企业监管
      if (activeName.value == 'ENTERPRISE_SUPERVISION') {
        enterpriseSupervisionAdd({
          supervisionId: xmQySupervisionForm.value.region, //项目监管id
          orgIds: xmQySupervisionForm.value.supervisionUnit, //施工单位id
        }).then((res) => {
          ElMessage.success(res.msg);
          xmQySupervisionDialog.value = false;
          enterpriseSupervisionQueryTreeeFunc();
        });
      }
      console.log('submit!');
    }
  });
};

// 身份管理下钻
const drillDownObj = ref({});
const drillDown = (item) => {
  // if (item.identityCount) {
  drillDownObj.value = item;
  departmentId.value = item.id;

  // }
};
const handleBack = () => {
  drillDownObj.value = {};
  if (activeName.value == 'INDUSTRY_SUPERVISION') {
    // 行业监管
    supervisionTreeFunc();
  }
  if (activeName.value == 'PROJECT_SUPERVISION') {
    // 查询项目监管树结构
    supervisionQueryTreeeFunc();
  }
  if (activeName.value == 'ENTERPRISE_SUPERVISION') {
    // 查询企业监管树结构
    enterpriseSupervisionQueryTreeeFunc();
  }
};
onMounted(() => {
  supervisionTreeFunc();
});
</script>

<style lang="scss" scoped>
:deep(.el-card) {
  border: none;
}
:deep(.el-tabs--card > .el-tabs__header .el-tabs__nav) {
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: rgba(242, 242, 242, 1);
  border: none;
  // width: 350px;
  height: 45px;
  padding: 8px;
  border-radius: 5px;
  line-height: 24px;
}
:deep(.el-tabs--card > .el-tabs__header .el-tabs__item) {
  border: none;
}
:deep(.el-tabs--card > .el-tabs__header .el-tabs__item.is-active) {
  font-weight: bold;
  background-color: white;
  border-radius: 5px;
  height: 30px;
}
// 搜索框
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}
:deep(.tableHead .cell) {
  text-align: center !important;
}
</style>
