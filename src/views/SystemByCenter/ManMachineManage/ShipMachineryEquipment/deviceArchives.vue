<template>
  <div class="workBox" v-loading="loading">
    <div class="header">
      <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="handleBack">
        <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
        <div style="color: #027efa">{{ '返回' }}</div>
      </div>
      <div class="header_title">{{ `设备档案` }}</div>
    </div>
    <div class="workInfo_content">
      <!-- 基础设备信息 -->
      <div class="infoBox">
        <div class="base-info">
          <div class="zBox" v-if="basicInfo.lease">
            <img class="blurImg" src="@/assets/icons/deviceZhuIcon.svg?url" alt="" />
          </div>
          <div class="base-info_title">基础信息</div>
          <div class="flex">
            <div class="base-info_left">
              <div class="dataRow">
                <div class="label">设备类型：</div>
                <div class="value">{{ basicInfo.typeName || '-' }}</div>
              </div>
              <div class="dataRow">
                <div class="label">设备名称：</div>
                <div class="elValue">
                  <el-tooltip class="box-item" effect="dark" :content="basicInfo.name" placement="top-start">
                    {{ basicInfo.name || '-' }}
                  </el-tooltip>
                </div>
              </div>
              <div class="dataRow">
                <div class="label">设备编号：</div>
                <div class="elValue">
                  <el-tooltip class="box-item" effect="dark" :content="basicInfo.num" placement="top-start">
                    {{ basicInfo.num || '-' }}
                  </el-tooltip>
                </div>
              </div>
              <div class="dataRow">
                <div class="label">设备代码：</div>
                <div class="elValue">
                  <el-tooltip class="box-item" effect="dark" :content="basicInfo.code" placement="top-start">
                    {{ basicInfo.code || '-' }}
                  </el-tooltip>
                </div>
              </div>
              <div class="dataRow">
                <div class="label">规格型号：</div>
                <div class="elValue">
                  <el-tooltip class="box-item" effect="dark" :content="basicInfo.model" placement="top-start">
                    {{ basicInfo.model || '-' }}
                  </el-tooltip>
                </div>
              </div>
            </div>
            <div class="base-info_right" v-if="basicInfo?.deviceFile">
              <el-image fit="fill" style="width: 115px; height: 130px; border-radius: 6px" :src="defile(basicInfo?.deviceFile || '')" />
            </div>
          </div>
          <div class="footer">
            <div class="dataRow">
              <div class="label">设备负责人：</div>
              <div class="value">
                {{ basicInfo.dutyPersonsName || '-' }}
              </div>
            </div>
          </div>
          <div class="footer">
            <div class="dataRow">
              <div class="label">出厂日期：</div>
              <div class="value">
                {{ basicInfo.manufacturingDate || '-' }}
              </div>
            </div>
          </div>
          <div class="footer">
            <div class="dataRow">
              <div class="label">使用年限：</div>
              <div class="value">
                {{ basicInfo.serviceLife || '-' }}
              </div>
            </div>
          </div>
        </div>
        <div class="historyWork">
          <h2>{{ '工作经历' }}</h2>
          <el-scrollbar height="62vh">
            <div class="historyWork_title">当前进场</div>
            <div class="historyWork_infoCard" v-if="workInfo?.projectName">
              <div class="dataRow">
                <div class="label">项目名称：</div>
                <div class="value">{{ workInfo.projectName || '-' }}</div>
              </div>
              <div class="dataRow">
                <div class="label">标段号：</div>
                <div class="value">{{ workInfo.orgCode || '-' }}</div>
              </div>
              <div class="dataRow">
                <div class="label">单位名称：</div>
                <div class="value">{{ workInfo.orgName || '-' }}</div>
              </div>
              <div class="infoRow">
                <div class="dataRow">
                  <div class="label">进/出场日期：</div>
                  <div class="value">{{ workInfo.inTime ? dayjs(workInfo.inTime).format('YYYY-MM-DD ') : '-' }}</div>
                </div>
              </div>
            </div>
            <div v-else>
              <el-empty :image-size="100" description="暂无进场信息" />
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
                <div class="infoRow">
                  <div class="dataRow">
                    <div class="label">进/出场日期：</div>

                    <div class="value">
                      {{ item.inTime ? dayjs(item.inTime).format('YYYY-MM-DD ') : '' }}-{{
                        item.outTime ? dayjs(item.outTime).format('YYYY-MM-DD ') : ''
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
                          v-for="(activity, index) in item.deviceInoutRecords || []"
                          :key="index"
                          :timestamp="dayjs(activity.createTime || '').format('YYYY-MM-DD ')">
                          <div>
                            {{ activity.createTime + activity.createBy.name + activity.recordType == 'IN' ? '登记进场日期' : '登记出场日期' }}
                          </div>
                        </el-timeline-item>
                      </el-timeline>
                    </el-popover>
                  </div>
                </div>
              </div>
            </div>
            <el-empty :image-size="100" v-else description="暂无历史工工作经历" />
          </el-scrollbar>
        </div>
      </div>

      <div class="rightBox">
        <div class="staticBox">
          <deviceWorkStatic :device-id="basicInfo.id" ref="deviceWorkStaticRef" />
        </div>
        <div class="fileInfo">
          <deviceFile :device-id="basicInfo.id" ref="deviceFileRef" />
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { useLoading } from '@/composables/useLoading';
import { ref, onMounted } from 'vue';
import { detailDeviceService, getDeviceWorkExperienceService } from '@/data/ManMachineManage/deviceManage';
import { detailDeviceLibraryService } from '@/data/Archives/deviceLibrary';
import dayjs from 'dayjs';
import deviceFile from './components/deviceFile.vue';
import deviceWorkStatic from './components/deviceWorkStatic.vue';
import { defile } from '@/utils/jsencrypt';
import { router } from '@/router';
const { loading } = useLoading();
// 设备基础信息
const basicInfo = ref({});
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
  //   保存完成后关闭编制窗口
  window.close();
}
// 获取设备工作信息
function getWorkInfo() {
  getDeviceWorkExperienceService({ code: basicInfo.value.code }).then((res) => {
    let arr = res.data || [];
    workInfo.value = arr.filter((item) => !item.isHistory)[0] || {};
    historyWork.value = arr.filter((item) => item.isHistory);
  });
}
// 船机设备-设备详情
function getDeviceDetail() {
  detailDeviceService(deviceId.value)
    .then((res) => {
      basicInfo.value = res.data || {};
      basicInfo.value.dutyPersonsName = basicInfo.value.dutyPersons.map((item) => item.fullName).toString();
      basicInfo.value.inTime = dayjs(basicInfo.value.inTime).format('YYYY-MM-DD');
      basicInfo.value.deviceFile = basicInfo.value?.photos ? basicInfo.value?.photos[0].filePath : null;
      // basicInfo.value.serviceLife = basicInfo.value.serviceLife || '-';
      // 初始化子组件数据
      deviceWorkStaticRef.value.initComponentData(basicInfo.value.code);
      deviceFileRef.value.initComponentData(basicInfo.value.code);
      getWorkInfo();
    })
    .finally(() => {
      loading.value = false;
    });
}
// 设备库-设备详情
function getDeviceLibraryDetail() {
  detailDeviceLibraryService({ id: deviceId.value })
    .then((res) => {
      basicInfo.value = res.data || {};
      basicInfo.value.deviceFile = basicInfo.value?.photos ? basicInfo.value?.photos[0].filePath : null;
      // 初始化子组件数据
      deviceWorkStaticRef.value.initComponentData(basicInfo.value.code);
      deviceFileRef.value.initComponentData(basicInfo.value.code);
      getWorkInfo();
    })
    .finally(() => {
      loading.value = false;
    });
}
let deviceId = ref(null);
let fromPath = ref(null);
let pageType = ref('DEVICE');
//初始化页面数据
function initPageData() {
  loading.value = true;
  if (pageType.value == 'DEVICE') {
    getDeviceDetail();
  } else {
    getDeviceLibraryDetail();
  }
}

onMounted(() => {
  // 窗口标识
  window.name = 'DEVICE_ARCHIVES';
  const urlParams = new URLSearchParams(window.location.search);
  deviceId.value = urlParams.get('curId');
  fromPath.value = urlParams.get('fromPath');
  pageType.value = urlParams.get('pageType') || 'DEVICE';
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
