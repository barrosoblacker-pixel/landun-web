<template>
  <!-- 指标列表 -->
  <div class="indicatorList">
    <div class="indicatorList_card" v-for="(indicator, index) in indicatorList || []" :key="index">
      <div class="flex indicatorList_card_content">
        <div class="indicatorList_card_item" v-for="(i, index4) in indicatorMap" :key="index4">
          <div v-if="indicator[i.label]?.length > 5">
            <el-popover effect="dark" width="300" placement="bottom-end">
              <template #default>
                <el-scrollbar max-height="200px">
                  <div style="padding-right: 10px">
                    {{ indicator[i.label] || '-' }}
                  </div>
                </el-scrollbar>
              </template>
              <template #reference>
                <el-text class="w-8vw color-[#000000]" truncated> {{ i.title }}：{{ indicator[i.label] || '-' }} </el-text>
              </template>
            </el-popover>
          </div>
          <div v-else>
            <el-text class="w-8vw color-[#000000]" truncated> {{ i.title }}：{{ indicator[i.label] || '-' }} </el-text>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
// import { ref } from 'vue';
// import TestResults from './TestResults.vue';
// import TestRecord from './TestRecord.vue';
import { indicatorMap } from '@/views/safetyInspect/constants.js';
defineProps({
  indicatorList: {
    type: Array,
    default: () => [],
  },
});
// const testResultsRef = ref();
// const testRecord = ref();
// const viewResults = () => {
//   if (testResultsRef.value) {
//     testResultsRef.value.openDrawer();
//   }
// };
// const viewRecord = () => {
//   if (testRecord.value) {
//     testRecord.value.openDrawer();
//   }
// };
</script>
<style scoped lang="scss">
.contentList {
  margin-top: 10px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  &_card {
    padding: 10px 0;
    background-color: #ffffff;
    // padding: 12px;
    border-radius: 6px;
    position: relative;
    .actionBox {
      position: absolute;
      right: 10px;
      top: 15px;
    }
    .indicatorList {
      display: flex;
      flex-direction: column;
      box-sizing: border-box;
      &_card {
        display: flex;
        flex-direction: column;
        // padding: 12px;
        border-bottom: 1px dashed #c8c8c8;
        &:last-child {
          border-bottom: none;
        }
        &_content {
          display: flex;
          gap: 10px;
          padding: 5px 12px;
          box-sizing: border-box;
        }
        &_item {
          flex: 1;
          flex-shrink: 0;
        }
      }
    }
  }
}
</style>
