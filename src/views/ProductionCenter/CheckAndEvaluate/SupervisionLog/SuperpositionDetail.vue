<template>
  <DrawerDialog
    class="custom-drawer-no-min-width"
    :title="title"
    :model-value="drawerOpen"
    size="85%"
    append-to-body
    close-on-click-modal
    destroy-on-close
    style="padding: 0 10px"
    :before-close="handleClose">
    <el-row :gutter="30" v-loading="loading">
      <el-form ref="routineInspectionFormRef" :inline="true" style="width: 100%" :model="form" :rules="rules" label-position="top">
        <el-col :span="12">
          <el-form-item label="巡查日期" prop="routineDate">
            <el-date-picker
              v-model="form.routineDate"
              :disabled="actionType === 'detail'"
              :disabled-date="disabledAfterToday"
              type="date"
              value-format="YYYY-MM-DD"
              placeholder="请选择"
              style="width: 100%"
              @change="handleTimeChange" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="天气状况" prop="weatherCondition">
            <el-input v-model="form.weatherCondition" :disabled="actionType === 'detail'" maxLength="50" placeholder="请输入" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="检查人" prop="inspector">
            <el-select v-model="form.inspector" placeholder="请输入" :disabled="actionType === 'detail'" multiple @change="handleInspectorChange">
              <el-option v-for="item in userList" :key="item.userId" :label="item.name" :value="item.userId ?? ''" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="工作内容" prop="workContent">
            <div style="position: relative; width: 100%">
              <el-input
                class="work-content-textarea"
                v-model="form.workContent"
                type="textarea"
                :disabled="actionType === 'detail'"
                :autosize="{ minRows: 4, maxRows: 6 }"
                show-word-limit
                maxlength="10000"
                placeholder="请输入" />
              <el-icon v-if="form.workContent && actionType !== 'detail'" class="work-content-clear" @click="form.workContent = ''">
                <CircleClose />
              </el-icon>
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="24" v-if="showOnSiteCard">
          <div class="text_box">
            <span class="icon">*</span>
            <div class="content">在场数量</div>
          </div>
          <div class="form_item_info">
            <div>
              <template v-if="hasInspectionContentCode('WORKER')">
                {{ '今日人员总数为 ' }}<span>{{ initData?.totalnumberAttendees || 0 }}</span> 人，
                <template v-for="item in initData?.sysGeneralQueries1" :key="item.id">
                  {{ `${item.deptName}进场数量` }} <span>{{ item?.onSiteEntryExit || 0 }}</span> 人， {{ '出场数量' }}
                  <span>{{ item?.onSiteAppearance || 0 }}</span> 人；
                </template>
              </template>
              <template v-if="hasInspectionContentCode('EQUIPMENT')">
                <template v-for="item in initData?.sysGeneralQueries1" :key="item.id">
                  {{ '设备总数为' }} <span>{{ item?.totalNumberDevices || 0 }}</span> 台， {{ '进场数量' }}
                  <span>{{ item?.numberDevicesOut || 0 }}</span> 台， {{ '出场设备' }} <span>{{ item?.equipmentAppearance || 0 }}</span> 台；
                </template>
              </template>
            </div>
          </div>
        </el-col>
        <el-col :span="24" v-if="hasInspectionContentCode('TRAINING')">
          <div class="text_box">
            <span class="icon">*</span>
            <div class="content">教育培训</div>
          </div>
          <div class="form_item_info">
            <div>
              {{ '今日共组织了 ' }}<span>{{ initData?.todayOrganization || 0 }}</span
              >{{ ' 场教育培训，共计' }} <span>{{ initData?.sysGeneralQueries2?.[0]?.todayOrganizationsum || 0 }}</span
              >{{ ' 人参加；其中' }}
              <template v-for="item in initData?.sysGeneralQueries2" :key="item?.id">
                {{ `${item.deptName}组织` }} <span>{{ item.totalParticipcshu || 0 }}</span> 场， {{ '共计' }}
                <span>{{ item.totalParticipation || 0 }}</span> 人；
              </template>
            </div>
          </div>
        </el-col>
        <el-col :span="24" v-if="hasInspectionContentCode('SAFETY_DISCLOSURE')">
          <div class="text_box">
            <span class="icon">*</span>
            <div class="content">分部分项工程分级交底</div>
          </div>
          <div class="form_item_info">
            <div>
              {{ '今日共组织了 ' }}
              <span>{{ initData?.discloseTodayOrganization || 0 }}</span>
              {{ ' 场交底，其中' }}
              <template v-for="item in initData?.sysGeneralQueries3" :key="item?.id">
                {{ `${item.deptName}组织` }} <span>{{ item.totalParticipcshu || 0 }}</span> 场， {{ '（一级交底' }}
                <span>{{ item?.firstlevelDisclosure || 0 }}</span>
                {{ ` 场） ，（二级交底` }}
                <span>{{ item?.secondaryDisclosure || 0 }}</span
                >{{ ` 场），（三级交底` }}
                <span>{{ item?.thirdleveldisclosure || 0 }}</span>
                {{ ` 场） ` }}
                {{ '共计' }} <span>{{ item.totalParticipation || 0 }}</span> 人；
              </template>
            </div>
          </div>
        </el-col>
        <el-col :span="24" v-if="hasInspectionContentCode('WORK_TYPE_DISCLOSURE')">
          <div class="text_box">
            <span class="icon">*</span>
            <div class="content">工种交底</div>
          </div>
          <div class="form_item_info">
            <div>
              {{ '今日共组织了 ' }}
              <span>{{ initData?.typeWorkTodayOrganization || 0 }}</span>
              {{ ' 场交底，其中' }}
              <template v-for="item in initData?.sysGeneralQueries4" :key="item?.id">
                {{ `${item.deptName}组织` }} <span>{{ item.totalParticipcshu || 0 }}</span>
                {{ ` 场，涉及到“ ${item?.involve || ''} ”工种；` }}
              </template>
            </div>
          </div>
        </el-col>
        <el-col :span="24" v-if="hasInspectionContentCode('ONLINE_REVIEW')">
          <div class="text_box">
            <span class="icon">*</span>
            <div class="content">在线论证</div>
          </div>
          <div class="form_item_info">
            <div>
              {{ '今日共组织了 ' }}
              <span>{{ initData?.reviewTodayOrganization || 0 }}</span>
              {{ ' 场评审，其中' }}
              <template v-for="item in initData?.sysGeneralQueries5" :key="item?.id">
                {{ `${item.deptName}组织` }} <span>{{ `${item.onlineReview || 0}` }}</span>
                {{ `场，“${item?.totalParticipcshu ?? ''}”；` }}
              </template>
            </div>
          </div>
        </el-col>
        <el-col :span="24" v-if="hasInspectionContentCode('RISK_SOURCE')">
          <div class="text_box">
            <span class="icon">*</span>
            <div class="content">风险源动态辨识</div>
          </div>
          <div class="form_item_info">
            <div>
              {{ '今日累计共发现 ' }}
              <span>{{ initData?.numberRiskSources || 0 }}</span>
              {{ ' 条风险源，其中' }}
              <template v-for="item in initData?.sysGeneralQueries6" :key="item?.id">
                <span>{{ item.deptName }} </span>
                重大安全风险<span>{{ item?.majorSecurityRisks || 0 }}</span
                >条，较大安全风险<span>{{ item?.significantRisk || 0 }}</span
                >条， 一般安全风险<span>{{ item?.significantAverageRisk || 0 }}</span
                >条， 低安全风险<span>{{ item?.significantLowRisk || 0 }}</span
                >条，涉及“ <span>{{ item?.gridArea }}</span> ”

                <span>{{ item?.numberGridAreas }}</span
                >{{ ' 个网格区域；' }}
              </template>
            </div>
          </div>
        </el-col>
        <el-col :span="24" v-if="hasInspectionContentCode('CONSTRUCTION_PLAN')">
          <div class="text_box">
            <span class="icon">*</span>
            <div class="content">施工计划</div>
          </div>
          <div class="form_item_info">
            今日共有 <span>{{ initData?.constructionPlan || 0 }}</span> 条施工计划，其中
            <template v-for="item in initData?.sysGeneralQueries7" :key="item?.id">
              {{ `${item.deptName}` }} <span>{{ item.constructionPlan ?? 0 }}</span>
              {{
                ` 条，涉及“ ${item?.constructionPlanName}
                ”`
              }}
              <span>{{ item?.constructionPlanLe }}</span
              >{{ ' 个网格区域；' }}
            </template>
          </div>
        </el-col>
        <!-- <el-col :span="24">
          <div class="text_box">
            <div class="content">危大工程</div>
          </div>
          <div>
            <SupervisionDangerous :table-data="initData.sysDangerousCheckVos || []" />
          </div>
        </el-col> -->
        <el-col :span="24" v-if="hasInspectionContentCode('CHECK_PROBLEM')">
          <el-form-item prop="checkTheProblem" :disabled="false" label="检查问题">
            <checkTheProblemProject ref="checkTheProblemProjectRef" />
          </el-form-item>
        </el-col>
      </el-form>
    </el-row>
    <template #footer>
      <div class="dialog-footer" style="text-align: center">
        <el-button @click="handleClose" :disabled="loading">取 消</el-button>
        <el-button type="primary" :disabled="loading" @click="submitForm">确 定</el-button>
      </div>
    </template>
  </DrawerDialog>
</template>
<script lang="ts" setup>
// import SupervisionDangerous from './SupervisionDangerous.vue';
import checkTheProblemProject from './checkTheProblemProject.vue';
import { CircleClose } from '@element-plus/icons-vue';
import { dayjs, ElMessage } from 'element-plus';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { computed, nextTick, reactive, ref } from 'vue';
import type { InitDataForm, RoutineInspectionForm, RoutineInspectionVO } from '@/data/productionCenter/routineInspection/routineInspectionTypes';
import {
  addRoutineInspection,
  getRoutineInspection,
  querySupervisionInfo,
  RoutineInspectionType,
  updateRoutineInspection,
} from '@/data/productionCenter/routineInspection/routineInspectionApi';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useLoading } from '@/composables/useLoading';
import { UnitPeopleListVo } from '@/types/global';
import { getUnitPersonAll } from '@/data/globalData';
import { formatPersonList } from '@/utils/utils';
import { normalizeInspectionContent } from '../routineInspection/inspectionContent';
const emits = defineEmits(['init']);
const { loading, wrapLoading } = useLoading();
const { userIdentity } = storeToRefs(useUserStore());
interface UserListVo {
  userId?: string;
  name?: string;
}
const checkTheProblemProjectRef = ref<typeof checkTheProblemProject>();
// form表达实例
const form = ref<RoutineInspectionForm>({});
// drawer————title
const title = ref('新增日常巡查');
// 操作类型
const actionType = ref('');
// drawer开关
const drawerOpen = ref(false);
// form标记
const routineInspectionFormRef = ref();
// 检查人枚举
const userList = ref<Array<UserListVo>>([]);
// 初始化文本数据详情
const initData = ref<InitDataForm>({});
const checkedUser = ref<UserListVo[]>();

// 编辑--详情数据
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const detailInfo = ref<any>({});
const selectedInspectionContent = computed(() => normalizeInspectionContent(form.value.inspectionContentCodes));
const showOnSiteCard = computed(() => hasInspectionContentCode('WORKER') || hasInspectionContentCode('EQUIPMENT'));
const hasInspectionContentCode = (code: string) => selectedInspectionContent.value.includes(code);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const disabledAfterToday = (time: any) => {
  const today = new Date();
  // 设置时间为当天的最后一秒，以确保当天的时间也可以被选择
  today.setHours(23, 59, 59, 999);
  return time.getTime() > today.getTime();
};

// 表单校验规则
const rules = reactive({
  weatherCondition: [{ required: true, message: '天气状况不能为空', trigger: 'blur' }],
  routineDate: [{ required: true, message: '巡查日期不能为空', trigger: 'change' }],
  inspector: [{ required: true, message: '检查人不能为空', trigger: 'change' }],
  workContent: [{ required: true, message: '工作内容不能为空', trigger: 'blur' }],
  remark: [{ required: true, message: '危险作业不能为空', trigger: 'blur' }],
});

/** 表单重置 */
const reset = () => {
  routineInspectionFormRef.value?.resetFields();
  initData.value = {};
  detailInfo.value = {};
  actionType.value = '';
  form.value = {};
};

// 巡查日期修改事件
const handleTimeChange = (val?: string) => {
  wrapLoading(async () => {
    if (val) {
      await querySupervisionInfo({ orgId: userIdentity.value?.orgId, createTime: val }).then((res) => {
        // 更新数据
        initData.value = res?.data;
        form.value.sysDangerousCheckVos = res.data?.sysDangerousCheckVos || [];
      });
      // https://devops.aliyun.com/projex/bug/GLSYAQ-4653# 《【检查评价】安全&监理日志-检查问题应按检查日期和巡查日期一致的数据进行显示》
      await checkTheProblemProjectRef.value?.questionList(form.value.routineDate);
    } else {
      initData.value = {};
      form.value.sysDangerousCheckVos = [];
    }
  });
};

// 初始化数据查询
const queryInit = async (sid?: string, rowData?: RoutineInspectionVO) => {
  nextTick(async () => {
    wrapLoading(async () => {
      try {
        // 开始加载
        // 使用 Promise.all 等待两个 API 请求完成
        if (actionType.value === 'add') {
          const nowTime = dayjs(new Date()).format('YYYY-MM-DD');
          form.value.routineDate = nowTime;
          const [numInfoRes, userListRes] = await Promise.all([
            querySupervisionInfo({ orgId: userIdentity.value?.orgId, createTime: nowTime }),
            getUnitPersonAll({ orgIds: [userIdentity.value?.orgId ?? ''], status: 'ACTIVE', approveStatus: 'APPROVAL' }),
          ]);
          // 更新数据
          initData.value = numInfoRes?.data;
          form.value.sysDangerousCheckVos = numInfoRes.data?.sysDangerousCheckVos || [];
          userList.value = (userListRes as ApiResult<UnitPeopleListVo[]>)?.data?.map((item) => ({ userId: item?.id, name: item?.name })) || [];
          // 检查问题详情
          checkTheProblemProjectRef.value?.questionList(form.value.routineDate);
        } else if (drawerOpen.value && sid) {
          const [userListRes, RoutineInspection] = await Promise.all([
            getUnitPersonAll({ orgIds: [userIdentity.value?.orgId ?? ''], status: 'ACTIVE', approveStatus: 'APPROVAL' }),
            getRoutineInspection(sid),
          ]);
          await querySupervisionInfo({ orgId: rowData?.orgId ?? userIdentity.value?.orgId, createTime: RoutineInspection?.data?.routineDate }).then(
            (resolve) => {
              initData.value = resolve?.data;
              form.value.sysDangerousCheckVos = resolve.data?.sysDangerousCheckVos || [];
            }
          );
          // 检查问题详情
          await checkTheProblemProjectRef.value?.questionList(RoutineInspection?.data?.createTime);
          // 更新数据
          userList.value = (userListRes as ApiResult<UnitPeopleListVo[]>)?.data?.map((item) => ({ userId: item?.id, name: item?.name })) || [];
          detailInfo.value = RoutineInspection?.data;
          form.value = {
            ...RoutineInspection?.data,
            inspectionContentCodes: normalizeInspectionContent(RoutineInspection?.data?.inspectionContentCodes),
            inspector: formatPersonList(RoutineInspection?.data?.inspector, userList.value, 'userId', 'name', ',').split(',') || [],
          };
          checkedUser.value = RoutineInspection?.data?.inspector;
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      }
    });
  });
};

// 打开详情事件
const openDrawer = async (val: string, sid?: string, rowData?: RoutineInspectionVO) => {
  actionType.value = val;
  drawerOpen.value = true;
  if (val === 'edit') title.value = '修改日常巡查';
  if (val === 'detail') title.value = '日常巡查详情';
  queryInit(sid || undefined, rowData);
};

const handleInspectorChange = (val: string[]) => {
  const list = userList.value?.filter((item) => val?.includes(item?.userId ?? ''));
  checkedUser.value = list?.map((item) => ({ userId: item?.userId, name: item?.name }));
};

/** 提交按钮 */
const submitForm = async () => {
  await routineInspectionFormRef.value?.validate();
  if (actionType.value === 'add') {
    addRoutineInspection({
      ...form.value,
      orgId: userIdentity.value?.orgId,
      type: RoutineInspectionType.SUPERVISIONLOG,
      inspector: checkedUser.value?.length ? checkedUser.value : [],
    })
      .then(() => ElMessage.success('操作成功'))
      .finally(() => {
        handleClose();
        emits('init');
      });
  } else if (actionType.value === 'edit') {
    updateRoutineInspection({
      ...form.value,
      id: detailInfo.value.id,
      orgId: detailInfo.value?.orgId,
      type: RoutineInspectionType.SUPERVISIONLOG,
      inspector: checkedUser.value?.length ? checkedUser.value : [],
    })
      .then(() => ElMessage.success('修改成功'))
      .finally(() => {
        handleClose();
        emits('init');
      });
  }
};

/** 取消按钮 */
const handleClose = () => {
  reset();
  drawerOpen.value = false;
};

defineExpose({
  open: (val: string, sid?: string, rowData?: RoutineInspectionVO) => openDrawer(val, sid, rowData),
});
</script>
<style lang="scss" scoped>
.work-content-textarea :deep(.el-input__count) {
  right: 42px !important; /* 将计数器的右边缘固定，使其只向左生长 */
  background: transparent !important;
}

.work-content-clear {
  position: absolute;
  right: 20px; /* 固定在距右侧安全距离，确保不被滚动条遮挡 */
  bottom: 5px;
  cursor: pointer;
  color: #a8abb2;
  z-index: 10;
  font-size: 14px;
}

.text_box {
  display: flex;

  .icon {
    color: red;
    margin-right: 4px;
  }

  .content {
    font-family: 'Helvetica Neue', Helvetica, 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', 'Arial', 'sans-serif';
    font-size: 14px;
    font-weight: 700;
    color: #606266;
    margin: 0 0 5px;
  }
}

.form_item_info {
  padding: 5px 10px;
  font-size: 13px;
  span {
    color: #3ebeff;
  }
}
</style>
<style>
.custom-drawer-no-min-width {
  min-width: 0 !important;
}
</style>
