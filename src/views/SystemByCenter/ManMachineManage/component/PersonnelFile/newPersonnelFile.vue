<template>
  <div class="w-full h-full bg-[#F3F5FA] flex p-[10px] gap-[10px]" v-loading="loading">
    <div class="w-[24%] h-full bg-[#ffffff] rounded-[22px] px-[20px] pt-[20px] flex flex-col">
      <div>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="handleBack">
          <img style="width: 24px; height: 24px" src="@/assets/images/backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </div>
      <div class="flex justify-center" v-if="basicInfo?.photoFiles?.length > 0">
        <el-image fit="fill" style="width: 136px; height: 166px; border-radius: 6px" :src="defile(basicInfo?.photoFiles?.[0]?.filePath || '')" />
      </div>
      <!-- 基础信息 -->
      <div class="mt-[20px]">
        <div class="flex justify-between mb-[10px]">
          <div class="flex">
            <div>姓名：</div>
            <div>{{ basicInfo.fullName || '-' }} ({{ basicInfo.age || '-' }})</div>
          </div>
          <div class="flex">
            <div>性别：</div>
            <div>
              {{ basicInfo.sex == 'MAN' ? '男' : basicInfo.sex === 'FEMALE' ? '女' : '-' }}
            </div>
          </div>
          <div class="flex">
            <div>是否党员：</div>
            <div>
              {{ basicInfo.partyMember == true ? '是' : basicInfo.partyMember === false ? '否' : '-' }}
            </div>
          </div>
        </div>
        <div class="flex justify-between mb-[10px]">
          <div class="flex w-[33%]">
            <div>学历：</div>
            <div>
              {{ degreeFunc(basicInfo.degree) || '-' }}
            </div>
          </div>
          <div class="flex">
            <div>民族：</div>
            <div>
              {{ basicInfo.nation || '-' }}
            </div>
          </div>
          <div class="flex justify-center">
            <div>健康状况：</div>
            <div>
              {{ basicInfo.healthStatus || '-' }}
            </div>
          </div>
        </div>
        <div class="mb-[10px]">
          <div class="flex justify-between justify-center">
            <div>身份证号码：{{ basicInfo.idNo || '-' }}</div>
            <div class="text-[#258BF7] cursor-pointer" @click="handleSignatureClick($event)">电子签名</div>
          </div>
        </div>
        <div class="mb-[10px]">
          <div class="flex justify-between justify-center">
            <div>联系电话：{{ basicInfo.cellphone || '-' }}</div>
            <div>
              <el-popover placement="right-start" :width="300" trigger="click">
                <template #reference>
                  <el-button type="primary" link> 历史 </el-button>
                </template>
                <el-timeline>
                  <el-timeline-item
                    placement="top"
                    color="#008fe1"
                    v-for="(activity, index) in basicInfo.phoneNumHistory || []"
                    :key="index"
                    :timestamp="dayjs(activity.createTime || '').format('YYYY-MM-DD ')">
                    <div>
                      <p v-if="index + 1 == basicInfo.phoneNumHistory.length">{{ activity.createTime + '(初次创建)' }}</p>
                      <p v-else>{{ activity.createTime + '(更新)' }}</p>

                      <p>联系电话：{{ activity.cellphone }}</p>
                    </div>
                  </el-timeline-item>
                </el-timeline>
              </el-popover>
            </div>
          </div>
        </div>
        <div class="mb-[10px]">
          <div class="flex justify-between justify-center">
            <div>家庭地址：{{ basicInfo.address || '-' }}</div>
            <div>
              <el-popover placement="right-start" :width="300" trigger="click">
                <template #reference>
                  <el-button type="primary" link> 历史 </el-button>
                </template>
                <el-timeline>
                  <el-timeline-item
                    placement="top"
                    color="#008fe1"
                    v-for="(activity, index) in basicInfo.addressHistory || []"
                    :key="index"
                    :timestamp="dayjs(activity.createTime || '').format('YYYY-MM-DD ')">
                    <div>
                      <p v-if="index + 1 == basicInfo.addressHistory.length">{{ activity.createTime + '(初次创建)' }}</p>
                      <p v-else>{{ activity.createTime + '(更新)' }}</p>

                      <p>家庭地址：{{ activity.address }}</p>
                    </div>
                  </el-timeline-item>
                </el-timeline>
              </el-popover>
            </div>
          </div>
        </div>
        <!-- <div class="mb-[10px]">
          <div class="flex justify-between justify-center">
            <div>紧急联系人信息：{{ basicInfo.idNo || '-' }}</div>
            <div class="text-[#258BF7] cursor-pointer">电子签名</div>
          </div>
        </div> -->
      </div>
      <div class="historyWork flex-1 overflow-hidden">
        <h3 class="my-[14px]">{{ '工作经历' }}</h3>
        <el-scrollbar style="height: calc(100% - 48px)" class="pb-20px">
          <div class="historyWork_title">当前进场</div>
          <div class="historyWork_infoCard flex flex-col gap-10px pb-15px mb-2" v-for="(item, index) in workInfo" :key="index">
            <div class="dataRow">
              <div class="label">项目名称：</div>
              <div class="value">{{ item.projectName || '-' }}</div>
            </div>
            <div class="dataRow">
              <div class="label">标段号：</div>
              <div class="value">{{ item.orgCode || '-' }}</div>
            </div>
            <div class="dataRow">
              <div class="label">单位名称：</div>
              <div class="value">{{ item.orgName || '-' }}</div>
            </div>
            <div class="dataRow">
              <div class="label">作业工种：</div>
              <div class="value">{{ item.occupationName || '-' }}</div>
            </div>
            <div class="dataRow">
              <div class="label">施工队伍：</div>
              <div class="value">{{ item.constructionName || '-' }}</div>
            </div>
            <div class="dataRow">
              <div class="label">施工队伍班组：</div>
              <div class="value">{{ item.teamName || '-' }}</div>
            </div>
            <div class="infoRow">
              <div class="dataRow">
                <div class="label">进/出场日期：</div>
                {{ item.inTime ? dayjs(item.inTime).format('YYYY-MM-DD HH:mm') : '-' }}-{{
                  item.outTime ? dayjs(item.outTime).format('YYYY-MM-DD HH:mm') : '-'
                }}
              </div>
            </div>
          </div>
          <div class="historyWork_title">历史工作经历</div>
          <div v-if="historyWork.length" class="flex flex-col gap-10px pb-15px">
            <div class="historyWork_infoCard" v-for="(item, index) in historyWork" :key="index">
              <div class="dataRow">
                <div class="label">项目名称：</div>
                <div class="value">{{ item.projectName || '-' }}</div>
              </div>
              <div class="dataRow">
                <div class="label">标段号：</div>
                <div class="value">{{ item.orgCode || '-' }}</div>
              </div>
              <div class="dataRow">
                <div class="label">单位名称：</div>
                <div class="value">{{ item.orgName || '-' }}</div>
              </div>
              <div class="dataRow">
                <div class="label">作业工种：</div>
                <div class="value">{{ item.occupationName || '-' }}</div>
              </div>
              <div class="dataRow">
                <div class="label">施工队伍：</div>
                <div class="value">{{ item.constructionName || '-' }}</div>
              </div>
              <div class="dataRow">
                <div class="label">施工队伍班组：</div>
                <div class="value">{{ item.teamName || '-' }}</div>
              </div>
              <div class="infoRow">
                <div class="dataRow">
                  <div class="label">进/出场日期：</div>
                  <div class="value">
                    {{ item.inTime ? dayjs(item.inTime).format('YYYY-MM-DD HH:mm') : '-' }}-{{
                      item.outTime ? dayjs(item.outTime).format('YYYY-MM-DD HH:mm') : '-'
                    }}
                  </div>
                </div>
                <div class="action">
                  <el-popover placement="right-start" :width="300" trigger="click">
                    <template #reference>
                      <el-button type="primary" link> 历史 </el-button>
                    </template>
                    <el-timeline>
                      <el-timeline-item
                        color="#008fe1"
                        placement="top"
                        v-for="(activity, index) in item.inoutRecords || []"
                        :key="index"
                        :timestamp="activity.createTime">
                        <div>
                          {{ activity.createBy?.name }}
                          {{ activity.recordType == 'IN' ? '登记进场日期' : '登记出场日期' }}
                          <span class="text-[#3F97F8]">
                            {{ '( ' + dayjs(activity.recordTime || '').format('YYYY-MM-DD ') + ' )' }}
                          </span>
                        </div>
                      </el-timeline-item>
                    </el-timeline>
                  </el-popover>
                </div>
              </div>
            </div>
          </div>
          <el-empty :image-size="100" v-else description="暂无数据" />
        </el-scrollbar>
      </div>
    </div>
    <!-- <div class="flex-1 h-full bg-[#ffffff] rounded-[22px]"> -->
    <div class="flex-1 h-full flex flex-col gap-10px">
      <div class="flex items-center gap-10px">
        <el-select clearable @change="handleProjectChange($event, 'project')" v-model="projectValue" placeholder="选择项目" style="width: 200px">
          <el-option v-for="(item, index) in projectList" :key="index" :label="item.projectName" :value="item.projectId" />
        </el-select>
        <el-select @change="handleProjectChange($event, '')" clearable v-model="sectionValue" placeholder="标段号" style="width: 200px">
          <el-option v-for="(item, index) in sectionList" :key="index" :label="item.orgCode" :value="item.orgId" />
        </el-select>
      </div>
      <div class="w-full h-full flex gap-10px overflow-hidden">
        <div class="w-1/2 h-full flex flex-col gap-10px justify-between">
          <div class="bg-[#ffffff] p-20px rounded-[22px] h-50% overflow-hidden">
            <trainingCard class="h-full w-full" :staticInfoList="staticInfoList" :trainingList="trainingList">
              <div class="mb-[10px]">培训交底</div>
            </trainingCard>
          </div>
          <div class="w-full h-50% overflow-hidden flex flex-col gap-10px">
            <div class="bg-[#ffffff] p-20px rounded-[22px] h-49% overflow-hidden">
              <contractExaminationCard class="h-full w-full" :attachmentList="examinationList">
                <div>体检报告</div>
              </contractExaminationCard>
            </div>
            <div class="bg-[#ffffff] p-20px rounded-[22px] h-49% overflow-hidden">
              <contractExaminationCard class="h-full w-full" :attachmentList="attachmentList">
                <div>合同信息</div>
              </contractExaminationCard>
            </div>
          </div>
        </div>
        <div class="w-1/2 h-full flex flex-col gap-10px justify-between">
          <div class="bg-[#ffffff] p-20px rounded-[22px] h-50%">
            <hiddenDangerCard class="h-full" :hiddenDangerStatistics="hiddenDangerStatistics" :hiddenDangerList="hiddenDangerList">
              <div class="mb-[10px]">隐患内部报告</div>
            </hiddenDangerCard>
          </div>
          <div class="bg-[#ffffff] p-20px rounded-[22px] h-50%">
            在线学习趋势
            <div class="h-100% flex justify-center">
              <el-empty :image-size="50" description="暂无数据" />
            </div>
          </div>
        </div>
      </div>
      <div class="w-full h-32% bg-[#ffffff] rounded-[22px] overflow-hidden">
        <certificateCard class="h-full" :holdCertificateTable="holdCertificateTable">
          <div>持证信息</div>
        </certificateCard>
      </div>
    </div>
    <!-- 电子签名 弹窗 -->
    <SignatureDialog ref="signatureDialogRef" v-model="signatureDialogVisible" />
  </div>
</template>

<script setup>
import hiddenDangerCard from './component/hiddenDangerCard.vue';
import trainingCard from './component/trainingCard.vue';
import contractExaminationCard from './component/contractExaminationCard.vue';
import certificateCard from './component/certificateCard.vue';
import SignatureDialog from './SignatureDialog.vue';
import { defile } from '@/utils/jsencrypt';
import { ref, onMounted } from 'vue';
import dayjs from 'dayjs';
import { router } from '@/router';
import { orgPersonDetail } from '@/data/ManMachineManage/PersonnelManagementPage.js';
import {
  getWorkExperience,
  queryCertificateList,
  queryProjectOrgs,
  archiveQueryContractList,
  archiveQueryHealthReportList,
  archiveQueryStatistics,
  archiveQueryTrainingList,
  archiveQueryHiddenDangerStatistics,
  archiveQueryHiddenDangerList,
} from '@/data/ManMachineManage/personnelFile';
import { personInventoryGetDetail } from '@/data/Archives/index';
import { educationEnum } from '../PersonnelEnum';

import { useLoading } from '@/composables/useLoading';
const { loading } = useLoading();

const signatureDialogVisible = ref(false);
const signatureDialogRef = ref();

const handleSignatureClick = (event) => {
  signatureDialogRef.value?.handleViewSignature(event, basicInfo.value.accountId);
};

const projectList = ref([]);
const projectValue = ref('');
const sectionValue = ref('');
const sectionList = ref([]);

// 根据项目选择标段
const handleProjectChange = (val, typeProject) => {
  if (typeProject == 'project') {
    if (val) {
      sectionValue.value = '';
      sectionList.value = projectList.value.find((item) => item.projectId === val)?.orgInfoDTOList || [];
    } else {
      sectionValue.value = '';
      sectionList.value = [];
    }
  }
  loading.value = true;
  queryCertificateListFunc(); //根据项目标段查询持证信息
  archiveQueryContractListFunc(); //根据项目标段查询合同信息
  archiveQueryHealthReportListFunc(); //根据项目标段查询体检信息
  archiveQueryStatisticsFunc(); //根据项目标段查询培训交底统计数据
  archiveQueryTrainingListFunc(); //根据项目标段查询培训交底数据
  archiveQueryHiddenDangerStatisticsFunc(); //根据项目标段查询隐患内部报告统计数据
  archiveQueryHiddenDangerListFunc(); //根据项目标段查询隐患内部报告列表
  loading.value = false;
};
// 查询人员经历的项目标段
const queryProjectOrgsFunc = async () => {
  if (basicInfo.value.idNo) {
    let params = {
      idNo: basicInfo.value.idNo,
    };
    queryProjectOrgs(params).then((res) => {
      projectList.value = res.data || [];
    });
  }
};
// 查询人员合同数据
const attachmentList = ref([]);
const archiveQueryContractListFunc = async () => {
  if (basicInfo.value.idNo) {
    let params = {
      idNo: basicInfo.value.idNo,
      projectId: projectValue.value ?? '',
      orgId: sectionValue.value ?? '',
    };
    archiveQueryContractList(params).then((res) => {
      attachmentList.value = res.data || [];
    });
  }
};
// 查询人员体检数据
const examinationList = ref([]);
const archiveQueryHealthReportListFunc = async () => {
  if (basicInfo.value.idNo) {
    let params = {
      idNo: basicInfo.value.idNo,
      projectId: projectValue.value ?? '',
      orgId: sectionValue.value ?? '',
    };
    archiveQueryHealthReportList(params).then((res) => {
      examinationList.value = res.data || [];
    });
  }
};
// 查询人员培训交底统计数据
const staticInfoList = ref([]);
const archiveQueryStatisticsFunc = async () => {
  if (basicInfo.value.idNo) {
    let params = {
      idNo: basicInfo.value.idNo,
      projectId: projectValue.value ?? '',
      orgId: sectionValue.value ?? '',
    };
    archiveQueryStatistics(params).then((res) => {
      staticInfoList.value = res.data || [];
    });
  }
};
// 查询人员培训数据列表
const trainingList = ref([]);
const archiveQueryTrainingListFunc = async () => {
  if (basicInfo.value.idNo) {
    let params = {
      idNo: basicInfo.value.idNo,
      projectId: projectValue.value ?? '',
      orgId: sectionValue.value ?? '',
    };
    archiveQueryTrainingList(params).then((res) => {
      trainingList.value = res.data || [];
    });
  }
};
//获取隐患内部报告数据
const hiddenDangerStatistics = ref([]);
const hiddenDangerList = ref([]);
const archiveQueryHiddenDangerStatisticsFunc = async () => {
  if (basicInfo.value.idNo) {
    let params = {
      idNo: basicInfo.value.idNo,
      projectId: projectValue.value ?? '',
      orgId: sectionValue.value ?? '',
    };
    archiveQueryHiddenDangerStatistics(params).then((res) => {
      hiddenDangerStatistics.value = [
        {
          name: '报告次数',
          num: res.data?.numberReports || 0,
        },
        {
          name: '审核通过',
          num: res.data?.approved || 0,
        },
        {
          name: '累计奖励',
          num: res.data?.accumulatedRewards || 0,
        },
      ];
    });
  }
};
// 查询人员隐患内部报告列表
const archiveQueryHiddenDangerListFunc = async () => {
  if (basicInfo.value.idNo) {
    let params = {
      idNo: basicInfo.value.idNo,
      projectId: projectValue.value ?? '',
      orgId: sectionValue.value ?? '',
    };
    archiveQueryHiddenDangerList(params).then((res) => {
      hiddenDangerList.value = res.data || [];
    });
  }
};

// 基础人员信息
const basicInfo = ref({
  photoFiles: [],
});
const degreeFunc = (valueType) => {
  if (valueType) {
    return educationEnum.find((item) => item.value === valueType)?.label;
  } else {
    return '-';
  }
};
// 返回事件
function handleBack() {
  historyWork.value = [];
  basicInfo.value = {};
  let routeUrl = router.resolve({
    path: fromPath.value,
  });
  // 若当前窗口已打开则聚焦该窗口，否则打开新窗口
  window.open(routeUrl.href, 'LANDUN_SYSTEM');
  window.close();
}
const curType = ref(null); //1是从档案库进来的
onMounted(() => {
  // 窗口标识
  window.name = 'PEOPLE_ARCHIVES';
  const urlParams = new URLSearchParams(window.location.search);
  peopleId.value = urlParams.get('curId');
  fromPath.value = urlParams.get('fromPath');
  curType.value = urlParams.get('curType');
  initPageData();
});
let peopleId = ref(null);
let fromPath = ref(null);
//初始化页面数据
function initPageData() {
  // loading.value = true;
  getDeviceDetail();
}
function getDeviceDetail() {
  loading.value = true;
  if (curType.value == 1) {
    personInventoryGetDetail(peopleId.value)
      .then((res) => {
        basicInfo.value = res.data || {};
        getWorkInfo();
      })
      .finally(() => {
        // loading.value = false;
      });
  } else {
    orgPersonDetail(peopleId.value)
      .then((res) => {
        basicInfo.value = res.data || {};
        getWorkInfo();
      })
      .finally(() => {
        // loading.value = false;
      });
  }
}
// 工作信息
const historyWork = ref([]);
const workInfo = ref({});
// 获取人员工作信息
function getWorkInfo() {
  getWorkExperience(basicInfo.value.idNo).then(async (res) => {
    loading.value = true;
    let arr = res.data || [];
    workInfo.value = arr.filter((item) => !item.isHistory); //当前经历
    historyWork.value = arr.filter((item) => item.isHistory); //历史经历
    await queryProjectOrgsFunc(); //查询人员经历的项目标段
    await queryCertificateListFunc(); //查询人员持证信息
    await archiveQueryContractListFunc(); //根据项目标段查询合同信息
    await archiveQueryHealthReportListFunc(); //根据项目标段查询体检信息
    await archiveQueryStatisticsFunc(); //根据项目标段查询培训交底统计数据
    await archiveQueryTrainingListFunc(); //根据项目标段查询培训交底数据
    await archiveQueryHiddenDangerStatisticsFunc(); //根据项目标段查询隐患内部报告统计数据
    await archiveQueryHiddenDangerListFunc(); //根据项目标段查询隐患内部报告列表
    loading.value = false;
  });
}
// 获取持证信息列表
const holdCertificateTable = ref([]);
const queryCertificateListFunc = async () => {
  await queryCertificateList({ idNo: basicInfo.value.idNo, projectId: projectValue.value || '', orgId: sectionValue.value || '' }).then((res) => {
    holdCertificateTable.value = res.data || [];
  });
};
</script>

<style lang="scss" scoped>
.dataRow {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  .value {
    flex: 1;
  }
  .elValue {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}
.historyWork {
  &_title {
    color: #9f9999;
    height: 30px;
    display: flex;
    align-items: center;
  }
  &_infoCard {
    background-color: #f7f7f7;
    padding: 12px;
    border-radius: 6px;
    gap: 8px;
    .infoRow {
      display: flex;
      justify-content: space-between;
      .action {
        cursor: pointer;
        color: #18aafc;
      }
    }
  }
}
</style>
