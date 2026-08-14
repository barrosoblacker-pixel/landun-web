<!-- 发起人 -->
<template>
  <DrawerDialog size="30%" v-model="visible" destroy-on-close :before-close="surePromoter">
    <template #header>
      <div class="card-header">
        <div class="text_box">节点发起权限</div>
      </div>
    </template>
    <el-form :model="form" ref="formRef" :disabled="readonly" :rules="rules" label-position="top">
      <div class="demo-drawer__content">
        <el-form-item label="发起类型" prop="eventType">
          <el-radio-group v-model="form.eventType" @change="changeType">
            <el-radio v-for="item in options" :value="item.value" :key="item.value">
              <div class="flex items-center gap-x-5px">
                <span>{{ item.label }}</span>
                <el-popover placement="top-start" :width="200" trigger="hover" :content="INITIATOR_WARN_MENU[item.value]">
                  <template #reference>
                    <el-icon color="#999"><InfoFilled /></el-icon>
                  </template>
                </el-popover>
              </div>
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item v-if="form.eventType === 'SOME_PERSONNEL_TYPES_OF_EVENTS'" prop="eventId" label="选择人员" class="content_box">
          <el-input ref="inputRef" placeholder="请选择" @click="handleClick" :disabled="readonly" v-model="inputValue" />
        </el-form-item>

        <el-form-item v-if="form?.eventType === 'ACCORDING_ROLES_TYPES_OF_EVENTS'" label="选择角色" class="content_box" prop="eventId">
          <el-checkbox-group @change="changeRole" v-model="checkedRole">
            <el-checkbox v-for="item in roleList" :label="item.name" :value="item.id" :key="item?.id" />
          </el-checkbox-group>
        </el-form-item>

        <el-form-item v-if="form?.eventType === 'ACCORDING_POSITION_TYPES_OF_EVENTS'" label="选择岗位" class="content_box" prop="eventId">
          <el-checkbox-group @change="changePost" v-model="checkedPost">
            <el-checkbox v-for="item in postList" :label="item.postName" :value="item.id" :key="item.id" />
          </el-checkbox-group>
        </el-form-item>

        <el-form-item v-if="form?.eventType === 'ACCORDING_DEPARTMENT_TYPES_OF_EVENTS'" class="content_box" label="选择部门" prop="eventId">
          <el-checkbox-group @change="changeDepart" v-model="checkedDepart">
            <el-checkbox v-for="item in departList" :label="item.departmentName" :value="item.id" :key="item.id" />
          </el-checkbox-group>
        </el-form-item>
      </div>
    </el-form>
  </DrawerDialog>
  <OrgPeopleSelect @change="changeNick" ref="selectPeopleRef" />
</template>
<script setup>
import { getAuditRoleList, getSysPostList, getDeptList } from '@/data/ProcessManagement/ProcessManagementApi';
const { userIdentity } = storeToRefs(useUserStore());
import { useApprovalStore } from '@/store/approval';
import $func from '@/utils/approval.js';
import { storeToRefs } from 'pinia';
import { computed, nextTick, reactive, ref, watch } from 'vue';
import { useUserStore } from '@/store/userStore';
import { InfoFilled } from '@element-plus/icons-vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import OrgPeopleSelect from '@/components/biz/OrgPeopleSelect.vue';
import { INITIATOR_WARN_MENU, PROMOTER_ENUM_OPTIONS } from '@/enums/processApproval';

defineProps({
  readonly: {
    type: Boolean,
    default: () => false,
  },
});
const store = useApprovalStore();
const { openModelType, launchConfig1 } = storeToRefs(store);
const { options } = PROMOTER_ENUM_OPTIONS;
// 不同类型的选中节点数据
const checkedRole = ref([]);
const checkedPost = ref([]);
const checkedDepart = ref([]);
// 不同类型的options数据
const roleList = ref([]);
const postList = ref([]);
const departList = ref([]);
const formRef = ref(null);
const selectPeopleRef = ref(null);

// 发起人节点数据
const launchConfig = ref({});
const { setNodeTypeSid, setOpenModelType, setLaunchConfig } = store;
const visible = computed({
  get: () => openModelType.value === '1',
  set: (val) => setOpenModelType(val),
});
const form = ref({});
// form校验规则
const rules = reactive({
  eventType: {
    required: true,
    message: '此项为必填项',
    trigger: 'change',
  },
  eventId: {
    required: true,
    message: '此项为必填项',
    trigger: 'blur',
  },
});

const inputValue = computed(() => form.value.nodeUserList?.map((item) => item.name).join(','));

watch(
  launchConfig1,
  (val) => {
    if (visible.value) {
      const { value: defaultValue = {}, ...other } = val;
      launchConfig.value = { ...other, value: { ...defaultValue, eventType: val.value?.eventType ?? 'ALL_TYPES_OF_EVENTS' } };
      nextTick(async () => {
        const params = { orgId: userIdentity.value?.orgId, pageNumber: 1, pageSize: 10 };
        const config = val.value;
        form.value = { ...val.value, eventType: val.value?.eventType ?? 'ALL_TYPES_OF_EVENTS', eventId: val.value?.eventId ?? '' };
        if (config.eventType === 'ACCORDING_ROLES_TYPES_OF_EVENTS') {
          if (userIdentity.value?.orgId) {
            const result = await getAuditRoleList(params);
            roleList.value = result.rows || [];
          }
          checkedRole.value = config.eventId ? config.eventId.split(',') : [];
        } else if (config.eventType === 'ACCORDING_POSITION_TYPES_OF_EVENTS') {
          checkedPost.value = config?.eventId ? config?.eventId.split(',') : [];
          if (userIdentity.value?.orgId) {
            const result = await getSysPostList(params);
            postList.value = result.data || [];
          }
        } else if (config.eventType === 'ACCORDING_DEPARTMENT_TYPES_OF_EVENTS') {
          checkedDepart.value = config.eventId ? config.eventId.split(',') : [];
          if (userIdentity.value?.orgId) {
            const result = await getDeptList(params);
            departList.value = result.data || [];
          }
        }
      });
    }
  },
  { deep: true }
);

const changeType = async (val) => {
  setNodeTypeSid(val);
  checkedPost.value = [];
  checkedRole.value = [];
  checkedDepart.value = [];
  form.value.eventId = '';
  let result = null;
  const params = { orgId: userIdentity.value?.orgId, pageNumber: 1, pageSize: 10 };
  switch (val) {
    case 'ALL_TYPES_OF_EVENTS':
      setLaunchConfig({
        value: {
          ...launchConfig.value.value,
          nodeUserList: [],
          eventType: form.value.eventType,
          eventId: form.value.eventId,
        },
        flag: false,
        id: launchConfig.value.id,
      });
      break;
    case 'ACCORDING_ROLES_TYPES_OF_EVENTS':
      if (userIdentity.value?.orgId) {
        result = await getAuditRoleList(params);
        roleList.value = result.rows || [];
      }
      break;
    case 'ACCORDING_POSITION_TYPES_OF_EVENTS':
      if (userIdentity.value?.orgId) {
        result = await getSysPostList(params);
        postList.value = result.data || [];
      }
      break;
    case 'ACCORDING_DEPARTMENT_TYPES_OF_EVENTS':
      if (userIdentity.value?.orgId) {
        result = await getDeptList(params);
        departList.value = result.data || [];
      }
      break;
    default:
      break;
  }
};

const handleClick = () => {
  selectPeopleRef.value?.open(form.value?.nodeUserList ?? []);
};

// 选择人员
const changeNick = (val) => {
  setLaunchConfig({
    value: {
      ...launchConfig.value.value,
      nodeUserList: val || [],
      eventType: form.value.eventType,
      eventId: val?.length ? JSON.stringify(val) : '',
    },
    flag: false,
    id: launchConfig.value.id,
  });
  formRef.value?.validate('eventId');
};
// 选择角色
const changeRole = (val) => {
  const arr = roleList.value.filter((item) => {
    if (item.id && val.includes(item.id)) return item;
  });
  setLaunchConfig({
    value: {
      ...launchConfig.value.value,
      nodeUserList: arr || [],
      eventType: form.value.eventType,
      eventId: val.length ? val.join(',') : '',
    },
    flag: false,
    id: launchConfig.value.id,
  });
};
// 选择岗位
const changePost = (val) => {
  const arr = postList.value.filter((item) => {
    if (item.id && val.includes(item.id)) return item;
  });
  setLaunchConfig({
    value: {
      ...launchConfig.value.value,
      nodeUserList: arr || [],
      eventType: form.value.eventType,
      eventId: val.length ? val.join(',') : '',
    },
    flag: false,
    id: launchConfig.value.id,
  });
};
// 选择部门
const changeDepart = (val) => {
  const arr = departList.value.filter((item) => {
    if (item.id && val.includes(item.id)) return item;
  });
  setLaunchConfig({
    value: {
      ...launchConfig.value.value,
      nodeUserList: arr || [],
      eventType: form.value.eventType,
      eventId: val.length ? val.join(',') : '',
    },
    flag: false,
    id: launchConfig.value.id,
  });
};

// 发起人弹窗关闭事件
const surePromoter = () => {
  const config = {
    ...launchConfig.value.value,
    eventId: launchConfig.value.value?.eventId ?? '',
  };
  setLaunchConfig({
    value: { ...config, error: !($func.setPromoterStr(config) !== '请选择发起人') },
    flag: true,
    id: launchConfig.value.id,
  });
  setOpenModelType(null);
};
</script>
<style lang="scss" scoped>
.set_promoter {
  .promoter_content {
    padding: 0 20px;

    .el-button {
      margin-bottom: 20px;
    }

    p {
      padding: 18px 0;
      font-size: 14px;
      line-height: 20px;
      color: #000000;
    }
  }
}

.text_box {
  font-size: 15px;
}

.content_box {
  background-color: #f9f9f9;
  padding: 10px 20px;
  margin: 10px 2px;
}
</style>

<style scoped>
.el-card__header {
  margin-bottom: 0px !important;
}

.el-radio__label {
  display: flex;
  align-items: center;
}

.el-checkbox {
  width: 200px;
  background: #fff;
  margin: 10px;
  padding: 10px;
}
</style>
