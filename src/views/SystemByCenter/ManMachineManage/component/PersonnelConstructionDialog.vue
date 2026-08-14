<template>
  <DefaultDialog :lock-scroll="false" :title="computedTitle" v-model="dialogVisible" destroy-on-close width="700px" @close="dialogClosed">
    <div v-loading="submitLoading" class="h-[300px]">
      <div v-if="titleValue == 'details'">
        <el-row :gutter="20" class="p-[10px]">
          <el-col :span="12" class="pb-[12px]"> 施工队伍: {{ detailInfo.constructionName }} </el-col>
          <el-col :span="12" class="pb-[12px]"> 施工班组: {{ detailInfo.teamName }} </el-col>
          <el-col :span="12" class="pb-[12px]"> 作业工种: {{ detailInfo.occupationName }} </el-col>
          <el-col :span="12" class="pb-[12px]"> 创建人: {{ detailInfo.createBy?.name }} </el-col>
          <el-col :span="12"> 创建时间: {{ detailInfo.createTime }} </el-col>
        </el-row>
      </div>
      <div v-else>
        <el-form ref="deptFormRef" :model="formInfo" :rules="rules" label-position="top">
          <el-row :gutter="20">
            <el-col :span="12">
              <el-form-item label="施工队伍" prop="constructionId">
                <el-select clearable v-model="formInfo.constructionId" placeholder="请选择" @change="obtainTeamFunc">
                  <el-option :label="item.crewName" :value="item.id" v-for="(item, index) in constructionTeam" :key="index" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="施工班组" prop="teamId">
                <el-select clearable v-model="formInfo.teamId" placeholder="请选择">
                  <el-option :label="item.crewName" :value="item.id" v-for="(item, index) in teamList" :key="index" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="作业工种" prop="occupationId">
                <el-cascader
                  v-model="formInfo.occupationId"
                  :options="jobTypeList"
                  :props="{ label: 'managementTypeName', value: 'id', children: 'children', multiple: true, emitPath: false }"
                  filterable
                  clearable
                  style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer" style="text-align: center; margin-bottom: 20px" v-if="titleValue != 'details'">
        <el-button :disabled="submitLoading" @click="dialogVisible = false">取 消</el-button>
        <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>

<script setup>
import { ref, computed } from 'vue';
import { getWorkCrewList } from '@/data/bidSectionGroup/bidSectionGroup';
import {
  contractionTeamAdd,
  editContractionTeam,
  getContractionTeamDetail,
  queryLastData,
  contractionTeamBatchAdd,
} from '@/data/ManMachineManage/PersonnelManagementPage';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { managementList } from '@/data/ITOperationManagement/typeManagement';
import { arrayToTree } from '@/utils/utils';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { ElMessage } from 'element-plus';

const props = defineProps({
  isBatch: {
    type: Boolean,
    default: false,
  },
  batchList: {
    type: Array,
    default: () => [],
  },
  personnelId: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['success']);

const userStore = useUserStore();
const { userIdentity } = storeToRefs(userStore);

const dialogVisible = ref(false);
const titleValue = ref('');
const constructionTeam = ref([]);
const teamList = ref([]);
const jobTypeList = ref([]);
const deptFormRef = ref(null);
const submitLoading = ref(false);
const formInfo = ref({
  occupationId: '',
});
const detailInfo = ref({});

const titleMap = {
  edit: '编辑施工队伍/班组',
  details: '详情',
  add: '新增施工队伍/班组',
};

const computedTitle = computed(() => {
  if (props.isBatch) {
    return '批量新增作业信息';
  }
  return titleMap[titleValue.value];
});

const rules = {
  constructionId: [{ required: true, message: '请选择施工队伍', trigger: 'change' }],
  teamId: [{ required: true, message: '请选择施工班组', trigger: 'change' }],
  occupationId: [{ required: true, message: '请选择作业工种', trigger: 'change' }],
};

const dialogClosed = () => {
  dialogVisible.value = false;
  formInfo.value = { occupationId: '' };
};

const queryLastDataFunc = async () => {
  await queryLastData({
    orgId: userIdentity.value.orgId,
  }).then((res) => {
    if (res.data) {
      formInfo.value.constructionId = res.data.constructionId;
      obtainTeamFunc(res.data.constructionId);
      formInfo.value.teamId = res.data.teamId;
    }
  });
};

const dialogType = ref('');
const handleDrawerVisible = async (type, row) => {
  dialogType.value = type;
  titleValue.value = type;
  dialogVisible.value = true;
  formInfo.value = { occupationId: '' };

  if (type !== 'details') {
    submitLoading.value = true;
    await getWorkCrewList({ orgId: userIdentity.value.orgId, projectId: userIdentity.value.projectId }).then((res) => {
      constructionTeam.value = res.data;
    });

    await managementList({ managementDifferentiation: 'TYPEOF_HOMEWORK_OCCUPATION', status: true }).then((res) => {
      let jobTypeListNew = arrayToTree(res.data || []);
      jobTypeList.value = jobTypeListNew.filter((item) => item.children.length > 0);
    });
    submitLoading.value = false;
  }

  if (type !== 'add' && row) {
    submitLoading.value = true;
    await getContractionTeamDetail(row.id).then((res) => {
      if (type == 'edit') {
        formInfo.value.id = res.data.id;
        formInfo.value.constructionId = res.data.constructionId;
        formInfo.value.teamId = res.data.teamId;
        formInfo.value.occupationId = res.data.occupationId.split(',');
        formInfo.value.projectId = res.data.projectId;
        formInfo.value.orgId = res.data.orgId;
        obtainTeamFunc(res.data.constructionId, 'edit');
      } else {
        detailInfo.value = res.data;
      }
    });
    submitLoading.value = false;
  }
  if (type == 'add') {
    formInfo.value.projectId = userIdentity.value.projectId;
    formInfo.value.orgId = userIdentity.value.orgId;
    await queryLastDataFunc();
  }
};

const obtainTeamFunc = (value, type) => {
  if (type !== 'edit') {
    teamList.value = [];
    formInfo.value.teamId = '';
  }
  if (value) {
    const findChildren = (arr, value) => {
      let result = [];
      const search = (items) => {
        for (const item of items) {
          if (item.parentId === value) {
            result.push(item);
          }
          if (item.children && item.children.length > 0) {
            search(item.children);
          }
        }
      };
      search(arr);
      return result;
    };
    teamList.value = findChildren(constructionTeam.value, value);
  }
};

function submitForm() {
  deptFormRef.value?.validate((valid) => {
    if (valid) {
      if (formInfo.value.occupationId.length > 5) {
        ElMessage.error('人员工种不能超过5个！');
        return;
      }

      let params = {
        ...formInfo.value,
        occupationId: Array.isArray(formInfo.value.occupationId) ? formInfo.value.occupationId.join(',') : formInfo.value.occupationId,
      };

      submitLoading.value = true;
      if (props.isBatch) {
        params.personIds = (props.batchList || []).map((item) => item.id);
        contractionTeamBatchAdd(params)
          .then(() => {
            ElMessage.success('批量保存成功');
            dialogVisible.value = false;
            emit('success');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        params.personId = props.personnelId;
        if (dialogType.value == 'add') {
          contractionTeamAdd(params)
            .then((res) => {
              ElMessage.success(res.msg);
              dialogVisible.value = false;
              emit('success');
            })
            .finally(() => {
              submitLoading.value = false;
            });
        } else if (dialogType.value == 'edit') {
          editContractionTeam(params)
            .then((res) => {
              ElMessage.success(res.msg);
              dialogVisible.value = false;
              emit('success');
            })
            .finally(() => {
              submitLoading.value = false;
            });
        }
      }
    }
  });
}

defineExpose({
  handleDrawerVisible,
});
</script>
