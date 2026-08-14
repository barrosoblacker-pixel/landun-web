<template>
  <div class="w-full h-full flex" v-loading="authorizationLoading">
    <div class="w-12% h-full border-r">
      <div class="p-3 text-[#000000]">身份类型</div>
      <div>
        <el-menu default-active="ADMIN" class="el-menu-vertical-demo">
          <el-menu-item :index="item.value" v-for="item in theBodyType.options" :key="item.value" @click="handleSelect(item)">
            {{ item.label }}
          </el-menu-item>
        </el-menu>
      </div>
    </div>
    <div class="w-12% h-full border-r" v-if="permissionObj.label == '系统管理'">
      <div class="p-3 text-[#000000] flex justify-between items-center">
        权限配置
        <!-- <el-icon color="#0F79F0" size="20" class="cursor-pointer" @click="openAuthorization()">
          <EpCirclePlusFilled />
        </el-icon> -->
      </div>
      <el-menu :default-active="permission[0]?.id" class="h-[90%] overflow-auto" @select="goRight">
        <el-menu-item :index="item.id" v-for="item in permission" :key="item.id" class="pr-2">
          <el-tooltip effect="dark" :content="item.name + isTopAdmin(item.code)" placement="top">
            <div class="flex h-[40px] w-[82%] items-center">
              <span v-show="item.used == '1'" class="mr-2 w-2 h-2 rounded bg-[#53DCB9]"></span>
              <span v-show="item.used == '0'" class="mr-2 w-2 h-2 rounded bg-[#F35A52]"></span>
              <div class="w-[100%] whitespace-nowrap overflow-hidden text-ellipsis">
                <span> {{ item.name }}</span>
                <span>{{ isTopAdmin(item.code) }}</span>
                <!-- <span v-if="item.allowChanged == '0'">（默认）</span> -->
              </div>
            </div>
          </el-tooltip>

          <el-popover placement="bottom" trigger="hover" popper-class="my-custom-popover" popper-style="width: 50px">
            <template #reference>
              <el-icon class="ml-0 w-10">
                <EpMoreFilled />
              </el-icon>
            </template>
            <div class="flex flex-col">
              <el-button link type="primary" class="mb-1" @click="editAuhorization(item)">编辑</el-button>
              <el-button
                link
                type="primary"
                class="mb-1"
                v-if="item.used == '1' && item.allowChanged !== '0'"
                @click="stopDeactivate(item as RoleListVO)"
                >停用</el-button
              >
              <el-button link type="primary" class="mb-1" v-if="item.used == '0'" @click="sinceDeactivate(item as RoleListVO)">启用</el-button>
              <el-button link type="danger" v-if="item.allowChanged !== '0'" @click="deleteAuhorization(item)">删除</el-button>
            </div>
          </el-popover>
        </el-menu-item>
      </el-menu>
    </div>
    <!-- 授权应用 -->
    <div class="w-76% h-full" v-if="permissionObj.label == '系统管理'">
      <div class="p-4">
        授权应用
        <el-select
          @change="goCopyPermission"
          clearable
          :disabled="!authVisibility"
          v-model="authorizationApplicationValue"
          placeholder="复制权限"
          style="width: 160px">
          <el-option v-for="item in permission" :key="item.id" :label="item.name + isTopAdmin(item.code)" :value="item.id || ''" />
        </el-select>
      </div>
      <div class="w-full h-[calc(100%-4rem)] flex border-t">
        <el-scrollbar height="100%" class="w-16% border-r">
          <el-menu :default-active="activeMenuId" class="el-menu-vertical-demo">
            <el-menu-item :index="item.menuId" v-for="item in applicationColumn" :key="item.menuId" @click="handleApp(item)">
              {{ item.menuName }}
            </el-menu-item>
          </el-menu>
        </el-scrollbar>
        <!-- <div class="w-16%  border-r"></div> -->
        <div class="w-84% h-full">
          <AuthorizationTree ref="AuthorizationTreeRef" @cancel="onCancel" @save="onSave" @edit="onEdit" :listApp="percussionist" />
        </div>
      </div>
    </div>
    <!-- 非系统管理 -->
    <div v-else class="w-88% h-full">
      <div class="p-4" v-if="permissionObj.label == '行业专家'">{{ permissionObj.label }}</div>
      <div class="p-4" v-else-if="permissionObj.label == '作业人员'">{{ permissionObj.label }}</div>
      <div class="p-4" v-else>{{ permissionObj.label }}单位</div>
      <div class="w-full h-[calc(100%-3.4rem)] flex border-t">
        <div class="h-full border-r w-[18%]">
          <div class="p-4">
            <div v-if="permissionObj.label == '行业专家'" class="flex items-center">
              <el-input
                class="!rounded-10 search-input flex-1"
                @change="getIndustryExpertListFun()"
                :prefix-icon="Search"
                v-model="searchType"
                placeholder="姓名/联系方式" />
            </div>
            <!-- 作业人员先复用本地过滤，后续再按接口条件细化 -->
            <div v-else-if="permissionObj.label == '作业人员'" class="flex items-center gap-2">
              <el-input
                class="!rounded-10 search-input flex-1"
                @change="queryWorkersFunc()"
                :prefix-icon="Search"
                v-model="searchType"
                placeholder="工种类型/名称" />
              <el-icon :size="18" class="cursor-pointer" @click="openWorkerDialog">
                <CirclePlusFilled color="#409eff" />
              </el-icon>
            </div>
            <el-input
              v-else
              class="!rounded-10 search-input"
              @change="getSupervisionListFun(permissionObj.value)"
              :prefix-icon="Search"
              v-model="searchType"
              placeholder="单位名称" />
          </div>
          <div v-if="permissionObj.label == '行业专家'" class="h-[calc(100%-4rem)] overflow-auto">
            <el-menu :default-active="industryExpertList[0]?.identityId" class="h-full">
              <el-menu-item :index="item.identityId" v-for="item in industryExpertList" :key="item.identityId" @click="goRight(item)">
                <el-tooltip effect="dark" :content="item.fullName" placement="top">
                  <div class="flex h-[40px] w-[86%] items-center min-w-[90%]">
                    <span v-show="item.stopped == false" class="mr-2 w-2 h-2 rounded bg-[#53DCB9]"></span>
                    <span v-show="item.stopped == true" class="mr-2 w-2 h-2 rounded bg-[#F35A52]"></span>
                    <div class="w-[100%] whitespace-nowrap overflow-hidden text-ellipsis">
                      <span>{{ item.fullName }}</span>
                      <span v-if="item.phoneNumber">({{ item.phoneNumber }})</span>
                    </div>
                  </div>
                </el-tooltip>
                <el-popover placement="bottom" trigger="hover" popper-class="my-custom-popover" popper-style="width: 50px">
                  <template #reference>
                    <el-icon class="ml-0 w-10">
                      <EpMoreFilled />
                    </el-icon>
                  </template>
                  <div class="flex flex-col">
                    <el-button link type="primary" class="mb-1" v-if="item.stopped == false" @click="stopDeactivate(item)">停用</el-button>
                    <el-button link type="primary" class="mb-1" v-if="item.stopped == true" @click="sinceDeactivate(item)">启用</el-button>
                  </div>
                </el-popover>
              </el-menu-item>
            </el-menu>
          </div>
          <!-- 作业人员先按列表展示，和行业专家保持同级结构 -->
          <div v-if="permissionObj.label == '作业人员'" class="h-[calc(100%-4rem)] overflow-auto">
            <el-menu :default-active="workerList[0]?.id" class="h-full">
              <el-menu-item :index="item.id" v-for="item in workerList" :key="item.id" @click="goRight(item)">
                <el-tooltip effect="dark" :content="`${item.parentName}/ ${item.managementTypeName}`" placement="top">
                  <div class="flex h-[40px] w-[86%] items-center min-w-[90%]">
                    <span v-show="item.used == '1'" class="mr-2 w-2 h-2 rounded bg-[#53DCB9]"></span>
                    <span v-show="item.used == '0'" class="mr-2 w-2 h-2 rounded bg-[#F35A52]"></span>
                    <div class="w-[100%] whitespace-nowrap overflow-hidden text-ellipsis">
                      <span>{{ item.parentName }}/ {{ item.managementTypeName }}</span>
                    </div>
                  </div>
                </el-tooltip>
                <!-- 作业人员先补操作壳子，后续再接具体接口 -->
                <el-popover placement="bottom" trigger="hover" popper-class="my-custom-popover" popper-style="width: 50px">
                  <template #reference>
                    <el-icon class="ml-0 w-10">
                      <EpMoreFilled />
                    </el-icon>
                  </template>
                  <div class="flex flex-col">
                    <el-button link type="primary" class="mb-1" v-if="item.used == '1'" @click="stopWorker(item)">停用</el-button>
                    <el-button link type="primary" class="mb-1" v-if="item.used == '0'" @click="sinceWorker(item)">启用</el-button>
                    <el-button link type="danger" @click="deleteWorker(item)">删除</el-button>
                  </div>
                </el-popover>
              </el-menu-item>
            </el-menu>
          </div>

          <div v-if="!projectManagement && !['INDUSTRY_EXPERT', 'WORKER'].includes(permissionObj.value)" class="h-[calc(100%-4rem)] overflow-auto">
            <el-menu :default-active="permissionObj.value != 'PROJECT_MANAGER' ? supervisionColumn[0]?.identityId : ''" class="h-full">
              <el-menu-item :index="item.identityId" v-for="item in supervisionColumn" :key="item.identityId" @click="goRight(item)">
                <el-tooltip effect="dark" :content="item.name" placement="top">
                  <div class="flex h-[40px] w-[86%] items-center min-w-[90%]">
                    <span v-show="item.stopped == false" class="mr-2 w-2 h-2 rounded bg-[#53DCB9]"></span>
                    <span v-show="item.stopped == true" class="mr-2 w-2 h-2 rounded bg-[#F35A52]"></span>
                    <div class="w-[100%] whitespace-nowrap overflow-hidden text-ellipsis">
                      <span>{{ item.name }}</span>
                    </div>
                  </div>
                </el-tooltip>
                <el-popover
                  v-if="permissionObj.value != 'PROJECT_MANAGER'"
                  placement="bottom"
                  trigger="hover"
                  popper-class="my-custom-popover"
                  popper-style="width: 50px">
                  <template #reference>
                    <el-icon class="ml-0 w-10">
                      <EpMoreFilled />
                    </el-icon>
                  </template>
                  <div class="flex flex-col">
                    <el-button link type="primary" class="mb-1" v-if="item.stopped == false" @click="stopDeactivate(item)">停用</el-button>
                    <el-button link type="primary" class="mb-1" v-if="item.stopped == true" @click="sinceDeactivate(item)">启用</el-button>
                  </div>
                </el-popover>
              </el-menu-item>
            </el-menu>
          </div>

          <div v-if="projectManagement" class="h-[calc(100%-4rem)] p-2">
            <div class="flex cursor-pointer" @click="projectManagementFunc">
              <el-icon size="20" color="#3F97F8" class="mr-2">
                <workInfoBack />
              </el-icon>
              返回
            </div>
            <!-- getSupervisionListFun -->
            <div class="h-[calc(100%-1rem)] overflow-auto">
              <div v-for="item in projectManagementList" :key="item.id" class="pl-2 pr-2 justify-between">
                <div class="flex h-[40px] w-[82%] items-center">
                  <div class="w-[100%] whitespace-nowrap overflow-hidden text-ellipsis">
                    <span> {{ item.name }}</span>
                  </div>
                </div>
                <div
                  :class="{ 'is-active': itemchil.id == sitemchilId }"
                  class="pl-2 cursor-pointer flex justify-between w-[100%] items-center is-activeHover"
                  v-for="itemchil in item.children"
                  :key="itemchil.id"
                  @click="sitemchilFunc(itemchil)">
                  <el-tooltip effect="dark" :content="itemchil.code + '-' + itemchil.name" placement="top">
                    <div class="flex h-[40px] w-[82%] items-center min-w-[90%]">
                      <span v-show="itemchil.stopped == false" class="mr-2 w-2 h-2 rounded bg-[#53DCB9]"></span>
                      <span v-show="itemchil.stopped == true" class="mr-2 w-2 h-2 rounded bg-[#F35A52]"></span>
                      <div class="w-[100%] whitespace-nowrap overflow-hidden text-ellipsis">
                        <span> {{ itemchil.code }}-{{ itemchil.name }}</span>
                      </div>
                    </div>
                    <!-- <div class="w-[82%] h-[40px] leading-[40px] whitespace-nowrap overflow-hidden text-ellipsis">
                      {{ itemchil.name }}
                    </div> -->
                  </el-tooltip>
                  <el-popover
                    v-if="permissionObj.value == 'PROJECT_MANAGER'"
                    placement="bottom"
                    trigger="hover"
                    popper-class="my-custom-popover"
                    popper-style="width: 50px">
                    <template #reference>
                      <el-icon class="ml-0 w-10">
                        <EpMoreFilled />
                      </el-icon>
                    </template>
                    <div class="flex flex-col">
                      <el-button link type="primary" class="mb-1" v-if="itemchil.stopped == true" @click="sinceDeactivate(itemchil)"
                        >启用权限</el-button
                      >
                      <el-button link type="primary" class="mb-1" v-if="itemchil.stopped == false" @click="stopDeactivate(itemchil)"
                        >停用权限</el-button
                      >
                    </div>
                  </el-popover>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="w-full">
          <div class="p-4 border-r">
            授权应用
            <el-select
              :disabled="!authVisibility"
              clearable
              v-model="authorizationApplicationValue"
              placeholder="复制权限"
              style="width: 160px"
              @change="goCopyPermission">
              <el-option v-for="item in permission" :key="item.id" :label="item.name + isTopAdmin(item.code)" :value="item.id || ''" />
            </el-select>
          </div>
          <div class="w-full h-[calc(100%-4rem)] flex border-t">
            <div class="w-16% h-full border-r border-b overflow-auto">
              <el-menu :default-active="activeMenuId" class="el-menu-vertical-demo">
                <el-menu-item :index="item.menuId" v-for="item in applicationColumn" :key="item.menuId" @click="handleApp(item)">
                  {{ item.menuName }}
                </el-menu-item>
              </el-menu>
            </div>
            <div class="w-84% h-full">
              <AuthorizationTree ref="AuthorizationTreeRef" @cancel="onCancel" @save="onSave" @edit="onEdit" :listApp="percussionist" />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 作业人员新增弹框 -->
    <DefaultDialog v-model="workerDialogVisible" title="新增" width="420px" destroy-on-close :lock-scroll="false" :close-on-click-modal="false">
      <el-form ref="workerFormRef" :model="workerForm" label-position="top">
        <el-form-item label="作业类型" required>
          <el-select v-model="workerForm.workTypeId" placeholder="请选择" class="w-full" @change="handleWorkerTypeChange">
            <el-option v-for="item in workerTypeOptions" :key="item.id" :label="item.managementTypeName" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="作业工种" required>
          <el-select v-model="workerForm.workKindId" placeholder="请选择" class="w-full">
            <el-option v-for="item in workerKindOptions" :key="item.id" :label="item.managementTypeName" :value="item.id" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <div class="w-full flex justify-center gap-10 pt-6">
            <el-button @click="closeWorkerDialog">取消</el-button>
            <el-button type="primary" @click="confirmWorkerDialog">确定</el-button>
          </div>
        </el-form-item>
      </el-form>
    </DefaultDialog>
    <!-- add角色Editor -->
    <DefaultDialog
      class="w-120 h-60"
      v-model="shouldShowAuthorizatioDialog"
      title="新增角色"
      :lock-scroll="false"
      :close-on-click-modal="false"
      destroy-on-close>
      <el-form ref="formRefPermission" label-width="auto" :model="rolePermission">
        <el-form-item label="角色名称" prop="name" :rules="[{ required: true, message: '请输入' }]">
          <el-input class="!w-100" size="large" v-model="rolePermission.name" style="width: 240px" placeholder="请输入" />
        </el-form-item>
        <el-form-item>
          <div class="w-full flex justify-center gap-10 pt-10">
            <el-button @click="resetForm(formRefPermission)">取消</el-button>
            <el-button type="primary" :loading="authorizatiLoading" @click="submitForm(formRefPermission)">确认</el-button>
          </div>
        </el-form-item>
      </el-form>
    </DefaultDialog>
  </div>
</template>

<script setup lang="ts">
import { useLoading } from '@/composables/useLoading';
const { loading: authorizatiLoading, wrapLoading: updateAuthorizatiLoading } = useLoading();
// const { loading: trrLoading, wrapLoading: updateTrrLoading } = useLoading();
import { Search, CirclePlusFilled } from '@element-plus/icons-vue';
import { ref, onMounted, onUnmounted } from 'vue';
import { ElMessageBox, ElMessage, type FormInstance } from 'element-plus';
import EpMoreFilled from '~icons/ep/more-filled';
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import AuthorizationTree from './components/AuthorizationTree.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import type { PermissionItem, PermissionRole } from './components/AuthorizationTypes';
import { projectQuery } from '@/data/userManage/BackendUserManagementPage';
import { getProjectTypeList, type ProjectTypeItem } from '@/data/management';
import { isTopAdmin } from '@/utils/utils';
import {
  type appListDto,
  type RoleListVO,
  type IndustryExpertDto,
  type WorkerDto,
  type AddWorkerTypeParams,
  theBodyType,
  getRoleList,
  addMenuTreeData,
  deleteRole,
  deactivate,
  updateRole,
  getAppList,
  getMenuTree,
  copyRole,
  menuUpdate,
  getSupervisionList,
  activate,
  getOrgSectionList,
  getSupervisionStopped,
  getOrgStopped,
  queryIndustryExperts,
  queryUserStopped,
  queryWorkers,
  addWorkerType,
  deleteWorkerType,
  deactivateWorkerType,
} from '@/data/Authorization/authorizationPage';
// 判断是否是顶级管理员
// const isTopAdmin = (code: string) => {
//   switch (code) {
//     case 'CONSTRUCTION_SECTION':
//       return '（顶级管理员）';
//     case 'CONSTRUCTION_SECTION_REGULAR_USER':
//       return '（普通用户）';
//     case 'SUPERVISOR_SECTION':
//       return '（顶级管理员）';
//     case 'SUPERVISOR_SECTION_REGULAR_USER':
//       return '（普通用户）';
//     case 'CONSTRUCTION_COMPANY_SECTION':
//       return '（顶级管理员）';
//     case 'CONSTRUCTION_COMPANY_SECTION_REGULAR_USER':
//       return '（普通用户）';
//     default:
//       return '';
//   }
// };

const authorizationLoading = ref(false);
const AuthorizationTreeRef = ref<InstanceType<typeof AuthorizationTree> | null>(null);
const permission = ref<RoleListVO[]>([]);
const supervisionColumn = ref<PermissionItem[]>([]);
// 项目管理数据
const sitemchilId = ref(''); // 选中的项目id
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const projectManagementList = ref<any[]>([]);
// 选中的权限id也就是角色id
const roleIdValue = ref<string>('');
const selectedItemIds = ref<string>('');
const projectManagementId = ref<string>(''); //项目管理的ID
// 作业人员新增弹框
const workerDialogVisible = ref(false);
const workerFormRef = ref<FormInstance>();
const workerForm = ref({
  workTypeId: '',
  workKindId: '',
});
const workerTypeOptions = ref<ProjectTypeItem[]>([]);
const workerKindOptions = ref<ProjectTypeItem[]>([]);
// 打开作业人员新增弹框
const openWorkerDialog = async () => {
  workerDialogVisible.value = true;
  workerForm.value.workTypeId = '';
  workerForm.value.workKindId = '';
  workerKindOptions.value = [];
  // 作业类型先拉父级数据
  const res = await getProjectTypeList({
    managementDifferentiation: 'TYPEOF_HOMEWORK_OCCUPATION',
    parentId: '0',
  });
  workerTypeOptions.value = res.data || [];
};
// 作业类型变化后拉取对应作业工种
const handleWorkerTypeChange = async (parentId: string) => {
  workerForm.value.workKindId = '';
  workerKindOptions.value = [];
  if (!parentId) return;
  const res = await getProjectTypeList({
    managementDifferentiation: 'TYPEOF_HOMEWORK_OCCUPATION',
    parentId,
    status: 1,
  });
  workerKindOptions.value = res.data || [];
};
// 关闭作业人员新增弹框
const closeWorkerDialog = () => {
  workerDialogVisible.value = false;
};
// 作业人员新增确认，后续再补提交逻辑
const confirmWorkerDialog = async () => {
  if (!workerForm.value.workTypeId) {
    ElMessage.warning('请选择作业类型');
    return;
  }
  if (!workerForm.value.workKindId) {
    ElMessage.warning('请选择作业工种');
    return;
  }
  const childItem = workerKindOptions.value.find((item) => item.id === workerForm.value.workKindId);
  const parameter: AddWorkerTypeParams = {
    name: childItem?.managementTypeName || '', // 以作业工种名称作为主名称
    isDefault: '0',
    identityType: 'WORKER',
    workTypes: [
      {
        id: workerForm.value.workKindId, // 主要子字段：作业工种的值
        parentId: workerForm.value.workTypeId, // 主要子字段：作业类型的父级ID
      },
    ],
  };
  const res = await addWorkerType(parameter);
  ElMessage.success(res.msg || '新增成功');
  closeWorkerDialog();
  await queryWorkersFunc();
};
// 作业人员停用
const stopWorker = (item: WorkerDto) => {
  ElMessageBox.confirm('确定要停用这条数据吗?', '提示', { type: 'warning' }).then(async () => {
    const res = await deactivateWorkerType({ relationId: item.id, type: '0' });
    ElMessage.success(res.msg || '停用成功');
    await queryWorkersFunc();
  });
};
// 作业人员启用
const sinceWorker = (item: WorkerDto) => {
  ElMessageBox.confirm('确定要启用这条数据吗?', '提示', { type: 'warning' }).then(async () => {
    const res = await deactivateWorkerType({ relationId: item.id, type: '1' });
    ElMessage.success(res.msg || '启用成功');
    await queryWorkersFunc();
  });
};
// 作业人员删除
const deleteWorker = async (item: WorkerDto) => {
  const relationId = item.id;
  ElMessageBox.confirm('确定要删除这条数据吗?', '提示', { type: 'warning' }).then(async () => {
    const res = await deleteWorkerType({ relationId });
    ElMessage.success(res.msg || '删除成功');
    await queryWorkersFunc();
  });
};
const goRight = async (item: string | PermissionItem) => {
  if (permissionObj.value.value == 'ADMIN') {
    roleIdValue.value = item as string;
    handleApp(handleAppObj.value ?? { menuId: '', menuName: '' });
  } else {
    // roleIdValue.value = (item as PermissionItem).roleId ?? '';
    // selectedItemIds.value = (item as PermissionItem).id ?? '';
    // 项目管理
    if (permissionObj.value.value == 'PROJECT_MANAGER') {
      searchType.value = '';
      projectManagement.value = true;
      projectManagementId.value = (item as PermissionItem).id ?? '';
      AuthorizationTreeRef.value?.emptyListFunc(false);
      getOrgSectionListFunc();
    } else {
      if (permissionObj.value.value == 'INDUSTRY_EXPERT') {
        identityId.value = (item as PermissionItem).identityId ?? '';
        handleApp(handleAppObj.value ?? { menuId: '', menuName: '' });
      } else if (permissionObj.value.value == 'WORKER') {
        // 作业人员先按角色维度处理菜单权限
        roleIdValue.value = (item as WorkerDto).id ?? '';
        handleApp(handleAppObj.value ?? { menuId: '', menuName: '' });
      } else {
        selectedItemIds.value = (item as PermissionItem).id ?? '';
        handleApp(handleAppObj.value ?? { menuId: '', menuName: '' });
        // roleIdValue.value = (item as PermissionItem).roleId ?? '';
      }
    }
  }
  // handleApp(handleAppObj.value ?? { menuId: '', menuName: '' });
};
// 查询项目信息
const projectQueryFunc = async () => {
  supervisionColumn.value = [];
  const res = await projectQuery({ name: searchType.value });
  if (permissionObj.value.value == 'PROJECT_MANAGER') {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    supervisionColumn.value = (res as any).data || [];

    AuthorizationTreeRef.value?.emptyListFunc(true);
    // AuthorizationTreeRef.value?.handleCancel();
  }
};
//  根据项目查询项目构成，建设 监理 施工
const getOrgSectionListFunc = () => {
  projectManagementList.value = [];
  getOrgSectionList({
    description: '1', //已审核通过 0否 1是
    projectId: projectManagementId.value, //此时这个是项目的ID了不是监管的ID了
    name: searchType.value,
  }).then((res) => {
    projectManagementList.value = res.data || [];
    if (projectManagementList.value?.length > 0) {
      sitemchilId.value = projectManagementList.value[0].children[0].id;
      roleIdValue.value = projectManagementList.value[0].children[0].roleId;
    } else {
      AuthorizationTreeRef.value?.emptyListFunc(true);
    }
    if (projectManagementList.value.length > 0) {
      getAppListFun();
    }
    // handleApp(handleAppObj.value ?? { menuId: '', menuName: '' });
  });
};
// 项目的点击事件
const sitemchilFunc = (item: PermissionItem) => {
  sitemchilId.value = item.id ?? ' ';
  roleIdValue.value = item.roleId ?? '';
  handleApp(handleAppObj.value ?? { menuId: '', menuName: '' });
};
// 权限配置
const permissionObj = ref({
  label: '系统管理',
  value: 'ADMIN',
});
// 打开权限配置弹框
const formRefPermission = ref<FormInstance>();
const rolePermission = ref<PermissionRole>({
  name: '',
  orgId: '',
  isDefault: '1',
  projectId: '',
  id: '',
});
const shouldShowAuthorizatioDialog = ref(false);
// const openAuthorization = () => {
//   shouldShowAuthorizatioDialog.value = true;
// };
// 编辑角色
const editAuhorization = (item: RoleListVO) => {
  rolePermission.value.name = item.name;
  rolePermission.value.id = item.id;
  shouldShowAuthorizatioDialog.value = true;
};
// 提交表单
const submitForm = async (formRefPermission: FormInstance | undefined) => {
  if (!formRefPermission) return;
  formRefPermission.validate(async (valid) => {
    if (valid) {
      if (rolePermission.value.id) {
        updateAuthorizatiLoading(async () => {
          const res = await updateRole(rolePermission.value);
          ElMessage.success(res.msg);
          resetForm(formRefPermission);
          getRoleListFun();
        });
      } else {
        updateAuthorizatiLoading(async () => {
          const res = await addMenuTreeData(rolePermission.value);
          ElMessage.success(res.msg);
          resetForm(formRefPermission);
          getRoleListFun();
        });
      }
    } else {
      console.log('error submit!');
    }
  });
};
// 重置表单
const resetForm = (formRefPermission: FormInstance | undefined) => {
  if (!formRefPermission) return;
  formRefPermission.resetFields();
  shouldShowAuthorizatioDialog.value = false;
};
// 删除角色
const deleteAuhorization = async (item: RoleListVO) => {
  ElMessageBox.confirm('确定要删除这条数据吗?', '提示', { type: 'warning' }).then(async () => {
    await deleteRole(item.id).then(() => {
      ElMessage.success('删除成功');
      getRoleListFun();
    });
  });
};
// 停用角色
const stopDeactivate = async (item: PermissionItem) => {
  ElMessageBox.confirm('确定要停用这条数据吗?', '提示', { type: 'warning' }).then(async () => {
    if (permissionObj.value.value == 'ADMIN') {
      // 系统管理
      await deactivate(item.id ?? '').then((res) => {
        ElMessage.success(res.msg);
        getRoleListFun();
      });
    } else if (permissionObj.value.value == 'PROJECT_MANAGER') {
      // 项目管理
      await getOrgStopped({ orgId: item.id, type: permissionObj.value.value, stopped: true }).then(() => {
        ElMessage.success('停用成功');
        getOrgSectionListFunc();
      });
    } else {
      if (permissionObj.value.value == 'INDUSTRY_EXPERT') {
        // 行业专家
        await queryUserStopped({
          identityId: item.identityId, //行业专家id
          type: permissionObj.value.value,
          stopped: true,
        }).then(() => {
          ElMessage.success('停用成功');
          queryIndustryExpertsFunc();
        });
      } else {
        // 监管
        getSupervisionStopped({
          supervisionId: item.id, //监管单位id
          type: permissionObj.value.value,
          stopped: true,
        }).then(() => {
          ElMessage.success('停用成功');
          // getRoleListFun();
          getSupervisionListFun(permissionObj.value.value);
        });
      }
    }
  });
};
// 启用角色
const sinceDeactivate = async (item: PermissionItem) => {
  ElMessageBox.confirm('确定要启用这条数据吗?', '提示', { type: 'warning' }).then(async () => {
    if (permissionObj.value.value == 'ADMIN') {
      await activate(item.id ?? '').then(() => {
        ElMessage.success('启用成功');
        getRoleListFun();
      });
    } else if (permissionObj.value.value == 'PROJECT_MANAGER') {
      // 项目管理
      await getOrgStopped({ orgId: item.id, type: permissionObj.value.value, stopped: false }).then((res) => {
        ElMessage.success(res.msg);
        // getRoleListFun();
        getOrgSectionListFunc();
      });
    } else {
      if (permissionObj.value.value == 'INDUSTRY_EXPERT') {
        // 行业专家
        await queryUserStopped({
          identityId: item.identityId, //行业专家id
          type: permissionObj.value.value,
          stopped: false,
        }).then(() => {
          ElMessage.success('启用成功');
          queryIndustryExpertsFunc();
        });
      } else {
        // 监管
        getSupervisionStopped({
          supervisionId: item.id, //监管单位id
          type: permissionObj.value.value,
          stopped: false,
        }).then(() => {
          ElMessage.success('启用成功');
          // getRoleListFun();
          getSupervisionListFun(permissionObj.value.value);
        });
      }
    }
  });
};
// 授权应用
const authorizationApplicationValue = ref<string>('');

// 应用
const percussionist = ref([]);
// 应用列
const applicationColumnselect = ref<PermissionItem[]>([]);
const applicationColumn = ref<PermissionItem[]>([]);
const activeMenuId = ref<string>(''); // 选中的应用id
// 查询应用列表
const getAppListFun = async () => {
  const obj = ref<appListDto>({
    isManage: '1',
    identity: permissionObj.value.value,
    // roleId: 'b22d859f7908e27049dac7d8be6374d7', //是非系统管理管理时传入先默认写死
    // roleId: '', //是非系统管理管理时传入先默认写死
    roleId: roleIdValue.value, //是非系统管理管理时传入先默认写死 roleIdValue
  });
  const res = await getAppList(obj.value);
  applicationColumn.value = res.data || [];
  activeMenuId.value = applicationColumn.value[0]?.menuId || '';

  if (permissionObj.value.value == 'ADMIN') {
    applicationColumnselect.value = res.data || [];
  }
  handleApp(applicationColumn.value[0]);
};
// 选中应用
// const autoSaveTimer = ref<NodeJS.Timeout | null>(null);
const handleAppObj = ref<PermissionItem>();
const handleApp = async (item: PermissionItem) => {
  authorizationLoading.value = true;
  handleAppObj.value = item;
  let muObj: {
    appId?: string;
    isManage?: string;
    identity?: string;
    roleId?: string;
    supervisionId?: string;
    projectId?: string;
    orgId?: string;
    identityId?: string;
  } = {
    appId: item?.menuId,
    isManage: '1',
    // isManage: permissionObj.value.value != 'ADMIN' ? '0' : '1', //身份类型如果是系统管理就传入1，否则传入0,
    identity: permissionObj.value.value,
    roleId: roleIdValue.value, //都传入
    supervisionId: selectedItemIds.value, // 非系统管理传入多选, // 非系统管理传入多选
    projectId: permissionObj.value.value == 'PROJECT_MANAGER' ? projectManagementId.value : '', //项目id
    orgId: permissionObj.value.value == 'PROJECT_MANAGER' ? sitemchilId.value : '', //机构/标段id
  };
  // 监管类型  行业监管  企业监管 项目监管
  if (
    permissionObj.value.value == 'INDUSTRY_SUPERVISION' ||
    permissionObj.value.value == 'ENTERPRISE_SUPERVISION' ||
    permissionObj.value.value == 'PROJECT_SUPERVISION'
  ) {
    delete muObj.orgId;
  } else if (permissionObj.value.value != 'INDUSTRY_EXPERT') {
    delete muObj.supervisionId;
  }
  if (permissionObj.value.value == 'INDUSTRY_EXPERT') {
    muObj.identityId = identityId.value;
  }

  // 根据应用获取菜单权限
  try {
    const res = await getMenuTree(muObj);
    percussionist.value = res.data || [];
    // if (!type && muObj.roleId) {
    // 注释自动保存
    //   autoSaveTimer.value = setTimeout(() => {
    //     if ((AuthorizationTreeRef.value?.selectedValues ?? []).length > 0) {
    //       let paramsOn = AuthorizationTreeRef.value?.selectedValues || [];
    //       onSave(paramsOn, 'Automatic');
    //     }
    //   }, 1000);
    // }
  } finally {
    authorizationLoading.value = false;
  }
};
// 复制权限
const goCopyPermission = async (value: string) => {
  if (value) {
    let obj: {
      roleId: string;
      waitCopyRoleId: string;
      isManage: string;
      isDefault: string;
      supervisionId?: string;
      projectId?: string;
      orgId?: string;
      identityId?: string;
    } = {
      roleId: roleIdValue.value, //待复制的角色id
      waitCopyRoleId: value, //被复制角色id
      isManage: '1',
      isDefault: permissionObj.value.value != 'ADMIN' ? '0' : '1', //身份类型如果是系统管理就传入1，否则传入0
      supervisionId: selectedItemIds.value, // 非系统管理传入 是xxx监管的传入
      projectId: permissionObj.value.value == 'PROJECT_MANAGER' ? projectManagementId.value : '', //项目id
      orgId: permissionObj.value.value == 'PROJECT_MANAGER' ? sitemchilId.value : '', //机构/标段id
    };
    // 监管类型  行业监管  企业监管 项目监管
    if (
      permissionObj.value.value == 'INDUSTRY_SUPERVISION' ||
      permissionObj.value.value == 'ENTERPRISE_SUPERVISION' ||
      permissionObj.value.value == 'PROJECT_SUPERVISION'
    ) {
      delete obj.orgId;
    } else if (permissionObj.value.value != 'INDUSTRY_EXPERT') {
      delete obj.supervisionId;
    }
    if (permissionObj.value.value == 'INDUSTRY_EXPERT') {
      obj.identityId = identityId.value;
    }
    authorizationLoading.value = true;
    try {
      const res = await copyRole(obj);
      ElMessage.success(res.msg);
      authorizationApplicationValue.value = '';
      if (AuthorizationTreeRef.value != null) {
        AuthorizationTreeRef.value.handleCancel();
      }

      await handleApp(handleAppObj.value ?? { menuId: '', menuName: '' });
    } finally {
      authorizationLoading.value = false;
    }
  }
};
// 定义事件参数类型
type CancelParams = {
  authVisibility: boolean;
};

type EditParams = {
  authVisibility: boolean;
};
// 定义事件处理函数，接收子组件传递的参数 取消
const onCancel = (params: CancelParams) => {
  handleApp(handleAppObj.value ?? { menuId: '', menuName: '' });
  authVisibility.value = params.authVisibility;
  // 可以添加父组件的取消逻辑
};
const onSave = async (params: string[]) => {
  authorizationLoading.value = true;
  // Make paramsObj type explicit with orgId and supervisionId as optional
  const paramsObj: {
    roleId: string;
    appId: string | undefined;
    menuIds: string[];
    isManage: string;
    identity: string;
    isDefault: string;
    supervisionId?: string;
    projectId: string;
    orgId?: string;
    identityId?: string;
  } = {
    roleId: roleIdValue.value, //角色id
    appId: handleAppObj.value?.menuId, //应用id
    menuIds: params, //菜单ids
    isManage: '1',
    identity: permissionObj.value.value,
    isDefault: permissionObj.value.value != 'ADMIN' ? '0' : '1', //身份类型如果是系统管理就传入1，否则传入0
    supervisionId: selectedItemIds.value, // 非系统管理传入多选
    projectId: permissionObj.value.value == 'PROJECT_MANAGER' ? projectManagementId.value : '', //项目id
    orgId: permissionObj.value.value == 'PROJECT_MANAGER' ? sitemchilId.value : '', //机构/标段id
  };
  // 监管类型  行业监管  企业监管 项目监管
  if (
    permissionObj.value.value == 'INDUSTRY_SUPERVISION' ||
    permissionObj.value.value == 'ENTERPRISE_SUPERVISION' ||
    permissionObj.value.value == 'PROJECT_SUPERVISION'
  ) {
    delete paramsObj.orgId;
  } else if (permissionObj.value.value != 'INDUSTRY_EXPERT') {
    delete paramsObj.supervisionId;
  }
  if (permissionObj.value.value == 'INDUSTRY_EXPERT') {
    paramsObj.identityId = identityId.value;
  }
  try {
    const res = await menuUpdate(paramsObj);
    if (AuthorizationTreeRef.value != null) {
      // 修改子组件的禁用状态
      AuthorizationTreeRef.value.authVisibility = false;
    }
    authVisibility.value = false;
    // AuthorizationTreeRefIndex.value = 1;
    ElMessage.success(res.msg);
    await handleApp(handleAppObj.value ?? { menuId: '', menuName: '' });
    // authorizationLoading.value = false;
    // if (type != 'Automatic') {
    //   ElMessage.success(res.msg);
    //   handleApp(handleAppObj.value ?? { menuId: '', menuName: '' }, 'Automatic');
    // } else {
    //   authorizationLoading.value = false;
    // }
  } finally {
    authorizationLoading.value = false;
  }
  // updateTrrLoading(async () => {

  // });

  // 可以添加父组件的保存逻辑
};
const authVisibility = ref(false);
const onEdit = (params: EditParams) => {
  authVisibility.value = params.authVisibility;
  // 可以添加父组件的编辑逻辑
};

// 判断是不是项目管理，因为项目管理下面是单位
const projectManagement = ref(false);
// 非系统管理搜索框
const searchType = ref<string>('');
const handleSelect = async (item: { label: string; value: string }) => {
  projectManagement.value = false;
  permissionObj.value.label = item.label;
  permissionObj.value.value = item.value;
  authorizationApplicationValue.value = '';
  applicationColumn.value = []; //应用列
  percussionist.value = []; //应用权限列
  searchType.value = ''; //搜索内容
  if (item.value != 'ADMIN') {
    // 项目管理
    if (item.value == 'PROJECT_MANAGER') {
      await projectQueryFunc();
    } else {
      if (item.value == 'INDUSTRY_EXPERT') {
        // 行业专家
        supervisionColumn.value = [];
        roleIdValue.value = '';
        await queryIndustryExpertsFunc();
        // const res = await queryIndustryExperts();
        // industryExpertList.value = res.data || [];
        // copyIndustryExpertList.value = res.data || [];
        // console.log(res);
      } else if (item.value == 'WORKER') {
        // 作业人员
        supervisionColumn.value = [];
        industryExpertList.value = [];
        roleIdValue.value = '';
        selectedItemIds.value = '';
        identityId.value = '';
        const workerRows = await queryWorkersFunc();
        if (workerRows.length === 0) {
          // 作业人员没有数据时，后续应用列表和权限树都不再请求
          return;
        }
      } else {
        // 监管单位
        await getSupervisionListFun(item.value);
      }
    }
    // 项目监管
    // if (item.value == 'PROJECT_SUPERVISION') {
    //   supervisionColumn.value = [
    //     { id: '55555', roleId: '57b9d27fde8a06dca321a264b9db3121', name: '项目监管1没有对接写死得数据' },
    //     { id: '66666', roleId: '57b9d27fde8a06dca321a264b9db3121', name: '项目监管2有对接写死得数据' },
    //   ];
    // }
    if (supervisionColumn.value.length > 0) {
      roleIdValue.value = supervisionColumn.value?.[0]?.roleId ?? '';
      selectedItemIds.value = supervisionColumn.value?.[0].id ? supervisionColumn.value[0].id : '';
      identityId.value = '';
    } else if (industryExpertList.value.length > 0) {
      roleIdValue.value = industryExpertList.value?.[0]?.roleId ?? '';
      selectedItemIds.value = '';
      identityId.value = industryExpertList.value?.[0]?.identityId ?? '';
    } else if (workerList.value.length > 0) {
      roleIdValue.value = workerList.value?.[0]?.id ?? '';
      selectedItemIds.value = '';
      identityId.value = '';
    }
    if (supervisionColumn.value.length > 0 && item.value != 'ADMIN' && item.value != 'PROJECT_MANAGER') {
      getAppListFun();
      if (item.value != 'ADMIN' && item.value != 'PROJECT_MANAGER') {
        AuthorizationTreeRef.value?.emptyListFunc(false);
      }
    } else if (supervisionColumn.value.length == 0 && item.value != 'ADMIN' && item.value != 'INDUSTRY_EXPERT' && item.value != 'WORKER') {
      AuthorizationTreeRef.value?.emptyListFunc(true);
      AuthorizationTreeRef.value?.handleCancel();
      getAppListFun();
    } else if (supervisionColumn.value.length == 0 && item.value == 'INDUSTRY_EXPERT') {
      // 行业专家应用权限
      getAppListFun();
    } else if (supervisionColumn.value.length == 0 && item.value == 'WORKER') {
      // 作业人员应用权限
      getAppListFun();
      // 倒计时1秒后刷新
      // setTimeout(() => {
      //   AuthorizationTreeRef.value?.emptyListFunc(true);
      //   console.log(AuthorizationTreeRef.value);
      // }, 1000);
    }
  } else {
    selectedItemIds.value = '';
  }
  //  AuthorizationTreeRef.value?.emptyListFunc(false);用来判空没有数据禁用右边的编辑按钮
  if (item.value == 'ADMIN') {
    await getRoleListFun();
    AuthorizationTreeRef.value?.emptyListFunc(false);
    await getAppListFun();
  }
};
// 查询行业专家人员
const queryIndustryExpertsFunc = async () => {
  const res = await queryIndustryExperts();
  industryExpertList.value = res.data || [];
  copyIndustryExpertList.value = res.data || [];
  if (industryExpertList.value.length == 0) {
    AuthorizationTreeRef.value?.emptyListFunc(true);
  }
};
// 查询作业人员列表
const queryWorkersFunc = async () => {
  // 作业人员按名称/编码走接口搜索
  const res = await queryWorkers({ identityType: 'WORKER', name: searchType.value });
  workerList.value = res.data || [];
  if (workerList.value.length == 0) {
    AuthorizationTreeRef.value?.emptyListFunc(true);
  }
  return workerList.value;
};
// 行业专家搜索框
const getIndustryExpertListFun = () => {
  // 将搜索关键词转为小写，方便不区分大小写搜索
  const keyword = searchType.value.toLowerCase();
  if (!keyword) {
    industryExpertList.value = copyIndustryExpertList.value;
  } else {
    // 基于原始数据过滤，避免数据污染
    industryExpertList.value = copyIndustryExpertList.value.filter(
      (item) =>
        // 同时支持姓名和手机号搜索（根据需求调整）
        item.fullName.toLowerCase().includes(keyword) || (item.phoneNumber && item.phoneNumber.toString().includes(keyword))
    );
  }
};
// 行业专家列表
const industryExpertList = ref<IndustryExpertDto[]>([]);
const identityId = ref<string>('');
// 拷贝
const copyIndustryExpertList = ref<IndustryExpertDto[]>([]);
// 作业人员列表
const workerList = ref<WorkerDto[]>([]);
// 查询监管单位
const getSupervisionListFun = async (type: string) => {
  const obj = {
    type: type, //类型 1:行业监管 2:企业监管 3:项目监管（默认1）
    likeName: searchType.value, //搜索名称
    sortType: 'DESC',
  };
  // 项目管理
  if (permissionObj.value.value == 'PROJECT_MANAGER' && !projectManagement.value) {
    projectQueryFunc();
  } else {
    if (permissionObj.value.value == 'INDUSTRY_EXPERT') {
      const res = await queryIndustryExperts();
      industryExpertList.value = res.data || [];
      copyIndustryExpertList.value = res.data || [];
    } else {
      const res = await getSupervisionList(obj);
      supervisionColumn.value = res.data || [];
    }
  }
  if (permissionObj.value.value == 'PROJECT_MANAGER' && projectManagement.value) {
    getOrgSectionListFunc();
  }
  // // 行业监管
  // if (permissionObj.value.value == 'INDUSTRY_SUPERVISION') {
  //   supervisionColumn.value = res.data || [];
  // }
  // // 企业监管
  // if (permissionObj.value.value == 'ENTERPRISE_SUPERVISION') {
  //   supervisionColumn.value = res.data || [];
  // }
};

// 搜索方法
const projectManagementFunc = () => {
  projectManagement.value = false;
  getSupervisionListFun('');
};

const getRoleListFun = async () => {
  authorizationLoading.value = true;
  // 调用获取角色列表的函数
  let obj = {
    projectId: '', //项目id
    orgId: '', //机构/标段id
    name: '', //名称
    isDefault: '1', //是否默认角色
  };
  try {
    const response = await getRoleList(obj);
    // allowChanged 0:不允许删除默认权限  1:允许删除
    permission.value = response.data;
    roleIdValue.value = permission.value[0].id;
  } finally {
    authorizationLoading.value = false;
  }
};

onMounted(async () => {
  await getRoleListFun();
  await handleSelect({ label: '系统管理', value: 'ADMIN' });
  // 这里可以执行一些初始化操作
});
onUnmounted(() => {
  // 清除定时器（若存在）
  // if (autoSaveTimer.value) {
  //   clearTimeout(autoSaveTimer.value);
  // }
});
</script>

<style scoped>
:deep(.el-menu-item) {
  height: 40px;

  /* 选中状态背景色 */
  /* &.is-active {
    background-color: var(--el-color-primary-light-9);
  } */
}
.is-active {
  color: var(--el-menu-active-color);
}
.is-activeHover:hover {
  background-color: var(--el-color-primary-light-9);
  /* color: var(--el-menu-active-color); */
}
:global(.my-custom-popover) {
  min-width: 70px !important;
}
.el-button + .el-button {
  margin-left: 0px;
}
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}
.el-menu {
  border-right: 0px;
}
</style>
