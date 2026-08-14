<script setup lang="ts">
import { useLoading } from '@/composables/useLoading';
import { type ActivityApplicationScopeVo, getApplicationList, positionOrWorkTypeApi } from '@/data/onlineLearningApi/eventManagementApi';
import { watch, ref, onMounted } from 'vue';

interface CheckItem {
  id?: string;
  name?: string;
  orgId?: string;
  isChecked?: boolean;
  showName?: string;
  num?: number;
  [key: string]: unknown;
}

interface CheckGroup {
  id?: string;
  name?: string;
  type?: string;
  isCheckAll?: boolean;
  jobCategoryOrgList: CheckItem[];
  [key: string]: unknown;
}

interface OrgItem {
  id?: string;
  code?: string;
  name?: string;
  isChecked?: boolean;
  [key: string]: unknown;
}

const { loading, wrapLoading } = useLoading();
const props = withDefaults(
  defineProps<{
    sysActivityApplicationScope: ActivityApplicationScopeVo;
    activityManagementId?: string;
    competitionType?: string;
    readonly?: boolean;
  }>(),
  { readonly: false }
);

watch(
  () => props.sysActivityApplicationScope,
  (val) => {
    if ((val?.scopeOrgId?.length ?? 0) > 0) {
      // 同步选中的items
      checkItems.value = val.json ?? [];
      // 同步选中标段集合
      orgCheckIds.value = val.scopeOrgId ?? [];
      // 选中标段默认勾选
      orgCheckList.value = orgCheckList.value.map((item) => {
        return {
          ...item,
          isChecked: item.id ? orgCheckIds.value.includes(item.id) : false,
        };
      });
      // 同步选中标段 默认取第一个
      orgCheckId.value = val.scopeOrgId![0];
      // 根据对应身份去返回对应的岗位和作业工种
      positionOrWorkType();
    }
  }
);

// 岗位名称 / 作业工种 全选 选择事件
const handleCheckAll = (val: boolean | string | number, orgOrWor: CheckGroup) => {
  let isChecked = Boolean(val);
  // 全选 同步
  orgOrWor.isCheckAll = isChecked;
  let newJobCategoryOrgList: CheckItem[] = [];
  orgOrWor.jobCategoryOrgList.forEach((child) => {
    // 单选 同步
    child.isChecked = isChecked;
    newJobCategoryOrgList.push(child);
    // items 同步
    setCheckItems(child, isChecked);
  });
  orgOrWor.jobCategoryOrgList = newJobCategoryOrgList;
  // console.log('handleCheckAll item ===>', orgOrWor);
};
// 岗位名称 / 作业工种 单选 选择事件
const handleItemCheck = (item: CheckItem, orgOrWor: CheckGroup) => {
  if (props.readonly) {
    return;
  }
  // console.log('handleItemCheck item ===>', item);
  // 单选 同步
  item.isChecked = !item.isChecked;
  // 全选 同步
  let num = 0;
  orgOrWor.jobCategoryOrgList.map((child) => {
    if (child.isChecked === item.isChecked) {
      num++;
    }
  });
  orgOrWor.isCheckAll = item.isChecked && num == orgOrWor.jobCategoryOrgList.length;
  // items 同步
  setCheckItems(item, item.isChecked);
};
// 同步当前 选中的items
const setCheckItems = (item: CheckItem, isCheck: boolean) => {
  // 部门、工种 存在不同标段有相同数据情况 需对标段id也进行校验
  let hasChecked = checkItems.value.some((check) => check.id === item.id && check.orgId === item.orgId);
  // console.log('setCheckItems hasChecked ===>', hasChecked);
  if (isCheck) {
    // 选中
    if (!hasChecked) {
      checkItems.value.push({
        id: item.id,
        name: item.name,
        orgId: item.orgId,
      });
      // 仅在标段未选中时 主动同步选中状态
      if (item.orgId && !orgCheckIds.value.includes(item.orgId)) {
        orgCheckIds.value.push(item.orgId);
        // 选中标段默认勾选
        orgCheckList.value = orgCheckList.value.map((item) => {
          return {
            ...item,
            isChecked: item.id ? orgCheckIds.value.includes(item.id) : false,
          };
        });
      }
    }
  } else {
    // 取消
    if (hasChecked) {
      checkItems.value = checkItems.value.filter((check) => check.id !== item.id && check.orgId !== item.orgId);
    }
  }
  // console.log('setCheckItems checkItems ===>', checkItems.value);
};

// 选中的 items
const checkItems = ref<CheckItem[]>([]);
// 岗位名称选择列表
const positionCheckList = ref<CheckGroup[]>([]);
// 作业工种选择列表
const workTypeCheckList = ref<CheckGroup[]>([]);
// 根据对应身份去返回对应的岗位和作业工种
const positionOrWorkType = async () => {
  wrapLoading(async () => {
    await positionOrWorkTypeApi({
      orgIds: [orgCheckId.value],
      activityManagementId: props.activityManagementId,
    }).then((res) => {
      // console.log('positionOrWorkType res ===>', res);
      if (res?.code == 200) {
        positionCheckList.value = initListAndChecked('0', res.data || []);
        workTypeCheckList.value = initListAndChecked('1', res.data || []);
      }
      // console.log('positionOrWorkType positionCheckList ===>', positionCheckList.value);
      // console.log('positionOrWorkType workTypeCheckList ===>', workTypeCheckList.value);
    });
  });
};
// 根据type生成对应数组 并设置isChecked
const initListAndChecked = (type: string, arr: CheckGroup[]) => {
  let filterData = arr.filter((item) => item.type === type);
  filterData = filterData.map((item) => {
    return {
      ...item,
      isCheckAll: setIsCheckAll(item.jobCategoryOrgList),
      jobCategoryOrgList: item.jobCategoryOrgList.map((child) => {
        return {
          ...child,
          showName: truncateStr(child.name || ''),
          orgId: orgCheckId.value, // 同一时间只会有一个标段被切换显示
          isChecked: checkItems.value.some((check) => check.id === child.id && check.orgId === orgCheckId.value),
        };
      }),
    };
  });
  return filterData;
};
// 字符串超出截取
const truncateStr = (str: string) => {
  if (str.length > 8) {
    return str.substring(0, 7) + '...';
  }
  return str;
};
// 是否全选 回显
const setIsCheckAll = (jobCategoryOrgList: CheckItem[]) => {
  let num = 0;
  jobCategoryOrgList.forEach((item) => {
    if (checkItems.value.some((check) => check.id === item.id && check.orgId === orgCheckId.value)) {
      num++;
    }
  });
  return num == jobCategoryOrgList.length;
};
// 选择的标段
const orgCheckId = ref('');
// 标段切换事件
const hanleTigOrg = (org: OrgItem) => {
  orgCheckId.value = org?.id ?? '';
  // 根据对应身份去返回对应的岗位和作业工种
  positionOrWorkType();
};
// 选择的标段集合
const orgCheckIds = ref<string[]>([]);
// 标段选择事件 这里仅记录选择标段
const handleOrgCheck = (val: boolean | string | number, id?: string) => {
  if (!id) return;
  if (val) {
    orgCheckIds.value.push(id);
  } else {
    orgCheckIds.value = orgCheckIds.value.filter((item) => item !== id);
  }
};
// 标段选择列表
const orgCheckList = ref<OrgItem[]>([]);
// 我的应用范围 - 标段树结构
const getOrgVoList = () => {
  wrapLoading(async () => {
    let params = {
      activityManagementId: props.activityManagementId,
    };
    await getApplicationList(params).then((res) => {
      // console.log('getOrgVoList ===>', res);
      if (res.code == 200) {
        orgCheckList.value = (res.data?.[0]?.sysOrgVOList || []).map((item) => {
          return {
            ...item,
            // isChecked: false,
            isChecked: item.id ? orgCheckIds.value.includes(item.id) : false, // 若 orgCheckIds 先有数据 则直接设置选中状态
          };
        });
      } else {
        orgCheckList.value = [];
      }
    });
  });
};

onMounted(() => {
  getOrgVoList();
});

defineExpose<{
  getConfigInfo: () => { checkItems: CheckItem[]; orgCheckIds: string[] };
}>({
  getConfigInfo() {
    return {
      checkItems: checkItems.value.filter((item) => (item.orgId ? orgCheckIds.value.includes(item.orgId) : false)), // 过滤取消勾选的标段选中部门、工种
      // checkItems: checkItems.value,
      orgCheckIds: orgCheckIds.value,
    };
  },
});
</script>
<template>
  <div class="w-full h-full overflow-hidden flex flex-col application-content" v-loading="loading">
    <div class="title-box border-bot">
      <div class="title-label">
        <span class="c-[#f78c8c] mr-2px">*</span>
        <span class="title">选择范围</span>
        <span class="tips">仅以下选择的标段参与考核；</span>
      </div>
    </div>
    <div class="flex h-full">
      <!-- 标段选择 -->
      <div class="org-check-box">
        <div class="flex items-center justify-between" v-for="org in orgCheckList" :key="org.id">
          <div class="org-name" :class="[{ 'org-checked': org.id == orgCheckId }]" @click="hanleTigOrg(org)">{{ `${org.code}+${org.name}` }}</div>
          <el-checkbox :disabled="readonly" v-model="org.isChecked" @change="(val) => handleOrgCheck(val, org.id)">参与考核</el-checkbox>
        </div>
      </div>
      <div class="flex-1 check-content">
        <!-- 岗位名称 -->
        <div class="check-box" v-show="positionCheckList.length" :class="{ 'border-bot': positionCheckList.length && workTypeCheckList.length }">
          <div class="title-box">
            <div class="title-label">
              <span class="c-[#f78c8c] mr-2px">*</span>
              <span class="title">岗位名称</span>
              <span class="tips">仅以下选择的岗位人员参与考核；</span>
            </div>
          </div>
          <div class="check-floor" v-for="pos in positionCheckList" :key="pos.id">
            <div class="flex items-center justify-between">
              <div>{{ pos.name }}</div>
              <el-checkbox :disabled="readonly" v-model="pos.isCheckAll" @change="(val) => handleCheckAll(val, pos)">全选</el-checkbox>
            </div>
            <div class="flex flex-wrap items-center gap-x-10px gap-y-10px">
              <div
                class="check-item"
                v-for="item in pos.jobCategoryOrgList"
                :key="item.id"
                :class="[{ checked: item.isChecked }, { 'read-only': readonly }]"
                @click="handleItemCheck(item, pos)">
                {{ `${item.showName}（${item.num}人）` }}
              </div>
            </div>
          </div>
        </div>
        <!-- 作业工种 -->
        <div class="check-box" v-show="workTypeCheckList.length">
          <div class="title-box">
            <div class="title-label">
              <span class="c-[#f78c8c] mr-2px">*</span>
              <span class="title">作业工种</span>
              <span class="tips">仅以下选择的作业工种人员参与考核；</span>
            </div>
          </div>
          <div class="check-floor" v-for="wor in workTypeCheckList" :key="wor.id">
            <div class="flex items-center justify-between">
              <div>{{ wor.name }}</div>
              <el-checkbox :disabled="readonly" v-model="wor.isCheckAll" @change="(val) => handleCheckAll(val, wor)">全选</el-checkbox>
            </div>
            <div class="flex flex-wrap items-center gap-x-10px gap-y-10px">
              <div
                class="check-item"
                v-for="item in wor.jobCategoryOrgList"
                :key="item.id"
                :class="[{ checked: item.isChecked }, { 'read-only': readonly }]"
                @click="handleItemCheck(item, wor)">
                {{ `${item.showName}（${item.num}人）` }}
              </div>
            </div>
          </div>
        </div>
        <div v-if="!positionCheckList.length && !workTypeCheckList.length">
          <el-empty description="暂无数据" />
        </div>
      </div>
    </div>
  </div>
</template>
<style scoped lang="scss">
.application-content {
  border-width: 1px;
  border-radius: 10px;

  .title-box {
    display: flex;
    justify-content: space-between;
    padding: 0 16px;

    .title-label {
      padding: 14px 0;

      .tips {
        padding-left: 12px;
        font-size: 14px;
        color: #999;
      }
    }

    .district-tree {
      padding: 14px 0;
    }
  }
  .border-bot {
    border-bottom: 1px solid #e5e7eb;
  }

  .org-check-box {
    padding: 0 16px;
    min-width: 300px;
    max-width: 400px;
    border-right: solid 1px #e5e7eb;
    font-size: 14px;

    .org-name {
      cursor: pointer;
    }

    .org-checked {
      color: #409eff;
    }
  }

  .check-content {
    overflow-y: auto;
    padding-bottom: 70px; // TODO 需调整

    .check-box {
      .check-floor {
        width: 100%;
        padding: 0 16px 16px;
        font-size: 14px;

        .check-item {
          width: 170px;
          line-height: 32px;
          border-radius: 5px;
          cursor: pointer;
          overflow: hidden;
          text-align: center;
          color: #333;
          background-color: #f2f2f2;
        }

        .checked {
          color: #fff;
          background-color: #409eff;
        }

        .read-only {
          opacity: 0.8;
        }
      }
    }
  }
}
</style>
