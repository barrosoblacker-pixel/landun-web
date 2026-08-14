<script setup name="Menu" lang="ts">
import DictTag from '@/components/base/DictTag.vue';
import { Delete, Edit, Plus, Refresh, Search } from '@element-plus/icons-vue';
import { onMounted, ref } from 'vue';
import MenuChange from './MenuChange.vue';
import { deleteMenuTreeData, getMenuTreeData, type MenuTreeVO } from '@/data/ITOperationManagement/menuManagement';
import { ElMessage, ElMessageBox, type TableInstance } from 'element-plus';
import { objectToTagsEnum } from '@/utils/utils';
import { useLoading } from '@/composables/useLoading';
import SvgIcon from '@/components/base/SvgIcon.vue';
import { flatMap } from 'remeda';
import WithPermission from '@/components/base/WithPermission.vue';
const { loading, wrapLoading } = useLoading();
// 表格数据
const menuList = ref<MenuTreeVO[]>([]);
// 新增修改ref引用
const MenuChangeRef = ref<InstanceType<typeof MenuChange> | null>();
// 查询参数
const queryParams = ref({ menuName: undefined, status: undefined });
// 表格ref引用
const menuTableRef = ref<TableInstance>();
// 表格状态枚举
const statusOptions: Record<string, { type: ElTagType; label: string; class?: string }> = {
  true: { type: 'success', label: '正常' },
  false: { type: 'danger', label: '停用' },
};
// const timeoutId = ref<ReturnType<typeof setTimeout> | null>(null);

// 表格展开/折叠状态
const toggleStatus = ref(false);
/** 查询菜单列表 */
const getMenuTreeList = () => {
  wrapLoading(async () => {
    menuList.value = [];
    if (menuTableRef.value) {
      menuTableRef.value.store.states.lazyTreeNodeMap.value = {};
    }
    await getMenuTreeData({ ...queryParams.value }).then((res) => {
      menuList.value = res?.data ?? [];
    });
  });
};
/** 查询菜单下拉树结构 */
const toggleExpandAll = (data: MenuTreeVO[], status: boolean) => {
  data.forEach((item: MenuTreeVO) => {
    menuTableRef.value?.toggleRowExpansion(item, status);
    if (item.childrenMenu && item.childrenMenu.length > 0) toggleExpandAll(item.childrenMenu, status);
  });
};

// 树形子节点数据懒加载方法
// const load = (row: MenuTreeVO, _treeNode: TreeNode, resolve: (data: MenuTreeVO[]) => void) => {
//   timeoutId.value = setTimeout(() => {
//     const childrenList = (row?.childrenMenu ?? []).map((item) => ({
//       ...item,
//       hasChildren: item?.childrenMenu && item.childrenMenu?.length,
//     }));
//     resolve(childrenList ?? []);
//   }, 500);
// };

/** 搜索按钮操作 */
const handleQuery = () => {
  getMenuTreeList();
};

const flattenArray = (arr: MenuTreeVO[]): MenuTreeVO[] => {
  return (
    flatMap(arr, (item) => {
      return [item, ...(item.childrenMenu ? flattenArray(item.childrenMenu) : [])];
    }) ?? []
  );
};

/** 新增/修改按钮操作 */
const handleChangeMenu = (type: string, row?: MenuTreeVO) => {
  const flatMenuList = flattenArray(menuList.value);
  const parentType =
    type !== 'edit' ? (type === 'addNode' ? undefined : row?.menuType) : flatMenuList.find((item) => item?.id === row?.parentId)?.menuType;
  MenuChangeRef.value?.open(type, row, parentType);
};
/** 展开/折叠操作 */
const handleToggleExpandAll = () => {
  toggleStatus.value = !toggleStatus.value;
  menuList.value.forEach((item: MenuTreeVO) => {
    menuTableRef.value?.toggleRowExpansion(item, toggleStatus.value);
    if (item.childrenMenu && item.childrenMenu.length > 0) toggleExpandAll(item.childrenMenu, toggleStatus.value);
  });
};

/** 删除按钮操作 */
const handleDelete = async (row: MenuTreeVO) => {
  ElMessageBox.confirm('是否确认删除该菜单?', '提示', { type: 'warning' }).then(async () => {
    if (row.childrenMenu && row.childrenMenu.length > 0) {
      ElMessage.error('当前菜单下有子菜单，不可删除！');
      return;
    }
    await deleteMenuTreeData([row.id ?? '']).then(() => {
      ElMessage.success('删除成功');
      getMenuTreeList();
    });
  });
};

onMounted(() => {
  getMenuTreeList();
});

// onUnmounted(() => {
//   if (timeoutId.value) {
//     clearTimeout(timeoutId.value);
//     timeoutId.value = null;
//   }
// });
</script>
<template>
  <div class="w-full h-full overflow-hidden flex flex-col gap-y-10px p-[20px]" v-loading="loading">
    <el-card>
      <div class="mb-[10px] flex justify-between">
        <div class="flex justify-start">
          <WithPermission :menu-code="'system:menuManagement:add'">
            <el-button type="primary" plain @click="handleChangeMenu('addNode', { menuType: 'APP' })">新增</el-button>
          </WithPermission>
          <el-button type="primary" plain @click="handleToggleExpandAll">展开/折叠</el-button>
          <el-button type="primary" :icon="Search" @click="handleQuery">搜索</el-button>
          <el-button :icon="Refresh" @click="handleQuery">重置</el-button>
        </div>
        <el-input
          v-model="queryParams.menuName"
          placeholder="请输入菜单名称"
          clearable
          :prefix-icon="Search"
          maxlength="50"
          style="width: 240px"
          @keyup.enter="handleQuery" />
      </div>
    </el-card>
    <el-card shadow="hover" class="flex-1 overflow-hidden h-full">
      <!--      :load="load"-->
      <el-table default-expand-all :data="menuList" row-key="id" :tree-props="{ children: 'childrenMenu' }" ref="menuTableRef" class="flex-1 h-full">
        <el-table-column prop="menuName" label="菜单名称" :show-overflow-tooltip="true" min-width="150"></el-table-column>
        <el-table-column prop="icon" label="图标" align="center" width="100">
          <template #default="{ row }">
            <SvgIcon :icon="row?.icon" :size="16" />
          </template>
        </el-table-column>
        <el-table-column prop="orderNum" label="排序" align="center" width="60"></el-table-column>
        <el-table-column prop="perms" label="权限标识" align="center" :show-overflow-tooltip="true" />
        <el-table-column prop="component" label="组件路径" align="center" :show-overflow-tooltip="true" />
        <el-table-column prop="status" label="状态" align="center" width="80">
          <template #default="scope">
            <DictTag :options="objectToTagsEnum(statusOptions)" :value="String(scope.row.status ?? '')" />
          </template>
        </el-table-column>
        <el-table-column label="创建时间" align="center" min-width="160" prop="createTime" />
        <el-table-column fixed="right" align="center" label="操作" width="180">
          <template #default="{ row }">
            <el-tooltip content="修改" placement="top">
              <WithPermission :menu-code="'system:menuManagement:edit'">
                <el-button link type="primary" :icon="Edit" @click="handleChangeMenu('edit', row)" />
              </WithPermission>
            </el-tooltip>
            <el-tooltip content="新增" placement="top">
              <WithPermission :menu-code="'system:menuManagement:add'">
                <el-button link type="primary" :icon="Plus" @click="handleChangeMenu('add-children', row)" />
              </WithPermission>
            </el-tooltip>
            <el-tooltip content="删除" placement="top">
              <WithPermission :menu-code="'system:menuManagement:del'">
                <el-button link type="primary" :icon="Delete" @click="handleDelete(row)" />
              </WithPermission>
            </el-tooltip>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    <MenuChange ref="MenuChangeRef" @init="getMenuTreeList" />
  </div>
</template>
<style scoped lang="scss">
:deep(.el-card__body) {
  overflow: hidden;
  height: 100%;
}
</style>
