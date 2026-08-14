<template>
  <!-- 项目基础信息详情页 -->
  <div class="baseInfoPage" v-if="!isEmpty">
    <div class="container-center" v-loading="loading">
      <div class="header">
        <div class="header-count">
          <div class="header-count-list">
            <div class="header-count-item" v-for="(o, index) in staticInfoList" :key="index" :style="{ backgroundColor: o.bgColor }">
              <div class="header-count-item-icon" :style="{ backgroundColor: o.iconBg }">
                <img v-if="o.iconUrl" :src="o.iconUrl" class="card-svg-icon" />
                <svg v-else-if="o.isManager" class="card-svg-icon" viewBox="0 0 30 30">
                  <g>
                    <path
                      d="M14.898707875,16.03122946875C12.747776875,18.92953346875,12.904598875,22.93437146875,15.275580875,25.65560546875Q14.174955875,25.73998046875,13.149330875,25.79623046875Q12.078706875,25.85622946875,11.266830875,25.85622946875Q10.454955875,25.85622946875,9.395580275,25.79623046875Q8.339956275,25.73623046875,7.201830375,25.64623046875Q6.065580375,25.55998046875,4.961205475,25.45498046875Q3.854955475,25.35185646875,2.930580375,25.21873246875Q2.006205475,25.08373246875,1.370580475,24.95060546875Q0.738705395,24.81748246875,0.575580355,24.69935646875Q0.314955365,24.49123146875,0.153705355,23.45248046875Q-0.007544658999999995,22.41185546875,0.25120535499999996,20.78060546875Q0.414330365,19.83185546875,1.078080355,19.35560646875Q1.745580575,18.88123146875,2.653080175,18.58685446875Q3.566205275,18.28685546875,4.522455175,18.06560546875Q5.482455275,17.84247946875,6.228704975,17.39623046875Q6.811830075,17.04185446875,7.123080275,16.74560546875Q7.430580175,16.44747946875,7.576830375,16.15122946875Q7.723080175,15.85310446875,7.723080175,15.52685446875Q7.723080175,15.20060446875,7.691204975,14.78435546875Q7.625580275,14.19185546875,7.233705075,13.85060546875Q6.845580075,13.50935546875,6.389955075,13.18310646875Q6.164955175,13.00498146875,5.984954875,12.67685646875Q5.806829975,12.35248046875,5.675579975,12.02435546875Q5.546205075,11.66998146875,5.416830075,11.22373146875Q5.221830375,11.16560646875,5.028705075,11.04560546875Q4.863705175,10.92748046875,4.685579775,10.68935546875Q4.505579975,10.45310596875,4.344329875,10.03685566875Q4.181205275,9.62060546875,4.213079975,9.24935526875Q4.248704875,8.87998006875,4.376204975,8.64185526875Q4.507454875,8.345605868749999,4.732454775,8.107480568749999Q4.700580075,7.15685506875,4.831829975,6.17623046875Q4.963079975,5.34748026875,5.236830275,4.44185566875Q5.514329875,3.53810576875,6.099330475,2.76560566875Q6.618705275,2.05310566875,7.267455075,1.60685546875Q7.918080375,1.16248052875,8.598705275,0.90935551875Q9.283080075,0.65623050875,9.963705075,0.56998049475Q10.646205875,0.47998046875,11.264955875,0.47998046875Q12.920580875,0.47998046875,14.219955875,1.10435545875Q15.519329875,1.72498036875,16.136205875,2.43748066875Q16.850579875,3.23998066875,17.191831875,4.23373076875Q17.533080875,5.22748036875,17.698079875,6.08998016875Q17.859330875,7.09873006875,17.827455875,8.107480568749999Q17.988706875,8.22560546875,18.119954875,8.43373056875Q18.217456875,8.61185546875,18.298080875,8.89498046875Q18.378705875,9.17623046875,18.316831875,9.59248066875Q18.247455875,10.12498096875,18.054330875,10.45310596875Q17.859330875,10.77935646875,17.664331875,10.95748146875Q17.437455875,11.16373146875,17.144956875,11.22373246875Q17.013705875,11.66810746875,16.884330875,12.02435646875Q16.754954875,12.35248146875,16.559955875,12.67873246875Q16.364955875,13.00498246875,16.136205875,13.15310746875Q15.877455875,13.36123146875,15.667455875,13.50935746875Q15.455580875,13.65748346875,15.292455875,13.82060746875Q15.131206875,13.98373246875,15.016830875,14.19185746875Q14.904329875,14.39998146875,14.836830875,14.69810646875Q14.773080875,15.08248246875,14.788080875,15.48185646875Q14.799330875,15.76310646875,14.898707875,16.03310646875L14.898707875,16.03122946875Z"
                      :fill="o.color" />
                    <path
                      d="M26.936208875,20.95497846875C27.007993875,24.10085246875,24.506717875,26.70465046875,21.360498875,26.75922746875C18.214276875,26.81380246875,15.624200875,24.29832246875,15.586831875,21.15185346875C15.534015875,18.01834846875,18.030587875,15.43490946875,21.164069875,15.38056246875C24.297547875,15.32621546875,26.882207875,17.82152746875,26.938083875,20.95497846875L26.936208875,20.95497846875Z"
                      :fill="o.color" />
                    <text
                      x="21.2"
                      y="23.2"
                      font-size="6.8px"
                      font-family="-apple-system, BlinkMacSystemFont, sans-serif"
                      font-weight="bold"
                      fill="#FFFFFF"
                      text-anchor="middle">
                      {{ o.iconText }}
                    </text>
                  </g>
                </svg>
              </div>
              <div class="header-count-item-text">
                <div class="header-count-item-num">{{ o.num }}</div>
                <div class="header-count-item-label">{{ o.label }}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="main">
        <!-- 项目基本情况 -->
        <div class="main-info flex-1">
          <div class="main-info-title">项目基本情况</div>
          <el-scrollbar class="py-4">
            <el-row :gutter="20">
              <el-col :span="24"> 项目类型：{{ form.typeName ?? '-' }} </el-col>
              <el-col :span="24"> 项目名称：{{ form.name ?? '-' }} </el-col>
              <el-col :span="24"> 项目监管单位(项目法人)：{{ form.regulatoryUnit ?? '-' }} </el-col>
              <el-col :span="24"> 建设单位(现场管理机构)：{{ form.zhbName ?? '-' }} </el-col>
              <el-col :span="24"> 设计单位：{{ form.designOrg ?? '-' }} </el-col>
              <el-col :span="24">
                质量安全监督单位：{{ form.industrySuperUnit ? form.industrySuperUnit : '-' }}
                <el-table style="padding-top: 6px" :data="tableData">
                  <el-table-column align="left" show-overflow-tooltip prop="code" label="标段号" min-width="150" />
                  <el-table-column align="left" show-overflow-tooltip prop="name" label="单位名称" min-width="300" />
                </el-table>
              </el-col>
            </el-row>
          </el-scrollbar>
        </div>
        <!-- 工程概况 -->
        <div class="main-info flex-1">
          <div class="main-info-title flex items-center relative">
            <div class="title-text">工程概况</div>
            <div class="title-buttons absolute right-0">
              <WithPermission :menu-code="'systemCenter:projectBaseInfo:edit'">
                <el-button link type="primary" @click="toggleEditMode">编辑</el-button>
              </WithPermission>
              <WithPermission link :menu-code="'systemCenter:projectBaseInfo:export'">
                <el-button link type="primary" @click="customExport">自定义导出</el-button>
              </WithPermission>
            </div>
          </div>
          <el-scrollbar class="py-4">
            <el-row :gutter="20">
              <el-col :span="12"> 建设里程(km)：{{ form.constructionMileage ? form.constructionMileage : '-' }} </el-col>
              <el-col :span="12"> 设计时速(km/h)：{{ form.designSpeed ? form.designSpeed : '-' }} </el-col>
              <el-col :span="12"> 路基宽度(m)：{{ form.roadWidth ? form.roadWidth : '-' }} </el-col>
              <el-col :span="12">桥隧比例(%)：{{ form.bridgeRatio ? form.bridgeRatio : '-' }} </el-col>
            </el-row>
            <!-- 桥梁工程/航道工程 -->
            <el-tabs v-model="activeTab" class="demo-tabs">
              <el-tab-pane v-for="item in TABS" :key="item.value" :label="item.label" :name="item.value"></el-tab-pane>
            </el-tabs>
            <div class="project-overview project-files">
              <div v-if="activeTab === 0">
                <template v-if="hasAnyBridgeChecked">
                  <el-row :gutter="20" v-show="isBridgeChecked('BRIDGE_SUPER_LARGE')">
                    <el-col :span="12" class="truncate">特大桥(座)：{{ form.config.bridge.grandBridge || '-' }} </el-col>
                    <el-col :span="12" class="truncate">累计长度(m)：{{ form.config.bridge.theMostLength || '-' }} </el-col>
                  </el-row>
                  <el-row :gutter="20" v-show="isBridgeChecked('BRIDGE_LARGE')">
                    <el-col :span="12" class="truncate">大桥(座)：{{ form.config.bridge.theBridge || '-' }} </el-col>
                    <el-col :span="12" class="truncate">累计长度(m)：{{ form.config.bridge.bridgeLength || '-' }} </el-col>
                  </el-row>
                  <el-row :gutter="20" v-show="isBridgeChecked('BRIDGE_MEDIUM')">
                    <el-col :span="12" class="truncate">中桥(座)：{{ form.config.bridge.mediumBridge || '-' }} </el-col>
                    <el-col :span="12" class="truncate">累计长度(m)：{{ form.config.bridge.middleBridgeLength || '-' }} </el-col>
                  </el-row>
                </template>
                <div v-else class="text-center py-3 text-gray-500 text-sm">暂无数据</div>
              </div>
              <div :gutter="20" v-else>
                <template v-if="hasChannelChecked">
                  <el-row :gutter="20" v-show="isChannelChecked('CHANNEL_MILEAGE')">
                    <el-col :span="12" class="truncate">航道里程(km)：{{ form.config.channel.channelMileage || '-' }} </el-col>
                    <el-col :span="12" class="truncate">整治航道等级：{{ form.config.channel.channelGrade || '-' }} </el-col>
                  </el-row>
                  <el-row :gutter="20" v-show="isChannelChecked('CHANNEL_BRIDGE_NUM')">
                    <el-col :span="12" class="truncate">改建桥梁数：{{ form.config.channel.bridgeNum || '-' }} </el-col>
                    <el-col :span="12" class="truncate">累计长度(m)：{{ form.config.channel.channelLength || '-' }} </el-col>
                  </el-row>

                  <el-row :gutter="20" v-show="isChannelChecked('CHANNEL_LOCK_NUM')">
                    <el-col :span="12" class="truncate">船闸数量：{{ form.config.channel.lockNum || '-' }} </el-col>
                    <el-col :span="12" class="truncate">船闸尺度：{{ form.config.channel.lockScale || '-' }} </el-col>
                  </el-row>
                </template>
                <div v-else class="text-center py-3 text-gray-500 text-sm">暂无数据</div>
              </div>
            </div>

            <!-- 隧道工程/港口工程 -->
            <el-tabs v-model="tabIndex" class="demo-tabs">
              <el-tab-pane v-for="item in tableTabs" :key="item.value" :label="item.label" :name="item.value"></el-tab-pane>
            </el-tabs>
            <div class="project-overview project-files">
              <div v-if="tabIndex === 0">
                <template v-if="hasTunnelChecked">
                  <el-row :gutter="20" v-show="isTunnelChecked('TUNNEL_SUPER_LONG')">
                    <el-col :span="12" class="truncate">特长隧道(座)：{{ form.config.tunnel.superLongTunnel || '-' }} </el-col>
                    <el-col :span="12" class="truncate">累计长度(m)：{{ form.config.tunnel.longestTunnelLength || '-' }} </el-col>
                  </el-row>

                  <el-row :gutter="20" v-show="isTunnelChecked('TUNNEL_LONG')">
                    <el-col :span="12" class="truncate">长隧道(座)：{{ form.config.tunnel.longTunnel || '-' }} </el-col>
                    <el-col :span="12" class="truncate">累计长度(m)：{{ form.config.tunnel.longTunnelLength || '-' }} </el-col>
                  </el-row>

                  <el-row :gutter="20" v-show="isTunnelChecked('TUNNEL_MEDIUM')">
                    <el-col :span="12" class="truncate">中隧道(座)：{{ form.config.tunnel.middleTunnel || '-' }} </el-col>
                    <el-col :span="12" class="truncate">累计长度(m)：{{ form.config.tunnel.middleTunnelLength || '-' }} </el-col>
                  </el-row>

                  <el-row :gutter="20" v-show="isTunnelChecked('TUNNEL_SHORT')">
                    <el-col :span="12" class="truncate">短隧道(座)：{{ form.config.tunnel.shortTunnel || '-' }} </el-col>
                    <el-col :span="12" class="truncate">累计长度(m)：{{ form.config.tunnel.shortTunnelLength || '-' }} </el-col>
                  </el-row>
                </template>
                <div v-else class="text-center py-3 text-gray-500 text-sm">暂无数据</div>
              </div>
              <div v-else>
                <template v-if="hasPortChecked">
                  <el-row :gutter="20" v-show="isPortChecked('PORT_SHIP_CLASS')">
                    <el-col :span="12" class="truncate">船舶停靠等级：{{ form.config.port.shipClass || '-' }} </el-col>
                    <el-col :span="12" class="truncate">设计吞吐量：{{ form.config.port.designThroughput || '-' }} </el-col>
                  </el-row>
                  <el-row :gutter="20" v-show="isPortChecked('PORT_WHARF_BERTHS')">
                    <el-col :span="12" class="truncate">码头泊位数：{{ form.config.port.wharfBerths || '-' }} </el-col>
                    <el-col :span="12" class="truncate">总长度(m)：{{ form.config.port.totalLength || '-' }} </el-col>
                  </el-row>
                  <el-row :gutter="20" v-show="isPortChecked('PORT_BRIDGE_SIZE')">
                    <el-col :span="12" class="truncate">引桥长、宽(m)：{{ form.config.port.lengthAndWidth || '-' }} </el-col>
                    <el-col :span="12" class="truncate">后方堆场面积：{{ form.config.port.rearFieldArea || '-' }} </el-col>
                  </el-row>
                  <el-row :gutter="20" v-show="isPortChecked('PORT_BUILDING_NUM')">
                    <el-col :span="12" class="truncate">配套建筑物数：{{ form.config.port.buildingNum || '-' }} </el-col>
                    <el-col :span="12" class="truncate">建筑面积：{{ form.config.port.buildingArea || '-' }} </el-col>
                  </el-row>
                </template>
                <div v-else class="text-center py-3 text-gray-500 text-sm">暂无数据</div>
              </div>
            </div>
            <el-row :gutter="20" class="pt-2">
              <el-col :span="12" class="truncate"> 工程概算(万元)：{{ form.projectEstimate ? form.projectEstimate : '-' }} </el-col>
              <el-col :span="12" class="truncate"> 建安费(万元)：{{ form.constructionCost ? form.constructionCost : '-' }} </el-col>
              <el-col :span="12" class="truncate"> 合同价(万元)：{{ form.contractPrice ? form.contractPrice : '-' }} </el-col>
              <el-col :span="12" class="truncate">安全生产费用(万元)：{{ form.securityCosts ? form.securityCosts : '-' }} </el-col>
              <el-col :span="12" class="truncate"> 批准工期(月)：{{ form.approveSchedule ? form.approveSchedule : '-' }} </el-col>
              <el-col :span="12" class="truncate"> 合同工期(月)：{{ form.contractSchedule ? form.contractSchedule : '-' }} </el-col>
              <el-col :span="12" class="truncate"
                >(拟)开工时间：{{ form.startWorkTime ? dayjs(form.startWorkTime).format('YYYY-MM-DD') : '-' }}
              </el-col>
              <el-col :span="12" class="truncate"
                >(拟)交工时间：{{ form.handoverTime ? dayjs(form.handoverTime).format('YYYY-MM-DD') : '-' }}
              </el-col>
            </el-row>
          </el-scrollbar>
        </div>
        <div class="main-info flex-1">
          <div class="main-info-title">建设程序审批文件</div>
          <el-scrollbar class="pb-4 pt-2">
            <template v-if="sortedItems?.length > 0">
              <div v-for="item in sortedItems" :key="item.type">
                <div class="py-2">{{ typeLabelMap[item.type] }}</div>
                <div class="project-files project-overview">
                  <el-row :gutter="20">
                    <el-col :span="24"> 审批单位：{{ item.auditOrg ? item.auditOrg : '-' }} </el-col>
                    <el-col :span="24"> 批准文号：{{ item.approvalNum ? item.approvalNum : '-' }} </el-col>
                    <el-col :span="24"> 批准日期：{{ item.approvalTime ? dayjs(item.approvalTime).format('YYYY-MM-DD') : '-' }} </el-col>
                  </el-row>
                </div>
              </div>
            </template>
            <el-empty :image-size="130" v-else description="暂无数据" />
          </el-scrollbar>
        </div>
      </div>
    </div>
  </div>

  <el-empty class="scroll-height" description="暂无数据" v-else />

  <EditBaseInfo @refreshList="getProjectInfo" ref="editBaseInfoRef" />
  <!-- 自定义导出 -->
  <customExportDialog ref="customExportDialogRef" configCode="BASIC_PROJECT_INFO" />
</template>
<script setup>
import { querySelectionList } from '@/data/IdentityInterface';
import projectConfig from './projectConfig';
const { typeLabelMap, config, bridgeTypeList, channelTypeList, portTypeList, tunnelTypeList } = projectConfig;

import constructionIcon from '@/assets/icons/ProjectInfor/construction.svg?url';
import supervisionIcon from '@/assets/icons/ProjectInfor/supervision-on-site.svg?url';
import operatorIcon from '@/assets/icons/ProjectInfor/on-site-operator.svg?url';
import equipmentIcon from '@/assets/icons/ProjectInfor/on-site-equipment.svg?url';
import { dayjs } from 'element-plus';
import { ref, reactive, watch, computed } from 'vue';
import EditBaseInfo from './EditBaseInfo.vue';
import customExportDialog from '@/components/biz/OnlyOfficeEditor/customExportDialog.vue';
import WithPermission from '@/components/base/WithPermission.vue';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const sectionStore = useSectionStore();
const userStore = useUserStore();
const { projectId: sectionProjectId } = storeToRefs(sectionStore);
const { userIdentity } = storeToRefs(userStore);
const { projectId: userProjectId } = userIdentity.value;
import { getProjectDetail } from '@/data/projectInfo/projectBaseInfo';

// import { labelOf } from '@/views/UserManage/AccountManage/tool';

const isEmpty = ref(true);
const isEditing = ref(false);
const displayedRecords = ref([]);
const defaultRecords = reactive([
  { auditOrg: '', approvalNum: '', approvalTime: '', type: 'APPROVAL', projectId: '', isShow: true, sort: 1 },
  { auditOrg: '', approvalNum: '', approvalTime: '', type: 'FEASIBILITY', projectId: '', isShow: true, sort: 2 },
  { auditOrg: '', approvalNum: '', approvalTime: '', type: 'DESIGN', projectId: '', isShow: true, sort: 3 },
  { auditOrg: '', approvalNum: '', approvalTime: '', type: 'DRAWING', projectId: '', isShow: true, sort: 4 },
]);

const tableData = ref([]);

const editBaseInfoRef = ref(null);

const identityPriority = {
  CONSTRUCTION_SECTION: 1, //'建设单位/现场管理机构',
  SUPERVISOR_SECTION: 2, // '监理标段',
  CONSTRUCTION_COMPANY_SECTION: 3, //'施工标段',
};

const staticInfoList = ref([
  {
    label: '施工合同段',
    key: 'sgContract',
    num: '0',
    color: '#7fcb56',
    bgColor: 'rgba(251, 255, 248, 1)',
    iconText: '施',
    iconBg: 'rgba(227, 251, 207, 1)',
    iconUrl: constructionIcon,
  },
  {
    label: '监理合同段',
    key: 'jlContract',
    num: '0',
    color: '#27c8d7',
    bgColor: 'rgba(244, 254, 255, 1)',
    iconBg: 'rgba(197, 252, 255, 1)',
    iconText: '监',
    iconUrl: supervisionIcon,
  },
  {
    label: '在场作业人员',
    key: 'inPersonNum',
    num: '0',
    color: '#a98cff',
    bgColor: 'rgba(249, 248, 255, 1)',
    iconBg: 'rgba(245, 243, 255, 1)',
    iconText: '人',
    iconUrl: operatorIcon,
  },
  {
    label: '在场船机设备',
    key: 'inDeviceNum',
    num: '0',
    color: '#f4c23c',
    bgColor: 'rgba(255, 253, 244, 1)',
    iconBg: 'rgba(255, 248, 223, 1)',
    iconText: '设',
    iconUrl: equipmentIcon,
  },
  {
    label: '建设在场管理人员',
    key: 'jsInPersonNum',
    num: '0',
    color: '#39d992',
    bgColor: 'rgba(248, 255, 252, 1)',
    iconBg: 'rgba(210, 255, 236, 1)',
    iconText: '建',
    isManager: true,
  },
  {
    label: '监理在场管理人员',
    key: 'jlInPersonNum',
    num: '0',
    color: '#51bce8',
    bgColor: 'rgba(247, 252, 255, 1)',
    iconBg: 'rgba(225, 244, 255, 1)',
    iconText: '管',
    isManager: true,
  },
  {
    label: '施工在场管理人员',
    key: 'sgInPersonNum',
    num: '0',
    color: '#ff858d',
    bgColor: 'rgba(255, 248, 249, 1)',
    iconBg: 'rgba(255, 233, 234, 1)',
    iconText: '施',
    isManager: true,
  },
]);

const activeTab = ref();
const TABS = [
  {
    label: '桥梁工程',
    value: 0,
  },
  {
    label: '航道工程',
    value: 1,
  },
];

const tabIndex = ref();
const tableTabs = [
  {
    label: '隧道工程',
    value: 0,
  },
  {
    label: '港口工程',
    value: 1,
  },
];
const curProjectId = ref('');
const form = ref({
  zhbName: '', // 建设名称
  designOrg: '', // 设计单位
  typeName: '',
  name: '',
  projectType: '',
  regulatoryUnit: '', // 项目监管单位
  infos: [], // 工程概况
  unitNum: {}, // 合同段、施工、监理单位数量

  // generalInfos 字段
  projectEstimate: '', // 工程概算
  approveSchedule: '', // 批准工期
  designSpeed: '', // 设计时速
  roadWidth: '', // 路基宽度
  bridgeRatio: '', // 桥隧比例
  grandBridge: '', // 特大桥
  theMostLength: '', // 累计长度
  theBridge: '', // 大桥
  bridgeLength: '', // 累计长度
  mediumBridge: '', // 中桥
  middleBridgeLength: '', // 累计长度
  superLongTunnel: '', // 特长隧道
  longestTunnelLength: '', // 累计长度
  longTunnel: '', // 长隧道
  longTunnelLength: '', // 累计长度
  middleTunnel: '', // 中隧道
  middleTunnelLength: '', // 累计长度
  shortTunnel: '', // 短隧道
  shortTunnelLength: '', // 累计长度
  constructionCost: '', // 建安费
  contractPrice: '', // 合同价
  securityCosts: '', // 安全生产费用
  contractSchedule: '', // 合同工期
  startWorkTime: '', // 开工时间
  handoverTime: '', // 交工时间
  constructionMileage: '', // 建设里程

  // 项目建设程序审批文件
  records: [],

  // 航道相关字段
  channelMileage: '', // 航道里程(km)
  channelGrade: '', // 整治航道等级
  bridgeNum: '', // 改建桥梁数
  channelLength: '', // 累计长度(m)

  lockNum: '', // 船闸数量
  lockScale: '', // 船闸尺度
  shipClass: '', // 船舶停靠等级
  designThroughput: '', // 设计吞吐量
  wharfBerths: '', // 码头泊位数
  totalLength: '', // 总长度
  lengthAndWidth: '', // 引桥长、宽(m)
  rearFieldArea: '', // 后方堆场面积
  buildingNum: '', // 配套建筑物数
  buildingArea: '', // 建筑面积

  config: { ...config },
});

function fillFormFromGeneralInfos(form, generalInfos) {
  if (!generalInfos || !Array.isArray(generalInfos)) return form;
  generalInfos.forEach((info) => {
    const { name, val } = info;
    if (name && Object.prototype.hasOwnProperty.call(form, name)) {
      if ((name === 'startWorkTime' || name === 'handoverTime' || name === 'approvalTime') && typeof val === 'string') {
        const timestamp = parseInt(val, 10);
        if (!isNaN(timestamp)) {
          form[name] = timestamp;
        }
      } else {
        form[name] = val;
      }
    }
  });

  return form;
}

function toggleEditMode() {
  if (!editBaseInfoRef.value) return;
  editBaseInfoRef.value.openDrawer(curProjectId.value, sectionProjectId.value);
}

// 获取详情信息
const getProjectInfo = (id) => {
  wrapLoading(async () => {
    const targetId = id;
    if (!targetId) return;
    const { data } = await getProjectDetail(targetId);
    if (data) {
      form.value = { ...form.value, ...data };
      if (!data?.config) {
        form.value.config = { ...config };
      } else {
        form.value.config = JSON.parse(data.config);
      }
      // if (!config) {
      //   form.value.config = config;
      // } else {
      //   form.value.config = JSON.parse(data.config);
      // }
      staticInfoList.value = staticInfoList.value.map((item) => {
        return {
          ...item,
          num: data.staticInfo?.[item.key] ? data.staticInfo[item.key] : item.num,
        };
      });

      if (data.generalInfos) {
        fillFormFromGeneralInfos(form.value, data.generalInfos);
      }
      if (Array.isArray(data.approvalRecords) && data.approvalRecords?.length > 0) {
        const newRecords = data.approvalRecords.filter((item) => item.isShow);
        form.value.records = newRecords;
      } else {
        form.value.records = [];
      }
    }
  });
};

// 按照进行排列，建设、监理、施工
const sortedRes = (res) => {
  if (!Array.isArray(res)) return [];
  return res.sort((a, b) => {
    const priorityA = identityPriority[a.type];
    const priorityB = identityPriority[b.type];

    if (priorityA !== priorityB) {
      return priorityA - priorityB;
    }
    return (a.sort || 0) - (b.sort || 0);
  });
};

// 查询当前项目下的标段
const getSelectionList = (projectId) => {
  const targetId = projectId;
  if (!targetId) return;
  querySelectionList({
    projectId,
  }).then((res) => {
    tableData.value = sortedRes(res);
  });
};

const hasAnyBridgeChecked = computed(() => {
  return bridgeTypeList.some((type) => {
    return form.value.config?.bridge?.checkedItems?.[type] || false;
  });
});

const hasChannelChecked = computed(() => {
  return channelTypeList.some((type) => {
    return form.value.config?.channel?.checkedItems?.[type] || false;
  });
});

const hasTunnelChecked = computed(() => {
  return tunnelTypeList.some((type) => {
    return form.value.config?.tunnel?.checkedItems?.[type] || false;
  });
});

const hasPortChecked = computed(() => {
  return portTypeList.some((type) => {
    return form.value.config?.port?.checkedItems?.[type] || false;
  });
});

const isTunnelChecked = (type) => {
  return form.value?.config.tunnel.checkedItems[type] || false;
};

const isPortChecked = (type) => {
  return form.value?.config.port.checkedItems[type] || false;
};

const isBridgeChecked = (type) => {
  return form.value?.config.bridge.checkedItems[type] || false;
};

const isChannelChecked = (type) => {
  return form.value?.config.channel.checkedItems[type] || false;
};

const sortedItems = computed(() => {
  return [...form.value.records].sort((a, b) => {
    const sortA = a.sort ?? Infinity;
    const sortB = b.sort ?? Infinity;
    return sortA - sortB;
  });
});

const updateTabByTypeName = () => {
  if (form.value.typeName == '水运工程') {
    activeTab.value = 1;
    tabIndex.value = 1;
  } else {
    activeTab.value = 0;
    tabIndex.value = 0;
  }
};

watch(
  [() => form.value.typeName, () => form.value.records],
  ([newTypeName, newRecords]) => {
    if (newTypeName) {
      updateTabByTypeName();
    }
    if (newRecords && newRecords.length > 0) {
      displayedRecords.value = newRecords;
    } else {
      displayedRecords.value = JSON.parse(JSON.stringify(defaultRecords));
    }
  },
  { immediate: true, deep: true }
);

watch(
  () => sectionProjectId.value,
  (projectId) => {
    if (projectId) {
      isEditing.value = false;
      isEmpty.value = false;
      curProjectId.value = projectId;
      getProjectInfo(projectId);
      getSelectionList(projectId);
    } else {
      isEmpty.value = true;
      if (userProjectId) {
        curProjectId.value = userProjectId;
        getProjectInfo(userProjectId);
        isEmpty.value = false;
      }
    }
  },
  { immediate: true }
);
// 自定义导出
const customExportDialogRef = ref(null);
const customExport = () => {
  customExportDialogRef.value.showDialog([form.value]);
};
</script>

<style lang="scss" scoped>
.baseInfoPage {
  height: 100%;
  width: 100%;
  font-style: normal;
  color: #1f2937;
  .container-center {
    display: flex;
    flex-direction: column;
    align-items: stretch;
    width: 100%;
    height: 100%;
    overflow: hidden;
    .header {
      flex: 0 0 auto;
      margin-bottom: 14px;
      &-count {
        width: 100%;
        overflow: visible;
        &-list {
          display: grid;
          grid-template-columns: repeat(7, minmax(0, 1fr));
          gap: 10px;
        }
        &-item {
          min-width: 0;
          /* background-color: #fff; */
          height: 95px;
          position: relative;
          display: flex;
          justify-content: flex-start;
          align-items: center;
          border-radius: 14px;
          padding: 18px 20px;
          border: 1px solid rgba(0, 0, 0, 0.03);
          gap: 16px;
          box-shadow:
            0 4px 12px rgba(0, 0, 0, 0.03),
            0 1px 2px rgba(0, 0, 0, 0.02);
          &-icon {
            flex: 0 0 54px;
            width: 54px;
            height: 54px;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 22px;
            font-weight: 700;
            line-height: 1;
            .card-svg-icon {
              width: 30px;
              height: 30px;
              display: block;
            }
          }
          &-text {
            min-width: 0;
            display: flex;
            flex-direction: column;
            justify-content: center;
          }
          &-num {
            color: #172033;
            font-size: 30px;
            font-weight: 500;
            line-height: 34px;
          }
          &-label {
            margin-top: 8px;
            color: #4b5563;
            font-size: 14px;
            line-height: 18px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
        }
      }
    }
    .main {
      flex-grow: 1;
      min-height: 0;
      margin-top: 0;
      display: flex;
      justify-content: space-between;
      gap: 14px;
      overflow: hidden;
      &-info {
        flex: 1 1 0;
        min-width: 0;
        min-height: 0;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        padding: 22px 20px 18px;
        background: #fff;
        border-radius: 14px;
        box-shadow: 0 8px 18px rgba(32, 45, 64, 0.04);
        &-title {
          text-align: center;
          flex: 0 0 auto;
          min-height: 24px;
          color: #111827;
          font-size: 18px;
          font-weight: 500;
          line-height: 24px;
          margin-bottom: 14px;
          .title-text {
            margin: 0 auto;
          }
          .title-buttons {
            display: flex;
            align-items: center;
            gap: 8px;
          }
        }
        > .el-scrollbar {
          flex: 1 1 auto;
          min-height: 0;
        }
        .el-col {
          padding: 8px 0;
          font-size: 14px;
          line-height: 22px;
          color: #28323f;
        }
        .project-files {
          border-radius: 8px;
          padding: 10px 18px;
        }
        .project-overview {
          background-color: #fafafa;
        }
        .project-init {
          background-color: rgba(229, 255, 246, 1);
        }
        .project-other {
          background-color: rgba(255, 235, 235, 1);
        }
      }
    }
  }
}
:deep(.el-tabs__nav-wrap:after) {
  content: none !important;
}
:deep(.el-table) {
  margin-top: 18px;
  --el-table-border-color: #edf0f3;
  --el-table-header-bg-color: #fafafa;
  --el-table-tr-bg-color: #fff;
  border-radius: 0;
}
:deep(.el-table th.el-table__cell) {
  color: #333;
  font-weight: 500;
  background: #fafafa;
}
:deep(.el-table .el-table__cell) {
  padding: 9px 0;
}
:deep(.el-tabs) {
  margin-top: 10px;
}
:deep(.el-tabs__header) {
  margin: 0 0 8px;
}
:deep(.el-tabs__item) {
  height: 30px;
  padding: 0 12px;
  color: #333;
  font-size: 14px;
  line-height: 30px;
}
:deep(.el-tabs__item.is-active) {
  color: #1688ff;
}
:deep(.el-tabs__active-bar) {
  height: 2px;
  background-color: #1688ff;
}
</style>
