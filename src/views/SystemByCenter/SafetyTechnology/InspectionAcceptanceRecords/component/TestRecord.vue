<template>
  <div class="drawerDialog">
    <DrawerDialog v-model="drawerVisible" @closed="closeDrawer" :show-close="false">
      <template #header>
        <div style="display: flex; flex: 0 1 auto; align-items: center; gap: 5px; cursor: pointer" @click="closeDrawer">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
        <div class="m-auto">{{ curProjectInfo?.name }}检测/验收记录</div>
      </template>
      <!-- 记录列表 -->
      <div class="formContent" v-if="recordList.length" v-loading="loading">
        <div class="formContent_card" v-for="(item, index) in recordList" :key="index">
          <div class="title flex justify-between">
            <div>{{ item?.createBy?.name || '-' }}于{{ item.createTime || '-' }}创建</div>
            <div>
              <el-space :spacer="spacer">
                <WithPermission :menu-code="'system:acceptanceRecords:editResult'">
                  <el-button :disabled="!hasEditPermission && !(accountId === item?.createBy?.userId)" @click="viewRecord(item)" link type="primary"
                    >编辑
                  </el-button>
                </WithPermission>
                <WithPermission :menu-code="'system:acceptanceRecords:deleteResult'">
                  <el-button
                    :disabled="!hasDeletePermission && !(accountId === item?.createBy?.userId)"
                    @click="deleteRecord(item)"
                    link
                    type="danger"
                    >删除
                  </el-button>
                </WithPermission>
              </el-space>
            </div>
          </div>
          <div class="tableBox">
            <el-table :data="item.checksList || []" style="width: 100%" border>
              <el-table-column prop="name" label="指标类别" width="180" align="center">
                <template #default="{ row }">
                  <span>{{ row.category ? row.category : '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="name" label="指标类型" width="180" align="center">
                <template #default="{ row }">
                  <span>{{ row.type ? row.type : '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="address" label="检测内容" align="center">
                <template #default="{ row }">
                  <span>{{ row.content ? row.content : '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="address" label="标准" align="center">
                <template #default="{ row }">
                  <span>{{ row.standard ? row.standard : '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="address" label="频率" align="center">
                <template #default="{ row }">
                  <span>{{ row.frequency ? row.frequency : '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="address" label="方法" align="center">
                <template #default="{ row }">
                  <span>{{ row.method ? row.method : '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="result" label="结果" align="center">
                <template #default="{ row }">
                  <div v-if="row.results?.length > 5">
                    <el-popover effect="dark" width="300" placement="bottom-end">
                      <template #default>
                        <el-scrollbar max-height="200px">
                          <div style="padding-right: 10px">
                            {{ row.results || '-' }}
                          </div>
                        </el-scrollbar>
                      </template>
                      <template #reference>
                        <el-text class="w-54 color-[#000000]" truncated> {{ row.results || '-' }} </el-text>
                      </template>
                    </el-popover>
                  </div>
                  <div v-else>
                    <el-text class="w-54 color-[#000000]" truncated> {{ row.results || '-' }} </el-text>
                  </div>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <div class="rowData">
            <div class="rowData_item">验收位置/对象：{{ item.location || '-' }}</div>
            <div class="rowData_item">检测/验收人员：{{ createUserName(item?.itemAcceptanceUserList || []) || '-' }}</div>
          </div>
          <div class="rowData">备注：{{ item?.remark || '-' }}</div>
          <div>
            <el-divider border-style="dashed" />
          </div>
        </div>
      </div>
      <div v-else>
        <el-empty description="暂无数据" />
      </div>
    </DrawerDialog>
    <TestResults @update="getRecordList" :inspectRecord="inspectRecord" ref="testRecord" />
  </div>
</template>
<script setup>
import TestResults from './TestResults.vue';
import { ref, h, computed } from 'vue';
import WithPermission from '@/components/base/WithPermission.vue';
import { listInspectionResultRecordService, delInspectionResultService } from '@/data/safetyInspect';
const spacer = h(ElDivider, { direction: 'vertical' });
// import Fa6SolidReply from '~icons/fa6-solid/reply';
// import { Back } from '@element-plus/icons-vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { usePermissionStore } from '@/store/permissionStore';
const { permissions } = storeToRefs(usePermissionStore());
const { userIdentity } = storeToRefs(useUserStore());
const { accountId } = userIdentity.value;
const props = defineProps({
  // 当前检测用表记录信息（左侧）
  inspectRecord: {
    type: Object,
    default: () => {},
  },
});
const hasEditPermission = computed(() => permissions.value?.includes('system:acceptanceRecords:editResult') ?? false);
const hasDeletePermission = computed(() => permissions.value?.includes('system:acceptanceRecords:deleteResult') ?? false);
const emit = defineEmits(['update']);
const testRecord = ref();
const loading = ref(false);
//记录列表
const recordList = ref([]);
const drawerVisible = ref(false);
const viewRecord = (info) => {
  if (testRecord.value) {
    testRecord.value.openDrawer(curProjectInfo.value, info, 'edit');
  }
};
//抽屉打开
let curProjectInfo = ref({});
function openDrawer(obj) {
  drawerVisible.value = true;
  curProjectInfo.value = { ...obj };
  getRecordList();
}
//获取记录列表
function getRecordList() {
  listInspectionResultRecordService({
    recordId: props.inspectRecord.id,
    inspectId: curProjectInfo.value.inspectId,
    itemId: curProjectInfo.value.id,
  }).then((res) => {
    recordList.value = (res?.data?.data || []).map((item) => {
      let peopleName = item?.itemAcceptanceUserList ? item?.itemAcceptanceUserList?.map((p) => p.fullName).join(',') : null;
      return { ...item, peopleName };
    });
    loading.value = false;
  });
}
function createUserName(data) {
  let res = data.map((i) => (i.orgCode ? i.orgCode + '：' + i.fullName : i.fullName));
  return res.join('，');
}
// 检测验收记录删除
function deleteRecord(row) {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    loading.value = true;
    await delInspectionResultService({ id: row.id }).then(() => {
      ElMessage.success('操作成功!');
      getRecordList();
      loading.value = false;
    });
  });
}
const closeDrawer = () => {
  recordList.value = [];
  drawerVisible.value = false;
  emit('update');
};

defineExpose({
  openDrawer,
});
</script>
<style scoped lang="scss">
:deep(.el-input-number .el-input__inner) {
  text-align: left !important;
}
.formContent {
  display: flex;
  flex-direction: column;
  gap: 20px;
  &_card {
    display: flex;
    flex-direction: column;
    gap: 10px;
    .title {
      display: flex;
      justify-content: space-between;
    }
    .rowData {
      display: flex;
      &_item {
        width: 50%;
      }
    }
  }
}
</style>
