<template>
  <div class="">
    <!-- 风险条目 -->
    <DefaultDialog :title="dialogTitle" v-model="dialogVisible" destroy-on-close append-to-body @close="dialogClosed">
      <el-scrollbar height="600px">
        <div style="padding-bottom: 30px; overflow-x: hidden; padding-right: 15px">
          <el-form ref="formRef" :model="formInfo" :rules="rules" label-position="top">
            <el-row :gutter="20">
              <el-col :span="12">
                <el-form-item label="风险代码" prop="code">
                  <el-input maxlength="50" show-word-limit v-model="formInfo.code" placeholder="请输入" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="风险名称" prop="name">
                  <el-input maxlength="50" show-word-limit v-model="formInfo.name" placeholder="请输入" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="风险点" prop="point">
                  <el-input maxlength="100" show-word-limit v-model="formInfo.point" placeholder="请输入" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="所处位置" prop="unitId">
                  <el-cascader
                    v-model="formInfo.unitId"
                    :options="levelOpts"
                    :props="{ label: 'name', value: 'id', children: 'childrenList', multiple: false, emitPath: false }"
                    style="width: 100%" />
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="风险等级" prop="level">
                  <el-select filter v-model="formInfo.level" placeholder="请选择" clearable>
                    <el-option v-for="item in RISK_LEVEL" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="可能导致的事故类型" prop="accidentType">
                  <el-select filter v-model="formInfo.accidentType" placeholder="请选择" clearable multiple>
                    <el-option v-for="item in accidentOpts" :key="item.id" :label="item.managementTypeName" :value="item.id" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="管控措施" prop="measure">
                  <el-input
                    :autosize="{ minRows: 5, maxRows: 20 }"
                    maxlength="800"
                    show-word-limit
                    type="textarea"
                    v-model="formInfo.measure"
                    placeholder="请输入" />
                </el-form-item>
              </el-col>
              <el-col :span="12" v-if="dialogSource == 'dynamic'">
                <el-form-item label="责任部门" prop="departmentId">
                  <el-select v-model="formInfo.departmentId" placeholder="请选择" clearable>
                    <el-option v-for="item in departmentOpts" :key="item.id" :label="item.departmentName" :value="item.id" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12" v-if="dialogSource == 'dynamic'">
                <el-form-item label="责任人(管理人员)" prop="managePersonIds">
                  <el-select filter v-model="formInfo.managePersonIds" placeholder="请选择" clearable multiple>
                    <el-option v-for="item in sectionUserOpts" :key="item.id" :label="item.name" :value="item.id" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="12" v-if="dialogSource == 'dynamic'">
                <el-form-item label="责任人(施工作业人员)" prop="responsiblePersonIds">
                  <el-select filter v-model="formInfo.responsiblePersonIds" placeholder="请选择" multiple clearable>
                    <el-option v-for="item in workOpts" :key="item.id" :label="item.fullName" :value="item.id" />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </el-scrollbar>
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
import { ref, inject } from 'vue';
import { arrayToTree } from '@/utils/utils';
import { ElMessage } from 'element-plus';
import { managementList } from '@/data/ITOperationManagement/typeManagement';
import { RISK_LEVEL } from '../../constants';
import { findPathById, filterTreeByMaxDepth } from '../../tool';
import { getDepartmentPostTree } from '@/data/departPosition';
import { getRiskUnitList } from '@/data/riskSource/module/unitDivision';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { orgPersonList } from '@/data/ManMachineManage/PersonnelManagementPage';
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const emit = defineEmits(['refreshData']);
const dialogTitle = ref('');
let formInfo = ref({});
const rules = {
  name: [
    {
      required: true,
      message: '风险名称不能为空',
      trigger: 'change',
    },
  ],
  point: [
    {
      required: true,
      message: '风险点不能为空',
      trigger: 'change',
    },
  ],
  unitId: [
    {
      required: true,
      message: '所处位置不能为空',
      trigger: 'change',
    },
  ],
  level: [
    {
      required: true,
      message: '风险等级不能为空',
      trigger: 'blur',
    },
  ],
  accidentType: [
    {
      required: true,
      message: '可能导致的事故类型不能为空',
      trigger: 'change',
    },
  ],
  measure: [
    {
      required: true,
      message: '管控措施不能为空',
      trigger: 'change',
    },
  ],
  departmentId: [
    {
      required: true,
      message: '责任部门不能为空',
      trigger: 'change',
    },
  ],
};
const titleMap = {
  edit: '编辑',
  detail: '详情',
  add: '新增',
};
// 当前标段信息
let sectionInfo = {};
const dialogType = ref('');
const dialogSource = ref(null);
function showDialog(row, type, source) {
  dialogType.value = type;
  dialogSource.value = source;
  dialogTitle.value = titleMap[type];
  sectionInfo = getCurOrgAndProjectId(2);
  if (type == 'edit') {
    getDataDetail(row);
  }
  getAccidentOpts();
  getDepartment();
  getLevelOps();
  querySectionUserFunc();
  getWorkerOpts();
  dialogVisible.value = true;
}
// 获取详情
function getDataDetail(row) {
  formInfo.value = { ...row };
  formInfo.value.accidentType = Array.isArray(formInfo.value?.accidentType) ? formInfo.value?.accidentType : formInfo.value?.accidentType.split(',');
}
function getExistingIds(idArray, objectArray) {
  return idArray.filter((id) => {
    let res = objectArray.find((i2) => i2.id == id);
    return res ? true : false;
  });
}
// 所处位置
const levelOpts = ref([]);
function getLevelOps() {
  let { orgId } = getCurOrgAndProjectId(2);
  getRiskUnitList({ orgIds: [formInfo.value?.orgId || orgId] }).then((res) => {
    levelOpts.value = filterTreeByMaxDepth(res.data.data || [], 3, true);
  });
}
const departmentOpts = ref([]);
// 获取部门
const getDepartment = () => {
  let { orgId } = getCurOrgAndProjectId(2);
  getDepartmentPostTree({ orgId: formInfo.value?.orgId || orgId, isShowAll: false }).then((res) => {
    departmentOpts.value = arrayToTree(res?.data?.data || []);
  });
};
let sectionUserOpts = ref([]);
let workOpts = ref([]);
// 获取当前标段下的人员
const querySectionUserFunc = () => {
  let { orgId } = sectionInfo;
  getIdentityList({ orgId: formInfo.value?.orgId || orgId, approveStatus: 'APPROVAL', status: 'ACTIVE' }).then((res) => {
    //管理人员
    sectionUserOpts.value = (res.rows || []).filter((i) => i.type != 'WORKER');
    //去除已删除人员
    formInfo.value.managePersonIds = getExistingIds(formInfo.value.managePersonIds || [], sectionUserOpts.value);
  });
};
function getWorkerOpts() {
  let { orgId, projectId } = getCurOrgAndProjectId(2);
  orgPersonList({
    projectId: projectId || '', // 项目ID
    orgIds: [formInfo.value?.orgId || orgId],
  }).then((res) => {
    //管理人员
    workOpts.value = res.data.rows || [];
    //去除已删除人员
    formInfo.value.responsiblePersonIds = getExistingIds(formInfo.value.responsiblePersonIds || [], workOpts.value);
  });
}
const accidentOpts = ref([]);
function getAccidentOpts() {
  managementList({
    managementDifferentiation: 'ACCIDENT_TYPE',
  }).then((res) => {
    accidentOpts.value = res.data || [];
  });
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = { files: [] };
}
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
function submitForm() {
  //提交
  formRef.value?.validate((valid) => {
    if (valid) {
      let params = createParams();
      submitLoading.value = true;
      ElMessage.success('操作成功!');
      dialogVisible.value = false;
      submitLoading.value = false;
      emit('refreshData', [params], dialogType.value);
    }
  });
}
function createParams() {
  // let { orgId, projectId } = sectionInfo;
  let params = { ...formInfo.value };
  let res = findPathById(levelOpts.value, params?.unitId, 'childrenList');
  params.pathName = res?.path || '';
  params.uniCode = res?.unitCode || '';
  // 可能导致的事故类型
  params.accidentTypeName = accidentOpts.value
    .filter((i) => (params.accidentType || [])?.includes(i.id))
    .map((p) => p.managementTypeName)
    .join(',');
  // params.managePersonIds
  params.departmentName = departmentOpts.value.find((i) => i.id == params.departmentId)?.departmentName;
  params.managePersonNames = sectionUserOpts.value
    .filter((i) => (params.managePersonIds || [])?.includes(i.id))
    .map((p) => p.name)
    .join(',');
  params.responsiblePersonNames = workOpts.value
    .filter((i) => (params.responsiblePersonIds || []).includes(i.id))
    .map((p) => p.fullName)
    .join(',');
  return params;
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss"></style>
