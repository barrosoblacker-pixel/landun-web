<template>
  <div class="industryNewsDrawer">
    <div class="mb-4">
      <el-form ref="lawFormRef" :model="rowData" :rules="rules" label-width="80px" label-position="top" class="px-[40px]">
        <!-- <el-text style="font-size: 15px">项目动态内容</el-text> -->
        <div class="contentBox mt-3 w-[99%]">
          <div class="m-auto">{{ rowData.name }}项目动态详情</div>
          <div class="contentBox_top">
            <!-- <div class="contentBox_top_item">
              <el-text class="label">名称：</el-text>
              <el-text class="value">{{ rowData.name || '-' }}</el-text>
            </div> -->
            <div class="contentBox_top_item">
              <el-text class="label">声明：</el-text>
              <el-text class="value">{{ rowData.reproductionStatement || '-' }}</el-text>
            </div>
          </div>

          <div class="content pt-3">
            <el-text class="content_title label"
              >内容：
              <div v-html="rowData.content" class="pt-3"></div>
            </el-text>
          </div>
          <div class="remark pt-3">
            <el-text class="container label">备注：{{ rowData.remark || '-' }}</el-text>
          </div>
        </div>
      </el-form>
    </div>
  </div>
</template>
<script setup>
import { ref, computed } from 'vue';
// import { ElMessage } from 'element-plus';
// import { industryNewsDetailService } from '@/data/OperationManage/dataManage';
// import JDEditor from '@/components/biz/JDEditor.vue';
const props = defineProps({
  rowData: {
    type: Object,
    default: () => {},
  },
});
const rowData = computed(() => {
  return props.rowData;
});
const lawFormRef = ref(null);
const rules = {
  name: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
  content: [{ required: true, message: '内容不能为空', trigger: 'blur' }],
};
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
  border-radius: 10px;
  background-color: #f9f9f9;
  // border-radius: 10px;
  overflow: hidden;
  padding: 14px;
  font-size: 14px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  &_top {
    display: flex;
    &_item {
      width: 50%;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      // .label{
      //   width: 100px;
      // }
      .value {
        flex: 1;
      }
    }
  }
  .container {
    word-wrap: break-word; /* IE8+ */
    word-break: break-all; /* 其他浏览器 */
    white-space: normal; /* 默认值，确保正常换行 */
  }
  // .content {
  //   border-radius: 10px;
  //   width: 100%;
  //   .remark {
  //     display: flex;
  //     flex-wrap: wrap;
  //     align-items: center;
  //     padding-top: 8px;
  //     .value {
  //       flex: 1;
  //     }
  //   }
  // }
}
</style>
