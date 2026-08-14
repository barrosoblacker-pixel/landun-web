<template>
  <div class="">
    <!-- 参赛人员 新增人员 -->
    <DefaultDialog :title="dialogTitle" destroy-on-close append-to-body width="25vw" v-model="dialogVisible" @close="dialogClosed">
      <div style="padding-bottom: 30px">
        <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row :gutter="20">
            <el-col :span="24">
              <el-form-item label="手机号" prop="phone">
                <el-input maxlength="50" v-model="formInfo.phone" placeholder="请输入" @input="handleSearch" />
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-form-item label="身份类型" prop="identityId">
                <el-select v-model="formInfo.identityId" placeholder="请选择" @change="handleIdentityChange" clearable>
                  <el-option v-for="item in identityOpts" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24" v-if="!isProjectManager">
              <el-form-item label="单位名称" prop="supervisionId">
                <el-select v-model="formInfo.supervisionId" placeholder="请选择" clearable>
                  <el-option v-for="item in supervisionOpts" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24" v-if="isProjectManager">
              <el-form-item label="项目名称" prop="projectId">
                <el-select v-model="formInfo.projectId" placeholder="请选择" @change="handleProjectChange" clearable>
                  <el-option v-for="item in projectOpts" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="24" v-if="isProjectManager">
              <el-form-item label="标段号" prop="orgId">
                <el-select v-model="formInfo.orgId" placeholder="请选择" clearable>
                  <el-option v-for="item in orgOpts" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">确定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { debounce } from 'lodash';
import { verifyPhone } from '@/utils/toolsValidate';
import { insertActivitySignUp } from '@/data/onlineLearningApi/eventManagementApi.ts';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const emit = defineEmits(['refreshData']);
const dialogTitle = ref('');
let formInfo = ref({});
const rules = {
  phone: [
    {
      required: true,
      trigger: 'blur',
      validator(rule, value, callback) {
        if (verifyPhone(value)) {
          callback(undefined);
        } else {
          callback(new Error('请输入正确的手机号'));
        }
      },
    },
  ],
  identityId: [
    {
      required: true,
      message: '请选择',
      trigger: 'change',
    },
  ],
  supervisionId: [
    {
      validator: (rule, value, callback) => {
        if (!isProjectManager.value && !value) {
          callback(new Error(rule.message));
        } else {
          // 直接通过
          callback();
        }
      },
      required: true,
      message: '请选择',
      trigger: 'change',
    },
  ],
  projectId: [
    {
      validator: (rule, value, callback) => {
        if (isProjectManager.value && !value) {
          callback(new Error(rule.message));
        } else {
          // 直接通过
          callback();
        }
      },
      required: true,
      message: '请选择',
      trigger: 'change',
    },
  ],
  orgId: [
    {
      validator: (rule, value, callback) => {
        if (isProjectManager.value && !value) {
          callback(new Error(rule.message));
        } else {
          // 直接通过
          callback();
        }
      },
      required: true,
      message: '请选择',
      trigger: 'change',
    },
  ],
};

const titleMap = {
  // edit: '编辑培训计划',
  // detail: '详情',
  add: '新增人员',
};
// 当前标段信息
// let sectionInfo = {};
const dialogType = ref('');
function showDialog(data, type) {
  dialogType.value = type;
  dialogTitle.value = titleMap[type];
  // sectionInfo = getCurOrgAndProjectId(2);
  // if (row?.id) {
  //   getDataDetail(row.id);
  // } else {
  //   querySectionUserFunc();
  // }
  formInfo.value.activityManagementId = data.id;
  dialogVisible.value = true;
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = {};
}

// let sectionUserOpts = ref([]); // TODO
// const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');

const isProjectManager = computed(() => {
  let bol = true;
  if (formInfo.value?.identityId) {
    bol = formInfo.value.identityId === 'PROJECT_MANAGER';
  }
  return bol;
});
// 通过手机号查询到的身份列表
const originIdentitys = ref([]);
// 身份类型 下拉项
const identityOpts = ref([]);
// 标段号 下拉项
const supervisionOpts = ref([]);
// 单位名称 下拉项
const projectOpts = ref([]);
// 标段号 下拉项
const orgOpts = ref([]);
// 系统管理、行业监管、企业监管、项目监管
const identityTypesA = ['ADMIN', 'INDUSTRY_SUPERVISION', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'];
// 项目管理 包含 参建三方
const identityTypesB = ['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'];
// 手机号输入
const handleSearch = debounce(() => {
  queryIdentity();
}, 300);
// 通过手机号查询身份
const queryIdentity = async () => {
  if (verifyPhone(formInfo.value.phone)) {
    submitLoading.value = true;
    try {
      const res = await getIdentityList({
        phoneNumber: formInfo.value.phone,
        status: 'ACTIVE', // 身份状态
        excludeIdentityTypes: ['WORKER'], // 身份类型去掉工人
      });
      if (res.code === 200) {
        originIdentitys.value = res.rows || [];
        identityOpts.value = [];

        const identitys = {
          ADMIN: { count: 0, name: '系统管理' },
          INDUSTRY_SUPERVISION: { count: 0, name: '行业监管' },
          ENTERPRISE_SUPERVISION: { count: 0, name: '企业监管' },
          PROJECT_SUPERVISION: { count: 0, name: '项目监管' },
          PROJECT_MANAGER: { count: 0, name: '项目管理' },
        };
        originIdentitys.value.map((item) => {
          if (identityTypesA.includes(item.type)) {
            // 系统管理、行业监管、企业监管、项目监管
            identitys[item.type].count++;
          } else if (identityTypesB.includes(item.type)) {
            // 项目管理
            identitys.PROJECT_MANAGER.count++;
          }
          // 注：行业专家不支持
        });
        // 生成当前账号拥有的身份类型选项
        for (let key in identitys) {
          if (identitys[key].count > 0) {
            identityOpts.value.push({
              name: identitys[key].name,
              id: key,
            });
          }
        }
      }
    } catch (error) {
      console.log(error, '手机号人员信息失败');
    } finally {
      submitLoading.value = false;
    }
  } else {
    // do nothing
  }
};
// 身份类型 选择
const handleIdentityChange = (value) => {
  formInfo.value.supervisionId = null;
  formInfo.value.projectId = null;
  formInfo.value.orgId = null;

  supervisionOpts.value = [];
  projectOpts.value = [];
  orgOpts.value = [];

  let setIds = [];
  if (value === 'PROJECT_MANAGER') {
    // 项目管理
    // 显示项目及标段
    originIdentitys.value.map((item) => {
      // 用户类型相同 且 未放入
      if (identityTypesB.includes(item.type) && !setIds.includes(item.projectId)) {
        projectOpts.value.push({
          name: item.projectName,
          id: item.projectId,
        });
        setIds.push(item.projectId);
      }
    });
  } else {
    // 其他
    // 显示单位名称字段
    originIdentitys.value.map((item) => {
      if (value == item.type && !setIds.includes(item.supervisionId)) {
        supervisionOpts.value.push({
          name: item.orgName,
          id: item.supervisionId,
          identityId: item.id,
          identityName: item.name,
        });
        setIds.push(item.supervisionId);
      }
    });
  }
};
// 项目名称 选择
const handleProjectChange = (value) => {
  formInfo.value.orgId = null;
  orgOpts.value = [];

  let filterTypes = [];
  if (formInfo.value.identityId == 'PROJECT_MANAGER') {
    // 项目管理
    filterTypes = identityTypesB;
  } else {
    // 其他
    filterTypes = [formInfo.value.identityId];
  }
  originIdentitys.value.map((item) => {
    // 项目id相等 且 相同的身份类型
    if (item.projectId === value && filterTypes.includes(item.type)) {
      orgOpts.value.push({
        name: item.orgCode,
        id: item.orgId,
        identityId: item.id,
        identityName: item.name,
      });
    }
  });
};

function submitForm() {
  //提交
  formRef.value?.validate((valid) => {
    if (valid) {
      let params = createParams();
      // console.log('submitForme params ===>', params);
      submitLoading.value = true;
      // if (dialogType.value == 'edit') {
      //   editEduPlanService(params)
      //     .then(() => {
      //       ElMessage.success('操作成功!');
      //       dialogVisible.value = false;
      //       emit('refreshData');
      //     })
      //     .finally(() => {
      //       submitLoading.value = false;
      //     });
      // } else {
      insertActivitySignUp(params)
        .then(() => {
          ElMessage.success('操作成功!');
          dialogVisible.value = false;
          emit('refreshData');
        })
        .finally(() => {
          submitLoading.value = false;
        });
      // }
    }
  });
}
function createParams() {
  let params = {
    activityManagementId: formInfo.value.activityManagementId,
  };
  let chooseIdentity = null;
  if (formInfo.value.orgId) {
    // orgId 与 supervisionId 只会有一个有值
    params.orgId = formInfo.value.orgId;
    chooseIdentity = orgOpts.value?.find((item) => item.id === params.orgId);
  } else {
    params.orgId = formInfo.value.supervisionId;
    chooseIdentity = supervisionOpts.value?.find((item) => item.id === params.orgId);
  }
  params.identityId = chooseIdentity.identityId;
  params.identityName = chooseIdentity.identityName;

  return params;
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss"></style>
