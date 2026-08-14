<template>
  <div class="workBox" v-loading="loading">
    <div class="header">
      <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="handleBack">
        <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
        <div style="color: #027efa">{{ '返回' }}</div>
        <!-- <div class="c-[#9fabb7] text-xs ml-2.5">上次保存在{{ '2024' }}</div> -->
      </div>
      <div class="header_right">
        <!-- <el-popover placement="right-start" :width="300" trigger="click">
          <template #reference>
            <el-button type="info" link> 修订记录 </el-button>
          </template>
          <el-timeline>
            <el-timeline-item color="#008fe1" v-for="(activity, index) in 5" :key="index" :timestamp="'记录'">
              <div>记录{{ activity + 1 }}</div>
            </el-timeline-item>
          </el-timeline>
        </el-popover> -->
        <el-button type="primary" @click="saveFile" v-if="model === 'edit'">保存</el-button>
      </div>
    </div>
    <div class="workInfo_content">
      <OnlyOfficeEditor ref="OnlyOfficeEditorRef" />
    </div>
  </div>
</template>
<script setup>
import { useLoading } from '@/composables/useLoading';
import { ref, onMounted } from 'vue';
import OnlyOfficeEditor from '../OnlyOfficeEditor/OnlyOfficeEditor.vue';
import { preparationInit } from './index';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const { loading } = useLoading();
const OnlyOfficeEditorRef = ref(null);
// 获取配置（自动识别模块和类型）
const urlParams = new URLSearchParams(window.location.search);
const model = urlParams.get('model'); //编辑必须传递一个mode为edit
const planContext = preparationInit(
  urlParams.get('configType') // 配置类型  自己从主文件传递 url.searchParams.append('configType', 'emergencyPlan');
);
// 自己模块中的保存和导出 名字一定要是saveFile handleBack
const saveFile = planContext.saveFile(OnlyOfficeEditorRef, orgId, projectId, userIdentity.value);
const handleBack = planContext.handleBack;
onMounted(() => {
  window.name = 'PLAN_PREPARATION'; //不可删除
  planContext.initPageData(OnlyOfficeEditorRef);
});
</script>
<style lang="scss" scoped>
.workBox {
  width: 100%;
  height: 100%;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  padding: 0 0 10px 15px;

  .header {
    display: flex;
    justify-content: space-between;
    border-bottom: 1px solid #ccc;
    padding: 10px 10px 5px;

    .header_title {
      flex: 1;
      text-align: center;
      font-size: 18px;
    }
  }

  .workInfo_content {
    box-sizing: border-box;
    flex: 1;
    display: flex;
    overflow: hidden;
    gap: 24px;
    padding: 20px 10px;
  }
}
:deep(td:has(.flex-label)) {
  display: flex;
}

:deep(.custom-content) {
  display: flex;
  flex: 1;
  justify-content: space-between;
}
</style>
