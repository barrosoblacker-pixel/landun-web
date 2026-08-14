<template>
  <!-- 危大工程组件 -->
  <el-table :data="tableData" style="padding: 0 0 15px" row-key="id">
    <el-table-column label="序号" width="50" align="center" type="index" />
    <el-table-column label="方案名称" align="center" width="160" prop="constructionSchemeName" />
    <el-table-column label="类别" align="center" prop="category">
      <template #default="scope">
        <el-popover placement="top" title="类别" :width="300" trigger="hover" :content="scope.row.category">
          <template #reference>
            <div style="text-wrap: nowrap; text-overflow: ellipsis; overflow: hidden">
              {{ scope.row.category }}
            </div>
          </template>
        </el-popover>
      </template>
    </el-table-column>
    <el-table-column label="作业状态" align="center" prop="jobStatus">
      <template #default="{ row }">
        <DictTag :options="Routine_STSTUS_ENUM" :value="String(row.jobStatus)" />
      </template>
    </el-table-column>
    <el-table-column label="相关资料" width="100" align="center" prop="fileCount">
      <template #default="scope">
        <el-button type="text" @click="handleDownload(scope.row)"
          >{{
            scope.row.specialSchemeFile.length +
            scope.row.relatedProcedureFile.length +
            scope.row.qualificationFile.length +
            scope.row.agreementFile.length +
            scope.row.responsibilityBookFile.length +
            scope.row.relatedManagementFile.length +
            scope.row.emergencyResourcesEquipPicFile.length
          }}
        </el-button>
      </template>
    </el-table-column>
    <el-table-column label="操作" align="center" width="150">
      <template #default="scope">
        <el-button link type="primary" @click="handleDetail(scope.row)">详情</el-button>
      </template>
    </el-table-column>
  </el-table>

  <DrawerDialog :title="materials.title" v-model="materials.visible" size="85%">
    <el-form>
      <el-row>
        <el-breadcrumb :separator-icon="ArrowRight">
          <el-breadcrumb-item @click="contentDisplay = 1">条件核查文件</el-breadcrumb-item>
          <el-breadcrumb-item v-if="contentDisplay === 2">专项施工方案</el-breadcrumb-item>
        </el-breadcrumb>
        <el-table v-if="contentDisplay === 1" :data="checksFileList" style="margin-top: 10px">
          <el-table-column label="名称" prop="materialsName">
            <template #default="scope">
              <div>
                <img src="@/assets/images/folder.svg" style="margin-right: 10px" />
                <el-button style="margin-top: 5px" type="text" @click="viewTheFile(scope.row)"
                  >{{ scope.row.materialsName }}
                  <span v-if="scope.row.materialsName === '专项施工方案'">（{{ aCollectionOfFiles[0].length }}）</span>
                  <span v-if="scope.row.materialsName === '相关手续材料'">（{{ aCollectionOfFiles[1].length }}）</span>
                  <span v-if="scope.row.materialsName === '分包单位（或劳务合作单位）的资格条件资料'">（{{ aCollectionOfFiles[2].length }}）</span>
                  <span v-if="scope.row.materialsName === '安全生产管理协议（合同）'">（{{ aCollectionOfFiles[3].length }}）</span>
                  <span v-if="scope.row.materialsName === '与从业人员签订安全生产责任书'">（{{ aCollectionOfFiles[4].length }}）</span>
                  <span v-if="scope.row.materialsName === '现场相关安全设施、临时用电布设等图片'">（{{ aCollectionOfFiles[5].length }}）</span>
                  <span v-if="scope.row.materialsName === '应急物资、器材、设备等实物照片'">（{{ aCollectionOfFiles[6].length }}）</span>
                </el-button>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="日期" prop="materialsDate">
            <template #default="{ row }">{{ row?.materialsDate }}</template>
          </el-table-column>
          <el-table-column label="文件类型" prop="materialsType">
            <template #default>文件夹</template>
          </el-table-column>
        </el-table>
        <el-table v-else :data="documentDetails" style="margin-top: 10px">
          <el-table-column label="名称" prop="fileName">
            <template #default="scope">
              <div v-if="scope.row.moduleFileName?.split('.')[1] === 'pdf' || scope.row.fileName?.split('.')[1] === 'pdf'">
                <img src="@/assets/images/pdf.svg" alt="" />
                {{ scope.row.moduleFileName || scope.row.fileName }}
              </div>
              <div v-if="scope.row.moduleFileName?.split('.')[1] === 'doc'">
                <img src="@/assets/images/doc.svg" alt="" />
                {{ scope.row.moduleFileName || scope.row.fileName }}
              </div>
              <div v-if="scope.row.moduleFileName?.split('.')[1] === 'xlsx'">
                <img src="@/assets/images/xlsx.svg" alt="" />
                {{ scope.row.moduleFileName || scope.row.fileName }}
              </div>
              <div v-if="scope.row.moduleFileName?.split('.')[1] === 'png' || scope.row.moduleFileName?.split('.')[1] === 'jpg'">
                <img src="@/assets/images/img.svg" alt="" />
                {{ scope.row.moduleFileName || scope.row.fileName }}
              </div>
            </template>
          </el-table-column>
          <el-table-column label="日期" prop="createTime"> </el-table-column>
          <el-table-column label="文件类型" prop="fileType">
            <template #default="scope">
              <span
                v-if="
                  scope.row.moduleFileName?.split('.')[1] === 'png' ||
                  scope.row.moduleFileName?.split('.')[1] === 'jpg' ||
                  scope.row.fileName?.split('.')[1] === 'png' ||
                  scope.row.fileName?.split('.')[1] === 'jpg'
                "
                >{{ scope.row.moduleFileName?.split('.')[1] || scope.row.fileName?.split('.')[1] }}图片</span
              >
              <span v-else>{{ scope.row.moduleFileName?.split('.')[1] || scope.row.fileName?.split('.')[1] }}文档</span>
            </template>
          </el-table-column>
        </el-table>
      </el-row>
    </el-form>
  </DrawerDialog>

  <!--  开工条件核查-->
  <DrawerDialog v-model="drawer_add.visible" :title="drawer_add.title" size="85%">
    <el-card shadow="never" v-loading="drawer_addLoading">
      <el-table :data="projectVerificationList">
        <el-table-column label="序号" width="55" align="center" type="index" />
        <el-table-column label="安全生产条件核查内容" align="center" prop="checkTheContent" />
        <el-table-column label="需附资料" width="370" align="center" prop="documentsAreRequired">
          <template #default="scope">
            <el-row v-for="item in scope.row.documentsAreRequired" style="margin: 5px 0" :key="item?.id">
              <div style="width: 100%; display: flex; justify-content: space-between; align-items: center">
                <el-popover v-if="item.projectFile != true" placement="left" width="auto" trigger="click">
                  <template #reference>
                    <div>
                      <el-button
                        style="width: 100%"
                        class="break-word"
                        link
                        type="primary"
                        v-if="(item.projectFile && item.projectFile.length > 0) || item?.projectFile === true"
                        @click="goToAboutPage(item.materialsName)">
                        <el-icon style="color: #00c765; margin-right: 5px">
                          <CircleCheckFilled />
                        </el-icon>
                        <span
                          >{{ item.materialsName
                          }}<span v-if="Array.isArray(item.projectFile)"
                            >({{ Array.isArray(item.projectFile) ? item.projectFile.length : 0 }})</span
                          ></span
                        >
                      </el-button>
                      <el-button style="width: 100%" class="break-word" v-else link type="primary" @click="goToAboutPage(item.materialsName)">
                        <el-icon style="color: #be0303; margin-right: 5px">
                          <CircleCloseFilled />
                        </el-icon>
                        <span
                          >{{ item.materialsName }}
                          <span v-if="Array.isArray(item.projectFile)"
                            >({{ Array.isArray(item.projectFile) ? item.projectFile.length : 0 }})</span
                          ></span
                        >
                      </el-button>
                    </div>
                  </template>
                  <template v-if="Array.isArray(item.projectFile)">
                    <el-row v-for="url in item.projectFile" :key="url" style="margin: 5px 0; display: flex; justify-content: space-between">
                      <div>
                        <el-text>{{ url.fileName ? url.fileName : url.moduleFileName }}</el-text>
                      </div>
                      <div style="margin-left: 20px">
                        <AppViewer :file-url="url.fileUrl ? url.fileUrl : url.moduleFileUrl" />
                      </div>
                    </el-row>
                  </template>
                  <el-row
                    v-else-if="item.materialsUrl && !Array.isArray(item.materialsUrl)"
                    style="margin: 5px 0; display: flex; justify-content: space-between">
                    <div>
                      <el-text>{{ item.materialsName }}</el-text>
                    </div>
                    <div style="margin-left: 20px">
                      <AppViewer :file-url="item.fileUrl || ''" />
                    </div>
                  </el-row>
                </el-popover>
                <!-- 跳转 -->
                <div v-else>
                  <el-button
                    style="width: 100%"
                    class="break-word"
                    link
                    type="primary"
                    v-if="(item.projectFile && item.projectFile.length > 0) || item?.projectFile === true"
                    @click="goToAboutPage(item.materialsName)">
                    <el-icon style="color: #00c765; margin-right: 5px">
                      <CircleCheckFilled />
                    </el-icon>
                    <span
                      >{{ item.materialsName
                      }}<span v-if="Array.isArray(item.projectFile)"
                        >({{ Array.isArray(item.projectFile) ? item.projectFile.length : 0 }})</span
                      ></span
                    >
                  </el-button>
                  <el-button style="width: 100%" class="break-word" v-else link type="primary" @click="goToAboutPage(item.materialsName)">
                    <el-icon style="color: #be0303; margin-right: 5px">
                      <CircleCloseFilled />
                    </el-icon>
                    <span
                      >{{ item.materialsName }}
                      <span v-if="Array.isArray(item.projectFile)">({{ Array.isArray(item.projectFile) ? item.projectFile.length : 0 }})</span></span
                    >
                  </el-button>
                </div>
              </div>
            </el-row>
          </template>
        </el-table-column>
        <el-table-column label="评判标准" align="center" prop="practiceMethod"></el-table-column>
        <el-table-column label="核查结论" align="center" prop="judgingCriteria" width="180">
          <template #default="scope">
            {{ IS_QUALIFIED_ENUM[scope.row.judgingCriteria] }}
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </DrawerDialog>
</template>
<script setup lang="ts">
import { ArrowRight, CircleCheckFilled, CircleCloseFilled } from '@element-plus/icons-vue';
import DictTag from '@/components/base/DictTag.vue';
import { reactive, ref } from 'vue';
import { IS_QUALIFIED_ENUM, Routine_STSTUS_ENUM } from './index.config';
import { router } from '@/router';
import AppViewer from '@/components/biz/AppViewer.vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
const contentDisplay = ref(1);
const aCollectionOfFiles = ref<Array<FileInfo[]>>([]);
const materialsDate = ref('');
const documentDetails = ref<FileInfo[]>([]);
const dangerousCheckId = ref('');
const drawer_addLoading = ref(false);
defineProps({
  tableData: {
    type: Array,
    default: () => [],
  },
});
const materials = reactive<DialogOption>({
  visible: false,
  title: '',
});
const drawer_add = reactive<DialogOption>({
  visible: false,
  title: '',
});

const checksFileList = ref([
  {
    materialsName: '专项施工方案',
    materialsDate: '',
    materialsType: '',
  },
  {
    materialsName: '相关手续材料',
    materialsDate: '',
    materialsType: '',
  },
  {
    materialsName: '分包单位（或劳务合作单位）的资格条件资料',
    materialsDate: '',
    materialsType: '',
  },
  {
    materialsName: '安全生产管理协议（合同）',
    materialsDate: '',
    materialsType: '',
  },
  {
    materialsName: '与从业人员签订安全生产责任书',
    materialsDate: '',
    materialsType: '',
  },
  {
    materialsName: '现场相关安全设施、临时用电布设等图片',
    materialsDate: '',
    materialsType: '',
  },
  {
    materialsName: '应急物资、器材、设备等实物照片',
    materialsDate: '',
    materialsType: '',
  },
]);

const projectVerificationList = ref([
  {
    checkTheContent:
      '按规定编制专项施工方案，经施工单位技术负责人审核、总监理工程师审批，超过一定规模大危险性较大工程专项施工方案须经专家论证；根据专项施工方案，制定安全验收（检测）用表，并组织评审。',
    serialNumber: 1,
    id: undefined,
    fileOssId: undefined,
    documentsAreRequired: [
      {
        materialsName: '专项施工方案',
        projectFile: [],
      },
      {
        materialsName: '安全验收（检测）用表',
        projectFile: [],
      },
    ],
    practiceMethod: '按规定编制了专项施工方案，超过一定规模的危险性较大工程专项施工方案组织了专家论证，均履行了审批手续。',
    judgingCriteria: undefined,
  },
  {
    checkTheContent: '按规定办理跨线（涉路）施工、交通管制及水上水下作业等相关手续。',
    serialNumber: 2,
    id: undefined,
    fileOssId: undefined,
    documentsAreRequired: [
      {
        materialsName: '相关手续材料',
        projectFile: [],
        uploadType: '相关手续材料',
      },
    ],
    practiceMethod: '依按规定办理了涉路、通航、爆破等相关作业许可手续，提供了许可证书及相关手续。',
    judgingCriteria: undefined,
  },
  {
    checkTheContent:
      '分包单位（或劳务合作单位）具有符合规定的资格条件；双方签订安全生产管理合同（或协议），明确双方责任和义务；施工单位与从业人员签订安全生产责任书，并载明保障从业人员劳动安全、防止职业危害等事项。',
    serialNumber: 3,
    id: undefined,
    fileOssId: undefined,
    documentsAreRequired: [
      {
        materialsName: '分包单位（或劳务合作单位）的资格条件资料',
        projectFile: [],
      },
      {
        materialsName: '安全生产管理协议（合同）',
        projectFile: [],
      },
      {
        materialsName: '与从业人员签订安全生产责任书',
        projectFile: [],
      },
    ],
    practiceMethod:
      '分包单位（或劳务合作单位）具备符合规定的资格条件并签订安全生产协议（合同），施工单位与从业人员逐级签订的安全生产责任书，明确了保障从业人员劳动安全、防止职业危害等事项。',
    judgingCriteria: undefined,
  },
  {
    checkTheContent: '施工单位按规定对从业人员进行安全技术交底；特种作业人员按规定具备相应操作资格。配发合格的个体防护用品。',
    serialNumber: 4,
    id: undefined,
    fileOssId: undefined,
    documentsAreRequired: [
      {
        materialsName: '安全技术交底证明材料',
        projectFile: false,
      },
      {
        materialsName: '特种作业操作资格证书',
        projectFile: false,
      },
      {
        materialsName: '个体防护用品发放记录',
        projectFile: false,
      },
    ],
    practiceMethod: '按规定对从业人员进行了分工种、工序组织了安全技术交底；特种作业人员按规定具备相应操作资格证书；个体防护用品发放齐全；',
    judgingCriteria: undefined,
  },
  {
    checkTheContent:
      '对施工机械、设施、机具以及安全防护用品、用具和配件等进行验收，建立验收台账；特种设备使用单位依法办理特种设备使用登记手续，将登记标志置于该特种设备的显著位置，并建立特种设备档案；对翻模、爬模等自升式架设设施，以及自行设计、组装或者改装的施工挂吊）蓝、移动模架等设施组装验收',
    serialNumber: 5,
    id: undefined,
    fileOssId: undefined,
    documentsAreRequired: [
      {
        materialsName:
          '附施工机械设施及机具和安全防护用品的相关材料；特种设备检验检测合格证及使用登记手续的复印件；翻模、爬模等自升式架设设施的相关证明材料。',
        projectFile: false,
      },
    ],
    practiceMethod:
      '施工机械、设施、机具及安全防护用品按要求进行了验收；特种设备按规定取得生产（制造）许可证、产品合格证、法定检验检测合格证明，并及时办理了使用登记手续；自升式架设等专用设施设备通过了专项验收。',
    judgingCriteria: undefined,
  },
  {
    checkTheContent: '施工现场临边防护、作业通道、警示标志标牌、临时用电布设等满足施工现场需要，符合规范要求。',
    serialNumber: 6,
    id: undefined,
    fileOssId: undefined,
    documentsAreRequired: [
      {
        materialsName: '现场相关安全设施、临时用电布设等图片',
        projectFile: [],
        uploadType: '现场相关安全设施',
      },
    ],
    practiceMethod: '施工现场临边防护、作业通道、警示标志标牌、临时用电布设等符合施工组织设计及专项施工方案的要求。',
    judgingCriteria: undefined,
  },
  {
    checkTheContent: '施工现场应当配备必要的应急救援器材、设备和物资。',
    serialNumber: 7,
    id: undefined,
    fileOssId: undefined,
    documentsAreRequired: [
      {
        materialsName: '应急物资、设备、器材等清单',
        projectFile: true,
      },
      {
        materialsName: '应急物资、设备、器材等实物照片',
        projectFile: [],
      },
    ],
    practiceMethod: '根据施工需求配备必要的救援器材、设备和物资，并建立应急物资清单。',
    judgingCriteria: undefined,
  },
]);

const goToAboutPage = (materialsName: string) => {
  if (materialsName === '安全技术交底证明材料') {
    router.push({ path: '/safetyActivity/securityTechnologyDisclosure', query: { activeName: 'second' } });
  } else if (materialsName === '特种作业操作资格证书' || materialsName === '个体防护用品发放记录') {
    router.push({ path: '/humanMachineManagement/peopleManagement' });
  } else if (
    materialsName ===
    '附施工机械设施及机具和安全防护用品的相关材料；特种设备检验检测合格证及使用登记手续的复印件；翻模、爬模等自升式架设设施的相关证明材料。'
  ) {
    router.push({ path: '/humanMachineManagement/machineryEquipment' });
  } else if (materialsName === '应急物资、设备、器材等清单') {
    router.push({ path: '/emergencyManagement/emergencyResources', query: { activeName: 'second' } });
  } else if (materialsName === '安全验收（检测）用表') {
    router.push({ path: '/acceptanceTest/securityDetection', query: { activeName: 'second', id: dangerousCheckId.value } });
  }
};

const viewTheFile = (row: { materialsName: string; materialsDate: string; materialsType: string }) => {
  switch (row.materialsName) {
    case '专项施工方案':
      documentDetails.value = aCollectionOfFiles.value[0];
      break;
    case '相关手续材料':
      documentDetails.value = aCollectionOfFiles.value[1];
      break;
    case '分包单位（或劳务合作单位）的资格条件资料':
      documentDetails.value = aCollectionOfFiles.value[2];
      break;
    case '安全生产管理协议（合同）':
      documentDetails.value = aCollectionOfFiles.value[3];
      break;
    case '与从业人员签订安全生产责任书':
      documentDetails.value = aCollectionOfFiles.value[4];
      break;
    case '现场相关安全设施、临时用电布设等图片':
      documentDetails.value = aCollectionOfFiles.value[5];
      break;
    case '应急物资、器材、设备等实物照片':
      documentDetails.value = aCollectionOfFiles.value[6];
      break;
  }
  contentDisplay.value = 2;
};

/** 相关文件 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const handleDownload = (row: any) => {
  materialsDate.value = row.createTime;
  aCollectionOfFiles.value?.push(row.specialSchemeFile);
  aCollectionOfFiles.value?.push(row.relatedProcedureFile);
  aCollectionOfFiles.value?.push(row.qualificationFile);
  aCollectionOfFiles.value?.push(row.agreementFile);
  aCollectionOfFiles.value?.push(row.responsibilityBookFile);
  aCollectionOfFiles.value?.push(row.relatedManagementFile);
  aCollectionOfFiles.value?.push(row.emergencyResourcesEquipPicFile); //应急照片
  contentDisplay.value = 1;
  materials.visible = true;
  materials.title = '核查文件';
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const handleDetail = async (row: any) => {
  drawer_add.visible = true;
  drawer_add.title = '开工条件核查';
  drawer_addLoading.value = true;
  dangerousCheckId.value = row.id;
  // const res = await getCheckDangerousList(row.id);
  // if (res.data) {
  //   projectVerificationList.value[0].documentsAreRequired[0].projectFile = res.data?.specialSchemeFile;
  //   projectVerificationList.value[0].documentsAreRequired[1].projectFile = res.data?.sysSecurityId > 0; //安全检测用表

  //   projectVerificationList.value[1].documentsAreRequired[0].projectFile = res.data?.relevantProceduralMaterials;

  //   projectVerificationList.value[2].documentsAreRequired[0].projectFile = res.data?.relatedManagementFile;
  //   projectVerificationList.value[2].documentsAreRequired[1].projectFile = res.data?.sysOssVoFileIds;
  //   projectVerificationList.value[2].documentsAreRequired[2].projectFile = res.data?.SysPeopleVosPlus;

  //   projectVerificationList.value[3].documentsAreRequired[0].projectFile = res.data?.gongzjd;
  //   projectVerificationList.value[3].documentsAreRequired[1].projectFile = res.data?.chizheng;
  //   projectVerificationList.value[3].documentsAreRequired[2].projectFile = res.data?.laobao;

  //   projectVerificationList.value[4].documentsAreRequired[0].projectFile = res.data?.machineryEquipmentFlag;

  //   projectVerificationList.value[5].documentsAreRequired[0].projectFile = res.data?.safetyFacilities;

  //   projectVerificationList.value[6].documentsAreRequired[1].projectFile = res.data?.emergencyResourcesEquipPicFile;
  // }
  drawer_addLoading.value = false;
};
</script>
