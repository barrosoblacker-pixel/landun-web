<template>
  <div class="">
    <!-- 风险条目 -->
    <DefaultDialog :title="dialogTitle" v-model="dialogVisible" destroy-on-close append-to-body @close="dialogClosed">
      <el-scrollbar height="500px">
        <div v-if="dialogType != 'detail'" style="padding-bottom: 30px; overflow-x: hidden; padding-right: 15px">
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
                <el-form-item label="风险等级" prop="level">
                  <el-select filter v-model="formInfo.level" placeholder="请选择" clearable>
                    <el-option v-for="item in RISK_LEVEL" :key="item.value" :label="item.label" :value="item.value" />
                  </el-select>
                </el-form-item>
              </el-col>
              <el-col :span="24">
                <el-form-item label="可能导致的事故类型" prop="accidentType">
                  <el-select filter v-model="formInfo.accidentType" placeholder="请选择" clearable multiple>
                    <el-option v-for="item in props.accidentOpts" :key="item.value" :label="item.label" :value="item.value" />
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
            </el-row>
          </el-form>
        </div>
        <detailRiskEntry :detailInfo="formInfo" v-else />
      </el-scrollbar>
      <template #footer v-if="dialogType != 'detail'">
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
import { ElMessage } from 'element-plus';
import { RISK_LEVEL } from '../../constants';
import detailRiskEntry from './detailRiskEntry.vue';
import { identifyLibraryUpdate, identifyLibraryAdd, identifyLibraryGetDetail } from '@/data/riskSource/index';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const props = defineProps({
  parentInfo: {
    type: Object,
    default: () => {},
  },
  accidentOpts: {
    type: Array,
    default: () => [],
  },
});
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
};
const titleMap = {
  edit: '编辑',
  detail: '详情',
  add: '新增',
};
// 当前标段信息
let sectionInfo = {};
const dialogType = ref('');
function showDialog(row, type) {
  dialogType.value = type;
  dialogTitle.value = titleMap[type];
  sectionInfo = getCurOrgAndProjectId(2);
  if (row?.id) {
    getDataDetail(row.id);
  }
  dialogVisible.value = true;
}
// 获取详情
function getDataDetail(id) {
  identifyLibraryGetDetail({ id }).then((res) => {
    formInfo.value = res?.data?.data || {};
  });
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  formInfo.value = {};
}
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
function submitForm() {
  // 提交
  formRef.value?.validate((valid) => {
    if (valid) {
      let params = createParams();
      submitLoading.value = true;
      if (dialogType.value == 'edit') {
        identifyLibraryUpdate(params)
          .then(() => {
            ElMessage.success('操作成功!');
            dialogVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        identifyLibraryAdd(params)
          .then(() => {
            ElMessage.success('操作成功!');
            dialogVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      }
    }
  });
}
function createParams() {
  let { orgId, projectId } = sectionInfo;
  let params = {
    ...formInfo.value,
    unitId: props.parentInfo.id, //关联分项id 单元划分的3级id
    unitCode: props.parentInfo.code, //关联code 单元划分的3级code
    orgId: formInfo.value.orgId || orgId,
    projectId: formInfo.value.projectId || projectId,
  };
  return params;
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss"></style>
