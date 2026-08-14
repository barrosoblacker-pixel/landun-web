<script setup lang="ts">
import { onMounted, ref } from 'vue';
import MessageNotification from '@/components/biz/messageNotification.vue';
import { getMyNoticeSend } from '@/data/globalData';
import { uniqBy } from 'lodash';

const messageList = ref<NoticeInfoType[]>([]);
const MessageNotificationRef = ref<InstanceType<typeof MessageNotification> | null>(null);
const getStatusType = (status?: string) => {
  switch (status) {
    case '0':
      return 'danger';
    case '1':
      return 'warning';
  }
};

// 获取状态对应的类名
const getStatusClass = (status?: string) => {
  switch (status) {
    case '1':
      return 'read';
    case '0':
      return 'unread';
    default:
      return 'unread';
  }
};

const getMessageList = async () => {
  await getMyNoticeSend({ pageNumber: 1, pageSize: 10 }).then(async (res) => {
    // const list = (res.rows as Array<NoticeInfoType>).map((item: NoticeInfoType) => {
    //   return { ...item, isDown: true };
    // });
    // messageList.value = uniqBy(list || [], 'id');
    const list = (res.rows || []).map((item) => {
      // 移除 content 字段中的 HTML 标签和处理换行符
      const cleanContent = stripHtmlAndSpecialSymbols(item.content || '', false);
      return { ...item, content: cleanContent, isDown: true };
    });
    messageList.value = uniqBy(list, 'id');
  });
};

function stripHtmlAndSpecialSymbols(input?: string, preserveLineBreaks = false) {
  if (!input || typeof input !== 'string') {
    return input;
  }
  let result = input;
  // 如果需要保留换行，先将<br>标签替换为换行符
  if (preserveLineBreaks) {
    result = result.replace(/<br\s*\/?>/gi, '\n'); // 匹配 <br> 或 <br/>
    result = result.replace(/<p\b[^>]*>/gi, '\n'); // 段落开始也加换行
    result = result.replace(/<\/p>/gi, '\n');
  }
  // 移除所有HTML标签
  result = result.replace(/<[^>]*>/g, '');
  // 移除特定的特殊符号如 ${}
  result = result.replace(/\$\{[^\}]*\}/g, '');
  // 移除多余的空白字符（包括换行符、制表符等），除非保留了换行符
  if (preserveLineBreaks) {
    // 移除行首行尾空格，将多个连续空白字符（除换行外）替换为单个空格
    result = result
      .split('\n')
      .map((line) => line.trim())
      .join('\n');
    // 移除文本开头和结尾的换行符（如果不需要的话可以去掉这一步）
    result = result.trim();
  } else {
    // 如果不保留换行符，则将所有空白字符序列（包括换行）替换为单个空格，并trim
    result = result.replace(/\s+/g, ' ').trim();
  }
  return result;
}

const handleViewMore = () => {
  MessageNotificationRef.value?.showDialog();
};

onMounted(() => {
  getMessageList();
});
</script>
<template>
  <div class="rounded-10px flex-1 min-h-0 w-full h-full overflow-hidden flex flex-col bg-[#fff] py-[12px] px-[16px]">
    <div class="flex justify-between items-center pb-2">
      <div class="font-medium text-sm">消息通知</div>
      <a class="view-more cursor-pointer text-[14px] text-blue-4" @click="handleViewMore">查看更多</a>
    </div>
    <div class="flex-1 overflow-hidden">
      <el-scrollbar>
        <div class="w-full py-3px" v-for="item in messageList" :key="item.id">
          <div class="flex text-xs gap-5px w-full">
            <el-tag class="w-35px h-20px" :class="getStatusClass(item.readFlag)" :type="getStatusType(item.readFlag)">
              {{ item.readFlag === '0' ? '未读' : '已读' }}
            </el-tag>
            <div class="pb-2 overflow-x-hidden">
              <div class="text-ellipsis-container">{{ `【${item.title}】${item.content}` }}</div>
            </div>
          </div>
        </div>
      </el-scrollbar>
    </div>
    <MessageNotification ref="MessageNotificationRef" :showIcon="false" />
  </div>
</template>

<style scoped>
.text-ellipsis-container {
  overflow: hidden; /* 隐藏超出容器的文本 */
  white-space: nowrap; /* 保持文本在一行内显示 */
  text-overflow: ellipsis; /* 使用省略号表示文本溢出 */
}
.view-more {
  color: #3d81e5;
  font-size: 13px;
}
</style>
