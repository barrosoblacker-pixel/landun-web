<template>
  <div>
    <el-form class="w-full" label-position="top" :rules="rules" ref="formRef" :model="formInfo">
      <el-row :gutter="40">
        <el-col :span="12">
          <el-form-item label="发布范围" prop="distributionScope">
            <el-select
              @change="
                () => {
                  updateScopeConfig();
                }
              "
              :disabled="dataStatus == 'PUBLISHED'"
              v-model="formInfo.distributionScope"
              placeholder="请选择"
              clearable>
              <el-option v-for="item in PUB_SCOPE" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item v-if="formInfo.distributionScope == 'SECTION'" label="选择标段" prop="distributionOrgIds">
            <el-select
              @change="
                () => {
                  updateScopeConfig();
                }
              "
              multiple
              :disabled="dataStatus == 'PUBLISHED'"
              v-model="formInfo.distributionOrgIds"
              placeholder="请选择"
              clearable>
              <el-option v-for="item in sectionOpts" :key="item.id" :label="item.code" :value="item.id" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="适用人员类型" prop="applicablePersonnelType">
            <el-select
              @change="
                () => {
                  updateScopeConfig();
                }
              "
              :disabled="dataStatus == 'PUBLISHED'"
              v-model="formInfo.applicablePersonnelType"
              placeholder="请选择"
              clearable>
              <el-option v-for="item in objectToEnum(COMPETITION_TYPE_MAP)" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <div class="sectionList" v-if="formInfo.applicablePersonnelType != 0">
            <div class="sectionBox" v-for="(org, index) in sectionPersonal" :key="index">
              <div class="sectionBox_title">{{ `${org.orgCode}-${org.unitName}` }}</div>
              <!-- 部门/作业工种 -->
              <div class="departBox">
                <div class="" style="color: #a1a1a1; margin-bottom: 6px; font-size: 14px">
                  仅以下<span>{{ formInfo.applicablePersonnelType == 2 ? '作业工种' : '岗位' }}</span
                  >人员参与学习
                </div>
                <div class="flex flex-col gap-1" style="font-size: 14px">
                  <div class="flex flex-col gap-1" v-for="(d, dIndex) in org.jobCategoryOrgNameList || []" :key="dIndex">
                    <div class="flex justify-between">
                      <div>{{ d.name || '-' }}</div>
                      <div>
                        <el-checkbox
                          :disabled="dataStatus == 'PUBLISHED'"
                          @change="
                            (v) => {
                              updateAllStatus(v, d);
                            }
                          "
                          v-model="d.isAll"
                          >全选</el-checkbox
                        >
                      </div>
                    </div>
                    <div class="postBox">
                      <div
                        :class="{ postItem: true, postActive: p.active }"
                        @click="updatePostActive(p)"
                        v-for="(p, pIndex) in d.jobCategoryOrgList || []"
                        :key="pIndex">
                        {{ p.name }}({{ p.num || 0 }}人)
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </el-col>
      </el-row>
    </el-form>
  </div>
</template>
<script setup>
import { ref, onMounted } from 'vue';
// import { PUB_SCOPE } from '../../constants';
import { objectToEnum } from '@/utils/utils';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { ElMessage } from 'element-plus';
import { updateActiveStatus, extractActiveNodesByOrgId } from './tool';
import { COMPETITION_TYPE_MAP } from '@/views/OnlineLearning/perAss/constants';
import {
  getTestPubScopeApi,
  getStudySectionByScopeApi,
  editTestPubScopeApi,
  getSectionByIdentityApi,
} from '@/data/onlineLearningApi/studyDataConfigApi';
const props = defineProps({
  dataId: {
    type: String,
    default: '',
  },
  dataStatus: {
    type: String,
    default: '',
  },
});
const { userIdentity } = storeToRefs(useUserStore());
const formInfo = ref({});
const formRef = ref(null);
const rules = {
  distributionScope: [{ required: true, message: '请选择发布范围', trigger: 'blur' }],
  distributionOrgIds: [{ required: true, message: '请选择标段', trigger: 'blur' }],
  applicablePersonnelType: [{ required: true, message: '请选择适用人员类型', trigger: 'change' }],
};
const emit = defineEmits(['closeDrawer']);
//标段列表
const sectionOpts = ref([]);
function getSectionList() {
  getSectionByIdentityApi().then((res) => {
    sectionOpts.value = res.data || [];
  });
}

//岗位选中更新
function updatePostActive(row) {
  if (props.dataStatus != 'PUBLISHED') {
    row.active = !row.active;
  }
}
//部门全选更新
function updateAllStatus(v, data) {
  data.jobCategoryOrgList = data.jobCategoryOrgList.map((i) => {
    return { ...i, active: v };
  });
}
function updateScopeConfig(isClear = true) {
  let { distributionScope, distributionOrgIds, applicablePersonnelType } = formInfo.value;
  if (isClear) curStudySection.value = [];
  sectionPersonal.value = [];
  let case1 = distributionScope == 'PROJECT' || (distributionScope == 'SECTION' && (distributionOrgIds || []).length > 0);
  //选择所有人员时无需选择学习人
  if (case1 && applicablePersonnelType != 0 && applicablePersonnelType != null && applicablePersonnelType != '') {
    let params = {};
    if (distributionScope == 'PROJECT') {
      // let orgIds = sectionOpts.value.map((i) => i.id);
      // projectId: userIdentity.value.projectId,
      params = { projectId: userIdentity.value.projectId, personnelType: applicablePersonnelType };
    } else {
      params = { projectId: userIdentity.value.projectId, orgIds: distributionOrgIds, personnelType: applicablePersonnelType };
    }
    getSectionPersonal(params);
  }
}
const sectionPersonal = ref([]);
//获取学习标段人员信息
function getSectionPersonal(params) {
  getStudySectionByScopeApi(params).then((res) => {
    sectionPersonal.value = updateActiveStatus(res?.data || [], curStudySection.value);
  });
}

//初始化配置信息
function initConfigData() {
  getSectionList();
  getConfigDetail();
}
//资料配置-发布范围
const PUB_SCOPE = ref([
  {
    label: '本项目发布（本项目下所有标段可见）',
    value: 'PROJECT',
  },
  {
    label: '按标段发布（指定标段可见）',
    value: 'SECTION',
  },
]);

const curStudySection = ref([]); //当前选中岗位
// 获取发布范围配置详情
function getConfigDetail() {
  getTestPubScopeApi({ courseId: props.dataId }).then((res) => {
    formInfo.value = res.data || {};
    curStudySection.value = [...(formInfo.value.releaseOptions || [])];
    if (['SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'].includes(userIdentity.value.type)) {
      PUB_SCOPE.value = [
        {
          label: '按标段发布（指定标段可见）',
          value: 'SECTION',
        },
      ];
      formInfo.value.distributionScope = 'SECTION';
    }
    //初次加载，回显已选中数据
    updateScopeConfig(false);
  });
}
//提交数据
function submitData(type) {
  formRef.value.validate((valid) => {
    if (valid) {
      let params = createParams();
      params.saveMode = type || 0;
      editTestPubScopeApi(params).then(() => {
        ElMessage.success('操作成功!');
        if (type == 1) {
          emit('closeDrawer');
        }
      });
    }
  });
}
function createParams() {
  let { distributionScope, applicablePersonnelType } = formInfo.value;
  let params = { ...formInfo.value, courseId: props.dataId };
  if (distributionScope == 'PROJECT') {
    delete params.distributionOrgIds;
  }
  //应用人员为所有人员时，无需传入学习人员
  if (applicablePersonnelType != 0) {
    //构建学习标段岗位数据参数
    params.releaseOptions = extractActiveNodesByOrgId(sectionPersonal.value);
  } else {
    delete params.releaseOptions;
  }
  return params;
}
defineExpose({
  submitData,
});
onMounted(() => {
  initConfigData();
});
</script>
<style scoped lang="scss">
.sectionList {
  display: flex;
  flex-direction: column;
  gap: 10px;
  .sectionBox {
    &_title {
      margin-bottom: 5px;
    }
  }

  .departBox {
    border: 1px solid #d6d9dd;
    padding: 12px 16px;
    border-radius: 4px;
  }
  .postBox {
    font-size: 14px;
    display: flex;
    gap: 15px;
    flex-wrap: wrap;
    .postItem {
      background-color: #f5f5f5;
      width: 165px;
      padding: 5px 10px;
      border-radius: 6px;
      cursor: pointer;
    }
    .postActive {
      background-color: #1890ff;
      color: #ffffff;
    }
  }
}
</style>
