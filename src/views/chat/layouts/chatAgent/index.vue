<template>
  <div class="chat-defaul-wrap">
    <p class="text-[22px] font-bold w-[830px] m-auto mb-[32px]">一起探索智能体</p>
    <el-skeleton :loading="loading" :rows="10" animated class="m-auto max-w-[820px]">
      <template #template>
        <div class="flex flex-wrap justify-between">
          <div v-for="(item, index) in 10" :key="index" class="position-box w-400px h-112px bg-[#F6F6F6] rounded-[10px] mt-2 mb-4 position-relative">
            <div class="flex items-center justify-center w-full h-full px-4">
              <el-skeleton-item variant="image" class="w-20 h-20" />
              <div class="ml-2 w-[80%] h-20 flex flex-col justify-center justify-between">
                <el-skeleton-item variant="text" style="margin-right: 16px; width: 50%" />
                <el-skeleton-item variant="text" style="margin-right: 16px; width: 70%" />
                <el-skeleton-item variant="text" style="margin-right: 16px; width: 86%" />
              </div>
            </div>
          </div>
        </div>
      </template>
    </el-skeleton>
    <div class="!w-[100%] overflow-auto h-[84%] chat-defaul-wrap-List">
      <div class="m-auto max-w-[820px]" v-if="!loading">
        <div class="font-normal text-[16px]" v-if="agentListRef.personalTopList">我的置顶</div>
        <div class="flex flex-wrap justify-between">
          <div
            @click="handleChangeIntelligent(item)"
            v-for="(item, index) in agentListRef.personalTopList"
            :key="index"
            class="position-box cursor-pointer w-400px h-112px bg-[#F6F6F6] rounded-[10px] mt-2 mb-4 position-relative">
            <div class="flex items-center justify-center w-full h-full px-4">
              <el-image
                :src="defile(item.files?.[0]?.filePath) + '?' + new Date().getTime()"
                alt="----"
                class="display-block w-20 h-20 rounded-[6px]" />
              <div class="ml-2 w-[80%] h-20 flex flex-col">
                <p class="text-[16px] font-bold line-clamp-1">{{ item.name }}</p>
                <el-tooltip popper-class="chatBox-item" effect="dark" :content="item.introduce" placement="top">
                  <p class="text-[14px] font-normal text-[#666666] line-clamp-2">
                    {{ item.introduce }}
                  </p>
                </el-tooltip>
              </div>
            </div>
            <div class="position-ico rounded-[6px] position-absolute top-2 right-2" @click="handleCancelTop($event, item, false)">
              <!-- 置顶图标 -->
              <!-- <topPosition class="w-6 h-6" /> -->
              <!-- 取消置顶图标 -->
              <unpinned class="w-6 h-6" />
            </div>
          </div>
        </div>

        <div class="font-normal text-[16px]" v-if="agentListRef.officialTopList">官方推荐</div>
        <div class="flex flex-wrap justify-between">
          <div
            @click="handleChangeIntelligent(item)"
            v-for="(item, index) in agentListRef.officialTopList"
            :key="index"
            class="position-box position-relative cursor-pointer w-400px h-112px bg-[#F6F6F6] rounded-[10px] mt-2">
            <div class="flex items-center justify-center w-full h-full px-4">
              <el-image
                :src="defile(item.files?.[0]?.filePath) + '?' + new Date().getTime()"
                alt="----"
                class="display-block w-20 h-20 rounded-[6px]" />
              <div class="ml-2 w-[80%] h-20 flex flex-col">
                <p class="text-[16px] font-bold line-clamp-1">{{ item.name }}</p>
                <el-tooltip popper-class="chatBox-item" effect="dark" :content="item.introduce" placement="top">
                  <p class="text-[14px] font-normal text-[#666666] line-clamp-2">
                    {{ item.introduce }}
                  </p></el-tooltip
                >
              </div>
            </div>
            <div class="position-ico rounded-[6px] position-absolute top-2 right-2" @click="handleCancelTop($event, item, true)">
              <!-- 置顶图标 -->
              <topPosition class="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import topPosition from '@/assets/svg/chat/topPosition.svg?component';
import unpinned from '@/assets/svg/chat/unpinned.svg?component';
import { useRouter } from 'vue-router';

defineOptions({
  name: 'ChatAgent',
});
import { agentList, agentTop } from '@/data/KnowledgeBase/agent';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import { defile } from '@/utils/jsencrypt';
import { onMounted, ref } from 'vue';
const { userIdentity, userAccount } = storeToRefs(useUserStore());
const { orgId, projectId } = userIdentity.value;
const router = useRouter();
const agentListRef = ref({
  personalTopList: [
    // {
    //   id: 'bcbfad5c53db2acbcb43f495d60a8760', //agentChatId取这个主键id 后面用来查询历史对话需要
    //   dialogId: '3c84cb3ccf7511f0a71d0242c0a86b06', //作为RAGFlow中的聊天id后端需要
    //   files: [
    //     {
    //       fileUrl: '', //文件物理存储路径
    //       filePath: '', //文件的网络访问地址
    //     },
    //   ],
    //   name: '智能体名称12智能体名称12智能体名称12智能体名称12智能体名称12',
    //   description: '智能体描述智能体描述智能体描述智能体描述智能体描述智能体描述智能体描述智能体12321312qwe1321描述',
    // },
  ], //个人置顶列表
  officialTopList: [], //官方推荐列表
});
const loading = ref(false);
// 查询聊天智能体列表
const agentListFunc = async () => {
  loading.value = true;
  let Parameter = {
    projectId: projectId,
    orgId: orgId,
    accountId: userAccount.value?.id,
  };
  if (
    // 行业监管
    userIdentity.value?.type == 'INDUSTRY_SUPERVISION' ||
    userIdentity.value?.type == 'PROJECT_SUPERVISION' ||
    userIdentity.value?.type == 'ENTERPRISE_SUPERVISION'
  ) {
    Parameter.supervisionId = userIdentity.value?.supervisionId; //赋值绑定的数据 执法机构
  }
  if (userIdentity.value?.type == 'ADMIN') {
    Parameter.projectId = '000000';
    Parameter.orgId = '000000';
  }
  const res = await agentList(Parameter);
  loading.value = false;
  loading.value = false;
  agentListRef.value = res.data;
};

// 智能体点击事件 路由增加参数 agentChatId
function handleChangeIntelligent(item) {
  // 将智能体信息存储到本地存储
  localStorage.setItem(
    'currentAgentInfo',
    JSON.stringify({
      id: item.id,
      name: item.name,
      dialogId: item.dialogId,
    })
  );
  // 路由增加参数 agentChatId
  router.replace({
    name: 'CHATA',
    query: {
      agentChatId: item.id,
      dialogId: item.dialogId, //RAGFlow中的聊天id
    },
  });
}

// 取消置顶事件
function handleCancelTop(event, item, typeTop) {
  event.stopPropagation();
  // 取消置顶
  loading.value = true;
  agentTop({
    top: typeTop,
    agentChatId: item.id,
    userId: userAccount.value?.id,
  }).then(() => {
    agentListFunc();
  });
}
onMounted(() => {
  agentListFunc();
});
</script>

<style lang="scss" scoped>
.chat-defaul-wrap-List {
  // scrollbar-color: transparent transparent;
  scrollbar-width: thin;
  @supports (scrollbar-color: auto) {
    scrollbar-color: #e0e0e0 transparent; // 滑块浅灰+轨道浅灰，不透明
    // scrollbar-color: transparent transparent;
  }
}
:global(.chatBox-item.el-popper.is-dark.el-tooltip) {
  max-width: 300px !important;
  white-space: normal;
}
.position-ico {
  display: none;
}
.position-box:hover .position-ico {
  display: block;
}
.chat-defaul-wrap {
  // border: 1px solid #e5e5e5;
  // position: relative;
  // display: flex;
  // flex-direction: column;
  // align-items: center;
  width: 100%;
  height: 90%;
  // max-width: 832px;
  min-height: 450px;
}
</style>
