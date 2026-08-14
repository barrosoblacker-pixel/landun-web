<script setup>
import { useForm } from '@/composables/useForm';
// import { whenBidLoaded } from '@/utils/bid';
import { assign, cloneDeep, isArray, values } from 'lodash';
import { useRequest } from 'vue-request';
import PersonnelSelection from '@/components/biz/PersonnelSelection/PersonnelSelection.vue';
// import selectUserByIdentity from '@/components/biz/selectUserComponent/selectUserByIdentity.vue';
import { watchTriggerable } from '@vueuse/core';
import { getAuditConfigDetail, getCategoryTypeConfigRemoveList } from '@/data/hazardReport/hazard_reportApi';
import { computed, ref } from 'vue';
import { useSectionStore } from '@/store/sectionStore';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
const props = defineProps({
  originId: String,
  categoryType: String,
  originType: String,
});

const { projectId, sectionId } = storeToRefs(useSectionStore());
// const orgIdList = computed(() => orgList.value.map((item) => item.id));
const labelMap = ['', '隐患', '投诉', '合理化建议'];

const {
  data: auditConfigDetailData,
  loading,
  runAsync: runAuditConfigDetail,
} = useRequest(getAuditConfigDetail, {
  manual: true,
});

const originAuditConfigDetailData = computed(() => auditConfigDetailData.value?.data);

const {
  data: cateTypeData,
  loading: cateTypeLoading,
  runAsync: runCateTypeAsync,
} = useRequest(getCategoryTypeConfigRemoveList, {
  manual: true,
});

// whenBidLoaded(async () => {
if (props.originId) {
  // await
  runAuditConfigDetail(props.originId);
}
// await
runCateTypeAsync({
  projectId: projectId.value,
  orgId: sectionId.value,
  categoryType: props.categoryType,
  // categoryId: originAuditConfigDetailData.value?.categoryId ?? '',
  // typeId: originAuditConfigDetailData.value?.typeId ?? '',
  businessType: '2',
});

const cateOptions = computed(() =>
  cateTypeData.value?.data.map((item) => ({
    label: item.name,
    value: item.id?.toString(),
    disabled: item.selected === '1',
    children: item.pdTypeList?.map((it) => ({
      label: it.name,
      value: it.id?.toString(),
      disabled: Boolean(Number(it.selected)),
    })),
  }))
);

const typeOptions = computed(() => cateOptions.value?.find((item) => item.value === formValues.value.categoryId)?.children);

const auditWayOptions = [
  {
    label: '或签（多名审批人中，有一人通过或拒绝即可完成审批）',
    value: '2',
  },
  {
    label: '会签（多名审批人的审批结果一致为通过时，审批结果才视为通过）',
    value: '1',
  },
];

const selectUserByIdentityRef = ref();

const selectedResponsibleData = ref([]);

const initialAuditUser = {
  user: '',
};

const defaultAuditName = '隐患问题审核流程';

const initialValues = {
  name: defaultAuditName,
  categoryId: '',
  typeId: '',
  type: '',
  way: '',
  auditUsers: [cloneDeep(initialAuditUser)],
};

const { formValues, formRef, validate, resetForm } = useForm({
  initialValues,
});

const rules = {
  name: { required: true, message: '名称必填' },
  categoryId: { required: true, message: labelMap[Number(props.originType)] + '类别必选' },
  way: { required: true, message: '多人审批方式必选' },
  auditUsers: {
    required: true,
    type: 'array',
    defaultField: {
      type: 'object',
      fields: {
        user: {
          validator(_rule, value, callback) {
            try {
              if (Array.isArray(JSON.parse(value))) {
                callback(undefined);
              } else {
                callback('审核人员必选');
              }
            } catch (error) {
              console.log(error);
              callback('审核人员必选');
            }
          },
        },
      },
    },
  },
};
let userMap = new Map();
// 处理选人组件的确认事件
const handleResponsibleConfirm = (data) => {
  selectedResponsibleData.value = JSON.parse(JSON.stringify(data.rawData));
  userMap.set(currentIndex.value, selectedResponsibleData.value);
  // 提交用 数组字符串
  formValues.value.auditUsers[currentIndex.value].user = JSON.stringify(data.rawData.map((item) => ({ id: item.id, displayText: item.name })));
};
watchTriggerable(
  () => originAuditConfigDetailData.value,
  (value) => {
    if (value) {
      userMap.clear();
      resetForm();
      assign(formValues.value, {
        ...value,
        name: defaultAuditName,
        categoryId: value.categoryId?.toString(),
        typeId: value.typeId ? value.typeId?.split(',') : undefined,
        auditUsers: values(value.steps).map((item) => ({
          user: JSON.stringify(item.map((it) => ({ id: it.identityId, displayText: it.userName })).flat(1)),
        })),
      });
      //存储审批人员，用于回显
      for (const key in value?.steps) {
        let userData = value?.steps[key].map((i) => {
          let { identityId, userName, orgId, projectId, postName, orgName, auditConfigId } = i;
          return { id: identityId, name: userName, orgId, projectId, postName, orgName, auditConfigId };
        });
        userMap.set(key - 1, userData);
      }
    }
  }
);

const nums = ['一', '二', '三'];
const currentIndex = ref(0);

function addAuditLevel() {
  if (formValues.value.auditUsers.length < nums.length) {
    formValues.value.auditUsers.push(cloneDeep(initialAuditUser));
  }
}
const showSelectUser = (index) => {
  currentIndex.value = index;

  // 获取当前级别对应的审核人数据
  // const currentLevel = index + 1;
  // const currentStepUsers = originAuditConfigDetailData.value?.steps?.[currentLevel] || [];
  // if (originAuditConfigDetailData.value?.steps) {
  //   selectedResponsibleData.value = currentStepUsers.map((user) => ({
  //     id: user.identityId,
  //     name: user.userName,
  //     orgId: user.orgId,
  //     projectId: user.projectId,
  //     postName: user.postName,
  //     orgName: user.orgName,
  //     auditConfigId: user.auditConfigId,
  //   }));
  // }

  let users = userMap.get(currentIndex.value);
  selectUserByIdentityRef.value?.open(users);
};
const formatUser = (user) => {
  if (!user) return '';
  return JSON.parse(user)
    ?.map((it) => it.displayText)
    .join('、');
};
// // 自定义选人标段tab
// function createSectionDta(data) {
//   //1:隐患2：投诉3：合理化建议
//   if (props.originType == 1) {
//     //隐患问题：项目所有标段管理人员
//     return data;
//   } else {
//     //本标段人员
//     return data.filter((i) => i.orgId == userIdentity.value?.orgId);
//   }
// }
function handleSubmit(fn) {
  const auditUsers = formValues.value.auditUsers
    .map((item, index) => {
      const level = index + 1;
      return JSON.parse(item.user)?.map((it, index) => ({
        level,
        sort: index + 1,
        identityId: it.id,
      }));
    })
    .flat(Infinity);

  // 当 originType 为 '1'（隐患问题）时，默认 categoryId 为 '1'
  const categoryId = props.originType === '1' ? '1' : formValues.value.categoryId;

  const result = cloneDeep({
    ...formValues.value,
    name: defaultAuditName,
    type: props.categoryType,
    auditUsers,
    categoryId,
    // deptId: formValues.value?.deptId ?? departmentId,
    projectId: projectId.value,
    orgId: sectionId.value,
    ...(formValues.value.typeId
      ? {
          typeId: isArray(formValues.value.typeId) ? formValues.value.typeId.join(',') : formValues.value.typeId,
        }
      : {}),
  });
  fn(result);
}
function handleResetType() {
  formValues.value.typeId = '';
}
defineExpose({
  validate,
  handleSubmit,
});
</script>

<template>
  <div class="grid grid-cols-1">
    <el-scrollbar height="450">
      <el-form v-loading="loading || cateTypeLoading" ref="formRef" :model="formValues" :rules="rules">
        <div class="grid grid-cols-2 gap-2">
          <!-- <el-form-item class="col-span-2" label="名称" label-position="top" prop="name">
            <el-input v-model="formValues.name" />
          </el-form-item> -->
          <el-form-item v-if="props.originType != '1'" :label="labelMap[Number(props.originType)] + '类别'" label-position="top" prop="categoryId">
            <el-select v-model="formValues.categoryId" @change="handleResetType">
              <el-option
                v-for="{ label, value, disabled } in cateOptions"
                :value="value"
                :label="label"
                :disabled="disabled"
                :key="value"></el-option>
            </el-select>
          </el-form-item>
          <!-- <el-form-item v-if="props.originType != '1'" :label="labelMap[Number(props.originType)] + '类别'" label-position="top" prop="categoryId">
            <el-select v-model="formValues.categoryId" @change="handleResetType">
              <el-option
                v-for="{ label, value, disabled } in cateOptions"
                :value="value"
                :label="label"
                :disabled="disabled"
                :key="value"></el-option>
            </el-select>
          </el-form-item> -->
          <!-- v2.7 隐患问题审核不在支持隐患类型配置 -->
          <el-form-item v-if="props.originType != '1'" :label="labelMap[Number(props.originType)] + '类型'" label-position="top" prop="typeId">
            <el-select v-model="formValues.typeId" multiple>
              <el-option
                v-for="{ label, value, disabled } in typeOptions"
                :value="value"
                :label="label"
                :disabled="disabled"
                :key="value"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item class="col-span-2" label="多人审批方式" label-position="top" prop="way">
            <el-select v-model="formValues.way">
              <el-option v-for="{ label, value } in auditWayOptions" :value="value" :label="label" :key="value"></el-option>
            </el-select>
          </el-form-item>
          <el-form-item
            v-for="(item, index) in formValues.auditUsers"
            :key="index"
            class="col-span-2"
            :label="nums.at(index) + '级审核'"
            label-position="top"
            prop="auditUsers"
            :rules="{ required: true, type: 'array' }">
            <el-input
              :value="formatUser(item.user ?? '')"
              placeholder="请选择"
              readonly
              style="width: 100%"
              @click="showSelectUser(index)"></el-input>
          </el-form-item>
          <el-form-item class="col-span-2">
            <el-button type="primary" plain class="w-full" @click="addAuditLevel">+ 添加</el-button>
          </el-form-item>
          <!-- 选人组件 -->
          <PersonnelSelection
            :model="'main'"
            :showSearchGroup="false"
            ref="selectUserByIdentityRef"
            :projectId="userIdentity.projectId || ''"
            @confirm="handleResponsibleConfirm" />
          <!-- 26-04-23 15:33 陈小贞版本 -->
          <!-- <PersonnelSelection
            ref="selectUserByIdentityRef"
            :showSearchGroup="false"
            :customSection="true"
            :createSectionDta="createSectionDta"
            :projectId="userIdentity.projectId || ''"
            @confirm="handleResponsibleConfirm" /> -->
          <!-- 最早版本 -->
          <!-- <selectUserByIdentity
          ref="selectUserByIdentityRef"
          :jlUserBySg="true"
          :customSection="true"
          :orgIds="orgIdList"
          :projectId="userIdentity.projectId || ''"
          @confirm="handleResponsibleConfirm" /> -->
        </div>
      </el-form>
    </el-scrollbar>
  </div>
</template>
