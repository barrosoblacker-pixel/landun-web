<template>
  <!-- 下级考核弹窗 -->
  <DefaultDialog width="40%" :title="title" v-model="drawerOpen" destroy-on-close style="padding: 0 10px" @close="cancel">
    <el-form v-loading="loading" v-if="title != '详情'" ref="checkFormRef" :model="form" :rules="rules" label-width="80px" label-position="top">
      <el-row :gutter="40">
        <el-col :span="12">
          <el-form-item label="考核名称" prop="name">
            <el-input v-model="form.name" placeholder="请输入" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="考核月份" prop="assessmentMonth">
            <el-date-picker class="!w-100%" disabled v-model="form.assessmentMonth" type="month" value-format="YYYY-MM" placeholder="请选择" />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="40">
        <el-col :span="24">
          <el-form-item label="考核标段" prop="engineering" class="bidSectionGroup-container">
            <template #label>
              <div class="flex justify-between items-center w-100%">
                <span>考核标段</span>
                <el-checkbox v-model="checkedAll" label="全部选择" size="large" @change="changeCheckedAll" />
              </div>

              <!-- <div class="checkBox">
                <div>考核标段</div>
                <el-checkbox v-model="checkedAll" label="全部选择" size="large" @change="changeCheckedAll" />
              </div> -->
            </template>

            <div class="bidSectionGroup">
              <div class="bidSectionGroupItem" v-for="item in bidSectionGroupList" :key="item.id">
                <div class="bidSection">
                  <div class="bidSectionItem" v-for="(dict1, index) in item.parentList" :key="index">
                    <div class="bidSectionContent">
                      <p>{{ dict1.code }}</p>
                      -
                      <p>{{ dict1.name }}</p>
                      <!-- <p>监理单位：{{ dict1.name }}</p> -->
                    </div>
                    <el-checkbox v-if="dict1.state" v-model="dict1.checked" label="" size="large" @change="changeChecked($event, dict1)" />
                  </div>
                </div>
                <div class="bidSection">
                  <div class="bidSectionItem" v-for="(dict2, index) in item.childList" :key="index">
                    <div class="bidSectionContent">
                      <p>{{ dict2.code }}</p>
                      -
                      <p>{{ dict2.name }}</p>
                      <!-- <p>施工单位：{{ dict2.name }}</p> -->
                    </div>
                    <el-checkbox v-if="dict2.state" v-model="dict2.checked" label="" size="large" @change="changeChecked($event, dict2)" />
                  </div>
                </div>
              </div>
            </div>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <div class="dialog-footer" style="text-align: center" v-if="title != '详情'">
        <el-button @click="cancel">取消</el-button>
        <el-button type="primary" @click="submitCheckForm()" :disabled="loading">确定</el-button>
      </div>
    </template>
    <div v-if="title == '详情'">
      <el-row :gutter="40" v-loading="loading">
        <el-col :span="24">
          <div class="mb-4">
            <span class="font-bold">考核名称：</span>
            <span>{{ form.name }}</span>
          </div>
          <div class="mb-4">
            <span class="font-bold">考核月份：</span>
            <span>{{ form.assessmentMonth }}</span>
          </div>
        </el-col>
        <el-col :span="24">
          <div class="mb-4">
            <span class="font-bold">考核标段：</span>
            <span>{{ form.orgNames }}</span>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="mb-4">
            <span class="font-bold">创建人：</span>
            <span>{{ form.createBy?.name }}</span>
          </div>
        </el-col>
        <el-col :span="12">
          <div class="mb-4">
            <span class="font-bold">创建时间：</span>
            <span>{{ form.createTime }}</span>
          </div>
        </el-col>
      </el-row>
    </div>
  </DefaultDialog>
</template>

<script setup>
import { assessmentNnameAdd, assessmentNnameUpdate, assessmentNnameDetail, correspondenceList } from '@/data/safetyAssessment/index.js';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import { ref } from 'vue';
const { userIdentity } = storeToRefs(useUserStore());

const checkedAll = ref(false);

const bidSectionGroupList = ref([]); //页面展示的监理和施工标段列表
const bidSectionGroupListById = ref([]); //提交后台的标段列表
// 查询监理标段施工单位
const correspondenceListFunc = async () => {
  await correspondenceList().then((res) => {
    bidSectionGroupList.value = res.data;
  });
};
// 改变勾选标段
const changeChecked = (e, row) => {
  row.checked = e;
  if (e) {
    // 避免重复添加
    if (!bidSectionGroupListById.value.some((item) => item.id === row.id)) {
      bidSectionGroupListById.value.push(row);
    }
  } else {
    // 修正：过滤掉当前取消勾选的项
    bidSectionGroupListById.value = bidSectionGroupListById.value.filter((item) => item.id !== row.id);
  }
};
// 勾选/取消勾选全部标段
const changeCheckedAll = (e) => {
  const allSelected = [];
  bidSectionGroupList.value.forEach((item) => {
    item.parentList.forEach((list) => {
      list.checked = e;
      if (e) allSelected.push(list);
    });
    item.childList.forEach((list) => {
      list.checked = e;
      if (e) allSelected.push(list);
    });
  });

  bidSectionGroupListById.value = e ? allSelected : [];
};
// 抛出事件给父组件刷新数据
const emit = defineEmits(['refreshList']);
const loading = ref(false);
const form = ref({
  name: '',
  assessmentMonth: '',
});
const rules = ref({
  name: [{ required: true, message: '请输入考核名称', trigger: 'change' }],
  assessmentMonth: [{ required: true, message: '请输入考核月份', trigger: 'change' }],
  engineering: [
    {
      required: true,
      trigger: 'blur',
      validator(rule, value, callback) {
        if (value || (bidSectionGroupListById.value && bidSectionGroupListById.value.length > 0)) {
          callback(undefined); // 校验成功，不传错误信息
        } else {
          callback(new Error('考核标段不能为空'));
        }
      },
    },
  ],
});
const drawerOpen = ref(false);

/** 取消按钮 */
const cancel = () => {
  // reset();
  loading.value = false;
  drawerOpen.value = false;
  checkedAll.value = false;
};
// 获取当前年份和月份
const year = ref(new Date().getFullYear());
const month = ref(new Date().getMonth() + 1);
// 打开抽屉
const title = ref('');
const openDrawer = async (valTitle, row) => {
  form.value = {};
  title.value = valTitle;
  drawerOpen.value = true;
  if (row?.id) {
    loading.value = true;
    await correspondenceListFunc();
    await assessmentNnameDetail({ id: row.id }).then((res) => {
      form.value.name = res.data.name;
      form.value.assessmentMonth = res.data.assessmentMonth;
      form.value.id = res.data.id;
      form.value.orgId = res.data.orgId;
      form.value.projectId = res.data.projectId;
      form.value.assessmentType = res.data.assessmentType;
      // 回显选中状态根据res.data.lowDept
      const lowDept = res.data.lowDept ? res.data.lowDept.split(',') : [];
      const selectedList = []; // 临时存放选中的项
      bidSectionGroupList.value.forEach((item) => {
        item.parentList.forEach((list) => {
          if (lowDept.includes(list.id)) {
            list.checked = true;
            selectedList.push(list); // 同步到提交数组
          }
        });
        item.childList.forEach((list) => {
          if (lowDept.includes(list.id)) {
            list.checked = true;
            selectedList.push(list); // 同步到提交数组
          }
        });
      });
      bidSectionGroupListById.value = selectedList; // 关键：赋值给提交变量

      if (valTitle == '详情') {
        form.value.createBy = res.data.createBy;
        form.value.createTime = res.data.createTime;
        form.value.orgNames = res.data.orgNames;
      }
      loading.value = false;
    });
  } else {
    correspondenceListFunc();
    form.value.name = year.value + '年度' + month.value + '月平安工地考核评价';
    form.value.assessmentMonth = year.value + '-' + (month.value < 10 ? '0' + month.value : month.value);
  }
};
const checkFormRef = ref(null);
const submitCheckForm = () => {
  // 提交表单
  checkFormRef.value.validate((valid) => {
    if (valid) {
      loading.value = true;
      const lowDept = bidSectionGroupListById.value.map((item) => item.id).join(','); //下级标段的ID

      if (form.value.id) {
        assessmentNnameUpdate({ ...form.value, lowDept: lowDept }).then((res) => {
          ElMessage.success(res.msg);
          loading.value = false;
          // 刷新父组件数据
          emit('refreshList');
        });
      } else {
        //SELF_ASSESSMENT = "自评考核"; SUBORDINATE_EVALUATION = "下级考核";
        // 提交表单
        // const lowDept = bidSectionGroupListById.value.map((item) => item.id).join(','); //下级标段的ID
        assessmentNnameAdd({
          ...form.value,
          lowDept: lowDept,
          assessmentType: 'SUBORDINATE_EVALUATION',
          orgId: userIdentity.value?.orgId,
          projectId: userIdentity.value?.projectId,
        }).then((res) => {
          loading.value = false;
          ElMessage.success(res.msg);
          // 刷新父组件数据
          emit('refreshList');
        });
      }

      cancel();
    } else {
      console.log('校验失败');
    }
  });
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
  background-color: #f7f7f7;

  display: flex;
  flex-direction: row;
  justify-content: space-between;
  margin-bottom: 10px;

  .bidSection {
    width: 49.9%;
    display: flex;
    flex-direction: column;
    // background-color: #f7f7f7;
    padding: 10px 10px 10px 10px;

    .bidSectionItem {
      // margin-bottom: 10px;
      background-color: #fff;
      padding: 10px;
      border-radius: 8px;
      display: flex;
      flex-direction: row;
      align-items: center;
      justify-content: space-between;

      .bidSectionContent {
        width: 82%;
        display: flex;
        // flex-direction: column;
        p {
          margin: 0;
        }
      }
    }
  }
}
// .checkBox {
//   position: absolute;
//   top: -40%;
//   right: 0;
// }

.bidSectionGroup-container {
  :deep(.el-form-item__label) {
    // position: relative;
    width: 100%;
    display: flex;
    align-items: center;
    // justify-content: space-between;
  }
  :deep(.el-form-item__content) {
    // display: none;
    display: block;
  }
}
</style>
