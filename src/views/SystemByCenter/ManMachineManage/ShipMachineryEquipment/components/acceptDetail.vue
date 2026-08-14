<template>
  <div class="">
    <!-- 设备验收 -->
    <el-row :gutter="40">
      <el-col :span="12">
        <span>设备类型：</span><span> {{ dataDetail.typeName || '-' }}</span>
      </el-col>
      <el-col :span="12">
        <span>设备名称：</span><span> {{ dataDetail.name || '-' }}</span>
      </el-col>
      <!-- 验收内容 -->
      <el-col :span="24">
        <div class="mb-15px">验收内容</div>
        <div>
          <el-scrollbar max-height="40vh">
            <div class="tableContent" v-if="dataDetail?.details?.length">
              <div class="tableContent_row" v-for="(item, index) in dataDetail.details" :key="index">
                <div class="flex flex-1 w-full" style="gap: 0 8px">
                  <div class="content w-[40%]">
                    {{ item.projectInfo || '-' }}
                  </div>
                  <div class="content w-[60%]">
                    {{ item.content || '-' }}
                  </div>
                </div>
                <!-- <div class="content">
                  {{ item.content || '-' }}
                </div> -->
                <div class="action">
                  <el-radio-group disabled v-model="item.conform">
                    <el-radio :value="true">符合</el-radio>
                    <el-radio :value="false">不符合</el-radio>
                  </el-radio-group>
                </div>
              </div>
            </div>
            <div v-else class="tableContent">
              <el-empty :image-size="120" description="暂无验收内容" />
            </div>
          </el-scrollbar>
        </div>
      </el-col>
      <el-col :span="12">
        <span>验收结论：</span><span> {{ dataDetail.results ? '同意进场' : '不同意进场' }}</span>
      </el-col>
      <el-col :span="12">
        <span>验收日期：</span><span> {{ dataDetail.checkTime ? dayjs(dataDetail.checkTime).format('YYYY-MM-DD ') : '-' }}</span>
      </el-col>
      <el-col :span="12">
        <span>验收人：</span><span>{{ dataDetail.checkUserName || '-' }}</span>
      </el-col>
      <el-col :span="12">
        <span>创建人：</span><span>{{ dataDetail?.createBy?.name || '-' }}</span>
      </el-col>
      <el-col :span="12">
        <span>创建时间：</span><span>{{ dataDetail.createTime || '-' }}</span>
      </el-col>
    </el-row>
  </div>
</template>
<script setup>
import dayjs from 'dayjs';
defineProps({
  dataDetail: {
    type: Object,
    default: () => {},
  },
});
</script>
<style scoped lang="scss">
.el-col {
  margin-bottom: 15px;
}
.tableContent {
  display: flex;
  flex-direction: column;
  gap: 15px;
  // width: 740px;
  &_row {
    border: 1px solid #dfdfdf;
    border-radius: 6px;
    display: flex;
    align-items: center;
    padding: 10px;
    gap: 15px;
    .checkBox {
      // width: 30px;
    }
    .content {
      box-sizing: border-box;
      flex: 1;
      background-color: #f6f6f6;
      border-radius: 6px;
      padding: 6px;
    }
  }
}
</style>
