<template>
  <div class="workBox w-full h-full flex flex-col mt-[-7px]" v-loading="loading">
    <div class="header">
      <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="handleBack">
        <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
        <div style="color: #027efa">{{ '返回' }}</div>
      </div>
      <div class="header_title">{{ `人员档案` }}</div>
    </div>
    <div class="workInfo_content h-full">
      <!-- 基础人员信息 -->
      <div class="infoBox">
        <div class="base-info">
          <div class="zBox" v-if="basicInfo.lease">
            <img class="blurImg" src="@/assets/icons/deviceZhuIcon.svg?url" alt="" />
          </div>
          <div class="base-info_title">基础信息</div>
          <div class="flex">
            <div class="base-info_left">
              <div class="dataRow">
                <div class="label">姓名：</div>
                <div class="value">{{ basicInfo.fullName || '-' }}</div>
              </div>
              <div class="dataRow">
                <div class="label">性别：</div>
                <div class="elValue">
                  <el-tooltip class="box-item" effect="dark" :content="basicInfo.sex === '0' ? '男' : '女'" placement="top-start">
                    {{ basicInfo.sex == 'MAN' ? '男' : basicInfo.sex === 'FEMALE' ? '女' : '-' }}
                  </el-tooltip>
                </div>
              </div>
              <div class="dataRow">
                <div class="label">年龄：</div>
                <div class="elValue">
                  <el-tooltip class="box-item" effect="dark" :content="String(basicInfo.age)" placement="top-start">
                    {{ basicInfo.age || '-' }}
                  </el-tooltip>
                </div>
              </div>
              <div class="dataRow">
                <div class="label">学历：</div>
                <div class="elValue">
                  <el-tooltip class="box-item" effect="dark" :content="degreeFunc(basicInfo.degree)" placement="top-start">
                    {{ degreeFunc(basicInfo.degree) || '-' }}
                  </el-tooltip>
                </div>
              </div>
              <div class="dataRow">
                <div class="label">健康状况：</div>
                <div class="elValue">
                  <el-tooltip class="box-item" effect="dark" :content="basicInfo.healthStatus" placement="top-start">
                    {{ basicInfo.healthStatus || '-' }}
                  </el-tooltip>
                </div>
              </div>
              <div class="dataRow">
                <div class="label">民族：</div>
                <div class="elValue">
                  <el-tooltip class="box-item" effect="dark" :content="basicInfo.nation" placement="top-start">
                    {{ basicInfo.nation || '-' }}
                  </el-tooltip>
                </div>
              </div>
            </div>

            <div class="base-info_right" v-if="basicInfo?.photoFiles?.length > 0">
              <el-image fit="fill" style="width: 85%; height: 85%; border-radius: 6px" :src="defile(basicInfo?.photoFiles?.[0]?.filePath || '')" />
            </div>
          </div>
          <div class="footer">
            <div class="dataRow">
              <div class="label">联系电话：</div>
              <div class="value">
                {{ basicInfo.cellphone || '-' }}
              </div>
              <div class="action">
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
            <div class="dataRow">
              <div class="label">身份证号码：</div>
              <div class="value">
                {{ basicInfo.idNo || '-' }}
              </div>
              <!-- <div class="action">
                <el-button type="primary" link> 历史 </el-button>
              </div> -->
            </div>
            <div class="dataRow">
              <div class="label">家庭地址：</div>
              <div class="value">
                {{ basicInfo.address || '-' }}
              </div>
              <div class="action">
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
        </div>
        <div class="historyWork">
          <h2>{{ '工作经历' }}</h2>
          <el-scrollbar height="50vh">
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
            <el-empty :image-size="120" v-else description="暂无数据" />
          </el-scrollbar>
        </div>
      </div>

      <div class="rightBox h-full flex flex-col">
        <div class="staticBox">
          <deviceWorkStatic ref="deviceWorkStaticRef" />
        </div>
        <div class="fileInfo h-full" v-if="basicInfo.idNo">
          <deviceFile ref="deviceFileRef" :peopleIdNo="basicInfo.idNo" />
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { defile } from '@/utils/jsencrypt';
import { useLoading } from '@/composables/useLoading';
import { ref, onMounted } from 'vue';
import { orgPersonDetail } from '@/data/ManMachineManage/PersonnelManagementPage.js';
import { getWorkExperience } from '@/data/ManMachineManage/personnelFile';
import { personInventoryGetDetail } from '@/data/Archives/index';
import dayjs from 'dayjs';
import { educationEnum } from '../PersonnelEnum';
import deviceFile from './component/peopleFile.vue';
import deviceWorkStatic from './component/peopleWorkStatic.vue';
import { router } from '@/router';
const { loading } = useLoading();
// 设备基础信息
const basicInfo = ref({
  photoFiles: [],
});
const historyWork = ref([]);
const deviceWorkStaticRef = ref(null);
const deviceFileRef = ref(null);
// 工作信息
const workInfo = ref({});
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
// 获取人员工作信息
function getWorkInfo() {
  getWorkExperience(basicInfo.value.idNo).then((res) => {
    let arr = res.data || [];
    workInfo.value = arr.filter((item) => !item.isHistory); //当前经历
    historyWork.value = arr.filter((item) => item.isHistory); //历史经历
  });
}
const degreeFunc = (valueType) => {
  if (valueType) {
    return educationEnum.find((item) => item.value === valueType)?.label;
  } else {
    return '-';
  }
};
function getDeviceDetail() {
  if (curType.value == 1) {
    personInventoryGetDetail(peopleId.value)
      .then((res) => {
        basicInfo.value = res.data || {};
        deviceWorkStaticRef.value.initComponentData(basicInfo.value.idNo); //idNo

        if (deviceFileRef.value) {
          deviceFileRef.value.initComponentData(basicInfo.value.idNo);
        }
        getWorkInfo();
      })
      .finally(() => {
        loading.value = false;
      });
  } else {
    orgPersonDetail(peopleId.value)
      .then((res) => {
        basicInfo.value = res.data || {};

        // basicInfo.value.dutyPersonsName = basicInfo.value.dutyPersons.map((item) => item.fullName).toString();
        // basicInfo.value.inTime = dayjs(basicInfo.value.inTime).format('YYYY-MM-DD');
        // basicInfo.value.deviceFile = basicInfo.value?.photos ? basicInfo.value?.photos[0].filePath : null;
        // // 初始化子组件数据
        deviceWorkStaticRef.value.initComponentData(basicInfo.value.idNo); //idNo

        if (deviceFileRef.value) {
          deviceFileRef.value.initComponentData(basicInfo.value.idNo);
        }
        getWorkInfo();
      })
      .finally(() => {
        loading.value = false;
      });
  }
}
let peopleId = ref(null);
let fromPath = ref(null);
//初始化页面数据
function initPageData() {
  loading.value = true;
  getDeviceDetail();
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
</script>
<style lang="scss" scoped>
@use './deviceArchives.scss';
:deep(td:has(.flex-label)) {
  display: flex;
}

:deep(.custom-content) {
  display: flex;
  flex: 1;
  justify-content: space-between;
}
</style>
