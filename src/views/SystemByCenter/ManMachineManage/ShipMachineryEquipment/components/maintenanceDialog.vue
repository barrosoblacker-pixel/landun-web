<template>
  <div class="">
    <!-- 设备维保 -->
    <DefaultDialog :title="dialogTitle" v-model="dialogVisible" destroy-on-close append-to-body width="800px" @close="dialogClosed" class="min-h-3/5">
      <el-form v-if="dialogType != 'detail'" ref="formRef" :model="formInfo" :rules="rules" label-position="top">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="设备类型" prop="nameId">
              <el-cascader
                v-model="formInfo.nameId"
                :options="deviceTypeOpts"
                :props="{ label: 'managementTypeName', value: 'id', children: 'children', multiple: false, emitPath: false }"
                disabled
                style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="设备名称" prop="name">
              <el-input maxlength="50" show-word-limit placeholder="请输入" disabled v-model="formInfo.name" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="保养类型" prop="type">
              <el-select v-model="formInfo.type" placeholder="请选择" clearable>
                <el-option v-for="item in maintenanceType" :key="item.value" :label="item.label" :value="item.value" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <!-- 验收内容 -->
        <el-col :span="24">
          <el-form-item label="保养内容" prop="details">
            <div>
              <div style="margin-bottom: 10px" v-if="dialogType != 'detail'">
                <!-- v-hasPermi="['system:deviceReceive:content']" -->
                <el-button type="primary" @click="addContentItem">新增</el-button>
                <el-button type="primary" :disabled="count > 0" plain @click="getPreInfo">获取上次保养内容</el-button>
                <el-button type="danger" :disabled="!checkContents.length" plain @click="delContentItem">删除</el-button>
              </div>
              <el-scrollbar height="23vh">
                <el-checkbox-group :disabled="dialogType == 'detail'" v-model="checkContents">
                  <div class="tableContent" v-if="formInfo?.details?.length">
                    <div class="tableContent_row" v-for="(item, index) in formInfo.details" :key="index">
                      <div class="checkBox">
                        <el-checkbox :value="index" />
                      </div>
                      <div class="content">
                        <el-input
                          :disabled="dialogType == 'detail'"
                          maxlength="10000"
                          show-word-limit
                          v-model="item.content"
                          style="width: 100%"
                          autosize
                          type="textarea"
                          placeholder="请输入保养内容" />
                        <el-input
                          v-if="item.normal"
                          :disabled="dialogType == 'detail'"
                          maxlength="10000"
                          show-word-limit
                          v-model="item.errContent"
                          style="width: 100%; margin-top: 10px"
                          autosize
                          type="textarea"
                          placeholder="请输入异常内容" />
                      </div>
                      <div class="action">
                        <el-radio-group :disabled="dialogType == 'detail'" v-model="item.normal">
                          <el-radio :value="true">异常</el-radio>
                          <el-radio :value="false">无异常</el-radio>
                        </el-radio-group>
                      </div>
                    </div>
                  </div>
                  <div v-else class="tableContent">
                    <el-empty :image-size="100" description="暂无保养内容" />
                  </div>
                </el-checkbox-group>
              </el-scrollbar>
            </div>
          </el-form-item>
        </el-col>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="保养日期">
              <el-date-picker
                :disabled-date="disabledDate"
                :disabled="dialogType == 'detail'"
                v-model="formInfo.maintainTime"
                value-format="YYYY-MM-DD"
                type="date"
                placeholder="选择日期"
                style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="保养人" prop="maintainUserId">
              <el-select v-model="formInfo.maintainUserId" placeholder="请选择" clearable :disabled="dialogType == 'detail'" multiple>
                <el-option v-for="item in deviceUserOpts" :key="item.id" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <maintenceDetail v-else :data-detail="formInfo" v-loading="loading" />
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
import { useUserStore } from '@/store/userStore';
import dayjs from 'dayjs';
import { ElMessage } from 'element-plus';
import { arrayToTree } from '@/utils/utils';
import maintenceDetail from './maintenceDetail.vue';
import { maintenanceType } from '../constants';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import { managementList } from '@/data/ITOperationManagement/typeManagement';
import {
  detailMaintainService,
  addMaintainService,
  editMaintainService,
  detailDeviceService,
  getMaintainContentService,
} from '@/data/ManMachineManage/deviceManage';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
const props = defineProps({
  deviceId: {
    type: String,
    default: null,
  },
});
const loading = ref(false);
const { userIdentity } = useUserStore();
const dialogVisible = ref(false);
const submitLoading = ref(false);
const formRef = ref();
const checkContents = ref([]);
const emit = defineEmits(['refreshData']);
const dialogTitle = ref('');
let formInfo = ref({
  details: [],
});
// 日期禁用
const disabledDate = (time) => {
  let { inTime } = deviceDetail.value;
  const today = new Date().setHours(0, 0, 0, 0);
  let curTime = inTime ? inTime.split(' ')[0] + ' ' + '00:00:00' : null;
  let cur = curTime ? new Date(curTime).getTime() : today;

  const timeValue = time.getTime();

  // 禁用：小于 cur 的日期 或 大于今天的日期
  return timeValue < cur || timeValue > today;
};
const deviceDetail = ref({});
// 查询设备详情
const orgDeviceDetailFunc = () => {
  detailDeviceService(props.deviceId).then((res) => {
    deviceDetail.value = res.data || {};
    formInfo.value.nameId = deviceDetail.value?.nameId;
    formInfo.value.name = deviceDetail.value?.name;
    formInfo.value.deviceId = deviceDetail.value?.id;
    querySearchAsyncFunc();
  });
};
// 获取设备类型
const deviceTypeOpts = ref([]);
const getDeviceTypeList = () => {
  managementList({
    managementDifferentiation: 'DEVICE_TYPE',
    orgId: userIdentity?.orgId || null,
  }).then((res) => {
    deviceTypeOpts.value = arrayToTree(res.data || []);
  });
};
function validateTableData() {
  const emptyContentIndices = formInfo.value.details
    .map((item, index) => (item.content == null || item.content.trim() === '' ? index + 1 : -1))
    .filter((index) => index !== -1);
  return emptyContentIndices;
}
const validatePassContent = (rule, value, callback) => {
  // console.log('validatePassContent ==>', formInfo.value.details);
  //内容校验
  if (formInfo.value.details.length < 1) {
    callback(new Error('保养内容不能为空!'));
  } else if (validateTableData().length > 0) {
    let indexStr = String(validateTableData());
    callback(new Error(`序号${indexStr}内容不能为空!`));
  }
  callback();
};
const rules = {
  nameId: [
    {
      required: true,
      message: '设备类型不能为空',
      trigger: 'change',
    },
  ],
  name: [
    {
      required: true,
      message: '设备名称不能为空',
      trigger: 'change',
    },
  ],
  type: [
    {
      required: true,
      message: '请选择保养类型',
      trigger: 'change',
    },
  ],
  details: [
    {
      required: true,
      validator: validatePassContent,
      trigger: 'change',
    },
  ],

  // maintainTime: [
  //   {
  //     required: true,
  //     message: '保养日期不能为空',
  //     trigger: 'change',
  //   },
  // ],
  maintainUserId: [
    {
      required: true,
      message: '保养人不能为空',
      trigger: 'change',
    },
  ],
};
const titleMap = {
  edit: '设备保养',
  detail: '详情',
  add: '设备保养',
};
const dialogType = ref('');
function showDialog(row, type) {
  dialogType.value = type;
  dialogTitle.value = titleMap[type];
  if (row?.id) {
    getDataDetail(row.id);
  } else {
    formInfo.value.maintainTime = dayjs(Date.now()).format('YYYY-MM-DD');
  }
  getDeviceTypeList();
  orgDeviceDetailFunc();
  dialogVisible.value = true;
}
// 获取验收详情
function getDataDetail(id) {
  loading.value = true;
  detailMaintainService(id).then((res) => {
    let obj = res.data || {};
    formInfo.value = { ...formInfo.value, ...obj };
    formInfo.value.maintainUserId = obj.maintainUserId.split(',');
    loading.value = false;
  });
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  count.value = 0;
  formInfo.value = { details: [] };
}
function addContentItem() {
  //新增验收内容
  formInfo.value.details.push({
    normal: false,
    content: '',
  });
}
let deviceUserOpts = ref([]);
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
// 获取当前标段下的人员
const querySearchAsyncFunc = () => {
  getIdentityList({ orgId: deviceDetail.value.orgId, approveStatus: 'APPROVAL', status: 'ACTIVE' }).then((res) => {
    deviceUserOpts.value = res.rows;
    let res2 = deviceUserOpts.value.find((item) => item.id == userIdentity.id);
    // 若当前用户在当前标段下，则验收人默认为当前人
    if (dialogType.value == 'add' && res2) {
      formInfo.value.maintainUserId = [userIdentity.id];
    }
  });
};
// 删除验收内容
function delContentItem() {
  //删除验收内容
  formInfo.value.details = formInfo.value.details.filter((item, index) => !checkContents.value.includes(index));
  checkContents.value = [];
}
let count = ref(0);
function getPreInfo() {
  //获取上次验收内容
  if (deviceDetail.value.id) {
    if (count.value > 0) {
      ElMessage.warning('已获取过上次内容!');
    } else {
      let params = { deviceId: deviceDetail.value.id, maintainId: formInfo.value.id || '' };
      getMaintainContentService(params).then((res) => {
        count.value++;
        if (res.data && res.data[0]) {
          let res2 = res.data.map((item) => {
            return { ...item, dataId: item.id };
          });
          formInfo.value.details.push(...res2);
        } else {
          ElMessage.warning('暂无数据!');
        }
      });
    }
  }
}
function submitForm() {
  //提交
  formRef.value?.validate((valid) => {
    if (valid) {
      let { orgId, projectId } = getCurOrgAndProjectId(2);
      let params = { ...formInfo.value, orgId, projectId };
      params.maintainUserId = formInfo.value.maintainUserId.toString();
      params.maintainTime = dayjs(formInfo.value.maintainTime).valueOf();
      submitLoading.value = true;
      if (dialogType.value == 'add') {
        addMaintainService(params)
          .then(() => {
            ElMessage.success('操作成功!');
            dialogVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        editMaintainService(params)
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

defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss">
.tableContent {
  display: flex;
  flex-direction: column;
  gap: 15px;
  width: 740px;
  &_row {
    border: 1px solid #dfdfdf;
    border-radius: 6px;
    display: flex;
    align-items: center;
    padding: 10px;
    gap: 15px;
    .checkBox {
      // width: 30px;
    }
    .content {
      flex: 1;
    }
  }
}
</style>
