<template>
  <div class="autographDialog">
    <!-- 签名 -->
    <DefaultDialog destroy-on-close @closed="closedDialog" @opened="openedDialog" v-model="dialogVisible" title="个人签名" width="820">
      <el-scrollbar max-height="500px">
        <div class="cardInfo" v-if="dataList.length">
          <el-radio-group v-model="curAutograph">
            <div
              class="cardItem"
              style="margin-right: 10px; margin-bottom: 10px; padding: 0 10px 10px 10px"
              v-for="(item, index) in dataList"
              :key="index">
              <div style="display: flex; justify-content: space-between; align-items: center">
                <el-radio v-if="dialogType == 'action' || dialogType == 'select'" :value="item.url" size="large">{{ item.label }}</el-radio>
                <el-icon v-if="!item.isDefault && dialogType == 'action'" style="cursor: pointer" color="#de3730" @click="delItem(item)" size="18">
                  <Delete />
                </el-icon>
              </div>
              <div>
                <img style="width: 220px; height: 100px" :src="item.url" />
              </div>
            </div>
          </el-radio-group>
        </div>
        <el-empty description="暂无签名" v-else />
      </el-scrollbar>
      <template #footer v-if="dataList.length && dialogType != 'check'">
        <div class="dialog-footer" style="text-align: center">
          <el-button @click="dialogVisible = false">取 消</el-button>
          <el-button type="primary" :loading="buttonLoading" @click="submitForm">确定</el-button>
        </div>
      </template>
    </DefaultDialog>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import { useUserStore } from '@/store/userStore';
import { defile } from '@/utils/jsencrypt';
import { Delete } from '@element-plus/icons-vue';
import { listUserSignature, updateUserSignature, delUserSignature } from '@/data/userSignture';
// const eleNameRef = ref(null)
const curAutograph = ref('');
const emit = defineEmits(['changeAutographs']);
const dataList = ref([]);
const dialogVisible = ref(false);
const buttonLoading = ref(false);
const dialogType = ref('action');
const curAccountId = ref(null);
//type-check(查看)-select(选择)-action(所有操作皆可)
function showDialog(type, accountId) {
  dialogType.value = type || 'action';
  curAccountId.value = accountId || null;
  dialogVisible.value = true;
  getSignList();
}
function getSignList() {
  let { userAccount } = useUserStore();
  listUserSignature({ userId: curAccountId.value || userAccount.id }).then((res) => {
    dataList.value = res?.data?.data.rows.map((item) => {
      let url = defile(item.signatureUrl);
      if (item.isDefault) {
        curAutograph.value = url;
      }
      return {
        label: '默认签名',
        url,
        isDefault: item.isDefault,
        signatureUrlId: item.signatureUrlId,
        id: item.id,
        signatureUrl: item.signatureUrl,
        signatureId: item.signatureId,
      };
    });
  });
}

function delItem(item) {
  //删除签名
  if (item.isDefault) {
    ElMessage.warning('当前签名为默认签名，请更改默认签名后删除！');
  } else {
    ElMessageBox.confirm('确认删除该签名？', '提示', {
      confirmButtonText: '确 认',
      cancelButtonText: '取 消',
    }).then(() => {
      delUserSignature(item.id).then(() => {
        ElMessage.success('删除成功！');
        getSignList();
      });
    });
  }
}
function openedDialog() {}
function closedDialog() {
  curAutograph.value = '';
}
function submitForm() {
  let res = dataList.value.filter((item) => item.url == curAutograph.value);
  let { id, signatureUrl } = res[0];
  let { userAccount } = useUserStore();
  if (res[0]) {
    buttonLoading.value = true;
    // 将签名设为默认
    if (dialogType.value == 'action') {
      updateUserSignature({ id, signatureUrl, isDefault: 1, userId: userAccount.id }, id)
        .then(() => {
          emit('changeAutographs', res[0]);
          dialogVisible.value = false;
          ElMessage.success('操作成功!');
        })
        .finally(() => {
          buttonLoading.value = false;
        });
    } else {
      buttonLoading.value = false;
      emit('changeAutographs', res[0]);
      dialogVisible.value = false;
    }
  } else {
    ElMessage.warning('请先选择一个默认签名');
  }
}
defineExpose({
  showDialog,
});
</script>

<style scoped lang="scss">
.autographDialog {
  &_content {
    // height: 30vh;
    display: flex;
    flex-direction: column;
    align-items: center;
    &_top {
      text-align: left;
    }
    &_bottom {
      display: flex;
      justify-content: flex-end;
    }
  }
  .cardInfo {
    display: flex;
    gap: 15px;
    margin-top: 10px;
    .cardItem {
      flex: 1;
      flex-shrink: 0;
      height: 150px;
      // background-color: #f2f2f2;
      border: 1px solid #dcdfe6;
      padding: 5px;
      border-radius: 4px;
      flex-wrap: wrap;
    }
  }
  .footer {
    display: flex;
    gap: 0.5rem;
  }

  .signature-pad {
    // border: 1px solid #ccc;
    width: 100%;
    height: 300px; // 可以根据需要调整高度
    border-radius: 10px;
  }
  .clearBtn {
    margin-left: 700px;
  }
  .code {
    margin-right: 650px;
    margin-top: 10px;
    margin-bottom: 10px;
  }
}
</style>
