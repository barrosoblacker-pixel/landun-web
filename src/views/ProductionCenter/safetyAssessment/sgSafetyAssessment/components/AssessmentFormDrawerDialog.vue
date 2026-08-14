<template>
  <DrawerDialog v-if="drawerVisible" v-model="drawerVisible" :with-header="false" size="90%" :before-close="handleClose">
    <!-- 施工考核表 -->
    <div v-loading="loading">
      <div class="flex header-container">
        <div class="cursor-pointer flex items-center" @click="handleClose">
          <el-icon size="20" color="#3F97F8">
            <workInfoBack />
          </el-icon>
          <span style="margin-left: 15px; color: #3f97f8">返回</span>
        </div>
        <div class="tabs-wrapper">
          <el-tabs v-model="activeName" class="demo-tabs" @tab-change="handleClickTab(null, $event)">
            <el-tab-pane v-for="(item, index) in activeTab" :key="index" :label="item.label" :name="item.name"> </el-tab-pane>
          </el-tabs>
        </div>
      </div>
      <div class="drawer-container">
        <!-- :height="isAddOrUpdate == 1 ? '750px' : '800px'" -->
        <!-- height="520px" -->
        <el-scrollbar :height="activeName == 1 ? '640px' : '520px'">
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
              :data="activeName == '1' ? baseTable : activeName == '2' ? beCurrentList : activeName == '3' ? roadList : waterwayList"
              :span-method="
                (obj) => {
                  return objectSpanMethod(
                    obj,
                    activeName == '1' ? baseTable : activeName == '2' ? beCurrentList : activeName == '3' ? roadList : waterwayList
                  );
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
              <el-table-column label="扣分" align="center" prop="deductPoints" width="60"> </el-table-column>
              <el-table-column label="得分" align="center" prop="score" width="60" />
              <el-table-column label="本次不涉及" align="center" prop="doesInvolve">
                <template #header>
                  <span>本次不涉及</span>
                  <el-switch size="default" v-if="activeName != '1'" :disabled="isAddOrUpdate == 3" v-model="doesInvoTotal" />
                </template>
                <template #default="scope">
                  <el-switch
                    :disabled="isAddOrUpdate == 3 || scope.row.assessmentStatus"
                    v-model="scope.row.doesInvolve"
                    size="default"
                    @change="handleClickTab(scope.row, $event, scope.$index)" />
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
          <h3 v-else-if="activeName == '1'">内业得分：</h3>
          <h3 v-else>外业得分：（{{ activeName == '2' ? '通用部分' : activeName == '3' ? '公路部分' : activeName == '4' ? '水运部分' : '' }}）</h3>
          <table>
            <tbody>
              <tr>
                <th>实得分</th>
                <td>{{ form.actualScore || 0 }}</td>
                <th>应得分</th>
                <td>{{ form.shouldScore || 0 }}</td>
                <td colspan="2">
                  考核得分：（实得分/应得分）*100 =
                  {{
                    activeName == '5'
                      ? form.supervisionScore
                      : activeName == '1'
                        ? form.selfEvaluationScore
                          ? form.selfEvaluationScore
                          : 0
                        : form.allTotal
                          ? form.allTotal
                          : 0
                  }}
                </td>
              </tr>
              <tr>
                <th>评价人</th>
                <td colspan="3">
                  <el-select
                    v-if="activeName == '1'"
                    v-model="form.constructionBy"
                    placeholder="请选择"
                    collapse-tags
                    collapse-tags-tooltip
                    clearable
                    :disabled="isAddOrUpdate == 3"
                    @change="handleSelect"
                    style="width: 240px"
                    multiple>
                    <el-option v-for="dict in headList" :key="dict.value" :label="dict.label" :value="dict.value" />
                  </el-select>
                  <el-select
                    v-else-if="activeName == '2'"
                    v-model="form.becurrentBy"
                    placeholder="请选择"
                    clearable
                    :disabled="isAddOrUpdate == 3"
                    @change="handleSelect"
                    style="width: 240px"
                    multiple
                    collapse-tags
                    collapse-tags-tooltip>
                    <el-option v-for="dict in headList" :key="dict.value" :label="dict.label" :value="dict.value" />
                  </el-select>
                  <el-select
                    v-else-if="activeName == '3'"
                    v-model="form.roadSectionsBy"
                    placeholder="请选择"
                    :disabled="isAddOrUpdate == 3"
                    multiple
                    collapse-tags
                    collapse-tags-tooltip
                    @change="handleSelect"
                    clearable
                    style="width: 240px">
                    <el-option v-for="dict in headList" :key="dict.value" :label="dict.label" :value="dict.value" />
                  </el-select>
                  <el-select
                    v-else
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
                    v-if="activeName == '1'"
                    v-model="form.constructionTime"
                    type="date"
                    :disabled-date="disabledDate"
                    @change="handleSelect"
                    style="width: 240px"
                    value-format="YYYY-MM-DD"
                    placeholder="年/月/日"
                    :disabled="isAddOrUpdate == 3" />
                  <el-date-picker
                    :disabled-date="disabledDate"
                    v-else-if="activeName == '2'"
                    v-model="form.becurrentTime"
                    type="date"
                    @change="handleSelect"
                    style="width: 240px"
                    :default-value="new Date()"
                    value-format="YYYY-MM-DD"
                    placeholder="年/月/日"
                    :disabled="isAddOrUpdate == 3" />
                  <el-date-picker
                    :disabled-date="disabledDate"
                    v-else-if="activeName == '3'"
                    v-model="form.roadSectionsTime"
                    type="date"
                    @change="handleSelect"
                    :default-value="new Date()"
                    style="width: 240px"
                    value-format="YYYY-MM-DD"
                    placeholder="年/月/日"
                    :disabled="isAddOrUpdate == 3" />

                  <el-date-picker
                    :disabled-date="disabledDate"
                    v-else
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
        <div v-if="activeName != '1' && activeName != '5'">
          <h3>外业总得分：</h3>
          <table>
            <tbody>
              <tr>
                <th>实得分</th>
                <td>{{ form.actualScoreW || 0 }}</td>
                <th>应得分</th>
                <td>{{ form.shouldScoreW || 0 }}</td>
                <td colspan="2">考核得分：（实得分/应得分）*100 = {{ form.roadSectionsTimeW || 0 }}</td>
              </tr>
              <tr>
                <th>评价人</th>
                <td colspan="3">
                  <!-- 外业评价人 -->
                  <el-select
                    v-model="form.becurrentByW"
                    placeholder="请选择"
                    clearable
                    style="width: 240px"
                    collapse-tags-tooltip
                    :disabled="isAddOrUpdate == 3"
                    multiple
                    collapse-tags>
                    <el-option v-for="dict in headList" :key="dict.value" :label="dict.label" :value="dict.value" />
                  </el-select>
                </td>
                <th>考评日期</th>
                <td>
                  <el-date-picker
                    :disabled-date="disabledDate"
                    v-model="form.becurrentTimeW"
                    type="date"
                    style="width: 240px"
                    value-format="YYYY-MM-DD"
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
import { ref, computed } from 'vue';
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
const activeName = ref('1');
const formLoading = ref(false);
const baseTable = ref([]); //activeName为1时的表格数据
const beCurrentList = ref([]); //activeName为2时的表格数据
const roadList = ref([]); //activeName为3时的表格数据
const waterwayList = ref([]); //activeName为4时的表格数据
const activeTab = ref([
  {
    label: '施工单位基础管理',
    name: '1',
  },
  {
    label: '施工现场（通用部分）',
    name: '2',
  },
  {
    label: '施工现场（公路部分）',
    name: '3',
  },
  {
    label: '施工现场（水运部分）',
    name: '4',
  },
]);
const form = ref({});
const loading = ref(false);
const drawerVisible = ref(false);
const handleClose = () => {
  form.value = {};
  activeName.value = '1';
  drawerVisible.value = false;
  emit('refresh-list'); // 刷新列表
  // resetForm();
};
// 1. 获取当前活跃页签对应的表格数据源
const currentTableData = computed(() => {
  switch (activeName.value) {
    case '1':
      return baseTable.value;
    case '2':
      return beCurrentList.value;
    case '3':
      return roadList.value;
    case '4':
      return waterwayList.value;
    default:
      return [];
  }
});

// 2. 核心联动逻辑
const doesInvoTotal = computed({
  get() {
    const list = currentTableData.value;
    if (!list || list.length === 0) return false;
    // 全选逻辑：只有当列表里每一项的 doesInvolve 都是 true 时，总开关才亮
    return list.every((item) => item.doesInvolve);
  },
  set(val) {
    // 联动逻辑：点击总开关，把当前 Tab 下所有行的状态同步
    currentTableData.value.forEach((item) => {
      // 如果这一行已经被锁定(assessmentStatus为true)，通常不随总开关变动
      if (!item.assessmentStatus) {
        item.doesInvolve = val;
      }
    });
    // 状态改变后，手动调用你原本的计算分数方法，确保底部得分实时更新
    handleClickTab();
  },
});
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
  if (activeName.value == '1') {
    // 自动计算实得分、应得分、考核得分
    baseTable.value.forEach((item) => {
      if (!item.doesInvolve) {
        actualScore += item.score;
        shouldScore += item.fraction;
      }
    });
    form.value.selfEvaluationScore = transNanData(((actualScore / shouldScore) * 100).toFixed(2));
    form.value.roadSectionsByW = transNanData(((actualScore / shouldScore) * 100).toFixed(2));
  } else if (activeName.value == '2') {
    // 自动计算实得分、应得分、考核得分
    beCurrentList.value.forEach((item) => {
      if (!item.doesInvolve) {
        actualScore += item.score;
        shouldScore += item.fraction;
      }
    });
  } else if (activeName.value == '3') {
    // 自动计算实得分、应得分、考核得分
    roadList.value.forEach((item) => {
      if (!item.doesInvolve) {
        actualScore += item.score || 0;
        shouldScore += item.fraction;
      }
    });
  } else if (activeName.value == '4') {
    // 自动计算实得分、应得分、考核得分
    waterwayList.value.forEach((item) => {
      if (!item.doesInvolve) {
        actualScore += item.score;
        shouldScore += item.fraction;
      }
    });
  }
  form.value.actualScore = actualScore;
  form.value.shouldScore = shouldScore;
  form.value.allTotal = transNanData(((actualScore / shouldScore) * 100).toFixed(2));
  // 计算外业总得分
  let actualScoreW = 0;
  let shouldScoreW = 0;
  // if (activeName.value != '1') {
  // 自动计算实得分、应得分、考核得分
  beCurrentList.value.forEach((item) => {
    if (!item.doesInvolve) {
      actualScoreW += item.score;
      shouldScoreW += item.fraction;
    }
  });
  // 自动计算实得分、应得分、考核得分
  roadList.value.forEach((item) => {
    if (!item.doesInvolve) {
      actualScoreW += item.score;
      shouldScoreW += item.fraction;
    }
  });
  // 自动计算实得分、应得分、考核得分
  waterwayList.value.forEach((item) => {
    if (!item.doesInvolve) {
      actualScoreW += item.score;
      shouldScoreW += item.fraction;
    }
  });

  form.value.actualScoreW = actualScoreW;
  form.value.shouldScoreW = shouldScoreW;
  form.value.roadSectionsTimeW = transNanData(((actualScoreW / shouldScoreW) * 100).toFixed(2));

  createDefaultEvaluator();
};

// 评价人列表
const headList = ref([]);
// 查询当前项目下的人
const getHeaderList = async () => {
  // ✅ 修复：判断 orgId 是否有效（不为空、不为空白字符串）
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
  // 定义所有需要检查的评价人字段映射
  const allFields = {
    constructionBy: '1', // 内业
    becurrentBy: '2', // 通用
    roadSectionsBy: '3', // 公路
    waterTransportBy: '4', // 水运
    becurrentByW: 'W', // 外业总
  };

  // 遍历所有字段进行填充
  Object.keys(allFields).forEach((fieldName) => {
    // 只有当字段没有值（null, undefined）或者数组为空时才填充
    if (!form.value[fieldName] || (Array.isArray(form.value[fieldName]) && form.value[fieldName].length === 0)) {
      form.value[fieldName] = [currentUserId];
    }
  });
};
// 修改评价人和时间调接口
const handleSelect = async () => {
  const res = await assessmentNnameUpdate(form.value);
  ElMessage.success(res.msg ?? '修改成功');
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
    //CONSTRUCTION_COMPANY 施工
    const res = await constructionAssessment({ id: item.id, bidSectionType: 'CONSTRUCTION_COMPANY', projectId: item.projectId, orgId: item.orgId });
    // 1. 重要：在填充新数据前清空所有旧列表数据
    baseTable.value = [];
    beCurrentList.value = [];
    roadList.value = [];
    waterwayList.value = [];
    constructionAssessmentList.value = [];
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
      'constructionTime', // 内业日期
      'becurrentTime', // 通用日期
      'roadSectionsTime', // 公路日期
      'waterTransportTime', // 水运日期
      'becurrentTimeW', // 外业总得分日期
    ];

    dateFields.forEach((field) => {
      // 只有当字段本身没有值（接口未返回）时，才填充今天
      if (!form.value[field]) {
        form.value[field] = today;
      }
    });
    // 施工
    constructionAssessmentList.value.forEach((item) => {
      if (item.type == '1') {
        baseTable.value.push(item);
      } else if (item.type == '2') {
        beCurrentList.value.push(item);
      } else if (item.type == '3') {
        roadList.value.push(item);
      } else {
        waterwayList.value.push(item);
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
  if (activeName.value == '1') {
    // 自动计算每一行得分
    if (value <= baseTable.value[index].fraction) {
      baseTable.value[index].score = baseTable.value[index].fraction - value;
    } else {
      baseTable.value[index].score = 0;
    }
    handleClickTab(baseTable.value[index]);
  } else if (activeName.value == '2') {
    if (value <= beCurrentList.value[index].fraction) {
      beCurrentList.value[index].score = beCurrentList.value[index].fraction - value;
    } else {
      beCurrentList.value[index].score = 0;
    }
    handleClickTab(beCurrentList.value[index]);
  } else if (activeName.value == '3') {
    if (value <= roadList.value[index].fraction) {
      roadList.value[index].score = roadList.value[index].fraction - value;
    } else {
      roadList.value[index].score = 0;
    }
    handleClickTab(roadList.value[index]);
  } else if (activeName.value == '4') {
    if (value <= waterwayList.value[index].fraction) {
      waterwayList.value[index].score = waterwayList.value[index].fraction - value;
    } else {
      waterwayList.value[index].score = 0;
    }
    handleClickTab(waterwayList.value[index]);
  }
};
const buttonLoading = ref(false);
/** 提交按钮 */
const submitForm = async () => {
  buttonLoading.value = true;
  // form.value.orgId = userIdentity.value.orgId;
  // form.value.projectId = userIdentity.value.projectId;

  await assessmentAddOrUpdate({
    scoreList: baseTable.value.concat(beCurrentList.value, roadList.value, waterwayList.value),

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

.scoreList {
  display: flex;
  flex-wrap: wrap;
  // cursor: pointer;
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
