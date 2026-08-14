<template>
  <div class="departPosition">
    <!-- 管理人员花名册签订 -->
    <DrawerDialog :model-value="drawerVisible" direction="rtl" size="85%" close-on-click-modal append-to-body destroy-on-close @close="dialogClosed">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="drawerVisible = false">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>
      <div class="formContent">
        <!-- <div style="font-size: 16px; margin-bottom: 6px">标准规范内容</div> -->
        <el-scrollbar>
          <div class="contentBox">
            <div class="contentBox_top">
              <div class="contentBox_top_item">
                <div class="label">姓名：</div>
                <div class="value">{{ formInfo?.data?.name || '-' }}</div>
              </div>
              <div class="contentBox_top_item">
                <div class="label">政治面貌：</div>
                <div class="value">{{ POLITICAL_STATUS_MAP[formInfo?.data?.politicalStatus] || '-' }}</div>
              </div>
              <div class="contentBox_top_item">
                <div class="label">部门：</div>
                <div class="value">{{ formInfo?.data?.departmentName || '-' }}</div>
              </div>
              <div class="contentBox_top_item">
                <div class="label">岗位：</div>
                <div class="value">{{ formInfo?.data?.postName || '-' }}</div>
              </div>
              <div class="contentBox_top_item">
                <div class="label">进/退场日期：</div>
                <div class="value">
                  {{
                    `${formInfo?.data?.entryDate ? dayjs(formInfo?.data?.entryDate).format('YYYY-MM-DD') : '-'} 至 ${formInfo?.data?.exitDate ? dayjs(formInfo?.data?.exitDate).format('YYYY-MM-DD') : '-'}`
                  }}
                </div>
              </div>
              <div class="contentBox_top_item">
                <div class="label">联系方式：</div>
                <div class="value">{{ formInfo?.data?.phone || '-' }}</div>
              </div>
              <!-- <div class="contentBox_top_item">
                <div class="label">紧急联系人：</div>
                <div class="value">{{ formInfo?.data?.emergencyContact || '-' }}</div>
              </div>
              <div class="contentBox_top_item">
                <div class="label">紧急联系人电话：</div>
                <div class="value">{{ formInfo?.data?.emergencyContactPhone || '-' }}</div>
              </div> -->
              <!-- <div class="contentBox_top_item" v-if="formInfo?.data?.emergencyResponseGroupName">
                <div class="label">应急小组：</div>
                <div class="value">{{ formInfo?.data?.emergencyResponseGroupName || '-' }}</div>
              </div>
              <div class="contentBox_top_item">
                <div class="label">领导小组：</div>
                <div class="value">{{ formInfo?.data?.leadGroupName || '-' }}</div>
              </div> -->
              <div class="contentBox_top_item">
                <div class="label">签订状态：</div>
                <div class="value">
                  <DictTag
                    class="text-tag"
                    effect="light"
                    round
                    :options="objectToTagsEnum(globalSignStatusTagsOptions)"
                    :value="String(formInfo?.data?.whetherSignLetter ?? '-')" />
                </div>
              </div>
            </div>
            <!-- <div class="content">
              <div class="content_title">岗位职责：</div>
              <div class="" v-html="formInfo?.data?.postResponsibilities || ''"></div>
            </div>
            <div class="content">
              <div class="content_title">部门职责：</div>
              <div v-html="formInfo?.data?.departmentResponsibilities || ''"></div>
            </div> -->
          </div>
        </el-scrollbar>
      </div>

      <div class="contentBox">
        <div class="content">
          <div class="content_title">岗位职责：</div>
          <div class="" v-html="formInfo?.data?.postResponsibilities || ''"></div>
        </div>
      </div>
      <!-- 签名 -->
      <div class="signInfo">
        <div class="signBox">
          <div class="label">发起人签字</div>
          <div class="imgBox">
            <img :src="defile(formInfo?.data?.signFiles ? formInfo.data.signFiles[0]?.filePath : '')" alt="" />
          </div>
        </div>
        <div class="signBox">
          <div class="label">转交部门领导签字</div>
          <div class="imgBox2" v-if="drawerType == 'SIGN'">
            <signatureCard height="240px" ref="signatureCardRef" />
          </div>
          <div class="imgBox" v-else>
            <img :src="defile(formInfo?.files[0]?.filePath || '')" alt="" v-if="formInfo?.files?.length" />
            <el-empty v-else :image-size="100" description="暂未签名" />
          </div>
        </div>
      </div>
      <template #footer v-if="drawerType == 'SIGN'">
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px">
          <el-button @click="dialogClosed">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm">确定</el-button>
        </div>
      </template>
    </DrawerDialog>
  </div>
</template>
<script setup>
import { ref, nextTick } from 'vue';
import { globalSignStatusTagsOptions } from '@/enums/global';
import signatureCard from '@/components/biz/signatureCard.vue';
import { objectToTagsEnum } from '@/utils/utils';
import { editWaitSignService, detailWaitSignService } from '@/data/waitSign';
import { ElMessage } from 'element-plus';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import dayjs from 'dayjs';
import { POLITICAL_STATUS_MAP } from '@/views/ProductionCenter/ResponsibilitySystem/constants';
import { defile } from '@/utils/jsencrypt';
import DictTag from '@/components/base/DictTag.vue';
const signatureCardRef = ref(null);
const formInfo = ref({
  content: '',
});
const submitLoading = ref(false);
const emit = defineEmits(['refreshData']);
//drawer-开关
const drawerVisible = ref(false);
const drawerType = ref(null);
async function showDrawer(row, type) {
  drawerType.value = type;
  getDataDetail(row.id);
  drawerVisible.value = true;
  await nextTick(() => {});
  signatureCardRef.value?.initDefaultUrl();
}

// 获取数据详情
function getDataDetail(id) {
  detailWaitSignService({ id }).then((res) => {
    formInfo.value = res?.data?.data || {};
  });
}
// drawer-关闭
function dialogClosed() {
  formInfo.value = {};
  drawerVisible.value = false;
}
// 确认签订
async function submitForm() {
  const signature = await signatureCardRef.value?.createSignUrl();
  if (signature?.signatureId) {
    editWaitSignService({ fileIds: [signature?.signatureId], id: formInfo.value?.id }).then(() => {
      ElMessage.success('签订成功!');
      emit('refreshData');
      drawerVisible.value = false;
    });
  } else {
    ElMessage.error('请签字!');
  }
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
<style scoped lang="scss">
.title {
  color: #434343;
  font-size: 18px;
  cursor: pointer;
}
.contentBox {
  margin: 0 100px 10px;
  background-color: #f9f9f9;
  border-radius: 10px;
  overflow: hidden;
  padding: 20px;
  font-size: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  &_top {
    display: flex;
    flex-wrap: wrap;
    row-gap: 15px;
    &_item {
      width: 25%;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      .value {
        flex: 1;
      }
    }
  }
  .content {
    flex: 1;
  }
}
.auditBox {
  margin-top: 15px;
}
.signInfo {
  padding: 20px 100px;
  display: flex;
  font-size: 14px;
  justify-content: space-between;
  .signBox {
    width: 35%;
    .label {
      margin-bottom: 10px;
    }
    .imgBox {
      border: 1px solid #dfdfdf;
      height: 240px;
      width: 100%;
      img {
        width: 100%;
        height: 100%;
      }
    }
    .imgBox2 {
      // border: 1px solid #dfdfdf;
      height: 200px;
      width: 100%;
    }
  }
}
</style>
