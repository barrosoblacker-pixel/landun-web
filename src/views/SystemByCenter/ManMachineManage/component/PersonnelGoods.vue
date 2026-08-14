<template>
  <div class="w-full h-full overflow-hidden flex flex-col">
    <!-- 发放记录 -->
    <div class="pb-4" v-if="textType != 'details' && textType != 'archives'">
      <el-button type="primary" plain @click="goodsDrawerVisible('add')">新增发放记录</el-button>
    </div>
    <el-table v-loading="goodsTableLoading" :data="goodsTable" style="flex: 1" row-key="id" class="w-full">
      <el-table-column type="selection" width="55" v-if="textType != 'archives'" />
      <el-table-column align="center" label="序号" width="55" type="index" />
      <el-table-column align="center" label="项目名称" prop="projectName" v-if="textType == 'archives'" />
      <el-table-column align="center" label="标段号" prop="orgCode" v-if="textType == 'archives'" />
      <el-table-column align="center" label="劳保用品名称" prop="ppeName" width="360" show-overflow-tooltip />
      <el-table-column align="center" label="生产厂家" prop="manufacturer" width="360" show-overflow-tooltip />
      <el-table-column align="center" label="有效期至" prop="validityDate">
        <template #default="{ row }">
          {{ dayjs(row.validityDate).format('YYYY-MM-DD') }}
        </template>
      </el-table-column>
      <!-- 发放日期 原 领用日期 -->
      <el-table-column align="center" label="发放日期" prop="provideDate">
        <template #default="{ row }">
          {{ dayjs(row.provideDate).format('YYYY-MM-DD') }}
        </template>
      </el-table-column>
      <!-- <el-table-column align="center" label="发放数量" prop="amount" width="360" show-overflow-tooltip />
      <el-table-column align="center" label="领用日期" prop="provideDate">
        <template #default="{ row }">
          {{ dayjs(row.provideDate).format('YYYY-MM-DD') }}
        </template>
      </el-table-column> -->

      <el-table-column label="操作" fixed="right" align="center" width="180" class-name="small-padding fixed-width">
        <template #default="{ row }">
          <el-button link type="primary" :disabled="textType == 'details'" v-if="textType != 'archives'" @click="goodsDrawerVisible('edit', row)"
            >编辑</el-button
          >
          <el-button link type="primary" @click="goodsDrawerVisible('detail', row)">详情</el-button>

          <el-button
            link
            el-button
            type="danger"
            v-if="textType == 'archives'"
            v-permission="'system:peopleFile_delete'"
            @click="goodsDeleteFunc(row)"
            >删除</el-button
          >
          <el-button v-else link el-button type="danger" :disabled="textType == 'details'" @click="goodsDeleteFunc(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
    <BasePagination
      v-show="total > 0"
      @change="getGoodsListFunc"
      v-model:page="exportParams.pageNumber"
      v-model:limit="exportParams.pageSize"
      :total="total">
    </BasePagination>
    <!-- 新增 编辑 详情  -->
    <DefaultDialog
      v-model="dialogVisible"
      :lock-scroll="false"
      :title="titleMap[titleValue]"
      destroy-on-close
      width="800px"
      :class="{ 'h-[700px]': titleValue != 'detail' }"
      @close="dialogClosed">
      <div v-if="titleValue == 'detail'" v-loading="submitLoading" class="h-[300px]">
        <el-row :gutter="20">
          <el-col :span="12" class="mb-4"> 劳保用品名称：{{ detailInfo.ppeName || '-' }} </el-col>
          <el-col :span="12" class="mb-4"> 采购批次：{{ detailInfo.procurementBatch || '-' }} </el-col>
          <el-col :span="12" class="mb-4"> 发放数量：{{ detailInfo.amount }}{{ detailInfo.unit }} </el-col>
          <el-col :span="12" class="mb-4"> 发放日期： {{ dayjs(detailInfo.provideDate).format('YYYY-MM-DD') }} </el-col>
          <el-col :span="12" class="mb-4"> 生产厂家：{{ detailInfo?.manufacturer || '-' }} </el-col>
          <el-col :span="12" class="mb-4"> 有效期至： {{ dayjs(detailInfo?.validityDate).format('YYYY-MM-DD') }} </el-col>
          <el-col :span="12" class="mb-4"> 创建人：{{ detailInfo.createBy?.name || '-' }} </el-col>
          <el-col :span="12" class="mb-4"> 创建时间：{{ detailInfo.createTime || '-' }} </el-col>
        </el-row>
      </div>
      <div v-else v-loading="submitLoading" class="max-h-[500px] overflow-y-auto">
        <el-form ref="goodsInfoRef" :model="goodsFormInfo" label-position="top">
          <div class="mx-3">
            <div v-for="(item, index) in goodsFormInfo" :key="index">
              <el-row :gutter="20" class="bg-[#F4F4F4] p-3 rounded-2 mb-4">
                <el-col :span="12">
                  <el-form-item
                    label="劳保用品名称"
                    :prop="'[' + index + '].ppeId'"
                    :rules="[{ required: true, message: '请选择劳保用品名称', trigger: 'change' }]">
                    <el-select clearable v-model="item.ppeId" placeholder="请选择" @change="(val) => handlePpeIdChange(val, index)">
                      <el-option v-for="acc in acceptanceOpts" :key="acc.id" :label="acc.ppeName" :value="acc.id" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item
                    label="采购批次"
                    :prop="'[' + index + '].contentCheckId'"
                    :rules="[{ required: true, message: '请选择采购批次', trigger: 'change' }]">
                    <el-select clearable v-model="item.contentCheckId" placeholder="请选择" @change="(val) => handleContentCheckId(val, index)">
                      <el-option v-for="pro in item.procurementBatchOpts" :key="pro.id" :label="pro.procurementBatch" :value="pro.id" />
                    </el-select>
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item
                    label="发放数量"
                    :prop="'[' + index + '].amount'"
                    :rules="[{ required: true, message: '请输入发放数量', trigger: ['blur'] }]">
                    <el-input maxlength="50" type="number" v-model="item.amount" placeholder="请输入"></el-input>
                    <!-- :rules="[{ required: true, message: '请输入发放数量', trigger: ['blur'] }]"></el-input> -->
                  </el-form-item>
                </el-col>
                <el-col :span="12">
                  <el-form-item
                    label="发放日期"
                    :prop="'[' + index + '].provideDate'"
                    :rules="[{ required: true, message: '请选择发放日期', trigger: ['blur'] }]">
                    <el-date-picker
                      :disabled-date="disabledDate"
                      v-model="item.provideDate"
                      type="date"
                      value-format="x"
                      placeholder="请选择"
                      class="!w-full" />
                  </el-form-item>
                </el-col>
                <el-col v-if="index > 0" :span="12" style="display: flex; align-items: flex-end; justify-content: flex-end">
                  <el-icon class="cursor-pointer" color="#E96E68" @click="removeItem(index)">
                    <Delete />
                  </el-icon>
                </el-col>
              </el-row>
            </div>
          </div>
        </el-form>
        <div class="footer" @click="addPersonnel" v-if="titleValue == 'add'">
          <div class="btn">继续添加</div>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer" style="text-align: center; margin-bottom: 20px" v-if="titleValue != 'detail'">
          <el-button :disabled="submitLoading" @click="dialogVisible = false">取 消</el-button>
          <el-button :disabled="submitLoading" type="primary" @click="submitForm()">保存</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>

<script setup>
import { queryPpeProvideList } from '@/data/ManMachineManage/personnelFile';
import { Delete } from '@element-plus/icons-vue';
import BasePagination from '@/components/base/BasePagination.vue';
import dayjs from 'dayjs';
import { getLabourProtectionApplianceList } from '@/data/labourProtectionAppliance/labourProtectionAppliance';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { getGoodsAdd, getGoodsList, getGoodsDelete, getGoodsDetail, getGoodsUpdate } from '@/data/ManMachineManage/PersonnelManagementPage';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
const { userIdentity } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
import { ref, onMounted, computed, inject } from 'vue';
const submitLoading = ref(false);
const props = defineProps({
  fatherPersonnelId: {
    type: String,
    default: '',
  },
});
const textType = inject('textType');
const personnelId = computed(() => props.fatherPersonnelId);
const total = ref(0);
const exportParams = ref({
  pageNumber: 1,
  pageSize: 10,
});
const titleValue = ref('');
const titleMap = {
  edit: '编辑物品发放记录',
  detail: '详情',
  add: '新增物品发放记录',
};
const disabledDate = (time) => {
  return dayjs(time).isAfter(dayjs().startOf('day'));
};
const acceptanceOpts = ref([]);
// 获取物品
const getLabourProtectionApplianceListFunc = () => {
  getLabourProtectionApplianceList({
    orgIds: orgId ? [orgId] : [],
  }).then((res) => {
    acceptanceOpts.value = res.data.rows.filter((item) => item.ppeTotalNumber != 0 && item.ppeTotalNumber !== null) || [];
  });
};
const handlePpeIdChange = (val, index) => {
  goodsFormInfo.value[index].procurementBatchOpts = acceptanceOpts.value.find((acc) => acc.id === val)?.bscPpeContentCheckVos || [];
};
const handleContentCheckId = (val, index) => {
  goodsFormInfo.value[index].ppeNumber = goodsFormInfo.value[index].procurementBatchOpts.find((pro) => pro.id === val)?.ppeNumber || 0;
};

const detailInfo = ref({});
const dialogVisible = ref(false);
const goodsInfoRef = ref(null);
const goodsFormInfo = ref([
  {
    ppeId: '',
    contentCheckId: '',
    procurementBatchOpts: [],
    ppeNumber: 0,
    amount: '',
    provideDate: '',
    projectId: projectId,
    orgId: orgId,
    personId: personnelId.value,
  },
]);
const goodsTableLoading = ref(false);
const goodsTable = ref([]);
const dialogClosed = () => {
  dialogVisible.value = false;
  goodsFormInfo.value = [
    {
      ppeId: '',
      contentCheckId: '',
      procurementBatchOpts: [],
      ppeNumber: 0,
      amount: '',
      provideDate: '',
      projectId: projectId,
      orgId: orgId,
      personId: personnelId.value,
    },
  ];
};
// 删除指定索引的物品发放记录
const removeItem = (index) => {
  if (goodsFormInfo.value.length > 1) {
    goodsFormInfo.value.splice(index, 1);
  }
};
const addPersonnel = () => {
  let obj = {
    ppeId: '',
    contentCheckId: '',
    procurementBatchOpts: [],
    amount: '',
    provideDate: '',
    projectId: projectId,
    orgId: orgId,
    personId: personnelId.value,
  };
  // 有id就赋值id
  if (goodsFormInfo.value[0].id) {
    obj.id = goodsFormInfo.value[0].id;
    obj.projectId = goodsFormInfo.value[0].projectId;
    obj.orgId = goodsFormInfo.value[0].orgId;
  }
  goodsFormInfo.value.push(obj);
};
const goodsDrawerVisible = (type, row) => {
  titleValue.value = type;
  if (type != 'add') {
    goodsFormInfo.value[0].id = row.id;

    getGoodsDetailFunc();
  }
  dialogVisible.value = true;
};
const submitForm = () => {
  if (!goodsInfoRef.value) return;

  // console.log('goodsFormInfo.value ===>', goodsFormInfo.value);
  let isOut = goodsFormInfo.value.some((item) => item.amount > item.ppeNumber);
  if (isOut) {
    ElMessage.warning('同一采购批次的发放数量不能多于采购数量');
    return;
  }

  goodsInfoRef.value.validate((valid) => {
    dialogVisible.value = true;
    if (valid) {
      submitLoading.value = true;
      if (titleValue.value == 'edit') {
        getGoodsUpdate(goodsFormInfo.value[0])
          .then((res) => {
            ElMessage.success(res.msg);
            submitLoading.value = false;
            dialogVisible.value = false;
            getGoodsListFunc();
          })
          .catch(() => {
            dialogVisible.value = false;
            submitLoading.value = false;
          });
      } else {
        getGoodsAdd(goodsFormInfo.value)
          .then((res) => {
            ElMessage.success(res.msg);
            submitLoading.value = false;
            dialogVisible.value = false;
            getGoodsListFunc();
          })
          .catch(() => {
            dialogVisible.value = false;
            submitLoading.value = false;
          });
      }
    }
  });
};
// 删除
const goodsDeleteFunc = (row) => {
  ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
    goodsTableLoading.value = true;
    await getGoodsDelete(row.id).then((res) => {
      ElMessage.success(res.msg);
      getGoodsListFunc();
    });
  });
};
// 详情接口
const getGoodsDetailFunc = () => {
  submitLoading.value = true;
  getGoodsDetail(goodsFormInfo.value[0].id).then((res) => {
    if (titleValue.value == 'detail') {
      detailInfo.value = res.data;
    } else {
      goodsFormInfo.value[0].id = res.data.id;
      goodsFormInfo.value[0].provideDate = dayjs(res.data.provideDate).valueOf();
      goodsFormInfo.value[0].amount = res.data.amount;
      goodsFormInfo.value[0].projectId = res.data.projectId;
      goodsFormInfo.value[0].orgId = res.data.orgId;
      goodsFormInfo.value[0].ppeId = res.data.ppeId;
      handlePpeIdChange(res.data.ppeId, 0);
      goodsFormInfo.value[0].contentCheckId = res.data.contentCheckId;
      handleContentCheckId(res.data.contentCheckId, 0);
    }
    submitLoading.value = false;
  });
};
// 列表
const getGoodsListFunc = () => {
  goodsTableLoading.value = true;
  getGoodsList({ historical: 0, personId: personnelId.value, ...exportParams.value }).then((res) => {
    goodsTable.value = res.data.rows;
    total.value = res.data.total;
    goodsTableLoading.value = false;
  });
};
// 档案的
const queryPpeProvideListFun = () => {
  goodsTableLoading.value = true;
  queryPpeProvideList({ idNo: personnelId.value }).then((res) => {
    goodsTable.value = res.data;
    total.value = 0;
    goodsTableLoading.value = false;
  });
};
onMounted(() => {
  if (textType.value == 'archives') {
    // 此时personnelId就是身份证号码 来源是 人员档案
    queryPpeProvideListFun();
  } else {
    getLabourProtectionApplianceListFunc();
    getGoodsListFunc();
  }
});
</script>

<style lang="scss" scoped>
.footer {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  border: 2px dashed #3a98ef;
  border-radius: 4px;
  cursor: pointer;
  .btn {
    display: flex;
    align-items: center;
    gap: 5px;
    color: #3a98ef;
  }
}
</style>
