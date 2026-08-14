<template>
  <DrawerDialog v-if="drawerVisible" v-model="drawerVisible" :with-header="false" size="90%" :before-close="handleClose">
    <div v-loading="loading">
      <div class="flex header-container">
        <div class="cursor-pointer flex items-center" @click="handleClose">
          <el-icon size="20" color="#3F97F8">
            <workInfoBack />
          </el-icon>
          <span style="margin-left: 15px; color: #3f97f8">返回</span>
        </div>
        <div class="tabs-wrapper">
          <div>建设单位考核评价</div>
        </div>
      </div>
      <div class="drawer-container">
        <!-- :height="isAddOrUpdate == 1 ? '750px' : '800px'" -->
        <!-- height="520px" -->
        <el-scrollbar :height="'640px'">
          <el-form ref="constructionAssessmentFormRef" :model="form" style="margin: 20px">
            <el-row :gutter="10" justify="space-between" type="flex">
              <el-col :span="8">
                <el-form-item label="项目名称：" prop="category">
                  <el-text>{{ form.projectName }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="8" class="text-center">
                <el-form-item label="标段名称：">
                  <el-text>{{ form.code }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="8" class="text-right">
                <el-form-item label="单位名称：">
                  <el-text>{{ form.unitName }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-table
              v-loading="formLoading"
              :data="supervisorList"
              :span-method="
                (obj) => {
                  return objectSpanMethod(obj, supervisorList);
                }
              "
              border
              style="width: 100%; margin-bottom: 20px">
              <el-table-column label="类别" align="center" prop="category" />
              <el-table-column label="考核项目" align="center" prop="assessmentItems" />
              <el-table-column label="考核内容" align="center" prop="assessmentContent" width="370" />
              <el-table-column label="考核方法" align="center" prop="assessmentMethod" />
              <el-table-column label="扣分标准（点击序号扣分）" align="center" prop="deductionCriteria" width="580">
                <template #default="scope">
                  <template v-if="isAddOrUpdate != 3">
                    <div
                      class="scoreList"
                      :style="{ color: item.check ? '#c42b1c' : '', display: 'flex', flexWrap: 'wrap', cursor: 'pointer' }"
                      v-for="(item, i) in scope.row.scoreList"
                      :key="i"
                      @click="scoreItemClick(item, i, scope.row, scope.$index, 2)">
                      {{ item.desc }}
                    </div>
                  </template>

                  <template v-else>
                    <div class="scoreList" :style="{ color: item.check ? '#c42b1c' : '' }" v-for="(item, i) in scope.row.scoreList" :key="i">
                      {{ item.desc }}
                    </div>
                  </template>
                </template>
              </el-table-column>
              <el-table-column label="扣分" align="center" prop="deductPoints"> </el-table-column>
              <el-table-column label="得分" align="center" prop="score" />
              <el-table-column label="本次不涉及" align="center" prop="doesInvolve">
                <template #default="scope">
                  <el-switch
                    :disabled="isAddOrUpdate == 3 || scope.row.assessmentStatus"
                    v-model="scope.row.doesInvolve"
                    size="default"
                    @change="handleClickTab()" />
                </template>
              </el-table-column>
              <el-table-column label="扣分原因" align="center" prop="deductionPoints" width="200">
                <template #default="scope">
                  <el-input v-model="scope.row.deductionPoints" placeholder="" type="textarea" />
                </template>
              </el-table-column>
            </el-table>
          </el-form>
        </el-scrollbar>
        <div style="margin-top: 16px">
          <h3 v-if="activeName == '5'">考核得分：</h3>
          <table>
            <tbody>
              <tr>
                <th>实得分</th>
                <td>{{ form.actualScore || 0 }}</td>
                <th>应得分</th>
                <td>{{ form.shouldScore || 0 }}</td>
                <td colspan="2">
                  考核得分：（实得分/应得分）*100 =
                  {{ form.supervisionScore }}
                </td>
              </tr>
              <tr>
                <th>评价人</th>
                <td colspan="3">
                  <el-select
                    v-model="form.waterTransportBy"
                    placeholder="请选择"
                    clearable
                    style="width: 240px"
                    multiple
                    collapse-tags
                    collapse-tags-tooltip
                    @change="handleSelect"
                    :disabled="isAddOrUpdate == 3">
                    <el-option v-for="dict in headList" :key="dict.value" :label="dict.label" :value="dict.value" />
                  </el-select>
                </td>
                <th>考评日期</th>
                <td>
                  <el-date-picker
                    :disabled-date="disabledDate"
                    v-model="form.waterTransportTime"
                    type="date"
                    style="width: 240px"
                    @change="handleSelect"
                    value-format="YYYY-MM-DD"
                    :default-value="new Date()"
                    placeholder="年/月/日"
                    :disabled="isAddOrUpdate == 3" />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
    <template #footer v-if="isAddOrUpdate == 1">
      <div class="dialog-footer" style="text-align: center">
        <el-button @click="handleClose()">取 消</el-button>
        <el-button :loading="buttonLoading" type="primary" @click="submitForm()">保 存</el-button>
      </div>
    </template>
  </DrawerDialog>
</template>

<script setup>
import workInfoBack from '@/assets/icons/workInfoBack.svg?component';
import { getUnitPersonAll } from '@/data/globalData';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { assessmentNnameUpdate, constructionAssessment, assessmentAddOrUpdate } from '@/data/safetyAssessment/index.js';
import { ref } from 'vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
import dayjs from 'dayjs';
import { useSectionStore } from '@/store/sectionStore';
const { sectionId } = storeToRefs(useSectionStore());
// 获取当前年份和月份
// const year = ref(new Date().getFullYear());
// const month = ref(new Date().getMonth() + 1);
const isAddOrUpdate = ref(0); //1-新增 2-修改 3-查看
const emit = defineEmits(['refresh-list']);
const activeName = ref('5');
const formLoading = ref(false);

const supervisorList = ref([]); //activeName为5时的表格数据 监理

const form = ref({});
const loading = ref(false);
const drawerVisible = ref(false);
const handleClose = () => {
  supervisorList.value = [];
  form.value = {};
  activeName.value = '5';
  drawerVisible.value = false;
  emit('refresh-list'); // 刷新列表
};
// 打开弹框
const openDrawer = (isAddOrUpdateVal, row) => {
  isAddOrUpdate.value = isAddOrUpdateVal;
  drawerVisible.value = true;
  getHeaderList();
  handleAddScore(row);
  // if (isAddOrUpdate.value == '1') {
  //   getHeaderList();
  //   handleAddScore(row);
  // }
};
function transNanData(data) {
  //NaN数据转换
  return isNaN(data) ? 0 : data;
}
// 切换tab重新计算分数
const handleClickTab = async () => {
  let actualScore = 0;
  let shouldScore = 0;
  // 自动计算实得分、应得分、考核得分
  supervisorList.value.forEach((item) => {
    if (!item.doesInvolve) {
      actualScore += item.score;
      shouldScore += item.fraction;
    }
  });
  form.value.supervisionScore = transNanData(((actualScore / shouldScore) * 100).toFixed(2));

  form.value.actualScore = actualScore;
  form.value.shouldScore = shouldScore;
  form.value.allTotal = transNanData(((actualScore / shouldScore) * 100).toFixed(2));

  createDefaultEvaluator();
};

// 评价人列表 、

const headList = ref([]);
// 查询当前项目下的人
const getHeaderList = async () => {
  // let orgId = userIdentity.value?.orgId;
  // 如果 orgId 不存在 / 空字符串 / 空白，就用 sectionId
  // let targetOrgId = !orgId || orgId.trim() === '' ? sectionId.value : orgId;
  const res = await getUnitPersonAll({ orgIds: [sectionId.value], status: 'ACTIVE', approveStatus: 'APPROVAL' });
  if (res.code == 200) {
    headList.value = res.data.map((item) => {
      return {
        value: item.id,
        label: item.name,
      };
    });
    createDefaultEvaluator();
  }
};
//默认选中当前身份
const createDefaultEvaluator = () => {
  const currentUserId = userIdentity.value?.id;
  if (!currentUserId) return;

  // --- 修改点：不要写 const，直接赋值 ---
  // 如果你之前在函数顶部定义过 let label，这里直接写：
  let labelName = 'waterTransportBy';

  // 或者如果你想彻底解决冲突，换一个变量名（比如 labelName）
  if (!form.value[labelName] || (Array.isArray(form.value[labelName]) && form.value[labelName].length === 0)) {
    form.value[labelName] = [currentUserId];
  }

  // 处理外业总得分评价人
  // if (activeName.value !== '1') {
  //   if (!form.value.becurrentByW || (Array.isArray(form.value.becurrentByW) && form.value.becurrentByW.length === 0)) {
  //     form.value.becurrentByW = [currentUserId];
  //   }
  // }
};
// 修改评价人和时间调接口
const handleSelect = async () => {
  const res = await assessmentNnameUpdate(form.value);
  ElMessage.success(res.msg ?? '修改成功');
  console.log(res);
};
const disabledDate = (time) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return time.getTime() > today.getTime();
};
//开始评分
const constructionAssessmentList = ref([]);
const handleAddScore = async (item) => {
  try {
    const res = await constructionAssessment({ id: item.id, bidSectionType: 'CONSTRUCTION', projectId: item.projectId, orgId: item.orgId });
    // 1. 重要：在填充新数据前清空所有旧列表数据
    supervisorList.value = [];
    Object.assign(
      constructionAssessmentList.value,
      res.data.sysConstructionAssessmentNameVos.map((item) => {
        return {
          ...item,
          score: item.score == null ? item.fraction : item.score,
          doesInvolve: item.doesInvolve ? true : false,
          deductPoints: item.deductPoints ? item.deductPoints : 0,
          scoreList: createScoreList(item),
        };
      })
    );
    Object.assign(form.value, res.data.nameVo);
    form.value.projectName = form.value.projectName || '';
    form.value.code = form.value.code;
    form.value.unitName = form.value.unitName || '';
    // 自动填充日期
    const today = dayjs().format('YYYY-MM-DD');
    const dateFields = [
      'waterTransportTime', // 日期
    ];

    dateFields.forEach((field) => {
      // 只有当字段本身没有值（接口未返回）时，才填充今天
      if (!form.value[field]) {
        form.value[field] = today;
      }
    });
    // 过滤监理
    constructionAssessmentList.value.forEach((item) => {
      if (item.type == '6') {
        supervisorList.value.push(item);
      }
    });
    handleClickTab();
  } catch (error) {
    console.log(error);
  }
};
function createScoreList(item) {
  //评分列表构建
  let res = item.deductionCriteria
    .replace(/\r?\n/g, ' ')
    .split('。')
    .map((list, index) => {
      const scoreMatch = list.match(/扣 (\d+) 分/);
      let score = null;
      if (scoreMatch) {
        score = parseInt(scoreMatch[1], 10);
      }
      // 判断选中
      const choose = item.choose ? item.choose.split(',') : [];
      if (choose.includes(String(index))) {
        return { desc: list, check: true, score, category: item.category.replace(/\r?\n/g, '') };
      }
      return { desc: list, check: false, score, category: item.category.replace(/\r?\n/g, '') };
    })
    .filter((item) => item.desc);
  return res;
}
// 合并行的方法
const objectSpanMethod = ({ row, rowIndex, columnIndex }, tableData) => {
  // 1. 合并“类别”列 (第0列)
  if (columnIndex === 0) {
    if (rowIndex > 0 && row.category === tableData[rowIndex - 1].category) {
      return { rowspan: 0, colspan: 0 };
    } else {
      let rows = 1;
      for (let i = rowIndex + 1; i < tableData.length; i++) {
        if (tableData[i].category === row.category) {
          rows++;
        } else {
          break;
        }
      }
      return { rowspan: rows, colspan: 1 };
    }
  }

  // 2. 合并“考核项目”列 (第1列)
  // 注意：考核项目的合并通常是在同一个类别内部进行的
  if (columnIndex === 1) {
    if (rowIndex > 0 && row.assessmentItems === tableData[rowIndex - 1].assessmentItems && row.category === tableData[rowIndex - 1].category) {
      return { rowspan: 0, colspan: 0 };
    } else {
      let rows = 1;
      for (let i = rowIndex + 1; i < tableData.length; i++) {
        if (tableData[i].assessmentItems === row.assessmentItems && tableData[i].category === row.category) {
          rows++;
        } else {
          break;
        }
      }
      return { rowspan: rows, colspan: 1 };
    }
  }
};

function scoreItemClick(item, index1, row, index2, type, isAuto = true) {
  //评分标准项点击
  let isAction = isAuto ? row.doesInvolve : isAuto; //是否手动触发
  if (!isAction) {
    //本次不涉及关闭时才可进行扣分
    // 工作效能不计算
    if (!item.category.includes('工作效能')) {
      item.check = !item.check;
      if (item.check) {
        row.choose = row.choose ? row.choose + ',' + index1 : String(index1);
        row.deductPoints += item.score;
      } else {
        const list = row.choose.split(',');
        row.choose = list.filter((item) => item != index1).join(',');
        row.deductPoints -= item.score;
      }
      handleInputDeductPoints(row.deductPoints, row, index2); //下级及施工
    }
  }
}
// 输入扣分自动计算得分、
const handleInputDeductPoints = async (value, row, index) => {
  if (value <= supervisorList.value[index].fraction) {
    supervisorList.value[index].score = supervisorList.value[index].fraction - value;
  } else {
    supervisorList.value[index].score = 0;
  }
  handleClickTab();
};
const buttonLoading = ref(false);
/** 提交按钮 */
const submitForm = async () => {
  buttonLoading.value = true;
  // form.value.orgId = userIdentity.value.orgId;
  // form.value.projectId = userIdentity.value.projectId;

  await assessmentAddOrUpdate({
    scoreList: supervisorList.value,

    nameBo: form.value,
  }).finally(() => (buttonLoading.value = false));
  // isSelected.value = true;
  ElMessage.success('修改成功');
  // proxy?.$modal.msgSuccess('修改成功');

  // await getList();
};
// 抛出方法
defineExpose({
  openDrawer,
});
</script>

<style lang="scss" scoped>
.scoreList {
  display: flex;
  flex-wrap: wrap;
}
.header-container {
  display: flex;
  align-items: center;
  position: relative;
  height: 50px; // 根据实际高度调整
  padding: 0 20px;

  .back-btn {
    position: relative;
    z-index: 10; // 确保按钮在 tabs 之上可点击
  }

  .tabs-wrapper {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    width: auto;

    // 覆盖 Element Plus 默认的底部边框，让样式更统一
    :deep(.el-tabs__nav-wrap::after) {
      height: 0;
    }
  }
}
.drawer-container {
  .el-form-item {
    margin-bottom: 0; // 紧凑布局
  }

  // 中间项居中
  .text-center {
    display: flex;
    justify-content: center;
    :deep(.el-form-item__content) {
      justify-content: center;
    }
  }

  // 右侧项靠右
  .text-right {
    display: flex;
    justify-content: flex-end;
    :deep(.el-form-item__content) {
      justify-content: flex-end;
    }
  }
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  border: 1px solid #ddd;
  padding: 8px;
  text-align: center;
}

/* 使表头不固定 */
thead th {
  position: relative;
}

/* 添加滚动条样式 */
.table-container {
  overflow-x: auto;
}

.demo-tabs {
  // height: 430px;
  overflow-y: auto;
}

.demo-tabs > .el-tabs__content {
  padding: 32px;
  color: #6b778c;
  font-size: 32px;
  font-weight: 600;
}
</style>
