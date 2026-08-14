<template>
  <div class="special-work-config" v-loading="loading">
    <!-- 活动类型配置 -->
    <div class="gap-2 flex-col flex wraper">
      <div class="flex items-center">
        <TitleCom
          :showDropdown="sectionInfo.isOwnSection && (permissions || []).includes('system:specialConfig:action')"
          :menu-list="[{ name: '新增', fn: openActiveDialog }]"
          title="活动类型配置" />
        <div class="description font-size-3">支持自定义活动类型；</div>
      </div>

      <div class="flex gap-2 flex-wrap">
        <div class="block" v-for="item in activeList" :key="item.id">
          <div class="flex items-center justify-between">
            <div class="font-600 font-size-3.5">{{ item.activityName }}</div>
            <el-switch
              v-permission="'system:specialConfig:action'"
              :disabled="!sectionInfo?.isOwnSection"
              v-model="item.status"
              active-value="1"
              inactive-value="0"
              @click="updateActive(item)" />
          </div>
          <div class="flex flex-col position-relative">
            <el-checkbox
              :label="list.activityName"
              v-model="list.checked"
              :disabled="!sectionInfo?.isOwnSection || !permissions.includes('system:specialConfig:action')"
              @change="activeCheckbox(listIndex, item, $event)"
              v-for="(list, listIndex) in sortArr(item?.children || [])"
              :key="list.id" />
            <div class="position-absolute right-.5 bottom-1">
              <el-space :size="size" :spacer="spacer">
                <el-button
                  v-permission="'system:specialConfig:action'"
                  v-show="sectionInfo?.isOwnSection"
                  link
                  type="primary"
                  size="small"
                  @click="openActiveDialog(item)"
                  >编辑</el-button
                >
                <!-- <span
                  class="center-line bg-[#c5c7cc]"
                  v-show="sectionInfo?.isOwnSection"
                  link
                  type="primary"
                  v-permission="'system:specialConfig:action'"></span> -->
                <el-popconfirm class="box-item" title="确定删除吗？" placement="top" @confirm="delActive(item)">
                  <template #reference>
                    <el-button v-permission="'system:specialConfig:del'" v-show="sectionInfo?.isOwnSection" type="danger" size="small" link
                      >删除</el-button
                    >
                  </template>
                </el-popconfirm>
              </el-space>
            </div>
          </div>
        </div>
      </div>
    </div>
    <!-- 统计字段配置 -->
    <!-- <div class="gap-2 flex-col flex wraper">
      <TitleCom :showDropdown="sectionInfo.isOwnSection" title="自动化统计字段配置" :menu-list="[{ name: '新增', fn: openConfigDialog }]" />
    <div class="gap-2 flex-col flex wraper">
      <TitleCom
        :showDropdown="sectionInfo.isOwnSection && (permissions || []).includes('system:specialConfig:action')"
        title="自动化统计字段配置"
        :menu-list="[{ name: '新增', fn: openConfigDialog }]" />
      <div class="flex gap-2 flex-wrap">
        <div class="block" v-for="item in statList" :key="item.id">
          <div class="flex items-center justify-between">
            <div class="font-600 font-size-3.5">{{ item.activityConfigName }}</div>
            <el-switch
              :disabled="!sectionInfo?.isOwnSection || !(permissions || []).includes('system:specialConfig:action')"
              v-model="item.status"
              active-value="1"
              inactive-value="0"
              @click="updateStat({ id: item.id, status: item.status })" />
          </div>
          <div class="flex flex-col">
            <div class="max-h-28.5 overflow-auto">
              <div class="flex justify-between" v-for="(listItem, listIndex) in item.children" :key="listItem.id">
                <el-checkbox
                  :disabled="!sectionInfo?.isOwnSection || !(permissions || []).includes('system:specialConfig:action')"
                  :label="listItem.statName"
                  :checked="Boolean(Number(listItem.status))"
                  @change="statCheckbox(listIndex, item, $event)" />
                <div class="flex items-center">
                  <el-button v-if="sectionInfo?.isOwnSection" link type="primary" size="small" @click="openFieldDialog(listItem)">编辑</el-button>
                  <span class="center-line bg-[#c5c7cc]"></span>
                  <el-button
                    v-show="sectionInfo?.isOwnSection"
                    link
                    type="primary"
                    v-permission="'system:specialConfig:action'"
                    size="small"
                    @click="openFieldDialog(listItem)"
                    >编辑</el-button
                  >
                  <span
                    class="center-line bg-[#c5c7cc]"
                    v-show="sectionInfo?.isOwnSection"
                    link
                    type="primary"
                    v-permission="'system:specialConfig:action'"></span>
                
                  <el-popconfirm class="box-item" title="确定删除吗？" placement="top" @confirm="delStat(listItem)">
                    <template #reference>
                      <el-button v-permission="'system:specialConfig:del'" type="danger" v-show="sectionInfo?.isOwnSection" size="small" link
                        >删除</el-button
                      >
                    </template>
                  </el-popconfirm>
                </div>
              </div>
            </div>
            <el-button
              type="primary"
              v-permission="'system:specialConfig:action'"
              v-show="sectionInfo?.isOwnSection"
              class="border-dashed mt-2.5"
              plain
              @click="openFieldDialog(item, 'add')"
              >新增字段</el-button
            >
          </div>
        </div>
      </div>
    </div> -->
    <!-- 活动维护配置已下线：方案、阶段、活动总结按钮改由后台权限码控制。 -->
    <!-- 活动类型 新增/编辑 -->
    <DialogCom
      style="width: 500px"
      :loading="model.loading"
      :title="model.modeId ? '编辑' : '新增'"
      v-model="model.activeDialog"
      @confirm="activeSubmit">
      <el-form-item>
        <el-input :maxlength="50" v-model="model.activeForm.activityName" placeholder="请输入活动名称" />
      </el-form-item>
    </DialogCom>

    <!-- 统计字段类型 新增 -->
    <DialogCom style="width: 500px" :loading="model.loading" title="新增" v-model="model.configDialog" @confirm="configSubmit">
      <el-form-item>
        <el-select v-model="model.configForm.activityConfigId" placeholder="请选择已配置活动">
          <el-option v-for="item in activeList" :key="item.id" :value="item.id" :label="item.activityName" />
        </el-select>
      </el-form-item>
    </DialogCom>

    <DialogCom
      style="width: 500px"
      :loading="model.loading"
      :title="model.modeId ? '编辑' : '新增'"
      v-model="model.fieldDialog"
      @confirm="fieldSubmit">
      <el-form ref="formRef" :model="model.fieldForm" :rules="rules" label-width="100px" label-position="top" @keyup.enter="fieldSubmit">
        <el-form-item label="字段名称" prop="statName">
          <div class="flex gap-2 w-full">
            <el-input v-model="model.fieldForm.statName" placeholder="请输入" class="w-9/12" />
            <el-select v-model="model.fieldForm.must" placeholder="请选择" class="w-3/12">
              <el-option :label="item.label" :value="item.value" v-for="item in mustOptions" :key="item.value"></el-option>
            </el-select>
          </div>
        </el-form-item>
        <el-form-item label="字段类型" prop="type">
          <el-select v-model="model.fieldForm.type" placeholder="请选择">
            <el-option :label="item.label" :value="item.value" v-for="item in fieldTypeOptions" :key="item.value"></el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="提示文字" prop="instruction">
          <el-input v-model="model.fieldForm.instruction" placeholder="请输入" />
        </el-form-item>
      </el-form>
    </DialogCom>
  </div>
</template>
<script setup>
import { onMounted, reactive, ref, inject, watch, h } from 'vue';
import DialogCom from './dialogCom.vue';
import TitleCom from './titleCom.vue';
// delStatConfig,
import {
  addActiveType,
  addStatConfig,
  delActiveType,
  updateActiveType,
  updateStatConfig,
  getActiveType,
  getStatConfig,
} from '@/data/productionCenter/specialWork/specialWorkApi';
// import selectUserByType from '@/components/biz/selectUserComponent/selectUserByType.vue';
// import SelectResponsible from '@/views/SystemByCenter/GridManger/components/configComponents/selectResponsible.vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { useSectionStore } from '@/store/sectionStore';
import { ElMessage } from 'element-plus';
// import { assign, omit, pick } from 'lodash';
import { omit } from 'lodash';
import { usePermissionStore } from '@/store/permissionStore';
// import { UserInfo } from '@/data/projectAudit/projectAudit';
const { permissions } = storeToRefs(usePermissionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value || {};
const { orgList } = storeToRefs(useSectionStore());
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const formRef = ref();
// 类型配置排序
const size = ref(1);
const spacer = h(ElDivider, { direction: 'vertical' });
function sortArr(arr) {
  arr.sort((a, b) => a.configSort - b.configSort);
  return arr;
}
const mustOptions = [
  { label: '必填', value: '1' },
  { label: '非必填', value: '0' },
];

const fieldTypeOptions = [
  { label: '单行', value: '0' },
  { label: '多行', value: '1' },
  { label: '日期', value: '2' },
];

const model = reactive({
  activeDialog: false,
  fieldDialog: false,
  configDialog: false,
  modeId: '',
  loading: false,
  activeForm: {
    activityName: '',
    orgId: orgId,
    projectId,
    init: false,
  },
  configForm: {
    activityConfigId: '',
    orgId: orgId,
    projectId,
  },
  fieldForm: {
    parentId: '',
    activityConfigId: '',
    orgId: '',
    projectId: '',
    // 字段名称
    statName: '',
    // 是否必填
    must: '1',
    // 字段类型
    type: '',
    // 提示文字
    instruction: '',
  },
});

const loading = ref(false);
const activeList = ref([]);
const statList = ref([]);

const rules = {
  statName: [{ required: true, message: '请输入字段名称', trigger: 'blur' }],
  type: [{ required: true, message: '请输入字段类型', trigger: 'blur' }],
};

const updateActive = (params) => {
  model.loading = true;
  updateActiveType(params)
    .then((res) => {
      model.loading = false;
      if (res.code == 200) {
        model.activeDialog = false;
        getActiveList();
        ElMessage.success('更新成功');
        return;
      }
      ElMessage.error('更新失败');
    })
    .finally(() => {
      model.loading = false;
    });
};
const activeCheckbox = (index, item, val) => {
  const childrenItem = item.children[index];
  childrenItem.status = val ? '1' : '0';
  updateActive({ parentId: childrenItem.parentId, id: childrenItem.id, status: childrenItem.status }, childrenItem);
  // 阶段小结开启，同步开启阶段配置
  if (childrenItem.activityCode == 'STAGE_SUMMARY' && val) {
    let obj = item.children.find((item) => item.activityCode == 'STAGE_CONFIG');
    if (obj && obj.status != 1) {
      updateActiveType({ parentId: obj.parentId, id: obj.id, status: '1' }).then(() => {
        getActiveList();
      });
    }
  }
};

const updateStat = (params) => {
  updateStatConfig(params).then((res) => {
    model.loading = false;
    if (res.code === 200) {
      model.configDialog = false;
      model.fieldDialog = false;
      ElMessage.success('更新成功');
      getStatList();
      return;
    }
    ElMessage.error('更新失败');
  });
};
// 统计字段选中
// const statCheckbox = (index, item, val) => {
//   item.children[index].status = val ? '1' : '0';
//   updateStat({ parentId: item.id, id: item.children[index].id, status: item.children[index].status });
// };

// 活动类型弹窗提交
const activeSubmit = () => {
  model.loading = true;
  if (model.modeId) {
    updateActive({
      activityName: model.activeForm.activityName,
      id: model.modeId,
    });
  } else {
    addActive();
  }
};

// 新增活动类型
const addActive = () => {
  const addParams = {
    ...model.activeForm,
    status: '1',
  };
  addActiveType(addParams)
    .then((res) => {
      model.loading = false;
      if (res.code === 200) {
        model.activeDialog = false;
        ElMessage.success('新增成功');
        getActiveList('add');
      }
    })
    .finally(() => {
      model.loading = false;
    });
};

// 统计字段弹窗新增提交
const configSubmit = () => {
  model.loading = true;
  addStat(model.configForm);
};

// 字段弹窗提交
const fieldSubmit = () => {
  formRef.value?.validate((res) => {
    if (res) {
      model.loading = true;
      if (model.modeId) {
        updateStat({ ...omit(model.fieldForm, ['activityConfigId']), id: model.modeId });
      } else {
        addStat(model.fieldForm);
      }
    }
  });
};

// const delStat = (item) => {
//   delStatConfig([item.id]).then((res) => {
//     if (res.code === 200) {
//       ElMessage.success('删除成功');
//       getStatList();
//       return;
//     }
//     ElMessage.error('删除失败');
//   });
// };

const getActiveList = () => {
  return new Promise(async (resolve, reject) => {
    const res = await getActiveType({ orgIds: orgList.value?.map((item) => item.id), projectId });
    if (res.code === 200) {
      if (Array.isArray(res.data)) {
        activeList.value = res.data.map((item) => {
          if (item.children && Array.isArray(item.children)) {
            let children = item.children.map((i) => {
              return { ...i, checked: Boolean(Number(i.status)) };
            });
            return { ...item, children };
          } else {
            return [];
          }
        });
      } else {
        activeList.value = [];
      }

      resolve();
      return;
    }
    reject();
  });
};

const getStatList = () => {
  return new Promise(async (resolve, reject) => {
    const res = await getStatConfig({ orgIds: orgList.value?.map((item) => item.id), projectId });
    if (res.code === 200) {
      statList.value = res.data;
      resolve();
      return;
    }
    reject();
  });
};

const addStat = (params) => {
  addStatConfig(params).then((res) => {
    model.loading = false;
    if (res.code === 200) {
      model.configDialog = false;
      model.fieldDialog = false;
      model.configForm.activityConfigId = '';
      ElMessage.success('新增成功');
      getStatList().then();
      return;
    }
    ElMessage.error('新增失败');
  });
};

const delActive = (item) => {
  if (item.status === '1') {
    ElMessage.error('开启状态下不支持删除');
    return;
  }
  delActiveType([item.id]).then((res) => {
    if (res.code == 200) {
      getActiveList();
      getStatList();
      ElMessage.success('删除成功');
      return;
    }
    ElMessage.error('删除失败');
  });
};

const openActiveDialog = (item) => {
  model.loading = false;
  model.modeId = item?.id ?? '';
  model.activeDialog = true;
  // 新增场景：清空表单
  if (!item) {
    model.activeForm = {
      activityName: '',
      orgId: orgId,
      projectId,
      init: false,
      // 新增时隐含status=1，无需显式绑定到表单
    };
  } else {
    // 编辑场景：回显原有值
    model.activeForm.activityName = item.activityName;
  }
};

// const openConfigDialog = () => {
//   model.loading = false;
//   // model.modeId = id;
//   model.configDialog = true;
// };

// const editField = (item: IStatConfigVo) => {

//   assign(model.fieldForm, pick(item, ['statName', 'type', 'instruction', 'must', 'parentId', 'id']))
// }

// const openFieldDialog = (item, type) => {
//   model.loading = false;
//   model.fieldDialog = true;
//   assign(model.fieldForm, pick(item, ['orgId', 'projectId', 'activityConfigId', 'statName', 'type', 'instruction', 'must', 'parentId']));
//   model.modeId = item.id; //

//   if (type === 'add') {
//     model.fieldForm.parentId = item.id;
//     model.fieldForm.must = '1';
//     model.modeId = '';
//   }
// };
function initPageData() {
  loading.value = true;
  Promise.all([getActiveList(), getStatList()])
    .then(() => {
      loading.value = false;
    })
    .finally(() => {
      console.log(activeList.value, 'sss');

      loading.value = false;
    });
}
watch(
  () => orgList.value,
  () => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    initPageData();
  },
  { deep: true }
);
onMounted(() => {
  initPageData();
});
</script>
<style lang="scss" scoped>
.special-work-config {
  height: 82vh;
  overflow: auto;

  .wraper {
    width: 100%;
    border-top: 1px solid #e6e6e6;
    padding-top: 20px;
    margin-top: 20px;

    &:first-child {
      margin-top: 0;
      border-top: 0;
    }

    .block {
      background-color: #f9f9f9;
      border-radius: 5px;
      padding: 10px;
      width: 345px;
    }
  }
}

.description {
  color: #9e9e9e;
  padding-left: 10px;
}
.userBox {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  .userCard {
    display: flex;
    gap: 10px;
    background-color: #f9f9f9;
    width: 24.3%;
    border-radius: 10px;
    padding: 12px;
    align-items: center;
    .action {
      display: flex;
    }
    .content {
      display: flex;
      gap: 10px;
      flex-direction: column;
      flex: 1;
    }
    &_top {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    &_bottom {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      .userItem {
        background-color: #ffffff;
        padding: 3px 15px;
        border-radius: 20px;
      }
    }
  }
}
</style>
