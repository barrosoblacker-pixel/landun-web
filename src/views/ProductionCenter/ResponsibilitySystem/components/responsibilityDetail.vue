<template>
  <div class="">
    <!-- 职责详情 -->
    <DefaultDialog title="详情" v-model="dialogVisible" destroy-on-close append-to-body width="50vw" @close="dialogClosed">
      <el-scrollbar max-height="500px">
        <div v-if="moduleType != 'work'" class="detailBox">
          <div class="detailBox_row" v-if="moduleType == 'depart'">部门名称：{{ detailInfo.departmentName || '-' }}</div>
          <div class="detailBox_row" v-if="moduleType == 'post'">
            部门/岗位： <span v-if="detailInfo.departmentName">{{ detailInfo.departmentName }}/</span>{{ detailInfo.postName || '-' }}
          </div>
          <div class="detailBox_row">
            <div class="label" v-if="moduleType == 'depart'">部门职责：</div>
            <div class="label" v-if="moduleType == 'post'">岗位职责：</div>
            <div class="value" v-html="detailInfo.liability || '-'"></div>
          </div>
        </div>
        <div v-else class="workDetail">
          <div class="title">
            <div></div>
            <div class="name">{{ detailInfo.workName || '-' }}</div>
            <div>
              <el-popover placement="bottom-start" :width="300" trigger="click">
                <template #reference>
                  <div style="color: #f79339; cursor: pointer">修订记录</div>
                </template>
                <el-timeline>
                  <el-timeline-item
                    placement="bottom"
                    color="#008fe1"
                    v-for="(activity, index) in workLog"
                    :key="index"
                    :timestamp="index == workLog?.length - 1 ? `创建人：${activity?.createBy.name}` : `编辑人：${activity?.createBy.name}`">
                    <div style="font-size: 12px">
                      {{ activity.createTime || '-' }}（{{ index == workLog?.length - 1 ? `首次创建日期` : `更新日期` }}）
                    </div>
                  </el-timeline-item>
                </el-timeline>
              </el-popover>
            </div>
          </div>
          <div v-html="detailInfo.liability || '-'"></div>
        </div>
      </el-scrollbar>
    </DefaultDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { detailDepartmentResService, detailPostResService, detailWorkResService, getWorkResLogService } from '@/data/responsibilitySystem/index';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useLatestRequest } from '@/composables/useLatestRequest';
const dialogVisible = ref(false);
const detailInfo = ref({});
let moduleType = ref('');
let moduleMap = {
  depart: {
    init: (id, requestId) => {
      getDetail(id, requestId);
    },
  },
  post: {
    init: (id, requestId) => {
      getPostDetail(id, requestId);
    },
  },
  work: {
    init: (id, requestId) => {
      getWorkDetail(id, requestId);
    },
  },
};
// 当前数据id
let dataId = null;
const { beginRequest, isLatestRequest, invalidateRequest } = useLatestRequest();
function showDialog(row, type) {
  const requestId = beginRequest();
  moduleType.value = type;
  dialogVisible.value = true;
  dataId = row.id;
  // 初始化
  moduleMap[type].init(dataId, requestId);
}
// 部门职责
function getDetail(id, requestId) {
  detailDepartmentResService({ id }).then((res) => {
    if (!isLatestRequest(requestId) || !dialogVisible.value || dataId !== id) return;
    detailInfo.value = res.data || {};
  });
}
// 岗位职责
function getPostDetail(id, requestId) {
  detailPostResService({ id }).then((res) => {
    if (!isLatestRequest(requestId) || !dialogVisible.value || dataId !== id) return;
    detailInfo.value = res.data || {};
  });
}
// 工种职责
function getWorkDetail(id, requestId) {
  detailWorkResService({ id }).then((res) => {
    if (!isLatestRequest(requestId) || !dialogVisible.value || dataId !== id) return;
    detailInfo.value = res.data || {};
    if (detailInfo.value.id) {
      getWorkLog(detailInfo.value.id, requestId);
    }
  });
}
let workLog = ref([]);
// 获取工种日志
function getWorkLog(id, requestId) {
  getWorkResLogService({ id }).then((res) => {
    if (!isLatestRequest(requestId) || !dialogVisible.value || dataId !== id) return;
    workLog.value = res?.data || [];
  });
}
// 弹窗关闭
function dialogClosed() {
  // 详情关闭后忽略尚未完成的详情和修订记录请求。
  invalidateRequest();
  detailInfo.value = {};
  workLog.value = [];
  dataId = null;
  dialogVisible.value = false;
}
defineExpose({
  showDialog,
});
</script>
<style scoped lang="scss">
.detailBox {
  background-color: #f9f9f9;
  border-radius: 10px;
  //   overflow: hidden;
  padding: 14px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 40vh;
  &_row {
    display: flex;
    .label {
      width: auto;
    }
    .value {
      flex: 1;
    }
  }
}
.el-col {
  padding-bottom: 10px;
  box-sizing: border-box;
}
.workDetail {
  display: flex;
  flex-direction: column;
  gap: 10px;
  background-color: #f9f9f9;
  border-radius: 10px;
  padding: 14px;
  box-sizing: border-box;
  min-height: 40vh;
  .title {
    display: flex;
    justify-content: space-between;
    .name {
      font-weight: 600;
      font-size: 16px;
    }
  }
}
</style>
