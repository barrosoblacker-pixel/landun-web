<template>
  <div>
    <DrawerDialog v-model="drawerVisible" :show-close="false">
      <template #header>
        <div style="display: flex; align-items: center; gap: 5px; cursor: pointer" @click="drawerClose">
          <img style="width: 24px; height: 24px" src="@/assets/images//backIcon.png" alt="" />
          <div style="color: #027efa">{{ '返回' }}</div>
        </div>
      </template>

      <el-form class="px-[40px]" v-loading="addLoading">
        <div class="details-box px-[15px]">
          <el-row>
            <el-col :span="12">
              <el-form-item label="网格区域：">
                <el-text>{{ form.gridName ? form.gridName : '-' }}</el-text>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="区域消防设施数量：">
                <el-text>{{ form.fireEquipmentNumber ? form.fireEquipmentNumber : '-' }}</el-text>
              </el-form-item>
            </el-col>
          </el-row>
          <el-row>
            <el-col :span="12">
              <el-form-item label="创建人：">
                <el-text>{{ form.createBy ? form.createBy.name : '-' }}</el-text>
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item label="创建时间：">
                <el-text>{{ form.createTime }}</el-text>
              </el-form-item>
            </el-col>
          </el-row>
        </div>
        <el-row>
          <el-col :span="24">
            <el-form-item label="">
              <el-text>消防设施列表</el-text>
              <el-table :data="fireTable" class="font-sans">
                <el-table-column label="消防设施名称" align="center" prop="equipmentName" min-width="150" show-overflow-tooltip>
                  <template #default="scope">
                    <el-text>{{ scope.row.equipmentName ? scope.row.equipmentName : '-' }}</el-text>
                  </template>
                </el-table-column>
                <el-table-column label="规格型号" align="center" prop="code" min-width="100" show-overflow-tooltip>
                  <template #default="scope">
                    <el-text>{{ scope.row.code ? scope.row.code : '-' }}</el-text>
                  </template>
                </el-table-column>
                <el-table-column label="数量" align="center" prop="equipmentNumber" min-width="100" show-overflow-tooltip>
                  <template #default="scope">
                    <el-text>{{ scope.row.equipmentNumber ? scope.row.equipmentNumber : '-' }}</el-text>
                  </template>
                </el-table-column>
                <el-table-column label="单位" align="center" prop="unit" min-width="100" show-overflow-tooltip>
                  <template #default="scope">
                    <el-text>{{ scope.row.unit ? scope.row.unit : '-' }}</el-text>
                  </template>
                </el-table-column>
                <el-table-column label="消防责任人" align="center" prop="respPerson" min-width="100" show-overflow-tooltip>
                  <template #default="scope">
                    <el-text>{{ scope.row.respPerson.map((person) => person.name).join('，') }}</el-text>
                  </template>
                </el-table-column>
              </el-table>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="24">
            <el-form-item label="网格区域消防设施平面布置图" class="block">
              <FileUpload
                v-if="form.fileIds?.length > 0"
                :show-del="false"
                class="w-full"
                :limit="1"
                :showTips="false"
                :file-type="['jpg', 'jpeg', 'png', 'gif', 'psd', 'cdr']"
                :model-value="form.fileIds">
                <template #default>
                  <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                    <el-icon color="#dce3ec" size="35" class="el-icon--upload"><upload-filled /></el-icon>
                    <div style="color: #1892ff; font-size: 13px" class="el-upload__text">点击上传</div>
                  </div>
                </template>
              </FileUpload>
              <template v-else>
                <div class="w-full flex flex-col justify-center items-center bg-[#fafbfb] px-0 py-2.5 rounded-md">
                  <div class="el-upload__text">
                    <el-text type="info">暂无数据</el-text>
                  </div>
                </div>
              </template>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 备注信息 -->
        <el-row class="pt-2 pb-3">
          <el-col :span="24">
            <el-form-item label="备注：">
              <el-text class="auto-wrap-text">{{ form.remark ? form.remark : '-' }}</el-text>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </DrawerDialog>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import { UploadFilled } from '@element-plus/icons-vue';
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { useLoading } from '@/composables/useLoading';
const { loading: addLoading, wrapLoading: updateTrrLoading } = useLoading();
import { getFireFacilityDetail } from '@/data/fireFacilities/fireFacilities';
const listId = ref(''); // 列表id
const fireTable = ref([]);
const fireFacilitiesScheduleFormRef = ref();
const scheduleForm = ref({});
const drawerVisible = ref(false);

const initFireFormData = {
  equipmentNumber: null,
  equipmentName: '',
  unit: '',
  code: '',
  orgId: '',
  gridAreaId: [],
};
const fileList = ref([]);
const fireFacilitiesFormRef = ref();
// const fire_num_unit = [
//   { value: '具', label: '具' },
//   { value: '个', label: '个' },
//   { value: '只', label: '只' },
//   { value: '台', label: '台' },
//   { value: '瓶', label: '瓶' },
//   { value: '套', label: '套' },
// ];

//新增设备集合
const insertEquipmentVo = ref([]);
//修改设备集合
const updateEquipmentVo = ref([]);
//删除设备集合
const deleteEquipmentVo = ref([]);
// const personList = ref([]);
const initFormData = {
  id: '',
  remark: '',
  orgId: '',
  equipmentVo: [],
  fileIds: [],
};
const form = ref({ ...initFormData });
const resetForm = () => {
  form.value = { ...initFormData };
  fireFacilitiesFormRef.value?.resetFields();
  insertEquipmentVo.value = [];
  updateEquipmentVo.value = [];
  deleteEquipmentVo.value = [];
};

const fireReset = () => {
  scheduleForm.value = { ...initFireFormData };
  fireFacilitiesScheduleFormRef.value?.resetFields();
};

function openDrawer(row) {
  drawerVisible.value = true;
  form.value = { ...row };
  if (row.id) {
    getDetails(row);
  }
}

const getDetails = (row) => {
  updateTrrLoading(async () => {
    const { data } = await getFireFacilityDetail([row.id]);
    fireTable.value = data?.equipments;
    form.value.fileIds = data.files;
  });
};

const drawerClose = () => {
  fireReset();
  resetForm();
  listId.value = '';
  fireTable.value = [];
  drawerVisible.value = false;
  insertEquipmentVo.value = [];
  updateEquipmentVo.value = [];
  deleteEquipmentVo.value = [];
  fileList.value = [];
};

defineExpose({
  openDrawer,
  drawerClose,
});
</script>
<style scoped lang="scss">
.container {
  display: flex;
}
:deep(.el-upload) {
  width: 100% !important;
}
:deep(.el-dialog) {
  font-family: 'PingFangSC-Semibold', 'PingFang SC Semibold', 'PingFang SC', sans-serif;
}
:deep(.el-space) {
  width: 100% !important;
}
:deep(.el-space__item) {
  width: 100% !important;
}
:deep(.el-input-number .el-input__inner) {
  text-align: left !important;
}

.infoRow:hover {
  color: #54acfc;
}
.details-box {
  margin: 10px 0;
  padding: 15px;
  border-radius: 10px;
  background-color: #f8f9fa;
}
</style>
