<template>
  <el-drawer
    class=""
    header-class="permission-drawer-header"
    body-class="permission-drawer-body"
    v-model="permissionDrawerVisible"
    direction="rtl"
    size="86%"
    close-on-click-modal
    append-to-body
    destroy-on-close>
    <template #header>
      <div class="title cursor-pointer flex items-center" @click="dialogClosed">
        <el-icon>
          <Back />
        </el-icon>
        <span style="margin-left: 15px">返回</span>
      </div>
    </template>
    <div class="flex h-full" v-loading="CustomizeListLoading">
      <div class="bg-[#F5F5F5] w-[14%] h-full rounded-2 p-4">
        <div>
          <p class="text-3 text-[#909090] font-600">系统内置权限</p>
          <p class="pt-3 pb-3">{{ builtIna.name }}</p>
        </div>
        <p class="border-b"></p>
        <div class="h-[calc(100%-5.4rem)]">
          <div class="flex items-center pt-3 justify-between">
            <p class="text-3 text-[#909090] font-600">自定义权限</p>
            <el-icon color="#0F79F0" size="20" class="cursor-pointer" @click="openCustomize()">
              <EpCirclePlusFilled />
            </el-icon>
          </div>
          <el-empty v-if="customizeList.length == 0" description="暂无数据" />
          <el-menu v-else class="h-[100%] overflow-auto" @select="goRight">
            <el-menu-item :index="item.id" v-for="item in customizeList" :key="item.id" class="pr-2">
              <el-tooltip effect="dark" :content="item.name" placement="top">
                <div class="flex h-[40px] w-[82%] items-center">
                  <span v-show="item.used == '1'" class="mr-2 w-2 h-2 rounded bg-[#53DCB9]"></span>
                  <span v-show="item.used == '0'" class="mr-2 w-2 h-2 rounded bg-[#F35A52]"></span>
                  <div class="w-[100%] whitespace-nowrap overflow-hidden text-ellipsis">
                    <span> {{ item.name }}</span>
                    <span v-if="item.allowChanged == '0'">（默认）</span>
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
                  <el-button link type="primary" class="mb-1" @click="editCustomize(item)">编辑</el-button>
                  <el-button link type="primary" class="mb-1" v-show="item.used == '1'" @click="stopCustomize(item)">停用</el-button>
                  <el-button link type="primary" class="mb-1" v-show="item.used == '0'" @click="revCustomize(item)">启用</el-button>
                  <el-button link type="danger" @click="deleteCustomize(item)">删除</el-button>
                </div>
              </el-popover>
            </el-menu-item>
          </el-menu>
        </div>
      </div>
      <!-- 授权应用 -->
      <div class="w-100%">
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
          <!-- <div class="w-16% h-full border-r"></div> -->
          <div class="w-84% h-full" v-loading="trrLoading">
            <AuthorizationTree
              ref="AuthorizationTreeRef"
              :editOn="editOn"
              @cancel="onCancel"
              @save="onSave"
              @edit="onEdit"
              :listApp="percussionist" />
          </div>
        </div>
      </div>
    </div>
    <DefaultDialog :title="`${actionType === 'edit' ? '修改' : '新增'}`" v-model="dialogVisible" destroy-on-close append-to-bod width="520px">
      <div>
        <el-form ref="formCustomizeRef" label-position="top" label-width="auto" :model="formCustomize" style="max-width: 600px">
          <el-form-item label="名称" prop="name" :rules="[{ required: true, message: '请输入' }]">
            <el-input v-model="formCustomize.name" placeholder="请输入" />
          </el-form-item>
        </el-form>
      </div>
      <template #footer>
        <div class="w-full flex justify-center items-center gap-10">
          <el-button @click="resetCustomizeForm(formCustomizeRef)">取消</el-button>
          <el-button type="primary" @click="submitCustomizeForm(formCustomizeRef)" :loading="CustomizeLoading">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </el-drawer>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { Back } from '@element-plus/icons-vue';
import EpCirclePlusFilled from '~icons/ep/circle-plus-filled';
import {
  addMenuTreeData,
  getRoleList,
  updateRole,
  deactivate,
  deleteRole,
  activate,
  getAppList,
  getMenuTree,
  copyRole,
  menuUpdate,
} from '@/data/Authorization/authorizationPage';
import { useLoading } from '@/composables/useLoading';
import AuthorizationTree from './AuthorizationTree.vue';
import EpMoreFilled from '~icons/ep/more-filled';
import { isTopAdmin } from '@/utils/utils';
const { loading: CustomizeLoading, wrapLoading: updateCustomizeLoading } = useLoading();
const { loading: CustomizeListLoading, wrapLoading: updateCustomizeListLoading } = useLoading();
const { loading: trrLoading, wrapLoading: updateTrrLoading } = useLoading();
const penetrationProjectId = ref('');
const penetrationActiveSectionObject = ref({});
const props = defineProps({
  projectId: {
    type: String,
  },
  activeSectionObject: {
    type: Object,
  },
});

const AuthorizationTreeRef = ref(null);
const permissionDrawerVisible = ref(false);
// 内置权限
const builtIna = ref({});
// 自定义权限弹框
const formCustomizeRef = ref(null);
const formCustomize = ref({
  name: '',
  projectId: penetrationProjectId.value,
  orgId: penetrationActiveSectionObject.value.id,
  supervisionId: penetrationActiveSectionObject.value.id,
});
const actionType = ref('');
const dialogVisible = ref(false);

// 打开自定义权限弹框
const openCustomize = () => {
  formCustomize.value = {
    name: '',
    projectId: penetrationProjectId.value,
    orgId: penetrationActiveSectionObject.value.id,
    supervisionId: penetrationActiveSectionObject.value.id,
  };
  actionType.value = 'add';
  dialogVisible.value = true;
};
// 重置表单
const resetCustomizeForm = (formEl) => {
  if (!formEl) return;
  formEl.resetFields();
  formCustomize.value = {
    name: '',
  };
  dialogVisible.value = false;
};
// 提交表单
const submitCustomizeForm = (formEl) => {
  if (!formEl) return;
  formEl.validate(async (valid) => {
    if (valid) {
      // 监管类型  行业监管  企业监管 项目监管
      if (
        penetrationActiveSectionObject.value.type == 'INDUSTRY_SUPERVISION' ||
        penetrationActiveSectionObject.value.type == 'ENTERPRISE_SUPERVISION' ||
        penetrationActiveSectionObject.value.type == 'PROJECT_SUPERVISION' ||
        penetrationActiveSectionObject.value.type == 'ADMIN'
      ) {
        delete formCustomize.value.orgId;
      } else {
        delete formCustomize.value.supervisionId;
      }
      if (actionType.value === 'add') {
        try {
          // 正确 await updateCustomizeLoading 返回的 Promise
          const res = await updateCustomizeLoading(async () => {
            // 注意这里使用 async 箭头函数，并返回异步操作的结果
            return addMenuTreeData(formCustomize.value);
          });
          if (res.code == '200') {
            ElMessage.success('新增成功');
            resetCustomizeForm(formCustomizeRef.value);
            queryCustomizeList();
          }
        } catch (error) {
          ElMessage.error(error.message);
        }
      } else {
        updateCustomizeLoading(async () => {
          const res = await updateRole(formCustomize.value);
          if (res.code == '200') {
            ElMessage.success('修改成功');
            resetCustomizeForm(formCustomizeRef.value);
            queryCustomizeList();
          }
        });
      }
    }
  });
};
//查询复制的权限
const permission = ref([]);
// 角色列表
const customizeList = ref([]);
const permissionList = ref([]);
const queryCustomizeList = () => {
  let params = {
    identityType: penetrationActiveSectionObject.value.type,
    isDefault: '0',
    projectId: penetrationProjectId.value,
    supervisionId: penetrationActiveSectionObject.value.id,
    orgId: penetrationActiveSectionObject.value.id,
  };
  // 监管类型  行业监管  企业监管 项目监管
  if (
    penetrationActiveSectionObject.value.type == 'INDUSTRY_SUPERVISION' ||
    penetrationActiveSectionObject.value.type == 'ENTERPRISE_SUPERVISION' ||
    penetrationActiveSectionObject.value.type == 'PROJECT_SUPERVISION' ||
    penetrationActiveSectionObject.value.type == 'ADMIN'
  ) {
    delete params.orgId;
  } else {
    delete params.supervisionId;
  }
  return updateCustomizeListLoading(async () => {
    customizeList.value = [];
    await getRoleList(params).then((res) => {
      // permission.value = res.data;
      permissionList.value = res.data;
      res.data.forEach((item) => {
        // item.allowChanged == '0'是默认角色
        if (item.allowChanged == '0') {
          builtIna.value = item;
          roleIdValue.value = item.id; //内置权限默认选中
        } else {
          customizeList.value.push(item);
        }
      });
    });
  });
};

// 查询授权的角色
const activeMenuId = ref('');
const applicationColumn = ref([]);
const getAppListFun = async () => {
  const obj = ref({
    identity: penetrationActiveSectionObject.value.type,
    roleId: roleIdValue.value, //角色id
    orgId: penetrationActiveSectionObject.value.id,
  });
  const res = await getAppList(obj.value);
  applicationColumn.value = res.data || [];
  activeMenuId.value = applicationColumn.value[0]?.menuId || '';
  // 查询对应的应用权限
  handleApp(applicationColumn.value[0]);
};
// 编辑角色
const editCustomize = (item) => {
  actionType.value = 'edit';
  formCustomize.value.name = item.name;
  formCustomize.value.id = item.id;
  dialogVisible.value = true;
};
// 删除角色
const deleteCustomize = async (item) => {
  ElMessageBox.confirm('确定要删除这条数据吗?', '提示', { type: 'warning' }).then(async () => {
    await deleteRole(item.id).then(() => {
      ElMessage.success('删除成功');
      queryCustomizeList();
    });
  });
};
// 停用角色
const stopCustomize = async (item) => {
  ElMessageBox.confirm('确定要停用这条数据吗?', '提示', { type: 'warning' }).then(async () => {
    await deactivate(item.id).then(() => {
      ElMessage.success('停用成功');
      queryCustomizeList();
    });
  });
};
// 启用角色
const revCustomize = async (item) => {
  ElMessageBox.confirm('确定要启用这条数据吗?', '提示', { type: 'warning' }).then(async () => {
    await activate(item.id).then(() => {
      ElMessage.success('启用成功');
      queryCustomizeList();
    });
  });
};

// 应用权限勾选
const percussionist = ref([]);
//选中的角色id 默认是内置权限角色
const roleIdValue = ref('');
// 选中的应用
// const saveStatusTimer = ref(null);
const handleAppObj = ref({});
const handleApp = (item) => {
  handleAppObj.value = item;
  if (item.menuId) {
    let muObj = {
      appId: item.menuId,
      isManage: '0',
      identity: penetrationActiveSectionObject.value.type,
      roleId: roleIdValue.value, //角色id都传入
      supervisionId: penetrationActiveSectionObject.value.id,
      orgId: penetrationActiveSectionObject.value.id,
    };
    // 监管类型  行业监管  企业监管 项目监管
    if (
      penetrationActiveSectionObject.value.type == 'INDUSTRY_SUPERVISION' ||
      penetrationActiveSectionObject.value.type == 'ENTERPRISE_SUPERVISION' ||
      penetrationActiveSectionObject.value.type == 'PROJECT_SUPERVISION' ||
      penetrationActiveSectionObject.value.type == 'ADMIN'
    ) {
      delete muObj.orgId;
    } else {
      delete muObj.supervisionId;
    }
    updateTrrLoading(async () => {
      // 根据应用获取菜单权限
      await getMenuTree(muObj).then((res) => {
        percussionist.value = res.data || [];
        // if (!type) {
        //   if (roleIdValue.value != builtIna.value.id) {
        //     saveStatusTimer.value = setTimeout(() => {
        //       if ((AuthorizationTreeRef.value?.selectedValues ?? []).length > 0) {
        //         let paramsOn = AuthorizationTreeRef.value?.selectedValues || [];
        //         onSave(paramsOn, 'Automatic');
        //       }
        //     }, 1000);
        //   }
        // }
      });
    });
  }
};
// 是否禁用下拉选择框
const authVisibility = ref(false);
const authorizationApplicationValue = ref('');
const onCancel = (params) => {
  handleApp(handleAppObj.value ?? { menuId: '', menuName: '' });
  authVisibility.value = params.authVisibility;
  authorizationApplicationValue.value = '';
  // 可以添加父组件的取消逻辑
};
// 下拉选择的事件复制权限
const goCopyPermission = (value) => {
  if (value) {
    let obj = {
      roleId: roleIdValue.value, //待复制的角色id
      waitCopyRoleId: value, //被复制角色id
      isManage: '0',
      isDefault: '0',
      orgId: penetrationActiveSectionObject.value.id,
      projectId: penetrationProjectId.value,
      supervisionId: penetrationActiveSectionObject.value.id, //监管单位id
    };
    // 监管类型  行业监管  企业监管 项目监管
    if (
      penetrationActiveSectionObject.value.type == 'INDUSTRY_SUPERVISION' ||
      penetrationActiveSectionObject.value.type == 'ENTERPRISE_SUPERVISION' ||
      penetrationActiveSectionObject.value.type == 'PROJECT_SUPERVISION' ||
      penetrationActiveSectionObject.value.type == 'ADMIN'
    ) {
      delete obj.orgId;
    } else {
      delete obj.supervisionId;
    }
    // authorizationLoading.value = true;
    copyRole(obj).then((res) => {
      ElMessage.success(res.msg);
      // authorizationLoading.value = false;
      authorizationApplicationValue.value = '';
      if (AuthorizationTreeRef.value != null) {
        AuthorizationTreeRef.value.handleCancel();
      }

      handleApp(handleAppObj.value ?? { menuId: '', menuName: '' });
    });
  }
};
// 点击左侧权限角色
const editOn = ref(false);
const goRight = (value) => {
  roleIdValue.value = value;
  editOn.value = true;
  permission.value = permissionList.value.filter((item) => item.id != roleIdValue.value);
  handleApp(handleAppObj.value ?? { menuId: '', menuName: '' });
};
const onEdit = (params) => {
  authVisibility.value = params.authVisibility;

  // 可以添加父组件的编辑逻辑
};
// 保存事件
const onSave = (params) => {
  const paramsObj = {
    roleId: roleIdValue.value, //角色id
    appId: handleAppObj.value?.menuId, //应用id
    menuIds: params, //菜单ids
    isManage: '0',
    identity: '0',
    isDefault: '0',
    orgId: penetrationActiveSectionObject.value.id,
    projectId: penetrationProjectId.value,
    supervisionId: penetrationActiveSectionObject.value.id, //后端的orgid会变成监管单位id
  };
  // 监管类型  行业监管  企业监管 项目监管
  if (
    penetrationActiveSectionObject.value.type == 'INDUSTRY_SUPERVISION' ||
    penetrationActiveSectionObject.value.type == 'ENTERPRISE_SUPERVISION' ||
    penetrationActiveSectionObject.value.type == 'PROJECT_SUPERVISION' ||
    penetrationActiveSectionObject.value.type == 'ADMIN'
  ) {
    delete paramsObj.orgId;
  } else {
    delete paramsObj.supervisionId;
  }

  updateTrrLoading(async () => {
    await menuUpdate(paramsObj).then((res) => {
      if (AuthorizationTreeRef.value != null) {
        // 修改子组件的禁用状态
        AuthorizationTreeRef.value.authVisibility = false;
      }
      authVisibility.value = false;
      ElMessage.success(res.msg);
      // if (type != 'Automatic') {
      //   ElMessage.success(res.msg);
      //   handleApp(handleAppObj.value ?? { menuId: '', menuName: '' }, 'Automatic');
      // }
    });
  });

  // 可以添加父组件的保存逻辑
};
const dialogClosed = () => {
  permissionDrawerVisible.value = false;
};

const openPermissionDrawer = async () => {
  penetrationProjectId.value = props.projectId;
  penetrationActiveSectionObject.value = props.activeSectionObject;

  permissionDrawerVisible.value = true;
  await queryCustomizeList();
  await getAppListFun();
};

onMounted(() => {
  // queryCustomizeList();
});
onUnmounted(() => {
  // if (saveStatusTimer.value) {
  //   clearTimeout(saveStatusTimer.value);
  //   saveStatusTimer.value = null;
  // }
});
// 暴露方法
defineExpose({
  openPermissionDrawer,
});
</script>

<style lang="scss" scoped>
.title {
  color: #434343;
  font-size: 18px;
}

:global(.permission-drawer-header.el-drawer__header) {
  margin-bottom: 0 !important;
  padding: var(--el-drawer-padding-primary) !important;
  padding-bottom: var(--el-drawer-padding-primary) !important;
}
:global(.permission-drawer-body.el-drawer__body) {
  padding-top: 0;
}

:deep(.el-menu-item) {
  height: 40px;

  /* 选中状态背景色 */
  /* &.is-active {
    background-color: var(--el-color-primary-light-9);
  } */
}

:global(.my-custom-popover) {
  min-width: 70px !important;
}
.el-button + .el-button {
  margin-left: 0px;
}
.el-menu {
  border-right: 0px;
  background-color: initial;
}
</style>
