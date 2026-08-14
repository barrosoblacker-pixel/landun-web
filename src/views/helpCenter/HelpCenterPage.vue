<template>
  <div class="HelpCenter">
    <!-- 帮助中心 -->
    <div class="HelpCenter_header">
      <AppLayoutHeader :customRouter="true" @iconCallback="logoClick" :showOther="false" headerTitle="帮助中心" />
    </div>
    <div class="HelpCenter_bottom" v-loading="treeLoading">
      <div class="contentBox">
        <div class="leftBox">
          <div class="leftBox_top">
            <el-input
              clearable
              @input="inputFn"
              class="w-full !h-8 !rounded-10 search-input"
              v-model="keyWord"
              placeholder="标题名称/目录"
              :prefix-icon="Search" />
            <el-icon :size="35" v-if="actionAble">
              <AddFolder @click="nodeAction(null, 'addDirectory')" style="margin-left: 8px; cursor: pointer"></AddFolder>
            </el-icon>
          </div>
          <el-scrollbar height="82vh">
            <div class="leftBox_content" v-if="dataList.length">
              <el-tree
                style="width: 100%"
                default-expand-all
                ref="treeRef"
                node-key="id"
                :data="dataList"
                :props="{ label: 'title', children: 'children', value: 'id' }"
                :expand-on-click-node="false"
                highlight-current
                :current-node-key="currentNodeKey">
                <template #default="{ data }">
                  <div class="custom-tree-node w-[92%]">
                    <div class="node-content" @click.stop="handleNodeClick(data)">
                      <el-icon :size="20" v-if="data.type == '1'">
                        <directoryIcon></directoryIcon>
                      </el-icon>
                      <el-tooltip class="box-item" effect="dark" :content="data.title" placement="top-end">
                        <div class="node-label ml-1 mt-2px w-full">{{ data.title || '无标题' }}</div>
                      </el-tooltip>
                    </div>
                    <div style="display: flex; justify-content: center; margin-left: 5px" v-if="actionAble">
                      <el-dropdown>
                        <el-icon size="18">
                          <el-button :icon="MoreFilled" class="tree-more-btn" />
                        </el-icon>
                        <template #dropdown>
                          <el-dropdown-menu>
                            <el-dropdown-item v-for="item in createActionList(data)" :key="item.type" @click="nodeAction(data, item.type)">
                              <el-button link :type="item.buttonType || 'primary'"> {{ item.title }}</el-button>
                            </el-dropdown-item>
                          </el-dropdown-menu>
                        </template>
                      </el-dropdown>
                    </div>
                  </div>
                </template>
              </el-tree>
            </div>
            <div class="leftBox_content" v-else>
              <el-empty :image-size="120" description="暂无数据" />
            </div>
          </el-scrollbar>
        </div>
        <div class="rightBox" v-if="curNode?.type == '2'">
          <div class="rightBox_top">
            <div class="text-5">
              <el-input
                v-if="curNode?.status != 1"
                v-model="curNode.title"
                style="width: 400px"
                maxlength="50"
                show-word-limit
                placeholder="请输入" />
              <span v-else style="padding-left: 14px">
                {{ curNode.title || '-' }}
                <span style="color: #28d5a9" v-if="curNode?.status == 1">（已发布）</span>
              </span>
            </div>
            <div v-if="actionAble">
              <el-button type="primary" v-if="curNode.status != 1" plain @click="editContent(1)">发布</el-button>
              <el-button type="primary" v-if="curNode.status == '1'" plain @click="nodeAction(curNode, 'cancel')">撤销发布</el-button>
              <el-button type="primary" v-if="curNode.status != 1" plain @click="editContent(0)">保存</el-button>
            </div>
          </div>
          <!-- 富文本 -->
          <JDEditor
            v-if="actionAble && curNode?.status != 1"
            style="height: 100%"
            :org-id="userIdentity?.orgId"
            :project-id="userIdentity?.projectId"
            :read-only="false"
            :show-tool-bar="true"
            :editorStyle="{
              height: '700px',
              overflow: 'hidden',
            }"
            v-model="curNode.content"></JDEditor>
          <!-- 查看状态 -->
          <JDEditor
            v-else
            style="height: 100%; border: none"
            :org-id="userIdentity?.orgId"
            :project-id="userIdentity?.projectId"
            :read-only="true"
            :show-tool-bar="false"
            :editorStyle="{
              height: '750px',
              overflow: 'hidden',
            }"
            v-model="curNode.content"></JDEditor>
        </div>
        <div v-else class="rightBox">
          <el-empty :image-size="150" description="暂无数据" />
        </div>
      </div>
    </div>
    <directoryDialog ref="directoryDialogRef" @refresh-data="getDataList" />
    <moveDialog ref="moveDialogRef" @refresh-data="getDataList" />
  </div>
</template>
<script setup>
import { onMounted, ref } from 'vue';
import AddFolder from '@/assets/images/addFolder.svg?component';
import directoryIcon from '@/assets/images/directoryIcon.svg?component';
import { MoreFilled, Search } from '@element-plus/icons-vue';
import JDEditor from '@/components/biz/JDEditor.vue';
import AppLayoutHeader from '@/components/biz/AppLayoutHeader.vue';

import { debounceFn } from '@/views/UserManage/AccountManage/tool';
import { router } from '@/router';
import { usePermissionStore } from '@/store/permissionStore';
import { useUserStore } from '@/store/userStore';
import { storeToRefs } from 'pinia';
import directoryDialog from './components/directoryDialog.vue';
import moveDialog from './components/moveDialog.vue';
import {
  getHelpCenterTreeApi,
  editHelpCenterContentApi,
  addHelpCenterContentApi,
  moveUpHelpCenterContentApi,
  delHelpCenterContentApi,
  detailHelpCenterDirectoryApi,
} from '@/data/helpCenter/index';
const { userIdentity } = storeToRefs(useUserStore());
const { permissions } = storeToRefs(usePermissionStore());
const directoryActionMap = [
  {
    type: 'addDirectory',
    title: '新增目录',
  },
  {
    type: 'addArticle',
    title: '新增文章',
  },
  {
    type: 'editNode',
    title: '编辑',
  },
  {
    type: 'preMove',
    title: '上移',
  },
  {
    type: 'move',
    title: '移动至',
  },
  {
    type: 'del',
    title: '删除',
    buttonType: 'danger',
  },
];
const articleActionMap = [
  {
    type: 'preMove',
    title: '上移',
  },
  {
    type: 'move',
    title: '移动至',
  },
  {
    type: 'del',
    title: '删除',
    buttonType: 'danger',
  },
];
const directoryDialogRef = ref(null);
const moveDialogRef = ref(null);
const actionFnMap = {
  //新增目录
  addDirectory: (data) => {
    directoryDialogRef.value.showDialog(data, 'add');
  },
  //新增文章
  addArticle: (data) => {
    addHelpCenterContentApi({ parentId: data.id || null, type: 2 }).then((res) => {
      if (res.data) {
        currentNodeKey.value = res.data;
        getNodeDetail(currentNodeKey.value);
      }
      ElMessage.success('操作成功!');
      getDataList();
    });
  },
  //编辑节点-目录
  editNode: (data) => {
    directoryDialogRef.value.showDialog(data, 'edit');
  },
  //上移
  preMove: (data) => {
    moveUpHelpCenterContentApi({ id: data.id || null }).then(() => {
      ElMessage.success('操作成功!');
      getDataList();
    });
  },
  //移动至
  move: (data) => {
    moveDialogRef.value.showDialog(data);
  },
  //删除
  del: (data) => {
    ElMessageBox.confirm('确定要删除吗?', '提示', { type: 'warning' }).then(async () => {
      await delHelpCenterContentApi({ id: data.id }).then(() => {
        ElMessage.success('操作成功!');
        //若删除当前节点则重置当前节点数据
        if (curNode.value.id == data.id) {
          curNode.value = {};
          currentNodeKey.value = null;
        }
        getDataList();
      });
    });
  },
  submit: (data, status) => {
    if (data.content) {
      editHelpCenterContentApi({ ...data, status }).then(() => {
        ElMessage.success('操作成功!');
        getDataList();
        getNodeDetail(curNode.value.id);
      });
    } else {
      ElMessage.warning('文章内容不能为空!');
    }
  },
  cancel: (data) => {
    editHelpCenterContentApi({ ...data, status: 0 }).then(() => {
      ElMessage.success('操作成功!');
      getDataList();
      getNodeDetail(curNode.value.id);
    });
  },
};
function getNodeDetail(id) {
  if (id) {
    detailHelpCenterDirectoryApi({ id }).then((res) => {
      curNode.value = res.data || {};
    });
  }
}
function createActionList(data) {
  if (data.type == '1') {
    //目录
    return data.level == 1 ? directoryActionMap.filter((i) => i.type != 'move') : directoryActionMap;
  } else {
    //文章
    return articleActionMap;
  }
}
const keyWord = ref('');
const treeLoading = ref(false);
const dataList = ref([
  // {
  //   title: '但还是卡的看见啦打开链接哈萨克觉得好看还记得杀害大家哈设计大厦结婚打算结婚',
  //   id: '1',
  //   type: '1',
  //   level: '1',
  //   children: [{ title: 'ddd', type: '2', id: '11' }],
  // },
]);
const inputFn = debounceFn(getDataList, 800);
function getDataList() {
  treeLoading.value = true;
  let params = { title: keyWord.value };
  if (actionAble.value) {
    delete params.status;
  } else {
    params.status = 1;
  }
  getHelpCenterTreeApi(params)
    .then((res) => {
      let arr = res.data || [];
      dataList.value = arr.map((item) => {
        return { ...item, level: 1 };
      });
    })
    .finally(() => {
      treeLoading.value = false;
    });
}
const currentNodeKey = ref(null);
let curNode = ref({});
const handleNodeClick = (node) => {
  currentNodeKey.value = node?.id;
  curNode.value = { ...node };
  // getNodeDetail(node.id)
};

//节点操作函数
function nodeAction(data, type) {
  actionFnMap[type](data);
}
// logo点击
function logoClick() {
  let routeUrl = router.resolve({
    path: '/',
  });
  // 返回蓝盾系统窗口-公共首页
  window.open(routeUrl.href, 'LANDUN_SYSTEM');
  //   保存完成后关闭编制窗口
  window.close();
}
//编辑
function editContent(status) {
  //保存/发布
  actionFnMap.submit(curNode.value, status);
}
//当前用户是否可操作该页面
let actionAble = ref(false);
onMounted(() => {
  //定义当前窗口名称（教育视频）-且获取路径参数
  window.name = 'HELP_CENTER';
  actionAble.value = permissions.value.includes('system:helpCenterUpdate');
  getDataList();
});
</script>
<style scoped lang="scss">
:deep(.search-input .el-input__wrapper) {
  border-radius: 50px;
  opacity: 0.8;
}
.custom-tree-node {
  // width: 300px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 14px;
  padding-right: 8px;
  height: 20px;
  .node-content {
    flex: 1;
    display: flex;
    align-items: center;
    min-width: 0;
    cursor: pointer;

    .node-label {
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }

  .tree-more-btn {
    width: 14px;
    border: none;
    padding: 0;
    height: 12px;
    background-color: transparent;
  }
}
/* 必须覆盖默认的 content 样式以防止冲突 */
:deep(.el-tree-node__content) {
  height: auto !important; /* 让高度由内容决定 */
  padding: 5px 0;
}
.HelpCenter {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  &_bottom {
    display: flex;
    flex: 1;
    background-color: #fbfbfb;
    width: 100%;
    justify-content: center;
    padding: 20px 40px;
    .contentBox {
      width: 100%;
      display: flex;
      gap: 20px;
      .leftBox {
        background-color: #ffffff;
        width: 22%;
        height: 100%;
        border-radius: 10px;
        padding: 14px 16px;
        &_top {
          display: flex;
          justify-content: center;
          margin-bottom: 10px;
          padding: 0 12px;
        }
        &_content {
          display: flex;
          flex-direction: column;
          gap: 15px;
          padding: 12px;
          .infoRow {
            display: flex;
            justify-content: space-between;
            align-items: center;
            background-color: #fbfbfb;
            padding: 15px;
            border-radius: 4px;
            cursor: pointer;
            &_left {
              display: flex;
              flex-wrap: wrap;
              width: 90%;
              gap: 10px;
              align-items: center;
              .label {
                width: 22px;
                height: 22px;
                display: flex;
                align-items: center;
                justify-content: center;
                background-color: #f2f2f2;
                border-radius: 4px;
              }
              .first {
                background-color: #ff5c5c;
                width: 22px;
                height: 22px;
                color: #ffffff;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 4px;
              }
              .second {
                background-color: #ff6d46;
                width: 22px;
                height: 22px;
                color: #ffffff;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 4px;
              }
              .third {
                background-color: #ffa06a;
                width: 22px;
                height: 22px;
                color: #ffffff;
                display: flex;
                align-items: center;
                justify-content: center;
                border-radius: 4px;
              }
              .value {
                flex: 1;
              }
              .value:hover {
                color: #5594ff;
              }
              .active {
                color: #5594ff;
              }
            }
          }
        }
      }
      .rightBox {
        flex: 1;
        background-color: #ffffff;
        border-radius: 10px;
        padding: 14px 0 0 0;
        display: flex;
        flex-direction: column;
        gap: 15px;
        &_top {
          display: flex;
          justify-content: space-between;
          //   padding: 0 14px;
        }
        &_content {
          flex: 1;
          line-height: 1.6;
          padding: 0 15px;
          .videoBox {
            width: 100%;
            height: 60vh;
            video {
              width: 100%;
              height: 100%;
            }
          }
          .footerBox {
            display: flex;
            margin-top: 10px;
            .value {
              flex: 1;
            }
            align-items: center;
            color: #b7b6b7;
          }
        }
      }
    }
  }
}
</style>
