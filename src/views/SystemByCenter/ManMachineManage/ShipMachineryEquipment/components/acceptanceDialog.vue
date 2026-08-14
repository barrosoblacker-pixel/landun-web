<template>
  <div class="">
    <!-- 设备验收 -->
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
        </el-row>
        <!-- 验收内容 -->
        <el-col :span="24">
          <el-form-item label="验收内容" prop="details" class="acceptance-content w-100%">
            <template #label>
              <div class="flex justify-between w-100%">
                <div>验收内容</div>
                <el-text class="mx-1 cursor-pointer" type="primary" @click="getPreInfo">获取最新验收内容</el-text>
              </div>
            </template>
            <div>
              <!-- v-hasPermi="['system:deviceReceive:content']" -->

              <!-- <div style="margin-bottom: 10px" v-if="dialogType != 'detail'">
                <el-button type="primary" @click="addContentItem">新增</el-button>
                <el-button type="primary" :disabled="count > 0" plain @click="getPreInfo">获取相同设备验收内容</el-button>
                <el-button type="danger" :disabled="!checkContents.length" plain @click="delContentItem">删除</el-button>
              </div> -->
              <el-scrollbar height="23vh">
                <el-checkbox-group :disabled="dialogType == 'detail'" v-model="checkContents">
                  <div class="tableContent" v-if="formInfo?.details?.length">
                    <div class="tableContent_row" v-for="(item, index) in formInfo.details" :key="index">
                      <!-- <div class="checkBox">
                        <el-checkbox :value="index" />
                      </div> -->
                      <div class="flex flex-1 w-full" style="gap: 0 8px">
                        <div class="content w-[40%]">
                          <el-input
                            disabled
                            maxlength="10000"
                            show-word-limit
                            v-model="item.projectInfo"
                            :autosize="{ minRows: 2, maxRows: 2 }"
                            type="textarea"
                            placeholder="请输入验收项目" />
                        </div>
                        <div class="content w-[60%]">
                          <el-input
                            disabled
                            maxlength="10000"
                            show-word-limit
                            :autosize="{ minRows: 2, maxRows: 2 }"
                            v-model="item.content"
                            style="width: 100%"
                            type="textarea"
                            placeholder="请输入验收内容" />
                        </div>
                      </div>
                      <div class="action">
                        <el-radio-group :disabled="dialogType == 'detail'" v-model="item.conform">
                          <el-radio :value="true">符合</el-radio>
                          <el-radio :value="false">不符合</el-radio>
                        </el-radio-group>
                      </div>
                    </div>
                  </div>
                  <div v-else class="tableContent">
                    <el-empty :image-size="100" description="暂无验收内容" />
                  </div>
                </el-checkbox-group>
              </el-scrollbar>
            </div>
          </el-form-item>
        </el-col>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="验收结论" prop="results">
              <el-select v-model="formInfo.results" placeholder="请选择" clearable :disabled="dialogType == 'detail'">
                <el-option label="同意进场" :value="true" />
                <el-option label="不同意进场" :value="false" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="验收日期">
              <el-date-picker
                :disabled-date="disabledDate"
                :disabled="dialogType == 'detail'"
                v-model="formInfo.checkTime"
                value-format="YYYY-MM-DD"
                type="date"
                placeholder="选择日期"
                style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="验收人" prop="checkUserId">
              <el-select v-model="formInfo.checkUserId" placeholder="请选择" clearable :disabled="dialogType == 'detail'" multiple>
                <el-option v-for="item in deviceUserOpts" :key="item.id" :label="item.name" :value="item.id" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <acceptDetail v-else :data-detail="formInfo" v-loading="loading" />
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
import acceptDetail from './acceptDetail.vue';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import { managementList } from '@/data/ITOperationManagement/typeManagement';
import { detailAcceptanceService, addAcceptanceService, detailDeviceService, editAcceptanceService } from '@/data/ManMachineManage/deviceManage';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { getDeviceAcceptConfigList } from '@/data/TypeManagement/TypeManagement';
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
    if (dialogType.value === 'add') {
      getPreInfo();
    }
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
  //验收内容校验
  if (formInfo.value.details.length < 1) {
    callback(new Error('验收内容不能为空!'));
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
  details: [
    {
      required: true,
      validator: validatePassContent,
      trigger: 'change',
    },
  ],
  results: [
    {
      required: true,
      message: '验收结论不能为空',
      trigger: 'blur',
    },
  ],
  // checkTime: [
  //   {
  //     required: true,
  //     message: '验收日期不能为空',
  //     trigger: 'change',
  //   },
  // ],
  checkUserId: [
    {
      required: true,
      message: '验收人不能为空',
      trigger: 'change',
    },
  ],
};
const titleMap = {
  edit: '设备验收',
  detail: '详情',
  add: '设备验收',
};
const dialogType = ref('');
function showDialog(row, type) {
  dialogType.value = type;
  dialogTitle.value = titleMap[type];
  if (row?.id) {
    getDataDetail(row.id);
  } else {
    formInfo.value.checkTime = dayjs(Date.now()).format('YYYY-MM-DD');
    formInfo.value.results = true;
  }
  getDeviceTypeList();
  orgDeviceDetailFunc();

  dialogVisible.value = true;
}
// 获取验收详情
function getDataDetail(id) {
  loading.value = true;
  detailAcceptanceService(id).then((res) => {
    let obj = res.data || {};
    formInfo.value = { ...formInfo.value, ...obj };
    formInfo.value.checkUserId = obj.checkUserId.split(',');
    loading.value = false;
  });
}
// 弹窗关闭
function dialogClosed() {
  dialogVisible.value = false;
  count.value = 0;
  formInfo.value = { details: [] };
}
// function addContentItem() {
//   //新增验收内容
//   formInfo.value.details.push({
//     conform: true,
//     content: '',
//   });
// }
let deviceUserOpts = ref([]);
// 获取当前标段下的人员
const querySearchAsyncFunc = () => {
  getIdentityList({ orgId: deviceDetail.value.orgId, approveStatus: 'APPROVAL', status: 'ACTIVE' }).then((res) => {
    deviceUserOpts.value = res.rows;
    let res2 = deviceUserOpts.value.find((item) => item.id == userIdentity.id);
    // 若当前用户在当前标段下，则验收人默认为当前人
    if (dialogType.value == 'add' && res2) {
      formInfo.value.checkUserId = [userIdentity.id];
    }
  });
};
// 删除验收内容
// function delContentItem() {
//   //删除验收内容
//   formInfo.value.details = formInfo.value.details.filter((item, index) => !checkContents.value.includes(index));
//   checkContents.value = [];
// }
let count = ref(0);
function getPreInfo() {
  formInfo.value.details = [];

  getDeviceAcceptConfigList({
    configType: '1',
    nameId: deviceDetail.value.nameId,
    typeId: deviceDetail.value?.typeId,
    projectId: userIdentity.projectId,
  }).then((res) => {
    formInfo.value.details = res.data.map((item) => ({
      projectInfo: item.checkItem,
      content: item.checkContent,
      conform: true,
    }));
  });
  //获取上次验收内容
  // if (deviceDetail.value.id) {
  //   if (count.value > 0) {
  //     ElMessage.warning('已获取过上次内容!');
  //   } else {
  //     let params = { deviceId: deviceDetail.value.id, acceptanceId: formInfo.value.id || '' };
  //     getAcceptanceContentService(params).then((res) => {
  //       count.value++;
  //       if (res.data && res.data[0]) {
  //         let res2 = res.data.map((item) => {
  //           return { ...item, dataId: item.id };
  //         });
  //         formInfo.value.details.push(...res2);
  //       } else {
  //         ElMessage.warning('暂无数据!');
  //       }
  //     });
  //   }
  // }
}
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
function submitForm() {
  //提交
  formRef.value?.validate((valid) => {
    if (valid) {
      let { orgId, projectId } = getCurOrgAndProjectId(2);
      let params = { ...formInfo.value, orgId, projectId };
      params.checkUserId = formInfo.value.checkUserId.toString();
      params.checkTime = dayjs(formInfo.value.checkTime).valueOf();
      submitLoading.value = true;
      if (dialogType.value == 'edit') {
        editAcceptanceService(params)
          .then(() => {
            ElMessage.success('操作成功!');
            dialogVisible.value = false;
            emit('refreshData');
          })
          .finally(() => {
            submitLoading.value = false;
          });
      } else {
        addAcceptanceService(params)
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
    // .checkBox {
    //   // width: 30px;
    // }
    // .content {
    //   flex: 1;
    // }
  }
}
.acceptance-content :deep(.el-form-item__label) {
  width: 100%;
  display: flex;
}
</style>
