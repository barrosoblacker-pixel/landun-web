<template>
  <div class="h-full">
    <!-- 建设标段信息详情 -->
    <DrawerDialog v-model="drawerVisible" :show-close="false" :append-to-body="true" :lock-scroll="false" :before-close="closeDialog">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="drawerVisible = false">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>
      <el-scrollbar v-loading="loading">
        <el-form class="px-40" ref="constructorFormRef" :model="form" label-position="right">
          <div class="bg p-5">
            <el-row :gutter="40">
              <el-col :span="24">
                <el-form-item label="建设单位：" prop="name">
                  <el-text>{{ `${form.code} - ${form.name}` }} </el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="80">
              <el-col :span="12">
                <el-form-item label="单位负责人：" prop="unitPrincipal">
                  <el-text class="wrap-text">{{ form.unitPrincipal ? form.unitPrincipal : '-' }} </el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="联系电话：" prop="unitPrincipalPhone">
                  <el-text class="wrap-text">{{ form.unitPrincipalPhone ? form.unitPrincipalPhone : '-' }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="80">
              <el-col :span="12">
                <el-form-item label="安全部门负责人：" prop="securityDepartmentPrincipal">
                  <el-text class="wrap-text">{{ form.securityDepartmentPrincipal ? form.securityDepartmentPrincipal : '-' }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="联系电话：" prop="securityDepartmentPrincipalPhone">
                  <el-text class="wrap-text">{{ form.securityDepartmentPrincipalPhone ? form.securityDepartmentPrincipalPhone : '-' }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="80">
              <el-col :span="12">
                <el-form-item label="安全中心（质安）负责人：" prop="securityCenterPrincipal">
                  <el-text class="wrap-text">{{ form.securityCenterPrincipal ? form.securityCenterPrincipal : '-' }}</el-text>
                </el-form-item>
              </el-col>
              <el-col :span="12">
                <el-form-item label="联系电话：" prop="securityCenterPrincipalPhone">
                  <el-text class="wrap-text">{{ form.securityCenterPrincipalPhone ? form.securityCenterPrincipalPhone : '-' }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="80">
              <el-col :span="24">
                <el-form-item label="项目简介：" prop="intro" :class="{ 'auto-wrap-text': form.intro }">
                  <el-text>{{ form.intro ? form.intro : '-' }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row :gutter="80">
              <el-col :span="24">
                <el-form-item label="项目安全管理目标：" prop="safetyManage" :class="{ 'auto-wrap-text': form.safetyManage }">
                  <el-text>{{ form.safetyManage ? form.safetyManage : '-' }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="备注：" prop="remark" :class="{ 'auto-wrap-text': form.remark }">
                  <el-text>{{ form.remark ? form.remark : '-' }}</el-text>
                </el-form-item>
              </el-col>
            </el-row>
          </div>
          <el-col :span="24" class="pt-3">
            <el-form-item label="位置信息" prop="location" style="display: block">
              <div style="width: 100%; display: flex; gap: 0 8px; justify-content: space-between">
                <el-input style="width: 25%" disabled v-model="location.lng" placeholder="经度"></el-input>
                <el-input style="width: 25%" disabled v-model="location.lat" placeholder="纬度"></el-input>
                <el-autocomplete
                  disabled
                  :fetch-suggestions="querySearch"
                  :trigger-on-focus="false"
                  @select="handleSelect"
                  clearable
                  id="mapInput"
                  name="mapInput"
                  style="width: 100%"
                  v-model="form.location"
                  placeholder="请输入">
                </el-autocomplete>
              </div>
            </el-form-item>
            <div class="mapContainer" id="mapContainer" ref="mapContainer" style="height: 400px"></div>
          </el-col>
          <el-row class="pt-3">
            <el-col :span="24">
              <el-form-item label="附件资料" class="flex h-[22px]" prop="attachments">
                <span class="text-xs text-[#999999] absolute top-2">仅支持上传jpg/jpeg/pdf/png/gif/tif/psd/cdr格式</span>
              </el-form-item>
              <el-table :data="fileTable">
                <el-table-column label="资料名称" align="center" prop="documentName" width="150">
                  <template #default="scope">
                    <el-text v-if="scope.$index <= 2" class="color-[#f57676] mr-2">*</el-text>
                    <el-text>{{ scope.row.documentName }}</el-text>
                  </template>
                </el-table-column>
                <el-table-column align="center" label="文件名称" prop="moduleFileName" min-width="200" show-overflow-tooltip>
                  <template #default="scope">
                    <el-text truncated v-if="!scope.row.fileUrl"> {{ '-' }}</el-text>
                    <!-- <FileUpload
                      :customModule="'CONSTRUCTION_UNIT_FILEUPLOAD'"
                      :uploadType="'link'"
                      :link="true"
                      v-if="scope.row.fileUrl"
                      @on-success="(res) => handleFileUploadSuccess(res, scope.row)"
                      @click="handleUploadFile(scope.row.orderNum)"
                      :limit="1"
                      :showFile="false"
                      :uploadParams="{ fileTypeDescription: scope.row.fileTypeDescription }"
                      :file-type="['jpg', 'jpeg', 'pdf', 'png', 'gif', 'tif', 'psd', 'cdr']">
                    </FileUpload> -->
                    <AppViewer :viewer-type="'custom'" :file-url="scope.row.fileUrl ?? ''" v-else>
                      <template #custom>
                        <el-text type="primary">{{ scope.row.moduleFileName }}</el-text>
                      </template>
                    </AppViewer>
                    <!-- <el-text v-else type="primary">{{ scope.row.moduleFileName ? scope.row.moduleFileName : '-' }}</el-text> -->
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="createBy" label="提交人" width="130">
                  <template #default="{ row }">
                    <span>{{ row?.createBy ? row?.createBy : '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column align="center" prop="createTime" label="提交日期" min-width="150" show-overflow-tooltip>
                  <template #default="{ row }">
                    <span>{{ row?.createTime ? row?.createTime : '-' }}</span>
                  </template>
                </el-table-column>
                <el-table-column label="操作" align="center">
                  <template #default="scope">
                    <el-button :disabled="!scope.row.fileUrl" link @click="handleDownload(scope.row.fileUrl, scope.row.moduleFileName)" type="primary"
                      >下载</el-button
                    >
                  </template>
                </el-table-column>
              </el-table>
            </el-col>
          </el-row>
        </el-form>
      </el-scrollbar>
      <!-- <div>
        <WithPermission :menu-code="'systemCenter:constructionUnit:edit'">
          <el-button type="primary" :plain="isEditing ? false : true" @click="toggleEditMode">{{ isEditing ? '保存' : '编辑' }}</el-button>
        </WithPermission>
      </div> -->
    </DrawerDialog>
    <el-empty class="scroll-height" description="暂无数据" v-show="!sectionProjectId" />
  </div>
</template>

<script setup>
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import AppViewer from '@/components/biz/AppViewer.vue';
import { ref, reactive, onMounted } from 'vue';
import AMapLoader from '@amap/amap-jsapi-loader';
// import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { useSectionStore } from '@/store/sectionStore';
const sectionStore = useSectionStore();
// const userStore = useUserStore();
const { projectId: sectionProjectId } = storeToRefs(sectionStore);
// const { userIdentity } = storeToRefs(userStore);
// const { orgId, projectId: userProjectId } = userIdentity.value;
import { getSectionDetail } from '@/data/SectionInfo/SectionInfo';
import { getProjectDetail } from '@/data/projectInfo/projectBaseInfo';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();

import { downloadFileByName } from '@/utils/utils';

const constructorFormRef = ref();
const mapContainer = ref();
const map = ref(null); // 使用 ref 来存储地图实例
const zooms = ref(18);
const autocomplete = ref(null);
const marker = ref(null);
// const geocoder = ref(null);
const location = ref({
  lng: 118.779745,
  lat: 32.039603,
});

const drawerVisible = ref(false);
// 分类映射（category）
// const categoryMap = {
//   // other: 1,
//   ORGANIZATION_ESTABLISH: 3,
//   ORGANIZATION_PIC: 2,
// };

// 类型映射（type）
const typeMap = {
  ORGANIZATION_ESTABLISH: '机构成立文件',
  ORGANIZATION_PIC: '组织机构图',
};

// const queryId = ref('');
const memberTypeMapping = {
  // 建设单位
  'JS-01': { label: '单位负责人', prop: 'unitPrincipal' },
  'JS-02': { label: '安全部门负责人', prop: 'securityDepartmentPrincipal' },
  'JS-03': { label: '安全中心（质安）负责人', prop: 'securityCenterPrincipal' },
  // 监理单位
  'JL-01': { label: '总监理工程师', prop: 'securityEngineer' },
  'JL-02': { label: '安全专业监理工程师', prop: 'securitySupervisor' },
  // 施工单位
  'SG-01': { label: '安全总监', prop: 'projectManager' },
  'SG-02': { label: '项目经理', prop: 'securityDirector' },
};
const form = reactive({
  name: '',
  code: '',
  orgId: '',
  projectId: '',
  coordinate: '',
  location: '',
  members: [],
  unitPrincipal: '',
  unitPrincipalPhone: '',
  securityDepartmentPrincipalPhone: '',
  securityDepartmentPrincipal: '',
  securityCenterPrincipalPhone: '',
  securityCenterPrincipal: '',
  securityEngineer: '',
  securitySupervisor: '',
  projectManager: '',
  securityDirector: '',
  attachments: [],
  lng: 118.779745,
  lat: 32.039603,
});

const initFileTableList = [
  {
    orderNum: 0,
    typeId: '',
    documentName: '机构成立文件',
    moduleFileName: '',
    createBy: '',
    createTime: '',
    fileUrl: null,
    moduleFileId: '',
    type: 'ORGANIZATION_ESTABLISH',
  },
  {
    orderNum: 1,
    typeId: '',
    documentName: '组织机构图',
    moduleFileName: '',
    createBy: '',
    createTime: '',
    fileUrl: null,
    moduleFileId: '',
    type: 'ORGANIZATION_PIC',
  },
];
const fileTable = ref([...initFileTableList]);

// 高德输入提示
const querySearch = async (queryString, cb) => {
  if (queryString !== '') {
    try {
      const result = await new Promise((resolve, reject) => {
        autocomplete.value.search(queryString, (status, result) => {
          if (status === 'complete' && result.info === 'OK') {
            resolve(result.tips);
          } else {
            reject(result);
          }
        });
      });
      const suggestions = result.map((tip) => ({
        value: tip.name,
        name: tip.name,
        location: tip.location,
        ...tip,
      }));
      cb(suggestions);
    } catch (error) {
      console.log(error);
      cb([]);
    }
  } else {
    cb([]);
  }
};
// 高德地图的安全配置和 API 加载
const loadMap = (lat, lng) => {
  const mapLat = lat ? lat : 32.039603;
  const mapLng = lng ? lng : 118.779745;
  window._AMapSecurityConfig = {
    securityJsCode: 'fb25041765098d198effc97410ff2f60',
  };
  AMapLoader.load({
    key: 'a41b6f0a3a803a32aacb4449237e395f',
    version: '2.0',
    plugins: ['AMap.Geocoder', 'AMap.AutoComplete', 'AMap.PlaceSearch', 'AMap.LngLat', 'AMap.Marker', 'AMap.PlaceSearch'],
    Loca: {
      // Loca 配置
      version: '2.0',
    },
  }).then((AMap) => {
    map.value = new AMap.Map('mapContainer', {
      zoom: zooms.value, // 缩放级别
      center: [mapLng, mapLat],
      showMarker: true,
      // 其他地图参数...
    });
    map.value.on('click', function (e) {
      form.lng = e.lnglat.lng;
      form.lat = e.lnglat.lat;
      location.value.lng = e.lnglat.lng;
      location.value.lat = e.lnglat.lat;
      map.value.setCenter([e.lnglat.lng, e.lnglat.lat]);
      map.value.remove(marker.value);
      marker.value = new window.AMap.Marker({
        position: [e.lnglat.lng, e.lnglat.lat],
        zoomToAccuracy: true,
      });
      marker.value.setMap(map.value);
      const geocoder = new window.AMap.Geocoder({
        city: '全国', //城市
        radius: 1000, //范围，默认：500
        extensions: 'all', //返回地址描述等详细信息
        input: 'input',
        showMarker: true,
        // 其他参数...
      });
      geocoder.getAddress([e.lnglat.lng, e.lnglat.lat], function (status, result) {
        if (status === 'complete' && result.info === 'OK') {
          form.location = result.regeocode.formattedAddress;
        }
      });
    });
    // AMap.plugin(['AMap.Marker', 'AMap.Geocoder', 'AMap.AutoComplete', 'AMap.PlaceSearch', 'AMap.LngLat', 'AMap.PlaceSearch'], function () {
    marker.value = new window.AMap.Marker({
      position: [mapLng, mapLat],
      zoomToAccuracy: true,
    });
    map.value.add(marker.value);
    marker.value.setMap(map.value);
    let auto = new AMap.AutoComplete();
    autocomplete.value = auto;
    let placeSearch = new AMap.PlaceSearch({
      map: map.value,
    }); //构造地点查询类
    auto.on('select', function (e) {
      placeSearch.setCity(e.poi.adcode);
      placeSearch.search(e.poi.name); //关键字查询查询
    }); //注册监听，当选中某条记录时会触发
    // });
  });
};

const handleSelect = (item) => {
  if (item?.location) {
    form.lng = item?.location?.lng;
    form.lat = item?.location?.lat;
    location.value.lng = item?.location?.lng;
    location.value.lat = item?.location?.lat;
    zooms.value = 18;
  }
  loadMap(item?.location?.lat, item?.location?.lng);
};

function handleDownload(filePath, fileName) {
  if (filePath && fileName) {
    downloadFileByName(filePath, fileName);
  }
}

const updateFormFromMembers = (members) => {
  members.forEach((member) => {
    const mapping = memberTypeMapping[member.type];
    if (mapping) {
      form[mapping.prop] = member.fullName;
      form[mapping.prop + 'Phone'] = member.cellphone;
    }
  });
};

const initFileTable = (backendData) => {
  const table = [];
  Object.keys(backendData).forEach((categoryKey) => {
    backendData[categoryKey].forEach((file) => {
      const type = typeMap[categoryKey];
      table.push({
        orderNum: table.length + 1,
        id: form.id,
        documentName: type,
        moduleFileName: file.fileName,
        createBy: file.createBy.name,
        createTime: file.createTime,
        fileUrl: file.filePath,
        moduleFileId: file.id,
        type: categoryKey,
      });
    });
  });
  fileTable.value = table;
};

const resetForm = () => {
  if (!constructorFormRef.value) return;
  constructorFormRef.value.resetFields();
};

const getProjectInfo = (id) => {
  wrapLoading(async () => {
    const targetId = id;
    if (!targetId) return;
    const { data } = await getProjectDetail(targetId);
    if (data && data?.zhbId) {
      getInfo(data?.zhbId);
    }
  });
};

const getInfo = (id) => {
  if (!constructorFormRef.value) return;
  constructorFormRef.value.resetFields();
  wrapLoading(async () => {
    const targetId = id;
    if (!targetId) return;
    const { data } = await getSectionDetail(targetId);
    Object.assign(form, data);
    if (data.members) {
      updateFormFromMembers(data.members);
    }
    if (!data.location) {
      form.location = '江苏交通大厦';
      location.value.lat = 32.039603;
      location.value.lng = 118.779745;
    } else {
      location.value.lat = data.lat;
      location.value.lng = data.lng;
    }
    loadMap(data.lat, data.lng);
    if (data.files) {
      initFileTable(data.files);
    }
  });
};

const closeDialog = () => {
  resetForm();
  drawerVisible.value = false;
  fileTable.value = [...initFileTableList];
};

const openDrawer = (row) => {
  drawerVisible.value = true;
  getProjectInfo(row);
};

defineExpose({
  openDrawer,
});

onMounted(() => {
  // loadMap();
});
</script>

<style scoped lang="scss">
.projectInfo {
  margin: 0 auto;
}
.bg {
  background-color: rgba(249, 249, 249, 1);
  border-radius: 10px;
}

.wrap-text {
  white-space: normal !important;
  word-wrap: break-word;
  max-width: 100%;
}
</style>
