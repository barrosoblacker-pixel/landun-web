<template>
  <div class="departPosition">
    <DrawerDialog :model-value="drawerVisible" direction="rtl" close-on-click-modal append-to-body destroy-on-close @close="dialogClosed">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="dialogClosed">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
        <!-- <div class="flex justify-between items-center">
          <div class="flex items-center gap-x-5px" @click="dialogClosed">
            <el-icon :size="25"><Back /></el-icon>
            <div class="text-[17px]">{{ '返回' }}</div>
          </div>
        </div> -->
      </template>
      <div>
        <div class="p-2">
          <el-button type="primary" style="margin-bottom: 20px" @click="handleAddDepartment">新增部门</el-button>
          <el-button type="primary" :disabled="!departmentsTree.length" style="margin-bottom: 20px" @click="showAll">展开/折叠</el-button>

          <div v-if="departmentsTree.length">
            <el-table
              v-loading="loading"
              :data="departmentsTree"
              row-key="id"
              :tree-props="{ children: 'children', hasChildren: 'hasChildren' }"
              ref="tableDataRef"
              height="726"
              :default-expand-all="isExpandAll">
              <el-table-column prop="name" label="名称"> </el-table-column>
              <el-table-column prop="codeId" label="编码" align="center">
                <template #default="scope">
                  <span>{{ scope.row.codeId || '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="sort" label="排序" width="160"></el-table-column>
              <el-table-column label="状态" align="center" prop="status" width="160">
                <template #default="scope">
                  <el-switch
                    v-if="scope.row.allowDel == '1'"
                    v-model="scope.row.status"
                    active-value="0"
                    inactive-value="1"
                    @change="
                      (v) => {
                        updateRowStatus(v, scope.row);
                      }
                    " />
                  <el-switch v-else v-model="scope.row.status" active-value="0" inactive-value="1" />
                </template>
              </el-table-column>
              <el-table-column fixed="right" align="center" label="操作" width="180">
                <template #default="scope">
                  <el-button link type="primary" @click="addPosition(scope.row)" v-if="scope.row.isPost == false">新增 </el-button>
                  <el-button link type="primary" @click="editDepart(scope.row)" v-if="scope.row.isPost == false">编辑 </el-button>
                  <el-button link type="primary" @click="editPosition(scope.row)" v-if="scope.row.isPost == true">编辑 </el-button>
                  <el-button link type="danger" @click="delDepartPosition(scope.row)" :disabled="scope.row.allowDel === '0'">删除 </el-button>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div v-else>
            <el-empty description="暂无数据" />
          </div>
        </div>
      </div>
      <!-- 部门-dialog -->
      <departDialog :orgId="orgId" :departInfo :supervisionId="supervisionId" ref="departDialogRef" @refresh-data="getDepartPositionTree" />
      <!-- 岗位-dialog -->
      <positionDialog :orgId="orgId" :departInfo :supervisionId="supervisionId" ref="positionDialogRef" @refresh-data="getDepartPositionTree" />
    </DrawerDialog>
  </div>
</template>
<script setup lang="ts">
import { ref } from 'vue';
import type { DepartPositionType } from './departPositionTypes';
import departDialog from './components/departDialog.vue';
import positionDialog from './components/positionDialog.vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import type { TableInstance } from 'element-plus';
import DrawerDialog from '../DrawerDialog.vue';
import { delDepartment, delPost, getDepartmentPostTree, updateDepartment, updatePost } from '@/data/departPosition';
const props = defineProps({
  orgId: {
    type: String,
    default: null,
  },
  supervisionId: {
    type: String,
    default: null,
  },
});
//drawer-开关
const drawerVisible = ref(false);
// table-加载
const loading = ref(false);
// 岗位部门树
const departmentsTree = ref<DepartPositionType[]>([]);
const isExpandAll = ref(false);
type DepartDialogType = InstanceType<typeof departDialog>;
type PositionDialogType = InstanceType<typeof positionDialog>;
const departDialogRef = ref<DepartDialogType>(); //部门dialog实例
const positionDialogRef = ref<PositionDialogType>(); //岗位dialog实例
let departInfo = ref<{ orgId?: string; supervisionId?: string }>();
function showDrawer(data: { supervisionId?: string; orgId?: string }) {
  drawerVisible.value = true;
  departInfo.value = data || {};
  getDepartPositionTree();
}
// 获取岗位部门树
function getDepartPositionTree() {
  loading.value = true;
  // 项目标段接入后orgId传当前
  getDepartmentPostTree({
    orgId: props.orgId ? props?.orgId : departInfo.value?.orgId,
    supervisionId: props?.supervisionId ? props?.supervisionId : departInfo.value?.supervisionId,
    isShowAll: true,
  })
    .then((res) => {
      departmentsTree.value = buildTree(res?.data?.data || []);
    })
    .finally(() => {
      loading.value = false;
    });
}
/**
 * 处理树形结构
 */
function buildTree(data: DepartPositionType[]) {
  return data.map((item) => {
    return {
      id: item.id,
      name: item.departmentName,
      codeId: item.codeId,
      sort: item.sort,
      type: item.type,
      status: item.status,
      isPost: Boolean(item.post),
      allowDel: item.allowDel,
      // hasChildren: item?.posts?.length,
      children: item.posts
        ? item.posts.map((post) => ({
            id: post.id,
            name: post.postName,
            codeId: post.codeId,
            sort: post.postSort,
            type: post.type,
            status: post.status,
            allowDel: post.allowDel,
            isPost: true,
            // children: null, // 岗位没有子节点
          }))
        : [],
    };
  });
}
// 新增部门
function handleAddDepartment() {
  departDialogRef.value?.showDialog('add');
}
const tableDataRef = ref<TableInstance>();
//table- 展开/折叠
function showAll() {
  isExpandAll.value = !isExpandAll.value;
  toggleExpandAll(departmentsTree.value, isExpandAll.value);
}
/** 展开/折叠所有 */
const toggleExpandAll = (data: DepartPositionType[], status: boolean) => {
  data.forEach((item: DepartPositionType) => {
    tableDataRef.value?.toggleRowExpansion(item, status);
    if (item.children && item.children.length > 0) toggleExpandAll(item.children, status);
  });
};
// 部门岗位状态更新
async function updateRowStatus(v: string | number | boolean, row: DepartPositionType) {
  row.status = v == '0' ? '1' : '0';
  if (!row.isPost) {
    // 更新部门状态
    await updateDepartment({
      status: String(v),
      id: row.id,
    }).then(() => {
      row.status = String(v);
      ElMessage.success('操作成功!');
    });
  } else {
    await updatePost({
      status: String(v),
      id: row.id,
      orgId: props.orgId ? props?.orgId : departInfo.value?.orgId,
      departmentId: row.id,
      postName: row.name,
    }).then(() => {
      row.status = String(v);
      ElMessage.success('操作成功!');
    });
  }
}

// 编辑部门
function editDepart(row: DepartPositionType) {
  departDialogRef.value?.showDialog('edit', row);
}
// 新增岗位
function addPosition(row: DepartPositionType) {
  positionDialogRef.value?.showDialog('add', row);
}
// 编辑岗位
function editPosition(row: DepartPositionType) {
  positionDialogRef.value?.showDialog('edit', row);
}
// 删除部门岗位
function delDepartPosition(row: DepartPositionType) {
  if (!row.isPost && row?.children?.length) {
    ElMessage.warning('部门下存在岗位，当前无法删除该部门！');
  } else {
    ElMessageBox.confirm('是否确认删除本条数据?', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    })
      .then(async () => {
        if (row.isPost) {
          delPost(row.id).then(async () => {
            ElMessage({
              message: '删除成功',
              type: 'success',
            });
            await getDepartPositionTree();
          });
        } else {
          delDepartment(row.id).then(async () => {
            ElMessage({
              message: '删除成功',
              type: 'success',
            });
            await getDepartPositionTree();
          });
        }
      })
      .catch(() => {});
  }
}
// drawer-关闭
function dialogClosed() {
  drawerVisible.value = false;
}
defineExpose({
  showDrawer,
});
</script>
<style>
.el-drawer__header {
  margin-bottom: 0 !important;
}
</style>
<style scoped>
.title {
  color: #434343;
  font-size: 18px;
  cursor: pointer;
}
</style>
