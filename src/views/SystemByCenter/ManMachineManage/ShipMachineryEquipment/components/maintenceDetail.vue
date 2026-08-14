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
      <el-col :span="12">
        <span>保养类型：</span><span> {{ maintenanceMap[dataDetail.type] || '-' }}</span>
      </el-col>
      <!-- 验收内容 -->
      <el-col :span="24">
        <div class="mb-15px">保养内容</div>
        <div>
          <el-scrollbar max-height="40vh">
            <div class="tableContent" v-if="dataDetail?.details?.length">
              <div class="tableContent_row" v-for="(item, index) in dataDetail.details" :key="index">
                <div class="leftContent">
                  <div class="content">
                    {{ item.content || '-' }}
                  </div>
                  <div class="content" v-if="item.normal">{{ item.errContent || '-' }}</div>
                </div>
                <div class="action">
                  <el-radio-group disabled v-model="item.normal">
                    <el-radio :value="true">异常</el-radio>
                    <el-radio :value="false">无异常</el-radio>
                  </el-radio-group>
                </div>
              </div>
            </div>
            <div v-else class="tableContent">
              <el-empty :image-size="120" description="暂无保养内容" />
            </div>
          </el-scrollbar>
        </div>
      </el-col>
      <el-col :span="12">
        <span>保养日期：</span><span> {{ dataDetail.maintainTime ? dayjs(dataDetail.maintainTime).format('YYYY-MM-DD ') : '-' }}</span>
      </el-col>
      <el-col :span="12">
        <span>保养人：</span><span>{{ dataDetail.maintainUserName || '-' }}</span>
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
import { maintenanceMap } from '../constants';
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
    .leftContent {
      flex: 1;
      display: flex;
      flex-direction: column;
      gap: 10px;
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
