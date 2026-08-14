<template>
  <DefaultDialog
    style="height: 600px"
    destroy-on-close
    append-to-body
    :before-close="handleBeforeClose"
    :lock-scroll="false"
    ref="voucherDialogRef"
    title="凭证票据"
    v-model="dialogVisible"
    width="760px">
    <el-scrollbar v-if="invoiceType == 'detail'" height="420px" v-loading="loading">
      <div class="bg-[#F6F8F9] p-4 rounded-[8px] mb-2" v-for="(item, index) in invoiceDataList" :key="index">
        <div class="flex gap-2 min-h-[100px]">
          <FileUpload
            :disabled="true"
            :auto-upload="false"
            :show-tips="false"
            :file-type="['jpg', 'jpeg', 'png']"
            :uploadType="'picture'"
            :limit="1"
            v-model="item.files">
            <template #file="{ file }">
              <div>
                <img class="el-upload-list__item-thumbnail" :src="file.url" alt="" />
                <span class="el-upload-list__item-actions">
                  <span class="el-upload-list__item-preview" @click="handlePictureCardPreview(file)">
                    <el-icon><zoom-in /></el-icon>
                  </span>
                </span>
              </div>
            </template>
          </FileUpload>
          <div>
            <div class="flex justify-between">
              <p class="flex items-center gap-2 text-[16px]">发票金额涉及子目：</p>
            </div>
            <div class="mt-[4px]" v-for="(item_, index_) in item.relates" :key="index_">
              <div class="flex items-center gap-2">安全防护设施与设备-现场围护设施与设备：水马、锥形桶、防撞沙桶</div>
            </div>
          </div>
          <div class="m-auto">
            <el-button @click="handleDownload(item.files[0])" type="primary" link>下载</el-button>
          </div>
        </div>
      </div>
    </el-scrollbar>
    <!-- 新增 -->
    <el-scrollbar v-if="invoiceType == 'add'" height="380px" v-loading="loading">
      <div class="bg-[#F6F8F9] p-4 rounded-[8px] mb-2" v-for="(item, index) in invoiceDataList" :key="index">
        <div class="flex gap-2 min-h-[100px]">
          <FileUpload :show-tips="false" :file-type="['jpg', 'jpeg', 'png']" :uploadType="'picture'" :limit="1" v-model="item.files">
            <template #file="{ file }">
              <div>
                <img class="el-upload-list__item-thumbnail" :src="file.url" alt="" />
                <span class="el-upload-list__item-actions">
                  <span class="el-upload-list__item-preview" @click="handlePictureCardPreview(file)">
                    <el-icon><zoom-in /></el-icon>
                  </span>
                  <span class="el-upload-list__item-delete" @click="handleDownload(file)">
                    <el-icon><Download /></el-icon>
                  </span>
                  <!-- v-if="imageType === 'add'" -->
                  <span class="el-upload-list__item-delete" @click="handleDelete(file, index)">
                    <el-icon><Delete /></el-icon>
                  </span>
                </span>
              </div>
            </template>
          </FileUpload>
          <div>
            <div class="flex justify-between">
              <p class="flex items-center gap-2">
                发票金额涉及子目
                <el-dropdown size="small" placement="top-start">
                  <el-icon class="cursor-pointer" color="#409efc" :size="20"><CirclePlus /></el-icon>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <el-dropdown-item @click="addTheChild(index)">新增</el-dropdown-item>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
              </p>
              <div>
                <el-button @click="handleIncludedDelete(index)" type="danger" link :disabled="index === 0">删除</el-button>
              </div>
            </div>
            <div class="mt-[4px]" v-for="(item_, index_) in item.relates" :key="index_">
              <div class="flex items-center gap-2">
                <el-select
                  :disabled="item.files.length == 0"
                  @change="handleChangeCategory(item_)"
                  v-model="item_.categoryId"
                  placeholder="请选择"
                  style="width: 140px">
                  <el-option v-for="item in classificationList" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>
                <el-select
                  :disabled="item.files.length == 0"
                  @change="handleChangeSubtype(item_)"
                  v-model="item_.parentId"
                  placeholder="请选择"
                  style="width: 140px">
                  <el-option v-for="item in subtypeList" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>
                <el-select :disabled="item.files.length == 0" multiple v-model="item_.directoryId" placeholder="请选择" style="width: 240px">
                  <el-option v-for="item in subtypeNameList" :key="item.id" :label="item.name" :value="item.id" />
                </el-select>
                <el-icon v-if="index_ != 0" class="cursoel-iconer" color="#F56C6C" :size="20" @click="handleIncludedFinallyDelete(index, index_)"
                  ><Remove
                /></el-icon>
                <el-icon v-if="index_ == 0" class="cursoel-iconer" color="#F2B1AE" :size="20"><Remove /></el-icon>
              </div>
            </div>
          </div>
        </div>
      </div>
    </el-scrollbar>

    <template #footer>
      <div class="w-[100%]" v-if="invoiceType == 'add'">
        <div class="footer" @click="addTheFather()">
          <div class="btn">新增</div>
        </div>
        <div class="mt-[20px]" style="text-align: center">
          <el-button @click="handleBeforeClose">取 消</el-button>
          <el-button :disabled="loading" type="primary" @click="submitRecordForm()">保存</el-button>
        </div>
      </div>
    </template>
  </DefaultDialog>
</template>

<script setup>
import FileUpload from '@/components/biz/FileUpload/FileUpload.vue';
import { useLoading } from '@/composables/useLoading';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { ref } from 'vue';
import { handlePreview } from '@/utils/file';
import { downloadFileByName } from '@/utils/utils';
import { safetyExpenditureList } from '@/data/safetyFunds/measurementList';
import { useRecordInvoiceList, useRecordAddFiles } from '@/data/safetyFunds/usagePage.js';
import { Download, ZoomIn, CirclePlus, Remove, Delete } from '@element-plus/icons-vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());
const { loading, wrapLoading } = useLoading();
const dialogVisible = ref(false);

const emit = defineEmits(['successBack']);
const props = defineProps({
  invoiceType: {
    type: String,
    default: 'add',
  },
});

const { invoiceType } = props;
// 预览
const handlePictureCardPreview = (file) => {
  handlePreview(file.filePath);
};
// 下载
const handleDownload = (file) => {
  downloadFileByName(file.url, file.fileName);
};
// 删除附件
const handleDelete = (file, index) => {
  invoiceDataList.value[index].files = invoiceDataList.value[index].files.filter((item) => item.id !== file.id);
};
// 子目分类数据
const classificationList = ref([]);
//子目类型数据
const subtypeList = ref([]);
//子目名称数据
const subtypeNameList = ref([]);

// 子目分类 //清空子目类型绑定的值
const handleChangeCategory = async (val) => {
  val.parentId = '';
  val.directoryId = [];
  await safetyExpenditureListFunc(val.categoryId, 'subtype'); // 子目类型数据
};
// 子目类型 //清空子目名称绑定的值
const handleChangeSubtype = async (val) => {
  val.directoryId = [];
  await safetyExpenditureListFunc(val.parentId, 'subtypeName'); // 子目名称数据
};

// 获取子目
const safetyExpenditureListFunc = async (parentId, type) => {
  const res = await safetyExpenditureList({
    parentId: parentId,
    projectId: userIdentity.value.projectId,
    type: true, // true就表示查询开启的
  });
  if (res.data) {
    if (type == 'classification') {
      // 子目分类数据;
      classificationList.value = res.data;
    }
    if (type == 'subtype') {
      // 子目类型数据;
      subtypeList.value = res.data;
    }
    if (type == 'subtypeName') {
      // 子目名称数据;
      subtypeNameList.value = res.data;
    }
  }
};
// 父元素数据
const fatherObj = ref({});
const invoiceDataList = ref([
  {
    files: [
      // {
      //   id: '22', //主键id
      //   filePath:
      //     'alqKHr/NYvqRXl8OGOX+LI/G9cVvXWJX++DtvLKAGGZJbDMyMioOQu9b5qtZ9DZU8f0ldw1bZ+HsBDr5YCVH89QEgyrvtLCLIWhesKWWhQp8bUiMT6EFRCTAOJaezAEMCRz3HTE0zpIe4x2BrVrk4CQWiHT4kmdNQWaBBBL0wGd/hpYdzyZ+cgoBs5lwxU3CjWVAdPqdhQGsuyh8hOVm+64b3Yb3Ly3EWB/ii/TFi1sNgcPWSge8A207swxD17Ug/5o+TBkFLFwNA8xaAhN7+Q==',
      // },
    ],
    relates: [
      {
        categoryName: '', //子目分类名称
        typeName: '', //子目类型名称
        directoryName: '', //子目名称
        listFileId: '', //清单票据id
        categoryId: '', //分类id
        parentId: '', //父id
        directoryId: [], //子目id
        id: '', //主键id
        projectId: userIdentity.value.projectId, //项目id
        orgId: userIdentity.value.orgId, //机构/标段id
      },
    ],
  },
]);

// 打开弹框
const openVoucher = async (item, recordId) => {
  fatherObj.value = {
    ...item,
    recordId,
  };
  dialogVisible.value = true;
  if (invoiceType == 'add') {
    await wrapLoading(async () => {
      await queryInvoiceList();
      await safetyExpenditureListFunc('-1', 'classification'); // 子目分类数据
      await safetyExpenditureListFunc(fatherObj.value.categoryId, 'subtype'); // 子目类型数据
      await safetyExpenditureListFunc(fatherObj.value.parentId, 'subtypeName'); // 子目名称数据
    });
  } else {
    // 详情
    await wrapLoading(async () => {
      await queryInvoiceList();
    });
  }
};

// 查询凭证票据
const queryInvoiceList = async () => {
  let params = {
    recordId: fatherObj.value.recordId, //记录id
    parentId: fatherObj.value.parentId, //子目类型id
  };
  const res = await useRecordInvoiceList(params);
  if (res.code === 200) {
    if (res.data.length > 0) {
      invoiceDataList.value = res.data.map((item) => {
        return {
          ...item,
          relates: item.relates.map((item) => {
            return {
              ...item,
              directoryId: item.directoryId?.split(','),
            };
          }),
        };
      });
    } else {
      invoiceDataList.value[0].relates[0].categoryId = fatherObj.value.categoryId;
      invoiceDataList.value[0].relates[0].parentId = fatherObj.value.parentId;
    }
  }
};
// 删除
const handleIncludedDelete = (index) => {
  invoiceDataList.value.splice(index, 1);
};
// 新增
const addTheChild = (index) => {
  invoiceDataList.value[index].relates.push({
    categoryName: '', //子目分类名称
    typeName: '', //子目类型名称
    directoryName: '', //子目名称
    listFileId: '', //清单票据id
    categoryId: fatherObj.value.categoryId, //分类id
    parentId: fatherObj.value.parentId, //父id
    directoryId: [], //子目id
    id: '', //主键id
    projectId: userIdentity.value.projectId, //项目id
    orgId: userIdentity.value.orgId, //机构/标段id
  });
};
// 删除最后的子元素
const handleIncludedFinallyDelete = (index, index_) => {
  invoiceDataList.value[index].relates.splice(index_, 1);
};
// 新增父元素
const addTheFather = () => {
  invoiceDataList.value.push({
    files: [],
    relates: [
      {
        categoryName: '', //子目分类名称
        typeName: '', //子目类型名称
        directoryName: '', //子目名称
        listFileId: '', //清单票据id
        categoryId: fatherObj.value.categoryId, //分类id
        parentId: fatherObj.value.parentId, //父id
        directoryId: [], //子目id
        id: '', //主键id
        projectId: userIdentity.value.projectId, //项目id
        orgId: userIdentity.value.orgId, //机构/标段id
      },
    ],
  });
};

// 关闭弹框
const handleBeforeClose = () => {
  invoiceDataList.value = [
    {
      files: [],
      relates: [
        {
          categoryName: '', //子目分类名称
          typeName: '', //子目类型名称
          directoryName: '', //子目名称
          listFileId: '', //清单票据id
          categoryId: '', //分类id
          parentId: '', //父id
          directoryId: [], //子目id
          id: '', //主键id
          projectId: userIdentity.value.projectId, //项目id
          orgId: userIdentity.value.orgId, //机构/标段id
        },
      ],
    },
  ];
  dialogVisible.value = false;
};

// 保存
const submitRecordForm = async () => {
  if (invoiceType == 'add') {
    let params = invoiceDataList.value.map((item) => {
      return {
        recordId: fatherObj.value.recordId,
        fileId: item.files?.map((item) => item.id)?.join(','),
        orgId: userIdentity.value.orgId,
        projectId: userIdentity.value.projectId,
        tickets: item.relates.map((item) => {
          return {
            ...item,
            directoryId: item.directoryId?.join(','),
          };
        }),
      };
    });
    useRecordAddFiles(params).then((res) => {
      if (res.code === 200) {
        ElMessage.success('新增成功');
        emit('successBack');
        handleBeforeClose();
      }
    });
  }
};
defineExpose({
  openVoucher,
});
</script>

<style lang="scss" scoped>
:deep(.uploadFileUploader) {
  width: 140px !important;
}
:deep(.el-upload-list__item.is-success) {
  width: 140px !important;
  height: 100px !important;
}
:deep(.el-upload-list.el-upload-list--picture-card) {
  width: 140px !important;
  height: 100px !important;
}
:deep(.el-upload--picture-card) {
  width: 140px !important;
  height: 100px !important;
}
:deep(.upload-file div) {
  margin-bottom: 0px !important;
}

.footer {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 10px;
  border: 2px dashed #3a98ef;
  border-radius: 4px;
  background-color: #e9f3fe;
  cursor: pointer;
  .btn {
    display: flex;
    align-items: center;
    gap: 5px;
    color: #3a98ef;
  }
}
</style>
