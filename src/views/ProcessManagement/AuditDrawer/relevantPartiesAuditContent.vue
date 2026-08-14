<template>
  <div v-loading="submitLoading">
    <div class="mb-4 mx-40">
      <div class="flex justify-center mb-4">{{ rowData.projectName }}-{{ rowData.sectionNo }}</div>
      <el-row :gutter="20">
        <el-col :span="12" class="mb-4"> 协议名称：{{ formInfoDetail.fileName }} </el-col>
        <el-col :span="12" class="mb-4"> 协议类型：{{ agreementTypeOptions.mapper[formInfoDetail.agreementType] }} </el-col>
        <el-col :span="12"> 签订日期：{{ formInfoDetail.signDate }} </el-col>
        <el-col :span="12" class="mb-4">
          施工队伍：{{ formInfoDetail.constructionName || '-' }} <span v-if="formInfoDetail.crewName">-{{ formInfoDetail.crewName || '-' }}</span>
        </el-col>
        <el-col :span="12" class="mb-4">公司名称 （甲方）：{{ formInfoDetail.firstParty || '-' }} </el-col>
        <el-col :span="12">公司名称 （乙方）：{{ formInfoDetail.secondParty || '-' }} </el-col>
        <el-col :span="12" class="mb-4">提交人：{{ formInfoDetail.createBy?.name }} </el-col>
        <el-col :span="12">提交时间：{{ formInfoDetail.createTime }} </el-col>
        <el-col :span="12">
          <p>资格条件（营业执照）</p>
          <div v-if="formInfoDetail.eligibilityList.length > 0">
            <FileUpload
              :showDel="false"
              :showUpload="false"
              :nameWidth="220"
              :showUploadBtn="false"
              :org-id="orgId"
              :project-id="projectId || ''"
              :limit="10"
              :show-tips="false"
              :file-type="['jpg', 'jpeg', 'png', 'pdf']"
              v-model="formInfoDetail.eligibilityList">
            </FileUpload>
          </div>
        </el-col>
        <el-col :span="12">
          <p>合同</p>
          <div>
            <FileUpload
              :showDel="false"
              :showUpload="false"
              :nameWidth="220"
              :showUploadBtn="false"
              :org-id="orgId"
              :project-id="projectId || ''"
              :limit="10"
              :show-tips="false"
              :file-type="['jpg', 'jpeg', 'png', 'pdf']"
              v-model="formInfoDetail.contractList">
            </FileUpload>
          </div>
        </el-col>
      </el-row>
    </div>
  </div>
</template>
<script setup>
import { ref, onMounted, computed } from 'vue';
import { relatedManageDetail } from '@/data/ManagementSystem/StakeholderManagement';
import { agreementTypeOptions } from '@/enums/stakeholder';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const props = defineProps({
  rowData: {
    type: Object,
    default: () => {},
  },
});
const rowData = computed(() => {
  return props.rowData;
});

const submitLoading = ref(false);

const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;

const constructionTeam = ref([]);
const teamList = ref([]);
const dialogType = ref('');

const obtainTeamFunc = (value, type) => {
  if (type !== 'edit') {
    teamList.value = [];
    formInfo.value.crewId = '';
  }
  if (value) {
    // 递归查找
    const findChildren = (arr, value) => {
      let result = [];

      // 定义内部递归函数处理嵌套结构
      const search = (items) => {
        for (const item of items) {
          if (item.parentId === value) {
            result.push(item);
          }
          if (item.children && item.children.length > 0) {
            search(item.children); // 递归处理子元素
          }
        }
      };

      search(arr); // 开始搜索
      return result;
    };
    teamList.value = findChildren(constructionTeam.value, value);
  }
};
// 获取数据详情
const formInfoDetail = ref({
  eligibilityList: [],
});
function getDataDetail() {
  submitLoading.value = true;
  relatedManageDetail(rowData.value.id).then((res) => {
    submitLoading.value = false;
    if (dialogType.value == 'edit') {
      formInfo.value.id = res.data.id;
      formInfo.value.orgId = res.data.orgId;
      formInfo.value.projectId = res.data.projectId;
      formInfo.value.fileName = res.data.fileName;
      formInfo.value.constructionId = res.data.constructionId;
      formInfo.value.crewId = res.data.crewId;
      formInfo.value.firstParty = res.data.firstParty;
      formInfo.value.secondParty = res.data.secondParty;
      formInfo.value.signDate = res.data.signDate;
      formInfo.value.contractFileList = res.data.contractList || []; //合同
      formInfo.value.conditionFileList = res.data.eligibilityList || []; //资格条件
      obtainTeamFunc(res.data.constructionId, 'edit');
    } else {
      formInfoDetail.value = res.data;
    }
  });
}
onMounted(() => {
  getDataDetail();
});
</script>
<style scoped lang="scss"></style>
