<template>
  <div class="w-full h-full" v-loading="loading">
    <el-empty v-if="reviewData.length === 0" description="暂无数据" />
    <div v-else>
      <div v-for="(item, index) in reviewData" :key="index" class="!bg-[#F0F0F0] px-2 w-full rounded-2 mb-4">
        <el-collapse v-model="activeNames" @change="handleChange" class="pl-2 !bg-[#F0F0F0]">
          <el-collapse-item
            :title="item[0].recordTime + ' ' + ' ' + auditOpinionFunc('1', item[0].stepName) + ',' + ' ' + auditOpinionFunc('2', item[0].stepName)"
            :name="index">
            <template #icon="{ isActive }">
              <span class="icon-ele">
                {{ isActive ? '收起' : '展开' }}
              </span>
            </template>
            <ReviewDetails :reviewList="item" />
          </el-collapse-item>
        </el-collapse>
      </div>
    </div>
  </div>
</template>

<script setup>
import ReviewDetails from '../../component/ReviewDetails.vue';
import { getReviewDetail } from '@/data/safetyFunds/usagePlan';
import { onMounted, ref } from 'vue';
const activeNames = ref([0]);
const handleChange = (val) => {
  activeNames.value = val;
};
const props = defineProps({
  // 当前检测用表记录信息（左侧）
  inspectRecordId: {
    type: String,
    default: '',
  },
});
// 拆字段(用于发起审批和撤销审批)
const auditOpinionFunc = (nameType, auditOpinion) => {
  const regex = /“([^”]+)”(.*)/;
  const result = auditOpinion?.match(regex);
  if (nameType == '1' && result) {
    return result[1];
  } else if (nameType == '2' && result) {
    return result[2];
  }
};
let loading = ref(false);
const reviewData = ref([
  // [
  //   {
  //     recordTime: '2025-09-25 09:26:13', //记录时间
  //     postName: '测试岗位', //岗位
  //     createBy: '张三', //创建人
  //     stepName: '“朱建宇”发起审批申请', //审批环节名称
  //     passFlag: 0, //是否通过
  //     opinions: [
  //       {
  //         recordTime: '2025-09-25 09:26:13',
  //         useName: '审核人', //业务关联人
  //         passFlag: 2, //是否通过
  //         auditOpinion: '', //审核意见
  //         postName: '测试岗圩', //岗位
  //       },
  //     ],
  //   },
  //   {
  //     recordTime: '2025-10-25 09:26:13', //记录时间
  //     postName: '测试岗位', //岗位
  //     createBy: '', //创建人
  //     stepName: '审批1', //审批环节名称
  //     passFlag: 2, //是否通过
  //     opinions: [
  //       {
  //         recordTime: '2025-09-25 09:26:13',
  //         useName: '李四', //业务关联人
  //         passFlag: 2, //是否通过
  //         auditOpinion: '', //审核意见
  //         postName: '测试岗圩', //岗位
  //       },
  //       {
  //         recordTime: '2025-09-25 09:26:13',
  //         useName: '王五', //业务关联人
  //         passFlag: 2, //是否通过
  //         auditOpinion: 'dadadz大大大', //审核意见
  //         postName: '测试岗圩', //岗位
  //       },
  //     ],
  //   },
  //   {
  //     recordTime: '2025-10-25 09:26:13', //记录时间
  //     postName: '测试岗位', //岗位
  //     createBy: '张三', //创建人
  //     stepName: '撤销审批', //审批环节名称
  //     passFlag: 3, //是否通过
  //     opinions: [],
  //   },
  // ],
  // [{}],
  // {
  //   recordTime: '2025-09-25 09:26:13', //记录时间
  //   postName: '测试岗位', //岗位
  //   createBy: 'zhangsan', //创建人
  //   stepName: '发起审批xxx', //审批环节名称
  //   opinions: [
  //     {
  //       recordTime: '2025-09-25 09:26:13',
  //       useName: '审核人', //业务关联人
  //       passFlag: true, //是否通过
  //       auditOpinion: '', //审核意见
  //       postName: '', //岗位
  //     },
  //   ],
  // },
]);
// 获取审核详情
const getData = async () => {
  loading.value = true;
  const res = await getReviewDetail({ businessId: props.inspectRecordId });
  if (res.code === 200) {
    reviewData.value = res.data || [];
    loading.value = false;
  }
};
// 组件初始化时调用
onMounted(() => {
  getData();
});
</script>

<style lang="scss" scoped>
.icon-ele {
  margin: 0 8px 0 auto;
  color: #409eff;
}
:deep(.el-collapse-item__wrap) {
  background-color: #f0f0f0 !important;
}
:deep(.el-collapse-item__header) {
  background-color: #f0f0f0 !important;
}
</style>
