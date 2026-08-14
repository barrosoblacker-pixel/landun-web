<template>
  <!-- 下级考核弹窗带开始评分和得分 -->
  <DefaultDialog width="40%" title="得分" v-model="drawerOpen" destroy-on-close style="padding: 0 10px" @close="cancel">
    <div class="h-100" v-loading="loading">
      <div class="bidSectionGroup">
        <div class="bidSectionGroupItem" v-for="item in bidSectionGroupList" :key="item.id">
          <div class="bidSection">
            <!-- 监理单位 -->
            <div class="bidSectionItem" v-for="(dict1, index) in item.parentList" :key="index">
              <div class="bidSectionContent">
                <p>{{ dict1.code }}</p>
                -
                <p>{{ dict1.name }}</p>
              </div>
              <div class="flex gap-12">
                <div>
                  得分：
                  <el-button v-if="dict1.supervisionScore" @click="handleAddJlAssessmentForm('3', dict1)" link type="primary">{{
                    dict1.supervisionScore
                  }}</el-button>
                  <span v-else>-</span>
                </div>
              </div>
              <div v-show="textType == '1' && dict1.state" class="flex justify-end" @click="handleAddJlAssessmentForm('1', dict1)">
                <el-button link type="primary">开始评分</el-button>
              </div>
            </div>
          </div>
          <div class="bidSection">
            <div class="bidSectionItem" v-for="(dict2, index) in item.childList" :key="index">
              <div class="bidSectionContent">
                <p>{{ dict2.code }}</p>
                -
                <p>{{ dict2.name }}</p>
              </div>
              <div class="flex gap-12">
                <div>
                  内业得分：
                  <el-button v-if="dict2.roadSectionsByW" @click="handleAddAssessmentForm('3', dict2)" link type="primary">{{
                    dict2.roadSectionsByW
                  }}</el-button>
                  <span v-else>-</span>
                </div>
                <div>
                  外业得分：
                  <el-button v-if="dict2.roadSectionsTimeW" @click="handleAddAssessmentForm('3', dict2)" link type="primary">{{
                    dict2.roadSectionsTimeW
                  }}</el-button>
                  <span v-else>-</span>
                </div>
              </div>
              <!-- 当点击评分查看的时候不显示这个按钮 -->
              <div v-show="textType == '1' && dict2.state" class="flex justify-end" @click="handleAddAssessmentForm('1', dict2)">
                <el-button link type="primary">开始评分</el-button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </DefaultDialog>
  <!-- 考核表施工 -->
  <AssessmentFormDrawerDialog ref="assessmentFormDrawerDialogRef" @refresh-list="getList"></AssessmentFormDrawerDialog>
  <!-- 考核表监理 -->
  <jlAssessmentFormDrawerDialog ref="jlAssessmentFormDrawerDialogRef" @refresh-list="getList"></jlAssessmentFormDrawerDialog>
</template>

<script setup>
import { getOrgGroupList } from '@/data/safetyAssessment/index.js';
import AssessmentFormDrawerDialog from '../sgSafetyAssessment/components/AssessmentFormDrawerDialog.vue';
import jlAssessmentFormDrawerDialog from '../jlSafetyAssessment/components/jlAssessmentFormDrawerDialog.vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { ref } from 'vue';
import { useSectionStore } from '@/store/sectionStore';
const { userIdentity } = storeToRefs(useUserStore());
const { projectId, sectionId } = storeToRefs(useSectionStore());
// const { orgList } = storeToRefs(useSectionStore());
const bidSectionGroupList = ref([]); //页面展示的监理和施工标段列表

// 抛出事件给父组件刷新数据
const emit = defineEmits(['refreshList']);
const loading = ref(false);

const drawerOpen = ref(false);
// 调用接口获取列表数据
const getList = () => {
  loading.value = true;
  // 模拟接口调用
  getOrgGroupList({
    orgId: userIdentity.value?.orgId || sectionId.value || '',
    id: upRows.value?.id,
    projectId: userIdentity.value?.projectId || projectId.value || '',
  })
    .then((res) => {
      bidSectionGroupList.value = res.data;
      loading.value = false;
    })
    .finally(() => {
      loading.value = false;
    });
};
/** 取消按钮 */
const cancel = () => {
  // reset();
  upRows.value = {};
  loading.value = false;
  drawerOpen.value = false;
  emit('refreshList');
};

// 打开抽屉
const upRows = ref({});
const textType = ref(''); //1编辑 2详情
const openDrawer = async (type, row) => {
  textType.value = type;
  drawerOpen.value = true;
  upRows.value = row;
  getList();
};
const assessmentFormDrawerDialogRef = ref(null);
const handleAddAssessmentForm = (type, row) => {
  /**
   *  row里面的id实际上是orgid （1）
   *  然后修改row的id取得是上一层级列表的主键id 赋值给row里面的id（2）
   *  经沟通后端说无法增加orgid字段值，现前端做处理（注意赋值顺序）
   */
  let rowCopy = { ...row, orgId: row.id, id: upRows.value.id };

  assessmentFormDrawerDialogRef.value.openDrawer(type, rowCopy);
};

// 监理考核表
const jlAssessmentFormDrawerDialogRef = ref(null);
const handleAddJlAssessmentForm = (type, row) => {
  /**
   *  row里面的id实际上是orgid （1）
   *  然后修改row的id取得是上一层级列表的主键id 赋值给row里面的id（2）
   *  经沟通后端说无法增加orgid字段值，现前端做处理（注意赋值顺序）
   */
  let rowCopy = { ...row, orgId: row.id, id: upRows.value.id };

  jlAssessmentFormDrawerDialogRef.value.openDrawer(type, rowCopy);
};
defineExpose({
  openDrawer,
});
</script>

<style lang="scss" scoped>
.bidSectionGroup {
  padding-bottom: 10px;
}
.bidSectionGroupItem {
  margin-bottom: 10px;
  background-color: #f7f7f7;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  // margin-bottom: 10px;

  .bidSection {
    width: 49.9%;
    display: flex;
    flex-direction: column;
    // background-color: #f7f7f7;
    padding: 10px 10px 10px 10px;

    .bidSectionItem {
      margin-bottom: 10px;
      background-color: #fff;
      padding: 10px;
      border-radius: 8px;
      // 如果不希望最后一个卡片也有间距，可以使用下面的伪类
      &:last-child {
        margin-bottom: 0;
      }
      // display: flex;
      // flex-direction: row;
      // align-items: center;
      // justify-content: space-between;
      // flex-direction: column;
      .bidSectionContent {
        width: 82%;
        display: flex;
        align-items: center;
        // flex-direction: column;
        p {
          margin: 0;
        }
      }
    }
  }
}
</style>
