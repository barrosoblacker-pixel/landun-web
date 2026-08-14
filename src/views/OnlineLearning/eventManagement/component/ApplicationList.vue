<script setup lang="ts">
import { useLoading } from '@/composables/useLoading';
import {
  ActivityTypeEnum,
  competitionTypeEum,
  type ApplicationBidVo,
  type ApplicationProjectVo,
  getApplicationList,
} from '@/data/onlineLearningApi/eventManagementApi';
import { getDistrictTree } from '@/data/projectAudit/projectAuditApi';
import { debounce } from 'lodash';
import { watch, ref, onMounted } from 'vue';
import { storeToRefs } from 'pinia';
import { useUserStore } from '@/store/userStore';
const { userIdentity } = storeToRefs(useUserStore());

const { loading, wrapLoading } = useLoading();
interface checkedVo {
  name: string;
  orgId: string;
}
const props = withDefaults(
  defineProps<{
    applicationChecked: checkedVo[];
    competitionType?: string;
    readonly?: boolean;
  }>(),
  { readonly: false }
);
const emits = defineEmits(['update']);
// 引用范围数据
const applicationListMap = new Map<keyof typeof ActivityTypeEnum, ApplicationBidVo[]>();
const applicationListData = ref<ApplicationBidVo[]>([]);

// 选择的范围菜单
const applicationType = ref<keyof typeof ActivityTypeEnum>();
// 选中范围数据keys
const checkedKeys = new Map<keyof typeof ActivityTypeEnum, string[]>([]);
// 当前类型选中范围数据keys
const defaultActive = ref<string[]>([]);
// 选中范围数据
const checkedNodes = new Map<keyof typeof ActivityTypeEnum, ApplicationBidVo[]>([]);
// 全选框
const checkAll = ref(false);
// 选择条数
// const selectedCount = ref<number>(0);
// 树引用
const treeRef = ref();

const applicationRef = ref();
const applicationListKeys = ref<Array<keyof typeof ActivityTypeEnum>>([]);

const getNodeLabel = (node: ApplicationBidVo) => `${node?.code ? `${node?.code}+` : ''}${node?.name ?? ''}`;

const getAllNodes = (list: ApplicationBidVo[] = []): ApplicationBidVo[] => {
  return list.flatMap((item) => [item, ...getAllNodes(item.children ?? [])]);
};

const findNodePath = (list: ApplicationBidVo[] = [], id?: string, path: ApplicationBidVo[] = []): ApplicationBidVo[] => {
  if (!id) return [];
  for (const item of list) {
    const currentPath = [...path, item];
    if (item.id === id) return currentPath;
    const childPath = findNodePath(item.children ?? [], id, currentPath);
    if (childPath.length) return childPath;
  }
  return [];
};

const getCheckedNodeName = (node: ApplicationBidVo) => {
  const path = findNodePath(applicationListMap.get(applicationType.value!) ?? [], node.id);
  if (path.length > 1) {
    return path.map(getNodeLabel).filter(Boolean).join('-');
  }
  return getNodeLabel(node);
};

const checkedKeysChange = (_val: ApplicationProjectVo, data: { checkedKeys: (string | number)[]; checkedNodes: ApplicationBidVo[] }) => {
  if (applicationType.value) {
    const nodes = data.checkedNodes.map((item) => {
      return {
        name: getCheckedNodeName(item),
        id: item.id,
      };
    });
    checkedNodes.set(applicationType.value, nodes);
    checkedKeys.set(
      applicationType.value,
      nodes.map((item) => item.id ?? '')
    );
    // selectedCount.value = [...checkedKeys.values()].flat()?.length ?? 0;

    const updateData = [...checkedNodes.values()].flat() ?? [];
    emits('update', updateData.map((item) => ({ orgId: item.id, name: item.name })) ?? []);
  }
};

// 应用范围类型选择事件
const handleApplicationTypeChange = (type: keyof typeof ActivityTypeEnum) => {
  applicationType.value = type;
  applicationListData.value = applicationListMap.get(type) ?? [];
  defaultActive.value = checkedKeys.get(applicationType.value) ?? [];
};

// 初始化选择数据
const initSelected = () => {
  [...applicationListMap.keys()].map((item) => {
    const keys = props.applicationChecked?.map((inner) => inner.orgId);
    const itemKeys = getAllNodes(applicationListMap.get(item) ?? []);
    checkedKeys.set(item, itemKeys.filter((node) => keys.includes(node.id ?? ''))?.map((item) => item.id ?? '') ?? []);
    checkedNodes.set(
      item,
      props.applicationChecked
        .filter((item) => itemKeys.some((inner) => inner.id && inner?.id === item.orgId))
        ?.map((item) => ({ id: item?.orgId, name: item?.name }))
    );
  });
  handleApplicationTypeChange(applicationType.value!);
  // selectedCount.value = [...checkedKeys.values()].flat()?.length ?? 0;
  applicationListKeys.value = [...applicationListMap.keys()];
  defaultActive.value = checkedKeys.get(applicationType.value ?? 'ALL_PROJECTS') ?? [];
  const arr = applicationListMap.get(applicationType.value!) ?? [];
  const nodes = getAllNodes(arr);
  if (checkedKeys.get(applicationType.value!)?.length) {
    // console.log('getDistrictTreeFun checkedKeys length ===>', checkedKeys.get(applicationType.value!)?.length);
    checkAll.value = nodes.length === checkedKeys.get(applicationType.value!)?.length;
  }
};

enum applicationEnumVo {
  ALL_PROJECTS = 'sysProjectVOList',
  INDUSTRY_REGULATORY_AGENCIES = 'sysSupervisionVOList',
}

// 全选事件
const handleAll = () => {
  if (!checkAll.value) {
    // 取消全选
    checkedKeys.delete(applicationType.value!);
    checkedNodes.delete(applicationType.value!);
    treeRef.value?.setCheckedNodes([]);
  } else {
    const list = applicationListMap.get(applicationType.value!) ?? [];
    const nodes = getAllNodes(list);
    // 全选：只传 id 即可
    const allKeys = nodes.map((item) => item.id ?? '').filter(Boolean);
    checkedKeys.set(applicationType.value!, allKeys);
    const selectedNode =
      nodes.map((item) => {
        return {
          name: getCheckedNodeName(item),
          id: item.id,
        };
      }) ?? [];
    checkedNodes.set(applicationType.value!, selectedNode);
    treeRef.value?.setCheckedNodes(selectedNode);
  }
  // selectedCount.value = [...checkedKeys.values()].flat()?.length ?? 0;
  const updateData = [...checkedNodes.values()].flat() ?? [];
  emits('update', updateData.map((item) => ({ orgId: item.id, name: item.name })) ?? []);
};

watch(
  () => applicationType.value,
  (val) => {
    const arr = applicationListMap.get(val!) ?? [];
    const nodes = getAllNodes(arr);
    const keysCount = checkedKeys.get(val!) ?? [];
    if (nodes.length) checkAll.value = nodes.length === keysCount.length;
  }
);

watch(
  () => props.applicationChecked,
  (val) => {
    if (val?.length > 0) {
      initSelected();
    }
  }
);

// 省市区多选相关
const isAdmin = (userIdentity.value?.type ?? '') === 'ADMIN';
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const areaData = ref<any[]>([]);
const selectedOptions = ref<string[][]>([]);
const getDistrictTreeFun = () => {
  wrapLoading(async () => {
    await getDistrictTree().then((res) => {
      // console.log('getDistrictTreeFun res ===>', res);
      if (res.code == 200) {
        areaData.value = res?.data?.[0]?.children || [];
      }
    });
  });
};
const handleChange = debounce(() => {
  getOrgVoList();
}, 500);

// 我的应用范围 - 标段树结构
const getOrgVoList = () => {
  wrapLoading(async () => {
    let params = {};
    // 仅系统管理身份下显示 地区筛选
    if (isAdmin) {
      const provincial: string[] = [];
      const city: string[] = [];
      const county: string[] = [];
      selectedOptions.value.forEach((item) => {
        if (item.length === 1 && item[0]) provincial.push(item[0]);
        else if (item.length === 2 && item[1]) city.push(item[1]);
        else if (item.length === 3 && item[2]) county.push(item[2]);
      });
      params = { provincial, city, county };
    }
    await getApplicationList(params).then((res) => {
      if (res.data?.length == 1 && res.data?.[0]?.proName === null) {
        // 需要默认值 否则会不展示可选项
        res.data[0].proName = 'ALL_PROJECTS';
      }
      // 根据当前竞赛配置的 竞赛类型 展示可选的应用范围
      let originData = res.data.filter((item) => item?.proName == competitionTypeEum[props.competitionType || '0']);
      applicationType.value = originData?.[0]?.proName;
      originData.forEach((item) => {
        const { proName, sysOrgVOList } = item;
        const originTreeList = item[applicationEnumVo[proName]] ?? [];
        const treeList: ApplicationBidVo[] =
          proName === 'INDUSTRY_REGULATORY_AGENCIES'
            ? originTreeList
            : originTreeList.reduce((acc, prev) => {
                const children: ApplicationBidVo[] = sysOrgVOList?.filter((org) => prev.id === org?.projectId) ?? [];
                acc.push({ ...prev, children });
                return acc;
              }, [] as ApplicationBidVo[]);
        applicationListMap.set(proName, treeList);
        applicationListData.value = treeList ?? [];
      });
      initSelected();
      // console.log('getOrgVoList applicationListData ===>', applicationListData.value);
    });
  });
};

onMounted(() => {
  getOrgVoList();
  if (isAdmin) {
    getDistrictTreeFun();
  }
});

defineExpose<{
  getConfigInfo: () => ApplicationBidVo[];
  validate: () => boolean;
}>({
  getConfigInfo() {
    return [...checkedNodes.values()]?.flat();
  },
  validate: () => {
    return applicationRef.value.validate();
  },
});
</script>
<template>
  <div class="w-full h-full overflow-hidden flex flex-col gap-y-24px application-content" v-loading="loading">
    <div class="title-box">
      <div class="title-label">
        <span class="c-[#f78c8c] mr-2px">*</span>
        <span class="title">选择范围</span>
        <span class="tips">仅以下选择的标段可参与本次竞赛；</span>
      </div>
      <div class="district-tree" v-show="isAdmin">
        <!-- 仅系统管理身份下显示 地区筛选 -->
        <el-cascader
          v-model="selectedOptions"
          placeholder="省/市/区县"
          :options="areaData"
          :props="{ value: 'id', label: 'name', children: 'children', multiple: true, checkStrictly: true }"
          @change="handleChange"
          clearable
          collapse-tags></el-cascader>
      </div>
    </div>
    <div class="tree-box flex">
      <!-- 注：暂时取消显示 -->
      <!-- <el-menu class="w-200px h-full bg-pink overflow-y-auto" :default-active="applicationType" v-if="!loading && applicationListKeys.length > 1">
        <el-menu-item :index="item" v-for="item in applicationListKeys" :key="item" @click="() => handleApplicationTypeChange(item)">
          <span>{{ ActivityTypeEnum[item] }}</span>
        </el-menu-item>
      </el-menu> -->
      <div class="pl-10 flex-1 flex flex-col">
        <el-checkbox :disabled="readonly" v-model="checkAll" @change="handleAll">全部</el-checkbox>
        <el-tree
          default-expand-all
          :default-checked-keys="defaultActive"
          ref="treeRef"
          v-model="checkedKeys"
          node-key="id"
          :data="applicationListData"
          style="max-width: 100%; flex: 1; overflow-y: auto"
          :props="{ label: (data) => `${data?.code ? `${data?.code}+` : ''}${data?.name || '-'}`, children: 'children', disabled: () => readonly }"
          check-strictly
          show-checkbox
          @check="checkedKeysChange" />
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
    border-bottom: 1px solid #e5e7eb;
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

  .tree-box {
    padding: 0 16px;
    overflow: auto;
  }
}

.button {
  width: 100%;
  border: 1px dashed #409eff;
  border-radius: 5px;
  padding: 10px;
  text-align: center;
  color: #409eff;
  display: flex;
  justify-content: center;
  align-items: center;
  column-gap: 5px;
  cursor: pointer;
}

.button:hover {
  background-color: #ecf5ff;
}
:global(.custom-dialog-body) {
  flex: 1;
}

:deep(.el-menu) {
  background: #f2f2f2;
  border-radius: 10px;
  .el-menu-item {
    padding: 10px 0;
    height: auto !important;
    line-height: normal !important;
  }
}
</style>
