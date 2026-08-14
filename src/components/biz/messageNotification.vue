<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus';
import { getBidSectionOptions, getMyNoticeSend, updateUserIdAndNotice, deleteNoticeSend } from '@/data/globalData';
import { uniqBy } from 'lodash';
import { computed, ref } from 'vue';
import { useRouter } from 'vue-router';
import NoticeIcon from '@/assets/icons/noticeIcon.svg?component';
import CloseIcon from '@/assets/images/closeIcon.svg?component';
import DictTag from '@/components/base/DictTag.vue';
import { useLoading } from '@/composables/useLoading';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
import ReadNews from '@/assets/images/ReadNews.svg?component';
import { Delete } from '@element-plus/icons-vue';
const { loading, wrapLoading } = useLoading();
const { userAccount, messageCount } = storeToRefs(useUserStore());
const { updateMessageCount } = useUserStore();
const router = useRouter();
const dialogVisible = ref(false);
withDefaults(
  defineProps<{
    showIcon?: boolean;
    custom?: boolean;
    floating?: boolean;
  }>(),
  { custom: false, floating: false, showIcon: true }
);
// 消息通知数据list
const noticeInfoList = ref<Array<NoticeInfoType>>([]);
// 当前查看通知条目
const noticeInfo = ref<NoticeInfoType>({});
// 当前展示消息dom替换，绑定事件
const content = computed(() => {
  let str = noticeInfo.value.content ?? '';
  let html = (str as string)?.replace('${}', `<a class="clickable-link" style="color: blue">点击查看</a>`);
  return html;
});

const queryParams = ref<{ levelType?: string; orgId?: string }>({});

const handleNotice = () => {
  showDialog();
};
const options: DictDataOption[] = [
  { value: '0', label: '未读', elTagType: 'danger' },
  { value: '1', label: '已读', elTagType: 'success' },
];

// const levelOptions: OptionsTypes[] = [
//   { value: '0', label: '系统信息' },
//   { value: '1', label: '项目信息' },
// ];

const orgIdOptions = ref<OptionsTypes[]>([]);

// 消息通知跳转或查看事件
const handleNoticeReview = (event: MouseEvent, routerLink?: string) => {
  const el = event.target as HTMLElement;
  if (el.classList.contains('clickable-link')) {
    // 导航到指定路由
    router.push(`${routerLink}`);
    handleClose();
  }
};

const handleClose = () => {
  dialogVisible.value = false;
  noticeInfo.value = {};
};

// 获取消息通知list数据
const getNoticeList = async (isRow?: number) => {
  wrapLoading(async () => {
    await getMyNoticeSend({ ...queryParams.value }).then(async (res) => {
      const list = (res.rows as Array<NoticeInfoType>)?.map((item: NoticeInfoType) => {
        return { ...item, isDown: true };
      });
      noticeInfoList.value = uniqBy(list || [], 'id');
      if (res.rows?.length) {
        const num = res?.rows?.filter((item) => item?.readFlag === '0')?.length ?? undefined;
        updateMessageCount(num);
        if (!isRow) {
          noticeInfo.value = noticeInfoList.value[0];
        }
        await updateNoticeReadStatus(noticeInfo.value);
      } else {
        noticeInfo.value = {};
      }
    });
  });
};

const flag = ref(false);
//更新通知状态
const updateNoticeReadStatus = async (record: NoticeInfoType) => {
  if (String(record?.readFlag) === '0') {
    await updateUserIdAndNotice({
      id: record.id,
      readFlag: '1',
    })
      .then((res) => {
        if (res.code == 200) {
          record.readFlag = '1';
          const num = noticeInfoList.value?.filter((item) => item?.readFlag === '0')?.length ?? undefined;
          updateMessageCount(num);
        }
      })
      .finally(() => (flag.value = false));
  } else flag.value = false;
};

const clickNotice = async (item: NoticeInfoType) => {
  if (flag.value) return;
  noticeInfo.value = item;
  flag.value = true;
  await updateNoticeReadStatus(item);
};
// // 附件下载事件
// const handleDownloadFile = (url?: string, fileName?: string) => {
//   downloadFileByName(url || '', fileName);
// };

const getOptionsList = async () => {
  await getBidSectionOptions({ accountId: userAccount.value?.id ?? '' }).then((res) => {
    orgIdOptions.value = (res?.data ?? []).map((item) => ({
      value: item?.id ?? '',
      label: item?.name ?? '',
    }));
  });
};
// 打开消息通知弹窗
let isRow = 0;
const showDialog = async (row?: NoticeInfoType) => {
  noticeInfo.value = row ? { ...row, content: row.noticeContent } : {};
  dialogVisible.value = true;
  isRow = row ? 1 : 0;
  getNoticeList(isRow);
  getOptionsList();
};
function clearUnRead() {
  //一键已读
  let ids = noticeInfoList.value.reduce((acc: string[], item: NoticeInfoType) => {
    if (item.readFlag == '0' && item?.id) {
      acc.push(item.id);
    }
    return acc;
  }, []);
  // 清除函数
  if (ids[0]) {
    updateUserIdAndNotice({
      accountId: userAccount.value?.id,
      readFlag: '1',
    }).then((res) => {
      if (res.code == 200) {
        for (let index = 0; index < noticeInfoList.value.length; index++) {
          const item = noticeInfoList.value[index];
          if (ids.includes(item.id || '')) {
            item.readFlag = '1';
          }
          const num = noticeInfoList.value?.filter((item) => item?.readFlag === '0')?.length ?? undefined;
          updateMessageCount(num ?? undefined);
        }
      }
    });
  }
}
function deleteNotice(id?: string) {
  ElMessageBox.confirm('是否一键删除全部消息通知？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    let ids = [];
    if (!id) {
      ids = noticeInfoList.value.map((item) => item.id || '');
    } else {
      ids = [id];
    }
    console.log(ids);
    deleteNoticeSend(ids).then((res) => {
      ElMessage.success(res.msg);
      getNoticeList(isRow);
    });
  });
}
defineExpose({
  showDialog: () => showDialog(),
  dialogVisible,
});
</script>
<template>
  <div class="noticePage" :class="{ 'noticePage--floating': floating, 'is-dialog-open': dialogVisible }">
    <!-- 通知详情 -->
    <el-tooltip effect="light" content="消息通知" placement="bottom">
      <div
        v-if="showIcon"
        class="notice-trigger w-full h-full flex items-center gap-x-10px cursor-pointer flex items-center pos-relative"
        @click="handleNotice">
        <slot name="customIcon" v-if="custom" />
        <el-icon v-else :size="16"><NoticeIcon /></el-icon>
        <div><slot name="text" /></div>
        <span v-if="messageCount && messageCount > 0" class="notice-corner-badge">{{ messageCount }}</span>
      </div>
    </el-tooltip>

    <el-dialog
      style="background-color: #f7f9fa; border-radius: 20px; padding: 0px"
      class="no-header-dialog"
      v-model="dialogVisible"
      width="800"
      :before-close="handleClose">
      <div class="noticeContent" v-loading="loading">
        <div class="cancelBtn" style="cursor: pointer" @click="dialogVisible = false">
          <el-icon :size="16"><CloseIcon /></el-icon>
        </div>
        <div class="noticeContent_left">
          <div class="noticeContent_left_title">
            消息通知
            <div>
              <el-tooltip effect="light" content="删除全部通知消息" placement="top">
                <el-icon :size="14" @click="deleteNotice()" color="red" class="cursor-pointer"><Delete /></el-icon>
              </el-tooltip>
              <el-tooltip effect="light" content="一键已读" placement="top">
                <el-icon :size="16" @click="clearUnRead" class="ml-2 cursor-pointer"><ReadNews /></el-icon>
              </el-tooltip>
            </div>
            <!-- <div @click="clearUnRead" style="color: #409eff; font-size: 12px; cursor: pointer">一2键已读</div> -->
          </div>
          <!-- <div class="w-full h-auto py-10px flex gap-x-5px">
            <el-select class="w-50%" clearable v-model="queryParams.levelType" @change="() => getNoticeList()">
              <el-option v-for="item in levelOptions" :key="item.value" :value="item.value" :label="item.label" />
            </el-select>
            <el-select class="w-50%" clearable v-model="queryParams.orgId" @change="() => getNoticeList()">
              <el-option v-for="item in orgIdOptions" :key="item.value" :value="item.value" :label="item.label" />
            </el-select>
          </div> -->
          <div class="noticeContent_left_list">
            <el-scrollbar height="55vh">
              <div v-if="noticeInfoList.length">
                <div class="titleBox" style="background-color: #f7f9fa" @click="clickNotice(item)" v-for="item in noticeInfoList" :key="item.id">
                  <span :style="{ color: noticeInfo?.id == item?.id ? '#409eff' : '' }"> {{ item?.title }} </span>
                  <!-- 鼠标移入显示 -->
                  <div class="flex items-center gap-x-5px">
                    <el-icon class="deleteIcon" :size="14" color="red" @click="deleteNotice(item.id || '')"><Delete /></el-icon>
                    <DictTag :options="options" :value="item?.readFlag ?? ''" v-if="String(item?.readFlag) === '0'" />
                  </div>
                </div>
              </div>
              <el-empty v-else :image-size="100" style="margin-top: 60px; font-size: 12px" description="暂无通知" />
            </el-scrollbar>
          </div>
        </div>
        <div class="noticeContent_detail">
          <div class="noticeContent_detail_top">
            <div class="noticeTitle">{{ noticeInfo?.title ?? '' }}</div>
            <div class="noticeTime">{{ noticeInfo?.createTime ?? '' }}</div>
          </div>
          <div class="noticeContent_detail_bottom max-h-[46vh] overflow-y-auto">
            <div v-if="content" class="noticeDetailText" @click="(e) => handleNoticeReview(e, noticeInfo?.link)" v-html="content" />
            <el-empty v-else />
            <!-- <div class="people" v-if="noticeInfo.deptName">检查标段：{{ noticeInfo.deptName }}</div>
            <div v-if="noticeInfo.reviewer">参与人员：{{ noticeInfo.reviewer }}</div>
            <div class="file" v-if="noticeInfo.attach?.length">
              <div class="file_title">附件：</div>
              <div class="file_list">
                <div class="file_list_row" v-for="file in noticeInfo.attach" :key="file?.url">
                  <div>{{ file?.name || '附件' }}</div>
                  <div>
                    <AppViewer :imageUrl="file?.url || ''" />
                    <el-button link type="primary" @click="handleDownloadFile(file?.url, file?.name)">下载</el-button>
                  </div>
                </div>
              </div>
            </div> -->
          </div>
        </div>
      </div>
    </el-dialog>
  </div>
</template>
<style scoped lang="scss">
.titleBox:hover {
  .deleteIcon {
    transform: scale(1); //显示
  }
}
.deleteIcon {
  transform: scale(0); //隐藏
  transition: 0.2s ease-out;
}
.noticePage {
  position: relative;
  border-radius: 20px;

  :deep(.el-badge__content.is-fixed) {
    top: -10px;
  }

  :deep(.no-header-dialog) {
    .el-dialog__header {
      display: none;
    }
    .el-dialog__body {
      padding: 0 !important;
    }
  }
  .noticeContent {
    padding: 0;
    display: flex;
    white-space: normal;

    .cancelBtn {
      position: absolute;
      right: 20px;
      top: 10px;
    }

    &_left {
      width: 35%;
      height: 100%;
      background-color: #ffffff;
      border-radius: 20px 0 0 20px;
      padding: 15px;

      &_title {
        height: 38px;
        font-size: 16px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        img {
          width: 24px;
          height: 24px;
        }
      }

      &_list {
        .titleBox {
          box-sizing: border-box;
          height: 50px;
          background-color: rgba(249, 249, 249, 0.6);
          border-radius: 10px;
          margin-bottom: 15px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 15px;
          cursor: pointer;

          .isRead {
            width: 10px;
            height: 10px;
            border-radius: 50%;
            background-color: #f67878;
            margin-right: 8px;
          }
        }
      }
    }

    &_detail {
      box-sizing: border-box;
      padding: 46px 15px 15px 15px;
      width: 70%;
      min-width: 0;

      &_top {
        // width: 600px;
        height: 65px;
        border-bottom: 1px solid #bfbfbf;

        .noticeTitle {
          font-size: 14px;
        }

        .noticeTime {
          font-size: 12px;
          margin-top: 8px;
          color: #bfbfbf;
        }
      }

      &_bottom {
        margin-top: 15px;
        display: flex;
        flex-direction: column;
        gap: 10px;
        overflow-x: hidden;
        white-space: normal;
        word-break: break-word;
        overflow-wrap: anywhere;
        line-height: 1.55;
      }

      .noticeDetailText {
        width: 100%;
        max-width: 100%;
        white-space: normal;
        word-break: break-word;
        overflow-wrap: anywhere;
      }

      .noticeDetailText :deep(*) {
        max-width: 100%;
        white-space: normal !important;
        word-break: break-word;
        overflow-wrap: anywhere;
      }

      .file {
        .file_list {
          padding: 0 0 0 20px;
        }

        &_list {
          margin-top: 10px;
          display: flex;
          flex-direction: column;
          gap: 10px;

          &_row {
            display: flex;
            width: 80%;
            justify-content: space-between;
            gap: 15px;
            align-items: center;
          }
        }
      }
    }
  }
}

.noticePage--floating {
  width: 40px;
  height: 40px;

  .notice-trigger {
    justify-content: center;
    gap: 0;
    color: #1f2933;
    border-radius: 999px;
    transition:
      transform 0.18s ease,
      background-color 0.18s ease,
      box-shadow 0.18s ease,
      color 0.18s ease;
  }

  &:hover .notice-trigger,
  &.is-dialog-open .notice-trigger {
    color: #101828;
    background-color: #ffffff;
    box-shadow: 0 8px 22px rgba(15, 23, 42, 0.14);
    transform: translateY(-2px);
  }

  .notice-corner-badge {
    top: 6px;
    right: 6px;
    transform: translate(20%, -20%);
  }
}

.notice-corner-badge {
  position: absolute;
  top: 0;
  right: 0;
  z-index: 3;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  color: #fff;
  font-size: 10px;
  font-weight: 700;
  line-height: 1;
  pointer-events: none;
  background: #ff5d64;
  border: 1px solid #fff;
  border-radius: 999px;
  box-shadow: 0 2px 5px rgba(255, 93, 100, 0.35);
  transform: translate(35%, -35%);
}

.people {
  margin-top: -10px;
}
</style>
