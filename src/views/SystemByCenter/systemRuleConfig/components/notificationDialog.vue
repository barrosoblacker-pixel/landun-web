<template>
  <DefaultDialog :title="operateDialog.title" v-model="operateDialog.visible" width="600px" append-to-body @close="cancel" destroy-on-close>
    <div v-loading="loading">
      <el-form v-if="operateDialog.title != '详情'" ref="opeNoticeFormRef" :model="opeNoticeForm" label-position="top">
        <el-form-item label="模块" prop="moduleId" :rules="[{ required: true, message: '请选择模块', trigger: 'blur' }]">
          <el-select :disabled="operateDialog.title == '编辑'" v-model="opeNoticeForm.moduleId" placeholder="请选择" @change="queryItemList">
            <el-option v-for="item in moduleList" :key="item.id" :label="item.name" :value="item.id"></el-option>
          </el-select>
        </el-form-item>
        <!-- 参数不一样 -->
        <el-form-item
          v-if="operateDialog.title == '编辑'"
          label="通知事项"
          prop="itemId"
          :rules="[{ required: true, message: '请选择通知事项', trigger: 'blur' }]">
          <template #label>
            <span>通知事项</span>
            <span class="text-[#939393] text-[12px]"> 存在符合当前选择内容触发提醒</span>
          </template>
          <el-select v-model="opeNoticeForm.itemId" placeholder="请选择" disabled>
            <el-option v-for="item in itemList" :key="item.id" :label="item.content" :value="item.id"></el-option>
          </el-select>
        </el-form-item>
        <!-- 参数不一样 -->
        <el-form-item
          v-if="operateDialog.title == '新增'"
          label="通知事项"
          prop="itemIds"
          :rules="[{ required: true, message: '请选择通知事项', trigger: 'blur' }]">
          <template #label>
            <span>通知事项</span>
            <span class="text-[#939393] text-[12px]"> 存在符合当前选择内容触发提醒</span>
          </template>
          <el-select v-model="opeNoticeForm.itemIds" placeholder="请选择" multiple :disabled="operateDialog.title == '编辑'">
            <el-option v-for="item in itemList" :key="item.id" :label="item.content" :value="item.id"></el-option>
          </el-select>
        </el-form-item>

        <!-- remark有值就显示时间但是isCheck为false时  isCheck是和checkType关联的-->
        <el-form-item
          v-if="operateDialog.title == '编辑' && opeNoticeForm.remark && opeNoticeForm.isCheck == false"
          label="时间配置"
          prop="dateConfig"
          :rules="[{ required: true, message: '请选择时间配置', trigger: 'blur' }]">
          <template #label>
            <span>时间配置</span>
            <span class="text-[#939393] text-[12px]"> {{ opeNoticeForm.remark }}</span>
          </template>
          <el-select v-model="opeNoticeForm.dateConfig" placeholder="请选择">
            <el-option v-for="value in opeNoticeForm.itemDateConfigs" :key="value" :label="value + '天'" :value="value"></el-option>
          </el-select>
        </el-form-item>
        <!-- 考核频次 -->
        <el-form-item
          v-if="operateDialog.title == '编辑' && opeNoticeForm.isCheck"
          label="时间配置"
          prop="dateConfig"
          :rules="[{ required: true, message: '请选择时间配置', trigger: 'blur' }]">
          <template #label>
            <span>时间配置</span>
            <span class="text-[#939393] text-[12px]">{{ opeNoticeForm.remark }}</span>
          </template>
          <div class="w-full flex gap-2">
            <el-select v-model="opeNoticeForm.checkType" placeholder="请选择">
              <el-option label="月度考核" value="0"></el-option>
              <el-option label="季度考核" value="1"></el-option>
              <el-option label="半年度考核" value="2"></el-option>
              <el-option label="年度考核" value="3"></el-option>
            </el-select>
            <el-select v-model="opeNoticeForm.dateConfig" placeholder="请选择">
              <el-option v-for="value in opeNoticeForm.itemDateConfigs" :key="value" :label="value + '天'" :value="value"></el-option>
            </el-select>
          </div>
        </el-form-item>
        <!-- 紧急程度 -->
        <el-form-item
          v-if="operateDialog.title == '编辑'"
          label="紧急程度"
          prop="urgency"
          :rules="[{ required: true, message: '请选择紧急程度', trigger: 'blur' }]">
          <el-select v-model="opeNoticeForm.urgency" placeholder="请选择">
            <el-option :label="item.label" :value="item.value" v-for="item in urgencyList" :key="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="通知人员" prop="temporaryUserVOS">
          <template #label>
            <span>通知人员</span>
            <span class="text-[#939393] text-[12px]"> 仅配置人员可收到消息提醒</span>
          </template>
          <el-select v-model="opeNoticeForm.temporaryUserVOS" placeholder="请选择" multiple>
            <el-option v-for="item in userList" :key="item.id" :label="item.name" :value="item.id"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <div v-else>
        <el-row :gutter="20">
          <el-col :span="24" class="mb-[10px]"> 模块：{{ opeNoticeForm.moduleName }} </el-col>
          <el-col :span="24" class="mb-[10px]"> 通知事件：{{ opeNoticeForm.content }} </el-col>
          <el-col :span="24" v-if="opeNoticeForm.remark" class="mb-[10px]"> 时间配置：{{ opeNoticeForm.remark }} </el-col>
          <el-col :span="24" class="mb-[10px]">
            紧急程度：{{ urgencyList.find((item) => item.value == opeNoticeForm.urgency)?.label || '-' }}
          </el-col>
          <el-col :span="24"> 通知人员： </el-col>
          <el-col :span="24" class="mb-[10px]">
            <span v-if="!opeNoticeForm.users?.length">-</span>
            <span v-for="item in opeNoticeForm.users" :key="item.id"
              >{{ item.orgCode }}-{{ item.fullName }}（{{ item.deptName }}/{{ item.postName }}）
            </span>
          </el-col>
          <el-col :span="12">创建人：{{ opeNoticeForm.createBy?.name || '-' }} </el-col>
          <el-col :span="12">创建时间：{{ opeNoticeForm.createTime || '-' }} </el-col>
        </el-row>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer" style="text-align: center" v-if="operateDialog.title != '详情'">
        <el-button @click="cancel">取 消</el-button>
        <el-button type="primary" @click="submitOperateForm" :disabled="loading">确 定</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>

<script setup>
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import {
  moduleQueryList,
  moduleitemQueryList,
  notificationAdd,
  moduleitemDetailQuery,
  notificationUpdate,
} from '@/data/systemRuleConfig/notificationConfig';
import { getIdentityList } from '@/data/userManage/UserManagementInterface';
import { reactive, ref } from 'vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const emit = defineEmits(['refresh']);
const { orgId, projectId: userProjectId } = userIdentity.value;
// 对话框相关状态
const operateDialog = reactive({
  visible: false,
  title: '',
});
const urgencyList = ref([
  {
    label: '紧急且重要',
    value: '1',
  },
  {
    label: '重要但不紧急',
    value: '2',
  },
  {
    label: '紧急但不重要',
    value: '3',
  },
  {
    label: '即不紧急也不重要',
    value: '4',
  },
]);
const loading = ref(false);
const moduleList = ref([]);
const opeNoticeFormRef = ref(null);
const opeNoticeForm = ref({});
const cancel = () => {
  operateDialog.visible = false;
  reset();
};
const reset = () => {
  opeNoticeForm.value = {};
  itemList.value = [];
};

// 查询预警模块
const queryModuleList = async () => {
  const res = await moduleQueryList();
  if (res.code === 200) {
    moduleList.value = res.data || [];
  }
  querySearchAsync();
};
// 查询预警事项
const itemList = ref([]);
const queryItemList = async () => {
  const res = await moduleitemQueryList({
    moduleId: opeNoticeForm.value.moduleId,
  });
  if (res.code === 200) {
    itemList.value = res.data || [];
  }
};
// 查询当前参见三方单位下的人员
const userList = ref([]);
const querySearchAsync = async () => {
  const res = await getIdentityList({
    approveStatus: 'APPROVAL',
    orgId: orgId,
    status: 'ACTIVE',
    includeIdentityTypes: ['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY'],
  });
  userList.value = res.rows || [];
};
// 打开对话框
const openDialog = (title, row) => {
  if (title !== '新增') {
    opeNoticeForm.value.id = row.id;
    moduleitemDetailQueryAsync();
  }
  if (title != '详情') {
    queryModuleList();
  }
  operateDialog.title = title;
  operateDialog.visible = true;
};
// 详情
const moduleitemDetailQueryAsync = async () => {
  loading.value = true;
  const res = await moduleitemDetailQuery({
    id: opeNoticeForm.value.id,
  });
  if (res.code === 200) {
    opeNoticeForm.value = res.data || {};
    if (operateDialog.title != '详情') {
      opeNoticeForm.value.temporaryUserVOS = opeNoticeForm.value.users.map((item) => item.identityId);
      delete opeNoticeForm.value.users;
      queryItemList();
    }
    loading.value = false;
  }
};

// 提交表单
const submitOperateForm = () => {
  opeNoticeFormRef.value?.validate(async (valid) => {
    if (valid) {
      try {
        // 在userList里面匹配选中的用户 组合为userVOS[{identityId,fullName}] 接口成功后在删除temporaryUserVOS字段
        if (opeNoticeForm.value.temporaryUserVOS) {
          opeNoticeForm.value.userVOS = opeNoticeForm.value.temporaryUserVOS.map((item) => ({
            identityId: item,
            fullName: userList.value.find((user) => user.id === item)?.name || '',
          }));
        }

        loading.value = true;
        if (!opeNoticeForm.value.id) {
          opeNoticeForm.value.orgId = orgId;
          opeNoticeForm.value.projectId = userProjectId;
          const { temporaryUserVOS, ...rest } = opeNoticeForm.value;
          notificationAdd(rest)
            .then((res) => {
              if (res.code === 200) {
                ElMessage.success(res.msg || '添加成功');
                operateDialog.visible = false;
                // 抛出事件
                emit('refresh');
                reset();
              }
            })
            .finally(() => {
              loading.value = false;
            });
        } else {
          // 编辑
          notificationUpdate(opeNoticeForm.value)
            .then((res) => {
              if (res.code === 200) {
                ElMessage.success(res.msg || '更新成功');
                operateDialog.visible = false;
                // 抛出事件
                emit('refresh');
                reset();
              }
            })
            .finally(() => {
              loading.value = false;
            });
        }
      } catch (error) {
        console.error('操作失败:', error);
      }
    }
  });
};
defineExpose({
  openDialog,
});
</script>

<style lang="scss" scoped></style>
