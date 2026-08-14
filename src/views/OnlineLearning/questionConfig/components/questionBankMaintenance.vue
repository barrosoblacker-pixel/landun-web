<template>
  <el-scrollbar height="85vh" style="width: 60%">
    <div class="questionBankMaintenance" v-loading="loading">
      <!-- 项目题库维护人员 -->
      <div class="rowBox" v-if="showProjectBox">
        <div class="rowBox_title"><span style="color: #ff4b4b; margin-right: 5px">*</span>项目题库维护人员</div>
        <div class="rowBox_tip">以下人员可对所在项目题库进行维护，包括新增题干、导入、编辑等...</div>
        <template v-if="projectUser?.length > 0">
          <div class="rowBox_rowContent" v-for="item in projectUser" :key="item.questionMaintainersId">
            <div class="userBox">
              <div class="avatar">
                <el-avatar :src="item.avatar ? defile(item.avatar) : ''" />
              </div>
              <div>
                <div class="user">{{ item?.name ? `${item.name}${item?.orgCode ? '：' + item.orgCode : ''}` : '-' }}</div>
                <div class="post">
                  <span v-if="item.departmentName">{{ item.departmentName }}/</span><span v-if="item.postName">{{ item.postName }}/</span
                  ><span v-if="item.phoneNumber">{{ item.phoneNumber }}</span>
                </div>
              </div>
            </div>
            <div v-permission="'maintenance:project:del'">
              <el-button :disabled="!delProjectUser" text @click="handleDelete('PROJECT', item)" type="danger">删除</el-button>
            </div>
          </div>
        </template>
        <template v-else>
          <div class="questionBankMaintenance w-full h-full">
            <el-empty :image-size="130" description="暂无数据" />
          </div>
        </template>
        <div class="footer" v-if="getCurOrgIdByIdentity()?.isOwnSection" @click="openSelectProjectUser" v-permission="'maintenance:project:add'">
          <div class="btn">
            <el-icon color="#0d81eb"><Plus /></el-icon>添加人员
          </div>
        </div>
      </div>
      <!-- 标段题库维护人员 -->
      <div class="rowBox" v-if="showBidBox">
        <div class="rowBox_title"><span style="color: #ff4b4b; margin-right: 5px">*</span>标段题库维护人员</div>
        <div class="rowBox_tip">以下人员可对所在标段题库进行维护，包括新增题干、导入、编辑等…</div>
        <template v-if="bidUser?.length > 0">
          <div class="rowBox_rowContent" v-for="item in bidUser" :key="item.questionMaintainersId">
            <div class="userBox">
              <div class="avatar">
                <el-avatar :src="item.avatar ? defile(item.avatar) : ''" />
              </div>
              <div>
                <div class="user">{{ item?.name ? `${item.name}${item?.orgCode ? '：' + item.orgCode : ''}` : '-' }}</div>
                <div class="post">
                  <span v-if="item.departmentName">{{ item.departmentName }}</span
                  ><span v-if="item.postName">/{{ item.postName }}</span
                  ><span v-if="item.phoneNumber">{{ item.phoneNumber }}</span>
                </div>
              </div>
            </div>
            <div v-permission="'maintenance:section:del'">
              <el-button :disabled="!delSectionUser" text @click="handleDelete('SECTION', item)" type="danger">删除</el-button>
            </div>
          </div>
        </template>
        <template v-else>
          <div class="questionBankMaintenance w-full h-full">
            <el-empty :image-size="130" description="暂无数据" />
          </div>
        </template>
        <div v-permission="'maintenance:section:add'" class="footer" @click="addUser('org')" v-if="getCurOrgIdByIdentity()?.isOwnSection">
          <div class="btn">
            <el-icon color="#0d81eb"><Plus /></el-icon>添加人员
          </div>
        </div>
      </div>
      <!-- 单位题库维护人员 -->
      <div class="rowBox" v-if="showUnitBox">
        <div class="rowBox_title"><span style="color: #ff4b4b; margin-right: 5px">*</span>单位题库维护人员</div>
        <div class="rowBox_tip">以下人员可对所在单位题库进行维护，包括新增题干、导入、编辑等…</div>
        <template v-if="uniUser?.length > 0">
          <div class="rowBox_rowContent" v-for="item in uniUser" :key="item.questionMaintainersId">
            <div class="userBox">
              <div class="avatar">
                <el-avatar :src="item.avatar ? defile(item.avatar) : ''" />
              </div>
              <div>
                <div class="user">{{ item.name || '-' }}</div>
                <div class="post">
                  <span v-if="item.departmentName">{{ item.departmentName }}/</span><span v-if="item.postName">{{ item.postName }}/</span
                  ><span v-if="item.phoneNumber">{{ item.phoneNumber }}</span>
                </div>
              </div>
            </div>
            <div v-permission="'maintenance:unit:del'">
              <el-button :disabled="!delUnitUser" text @click="handleDelete('UNIT_USER', item)" type="danger">删除</el-button>
            </div>
          </div>
        </template>
        <template v-else>
          <div class="questionBankMaintenance w-full h-full">
            <el-empty :image-size="130" description="暂无数据" />
          </div>
        </template>
        <div class="footer" v-if="getCurOrgIdByIdentity()?.isOwnSection" @click="addUser('supervision')" v-permission="'maintenance:unit:add'">
          <div class="btn">
            <el-icon color="#0d81eb"><Plus /></el-icon>添加人员
          </div>
        </div>
      </div>

      <div class="questionBankMaintenance w-full h-full" v-if="!showProjectBox && !showBidBox && !showUnitBox" v-loading="loading">
        <el-empty :image-size="140" description="暂无数据" />
      </div>
      <!-- <div class="rowBox">
      <div class="rowBox_title">组织题库维护人员</div>
      <div class="rowBox_tip">以下人员可对所在项目题库进行维护，包括新增题干、导入、编辑等...</div>
      <div class="rowBox_rowContent" v-for="item in projectUser">
        <div class="userBox">
          <div class="avatar">
            <el-avatar
        src="https://cube.elemecdn.com/0/88/03b0d39583f48206768a7534e55bcpng.png"
      />
          </div>
          <div>
            <div class="user">张三</div>
            <div class="post">部门岗位/联系电话</div>
          </div>
        </div>
        <div>
          <el-button text @click="handleDelete('ORGANIZATION',item)" type="danger" >删除</el-button>
        </div>
      </div>
      <div class="footer" @click="addUser('ORGANIZATION')">
          <div class="btn">
            <el-icon color="#0d81eb"><Plus /></el-icon>添加人员
          </div>
        </div>
    </div> -->

      <PersonnelSelection
        ref="PersonnelSelectionRef"
        :model="'all'"
        :showSearchGroup="false"
        :projectId="userProjectId || ''"
        @confirm="
          (data) => {
            personnelConfirm(data, 'project');
          }
        " />

      <!-- 添加人员 -->
      <addUserDialog :sectionUser="bidUser" :projectUser="projectUser" :uniUser="uniUser" @refresh-data="initPageData" ref="addUserDialogRef" />
    </div>
  </el-scrollbar>
</template>
<script setup>
// import WithPermission from '@/components/base/WithPermission.vue';
import { addQuestionMaintainersService, getQuestionMaintainersService, delQuestionMaintainersService } from '@/data/onlineLearningApi/questionApi.js';
import PersonnelSelection from '@/components/biz/PersonnelSelection/PersonnelSelection.vue';
import { watch, inject, ref, onMounted, computed } from 'vue';
import addUserDialog from './addUserDialog.vue';
import { useSectionStore } from '@/store/sectionStore';
import { Plus } from '@element-plus/icons-vue';
import { useUserStore } from '@/store/userStore.js';
import { defile } from '@/utils/jsencrypt';
import { useLoading } from '@/composables/useLoading';
const { loading, wrapLoading } = useLoading();
import { storeToRefs } from 'pinia';
import { usePermissionStore } from '@/store/permissionStore';
import { getCurOrgIdByIdentity } from '@/utils/section';
const { permissions } = storeToRefs(usePermissionStore());
const { supervisionId: curSupervisionId, sectionId: curSectionId, orgList } = storeToRefs(useSectionStore());
const getCurSelectBidSectionType = inject('getCurSelectBidSectionType');
const bidSectionType = ref(getCurSelectBidSectionType());
const getCurOrgAndProjectId = inject('getCurOrgAndProjectId');
const sectionInfo = ref(getCurOrgAndProjectId(2));
const { userIdentity } = storeToRefs(useUserStore());
const { projectId: userProjectId, orgId: userOrgId, supervisionId: userSupervisionId } = userIdentity.value;
let jgArray = ['INDUSTRY_SUPERVISION', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'];
const bidSectionIdentity = ['CONSTRUCTION', 'SUPERVISOR_UNIT', 'CONSTRUCTION_COMPANY', 'ADMIN'];
const hasFiltered = ref(false);
// UNIT_USER
// add_questionbank_user
//del_questionbank_user
// let addProjectUser = ref(permissions.value?.includes('maintenance:project:add')); //新增项目题库人员
// let addSectionUser = ref(permissions.value?.includes('maintenance:section:add')); //新增标段题库人员
// let addUnitUser = ref(permissions.value?.includes('maintenance:unit:add')); //新增单位题库人员
let delProjectUser = ref(permissions.value?.includes('maintenance:project:del')); //删除项目题库维护人员
let delSectionUser = ref(permissions.value?.includes('maintenance:section:del')); //删除标段题库维护人员
let delUnitUser = ref(permissions.value?.includes('maintenance:unit:del')); //删除单位题库维护人员
const PersonnelSelectionRef = ref(null);
const projectUser = ref([]); // 项目选中人员
const bidUser = ref([]); // 标段选中人员
const uniUser = ref([]); // 单位选中人员
const addUserDialogRef = ref(null);
// 添加人员
function addUser(type) {
  // 当前选中人员
  // let arr = type == 'PROJECT' ? projectUser.value : type == 'UNIT_USER' ? uniUser.value : bidUser.value;
  let arr = type == 'supervision' ? uniUser.value : bidUser.value;
  addUserDialogRef.value.showDialog(type, arr);
}

function handleDelete(type, data) {
  ElMessageBox.confirm('确认删除该人员？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    delQuestionMaintainersService([data.maintainerId]).then(() => {
      ElMessage.success('操作成功!');
      initPageData();
    });
  });
}

// 建设身份选人（当前项目下所有标段人员均可进行维护）
const personnelConfirm = (data, type) => {
  if (data) {
    const params = {
      orgId: userOrgId,
      projectId: userProjectId,
      supervisionId: userSupervisionId,
      type,
    };
    if (Array.isArray(data.rawData)) {
      params.identityIdList = data.rawData.map((item) => item.id);
    }
    addQuestionMaintainersService({ ...params }).then(() => {
      ElMessage.success('操作成功!');
      initPageData();
    });
  }
};

function openSelectProjectUser() {
  PersonnelSelectionRef.value?.open(projectUser.value || []);
}

// 监管身份
const supervisionTypes = ['INDUSTRY_SUPERVISION', 'ENTERPRISE_SUPERVISION', 'PROJECT_SUPERVISION'];

function initPageData() {
  wrapLoading(() => {
    sectionInfo.value = getCurOrgAndProjectId(2);
    bidSectionType.value = getCurSelectBidSectionType();

    let orgId, supervisionId;

    if (supervisionTypes.includes(userIdentity.value?.type)) {
      supervisionId = curSupervisionId.value;
      orgId = undefined;
    } else {
      orgId = curSectionId.value || userIdentity.value?.orgId;
      supervisionId = undefined;
    }

    const params = {
      ...(orgId && { orgId }),
      ...(supervisionId && { supervisionId }),
    };

    if (Object.keys(params).length > 0) {
      getQuestionMaintainersService(params).then((res) => {
        const { bySection, byUnits, byProject } = res?.data?.data || {};
        projectUser.value = byProject || [];
        bidUser.value = bySection || [];
        uniUser.value = byUnits || [];

        console.log(byProject);
        console.log(byUnits);
        console.log(byProject);
      });
    } else {
      projectUser.value = [];
      bidUser.value = [];
      uniUser.value = [];
    }
  });
}

const showProjectBox = computed(() => {
  const baseCondition =
    (userIdentity.value?.type === 'ADMIN' && bidSectionType.value === 'CONSTRUCTION_SECTION') || userIdentity.value.type === 'CONSTRUCTION';
  return userIdentity.value?.type === 'ADMIN' ? hasFiltered.value && baseCondition : baseCondition;
});

const showBidBox = computed(() => {
  const baseCondition = bidSectionIdentity.includes(userIdentity.value?.type);
  return userIdentity.value?.type === 'ADMIN' ? hasFiltered.value && baseCondition : baseCondition;
});

const showUnitBox = computed(() => {
  const baseCondition = jgArray.includes(userIdentity.value?.type);
  return userIdentity.value?.type === 'ADMIN' ? hasFiltered.value && baseCondition : baseCondition;
});
watch(
  () => orgList.value,
  (val) => {
    if (val && val?.length <= 0) {
      hasFiltered.value = false;
    }
  },
  { deep: true, immediate: true }
);
watch(
  () => [curSectionId.value, curSupervisionId.value],
  () => {
    hasFiltered.value = true;
    initPageData();
  },
  { deep: true }
);

onMounted(() => {
  initPageData();
});

defineExpose({
  initPageData,
});
</script>
<style scoped lang="scss">
.questionBankMaintenance {
  display: flex;
  flex-direction: column;
  gap: 15px;
  height: 100%;
  .rowBox {
    display: flex;
    flex-direction: column;
    gap: 10px;
    &_title {
      // font-weight: 600;
      font-size: 16px;
    }
    &_tip {
      color: #9fa19f;
    }
    &_rowContent {
      display: flex;
      justify-content: space-between;
      border: 1px solid #e8e8e8;
      padding: 12px;
      border-radius: 6px;
      align-items: center;
      .userBox {
        display: flex;
        gap: 8px;
        .post {
          color: #9fa19f;
        }
      }
    }
    .footer {
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 10px;
      border: 2px dashed #3a98ef;
      border-radius: 4px;
      cursor: pointer;
      transition: background-color 0.1s ease;
      .btn {
        display: flex;
        align-items: center;
        gap: 5px;
        color: #3a98ef;
      }
      &:active {
        background-color: rgba(58, 152, 239, 0.1);
      }
    }
  }
}
</style>
