<template>
  <!-- 新增/编辑临时用电验收 -->
  <div class="drawerDialog">
    <DrawerDialog v-model="drawerVisible" :show-close="false">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="closeDrawer">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>
      <el-scrollbar>
        <el-form v-loading="addLoading" ref="electricCheckFormRef" :model="form" :rules="rules" label-position="top" class="px-40">
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="验收类型" prop="checkType">
                <el-select v-model="form.checkType" placeholder="请选择" @change="checkTypeChange">
                  <el-option v-for="item of AcceptanceTypeOptions.options" :label="item.label" :value="item.value" :key="item.value"></el-option>
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="电源类型" prop="powerSupplyType">
                <el-select v-model="form.powerSupplyType" placeholder="请选择" clearable style="width: 100%">
                  <el-option v-for="item in PowerTypeOptions.options" :label="item.label" :value="item.value" :key="item.value" />
                </el-select>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="验收区域或对象" prop="checkArea">
                <el-input maxlength="50" v-model="form.checkArea" placeholder="请输入" />
              </el-form-item>
            </el-col>
            <el-col :span="12" v-if="form.checkType === 'TEMPORARY_POWER'">
              <el-form-item label="总配电箱编号" prop="code">
                <el-input maxlength="50" v-model="form.code" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="12" v-if="form.checkType === 'TEMPORARY_POWER'">
              <el-form-item label="分配电箱数" prop="electricBoxNumber">
                <el-input-number v-model="form.electricBoxNumber" controls-position="right" placeholder="请输入" style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item label="验收内容" prop="contents">
                <el-row :gutter="10" class="mb6">
                  <el-col :span="1.5">
                    <el-button type="primary" @click="handleAddContent">新增</el-button>
                  </el-col>
                  <el-col :span="1.5">
                    <el-button type="primary" plain @click="handleGetLastTime">获取上次验收内容</el-button>
                  </el-col>
                  <el-col :span="1.5">
                    <el-button type="danger" plain :disabled="multiple" @click="handleDeleteContent">删除</el-button>
                  </el-col>
                </el-row>
                <el-table :data="electricCheckContentList" @selection-change="handleSelectionChange">
                  <el-table-column type="selection" width="55" align="center" />
                  <el-table-column label="序号" width="55" align="center" type="index" />
                  <el-table-column label="验收项目" align="center" prop="checkName">
                    <template #default="scope">
                      <el-input type="textarea" v-model="scope.row.checkName" placeholder="请输入" @input="handleContentChange(scope.row)" />
                    </template>
                  </el-table-column>
                  <el-table-column label="验收内容" align="center" prop="content">
                    <template #default="scope">
                      <el-input type="textarea" v-model="scope.row.content" placeholder="请输入" @input="handleContentChange(scope.row)" />
                    </template>
                  </el-table-column>
                  <el-table-column label="验收结果" width="220" align="center" prop="checkResult">
                    <template #default="scope">
                      <el-radio-group v-model="scope.row.checkResult" @change="() => handleCheckResultChange(scope.row)">
                        <el-radio value="1">合格</el-radio>
                        <el-radio value="0">不合格</el-radio>
                      </el-radio-group>
                    </template>
                  </el-table-column>
                </el-table>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item label="专项施工方案中相关要求及其他补充验收内容">
                <el-input maxlength="10000" show-word-limit type="textarea" v-model="form.supplementaryContent" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="24">
              <el-form-item label="验收意见" prop="checkIdea">
                <el-input maxlength="10000" show-word-limit type="textarea" v-model="form.checkIdea" placeholder="请输入" />
              </el-form-item>
            </el-col>
          </el-row>
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="验收人" prop="selectedPersonId">
                <el-select filterable clearable placeholder="请选择" v-model="form.selectedPersonId" class="search-input">
                  <el-option v-for="item in personList" :key="item.userId" :label="item.name" :value="item.userId"></el-option>
                </el-select>
                <!-- <el-autocomplete
                  v-model="form.selectedPersonId"
                  :fetch-suggestions="querySearchAsync"
                  placeholder="请输入"
                  @select="handleSelect"
                  size="large"
                  clearable
                  class="w-full" /> -->
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="验收日期" prop="checkDate">
                <el-date-picker
                  :disabled-date="disabledDate"
                  v-model="form.checkDate"
                  type="date"
                  placeholder="请选择"
                  value-format="YYYY-MM-DD"
                  style="width: 100%" />
              </el-form-item>
            </el-col>
          </el-row>
        </el-form>
      </el-scrollbar>
      <template #footer>
        <div class="dialog-footer" style="text-align: center">
          <el-button @click="cancel">取 消</el-button>
          <el-button type="primary" @click="submitForm">确 定</el-button>
        </div>
      </template>
    </DrawerDialog>
  </div>
</template>
<script setup>
import { ref, reactive } from 'vue';
// import Fa6SolidReply from '~icons/fa6-solid/reply';
// import { Back } from '@element-plus/icons-vue';
import dayjs from 'dayjs';
import { ElMessage } from 'element-plus';
import { useLoading } from '@/composables/useLoading';
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { formatPersonList } from '@/utils/utils';
import { AcceptanceTypeOptions, PowerTypeOptions } from '@/views/SystemByCenter/enums';
import {
  addElectricCheck,
  editElectricCheck,
  detailElectricCheck,
  getLastTime,
} from '@/data/temporaryElectricityUse/temporaryElectricityAcceptance/temporaryElectricityAcceptance';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId, type: userType, accountId: userAccountId } = userIdentity.value;
const emit = defineEmits(['update']);
const initFormData = {
  orgId: '',
  id: '',
  checkType: '',
  powerSupplyType: '',
  checkArea: '',
  code: '',
  electricBoxNumber: null,
  checkIdea: '',
  supplementaryContent: '',
  checkPeople: [],
  checkDate: dayjs().format('YYYY-MM-DD'),
  insertContents: [], //新增检查内容
  deleteContents: [], //删除检查内容
  updateContents: [], //修改检查内容
  selectedPersonId: userAccountId,
};
const personList = ref([]);
const checkId = ref('');
const ids = ref([]);
const sortList = ref([]);
const electricCheckFormRef = ref();
const multiple = ref(true);
const form = ref({ ...initFormData });
const drawerVisible = ref(false);
const title = ref('');
const checkType = ref('');
// const searchList = ref([]);
const disabledDate = (time) => {
  return time.getTime() < Date.now() - 8.64e7;
};
const rules = reactive({
  selectedPersonId: [{ required: true, message: '验收人不能为空', trigger: 'blur' }],
  checkType: [{ required: true, message: '验收类型不能为空', trigger: 'change' }],
  powerSupplyType: [{ required: true, message: '电源类型不能为空', trigger: 'change' }],
  checkArea: [{ required: true, message: '验收区域或对象不能为空', trigger: 'blur' }],
  code: [{ required: true, message: '总配电箱编号不能为空', trigger: 'blur' }],
  electricBoxNumber: [{ required: true, message: '分配电箱数不能为空', trigger: 'blur' }],
  checkIdea: [{ required: true, message: '验收意见不能为空', trigger: 'blur' }],
  checkDate: [{ required: true, message: '验收日期不能为空', trigger: 'change' }],
  contents: [
    {
      required: true,
      trigger: 'change',
      validator(rule, value, callback) {
        if (electricCheckContentList.value.length > 0) {
          callback(undefined); // 校验成功，不传错误信息
        } else {
          callback(new Error('验收内容不能为空'));
        }
      },
    },
  ],
});
// 验收内容
const electricCheckContentList = ref([]);
// 默认验收内容
const initCheckContent1 = ref([
  {
    sort: 1,
    checkName: '配电线路',
    content:
      '架空线必须采用绝缘导线，架设在专用电杆上，严禁架设在树木、脚手架及其他设施上。架空线路有短路、过载保护。严禁使用绝缘差、老化、破皮电缆线，防止漏电：电缆线路采用埋地或架空敷设，架空敷设应采用绝缘子固定，绑扎线采用绝缘线；线路过道要有可靠的保护；线路直接埋地，敷设深度不小于0.7m，引出地面从2m 高度至地下0.2m处，必须加设防护套管。',
    checkResult: undefined,
  },
  {
    sort: 2,
    checkName: '外电线路及电气设备防护',
    content: '外电架空线路与在建工程周边、机动车道、吊装设备安全距离符合相关规定：电气设备现场周围不得存放易燃、易爆物和腐蚀介质。',
    checkResult: undefined,
  },
  {
    sort: 3,
    checkName: '接地与防雷',
    content:
      '严禁接地、接零混接，按地体符合要求，两根之间距离不小于2.5m，电阻值为 42，接地体严禁用螺纹钢。重复接地数量满足要求，使用的接地极材料满足要求。防雷设施按照规范要求设置，防雷接地电阻满足要求，通过气象部门的验收，并取得验收合格报告。',
    checkResult: undefined,
  },
  {
    sort: 4,
    checkName: '配电箱',
    content:
      '配电箱装设端正、牢固，固定式电箱中心点与地面垂直距离1.4～1.6m电箱有防雨措施，门锁齐全；进出线有绝缘护套，金属电箱外壳要有接地保护，箱内电气装置齐全可靠，进线口和出线口设在箱体的下底面。',
    checkResult: undefined,
  },
  {
    sort: 5,
    checkName: '开关箱',
    content:
      '开关箱装设端正、牢固，固定式电箱中心点与地面垂直距离1.4～1.6m，移动式电箱中心点与地面垂直距离0.8~1.6m，电箱有防雨措施，门锁齐全：开关箱要符合一机一闸一保险，箱内无杂物、不积灰；配电箱与开关箱之间距离不超过30m，用电设备与开关箱不超过3m，箱内严禁动力、照明混用。',
    checkResult: undefined,
  },
  {
    sort: 6,
    checkName: '漏电保护器、电阻等测试',
    content:
      '漏电保护器动作参数测定满足规范和使用要求，开关箱动作电流 30mA、动作时间小于 0. 1s：分配电箱若设置漏电保护器，动作电流应大于 30mA、动作时间小于 0.1s；总配电箱漏电保护器，动作电流大于分配电箱、动作时间大于 0.1s，且乘积应小于 30mAS。重复接地电阻、绝缘电阻应满足要求。',
    checkResult: undefined,
  },
]);
const initCheckContent2 = ref([
  {
    sort: 1,
    checkName: '临时用电施工组织设计',
    content: '是否按临时施工用电组织设计要求实施总体布设。',
    checkResult: undefined,
  },
  {
    sort: 2,
    checkName: '外电线路及电气设备防护',
    content:
      '不得在外电架空线路下施工、搭设作业棚、建造生活设施或堆放构件、架具、材料及其他杂物等；外电架空线路与在建工程周边、机动车道、吊装设备安全距离符合相关规定；电气设备现场周围不得存放易燃、易爆物和腐蚀介质。',
    checkResult: undefined,
  },
  {
    sort: 3,
    checkName: '接地与防雷',
    content:
      '严禁接地、接零混接，接地体符合要求，两根之间距离不小于 2.5m， 电阳值为 42，接地体严禁用螺纹钢。重复接地设置满足要求，接地电阻不大于109。防雷设施按照规范要求设置，防雷接地电阻满足要求，通过气象部门的验收，并取得验收合格报告。',
    checkResult: undefined,
  },
  {
    sort: 4,
    checkName: '配电室及自备电源',
    content:
      '配电室布置符合相关要求，配电间安全防护措施和安全用具、警告标志齐全；配电间门要朝外开，配电柜、发电机供电系统装设电源隔离开关及短路、过载、漏电保护器。发电机组、配电室内必须配置灭火器材。',
    checkResult: undefined,
  },
  {
    sort: 5,
    checkName: '配电线路',
    content:
      '架空线必须采用绝缘导线，架设在专用电杆上，严禁架设在树木、脚手架及其他设施上。架空线路有短路、过载保护。配电箱引入引出线要采用套管或横担：进出电线要排列整齐、匹配合理；严禁使用绝缘差、老化、破皮电缆线，防止漏电：电缆线路采用埋地或架空敷设，架空敷设应采用绝缘子問定，绑扎线采用绝缘线：线路过道要有可靠的保护；线 路直接埋地，敷设深度不小于 0.7m引出地面从2m 高度至地下 0.2m处，必须加设防护套管。',
    checkResult: undefined,
  },
  {
    sort: 6,
    checkName: '配电箱',
    content:
      '配电箱装设端正、牢固，固定式电箱中心点与地面垂直距离1.4～1.6m，电箱有防雨措施，门锁齐全；进出线有纯缘护套，金属电箱外壳要有接地保护，箱内电气装置齐全可靠，进线口和出线口设在箱体的下底面。',
    checkResult: undefined,
  },
]);
function openDrawer(obj, row, type) {
  reset();
  drawerVisible.value = true;
  title.value = obj;
  queryCheckPeople(row);
  // form.value.selectedPersonId = row.accountId;
  checkType.value = type;
  if (row?.id) {
    handleView(row);
  }
}
// const handleSelect = (item) => {
//   form.value.checkPeople = [
//     {
//       userId: item.accountId,
//       name: item.name,
//       identityId: item.id,
//     },
//   ];
// };

// 获取上次检测内容
const handleGetLastTime = async () => {
  if (form.value.powerSupplyType) {
    // const currentId = checkType.value === 'add' ? undefined : form.value.id;
    const { powerSupplyType } = form.value;
    const params = {
      powerSupplyType,
      projectId,
      orgId,
    };
    const { data } = await getLastTime({ ...params, id: form.value.id ? form.value.id : undefined });
    if (data && data.length > 0) {
      data.forEach((item) => {
        electricCheckContentList.value.push({
          ...item,
          id: form.value.id ? form.value.id : '',
          checkId: checkId.value,
          sort: electricCheckContentList.value.length > 0 ? electricCheckContentList.value[electricCheckContentList.value.length - 1].sort + 1 : 1,
        });
      });
    } else {
      ElMessage.warning('暂无检测内容');
    }
  } else {
    ElMessage.warning('请先选择电源类型');
  }
};

// 监听内容变化
const handleContentChange = (row) => {
  addToUpdateContents(row);
};

// 修改验收结果
const handleCheckResultChange = (row) => {
  addToUpdateContents(row);
};

const queryCheckPeople = async () => {
  const res = await getIdentityList({
    orgId: orgId,
    approvestatus: 'APPROVAL',
    status: 'ACTIVE',
    projectId: projectId,
    excludeIdentityTypes: ['WORKER'],
    includeIdentityTypes: [userType],
  });
  const list = res.rows || [];
  personList.value = list.map((item) => ({
    userId: item.accountId,
    name: item.name,
    identityId: item.id,
  }));
};

// 检测人查询
// const querySearchAsync = async (queryString, cb) => {
//   const res = await getIdentityList({ name: queryString, orgId: form.value?.orgId });
//   const list = res.rows || [];
//   const suggestions = list.map((item) => ({
//     value: item.name,
//     ...item,
//   }));
//   cb(suggestions);
// };

const addToUpdateContents = (row) => {
  if (!row.id) {
    return;
  }
  const existing = form.value.updateContents.find((item) => item.id === row.id);
  if (!existing) {
    form.value.updateContents.push({ ...row });
  } else {
    Object.assign(existing, row);
  }
};

// 获取详情
const handleView = (row) => {
  updateTrrLoading(async () => {
    const { data } = await detailElectricCheck(row.id);
    Object.assign(form.value, data);
    checkId.value = row.id;
    // if (data?.checkPeople) {
    //   const [x] = data.checkPeople;
    //   form.value.selectedPersonId = x.userId;
    // }
    if (data?.checkPeople && data?.checkPeople?.length > 0) {
      form.value.selectedPersonId = formatPersonList(data.checkPeople, personList.value, 'userId', 'name', ',');
    }
    electricCheckContentList.value = data.contentVo;
  });
};

// 新增验收内容
const handleAddContent = () => {
  if (electricCheckContentList.value.length) {
    const newItem = reactive({
      id: '',
      sort: electricCheckContentList.value[electricCheckContentList.value.length - 1].sort + 1,
      checkName: '',
      content: '',
      checkResult: undefined,
      checkId: checkId.value,
    });
    electricCheckContentList.value.push(newItem);
    form.value.insertContents.push(newItem);
  } else {
    ElMessage({
      message: '请选择验收类型',
      type: 'error',
    });
  }
};

// 删除验收内容
const handleDeleteContent = () => {
  // 获取对应数据的下标
  const dataIndices = electricCheckContentList.value
    .map((item, index) => ({
      isMatch: sortList.value.some((sort) => item.sort === sort),
      index,
    }))
    .filter(({ isMatch }) => isMatch)
    .map(({ index }) => index);

  // 将要删除的数据存入 deleteContents
  const deletedItems = dataIndices.map((index) => electricCheckContentList.value[index]);
  form.value.deleteContents.push(...deletedItems);

  // 删除对应索引的元素
  electricCheckContentList.value = electricCheckContentList.value.filter((item, index) => {
    return !dataIndices.includes(index);
  });
};

// 选择验收类型
const checkTypeChange = (val) => {
  if (val === 'TEMPORARY_POWER') {
    electricCheckContentList.value = JSON.parse(JSON.stringify(initCheckContent1.value));
  } else if (val == 'POWER_SUPPLY') {
    electricCheckContentList.value = JSON.parse(JSON.stringify(initCheckContent2.value));
  } else {
    electricCheckContentList.value = [];
  }
};

/** 多选框选中数据 */
const handleSelectionChange = (selection) => {
  ids.value = selection.map((item) => item.id);
  sortList.value = selection.map((item) => item.sort);
  multiple.value = !selection.length;
};

/** 取消按钮 */
const cancel = () => {
  reset();
  drawerVisible.value = false;
};

/** 提交按钮 */
const submitForm = () => {
  electricCheckFormRef.value?.validate((valid) => {
    if (valid) {
      updateTrrLoading(async () => {
        const selectItem = personList.value.find((item) => item.userId === form.value.selectedPersonId);
        form.value.checkPeople = [selectItem];
        if (form.value.id) {
          await editElectricCheck(form.value);
        } else {
          form.value.orgId = orgId;
          form.value.projectId = projectId;
          form.value.insertContents = electricCheckContentList.value.map((item) => {
            return {
              orgId: orgId,
              projectId: projectId,
              id: undefined,
              selectedPersonId: undefined,
              ...item,
            };
          });
          await addElectricCheck(form.value);
        }
        ElMessage({
          message: '修改成功',
          type: 'success',
        });
        drawerVisible.value = false;
        emit('update');
      });
    }
  });
};

/** 表单重置 */
const reset = () => {
  // selectedPersonId.value = '';
  form.value = { ...initFormData };
  form.value.deleteContents = [];
  form.value.insertContents = [];
  form.value.updateContents = [];
  electricCheckFormRef.value?.resetFields();
  electricCheckContentList.value = [];
  sortList.value = [];
};

const closeDrawer = () => {
  reset();
  drawerVisible.value = false;
};

defineExpose({
  openDrawer,
});
</script>
<style scoped lang="scss">
:deep(.el-input-number .el-input__inner) {
  text-align: left !important;
}
:deep(.el-drawer__header) {
  margin-bottom: 26px !important;
}
</style>
