<template>
  <DrawerDialog size="30%" v-model="visible" destroy-on-close :before-close="sureCondition">
    <template #header>
      <div class="flex text-[16px] items-center">
        <span>筛选条件</span>
        <el-popover placement="top-start" :width="200" trigger="hover" content="配置条件后系统将会自动根据条件内容自动对发起的审批项进行过滤">
          <template #reference>
            <el-icon color="#999"><InfoFilled /></el-icon>
          </template>
        </el-popover>
      </div>
    </template>
    <!-- <div class="demo-drawer__content">
      <div style="display:flex; margin-top: 5px;">
        <span style="color:red; margin-right: 3px;">*</span>
        <div class="text_box">条件内容</div>
      </div>
      <div class="condition_content drawer_content" v-for="(conditionGroup, index) in conditionList" :key="index">
        <div style="margin-bottom: 10px;">
          <el-select v-model="conditionGroup.conditionOne" style="width:30%">
            <el-option v-for="item in projectList" :key="item.id" :label="item.planName" :value="item.id">
            </el-option>
          </el-select>
          <el-select v-model="conditionGroup.type" style="width:20%;margin:0 10px">
            <el-option :value="'1'" label="等于"></el-option>
            <el-option :value="'2'" label="不等于"></el-option>
          </el-select>
          <el-select v-model="conditionGroup.conditionTwo" style="width:30%">
            <el-option :value="'0'" label="危大工程"></el-option>
            <el-option :value="'1'" label="非危大工程"></el-option>
          </el-select>
          <el-button link type="danger" icon="delete" style="width:30px" v-if="index !== 0"
            @click="conditionList.splice(index, 1)"> </el-button>
        </div>
      </div>
    </div> -->
    <div class="demo-drawer__content">
      <div style="display: flex; margin-top: 5px">
        <span style="color: red; margin-right: 3px">*</span>
        <div class="text_box">条件内容</div>
      </div>
      <div class="condition_content w-full flex gap-x-5px">
        <el-select :disabled="readonly" v-model="conditionOne" class="w-40%">
          <el-option v-for="item in projectList" :key="item.id" :label="item.planName" :value="item.id"> </el-option>
        </el-select>
        <el-select :disabled="readonly" v-model="type" class="w-20%">
          <el-option v-for="item in conditionTypeOptions" :value="item.value" :label="item.label" :key="item?.value" />
        </el-select>
        <el-select :disabled="readonly" v-model="conditionTwo" class="w-40%">
          <el-option v-for="item in options" :value="item.value" :label="item.label" :key="item?.value" />
        </el-select>
      </div>
    </div>
  </DrawerDialog>
</template>
<script setup>
import { useApprovalStore } from '@/store/approval';
import $func from '@/utils/approval';
import { computed, ref, watch, nextTick } from 'vue';
import { storeToRefs } from 'pinia';
import { InfoFilled } from '@element-plus/icons-vue';
import DrawerDialog from '@/components/biz/DrawerDialog.vue';
import { CONDITION_ENUM_TWO_OPTIONS, CONDITION_ENUM_TYPE_OPTIONS } from '@/enums/processApproval';
const { mapper, options } = CONDITION_ENUM_TWO_OPTIONS;
const { mapper: conditionTypeMapper, options: conditionTypeOptions } = CONDITION_ENUM_TYPE_OPTIONS;

defineProps({
  readonly: {
    type: Boolean,
    default: () => false,
  },
});
const conditionOne = ref('1');
const type = ref('1');
const conditionTwo = ref('0');
// 条件枚举
const projectList = ref([{ id: 'APPROVALINFORMATIONFORSPECIALWORK', planName: '专项施工方案' }]);
// 条件分支配置
const conditionsConfig = ref({
  conditionNodes: [],
});
const conditionConfig = ref({});
const PriorityLevel = ref('');
const conditions = ref([]);
// const checkedList = ref([])
// const conditionRoleVisible = ref(false)

const store = useApprovalStore();
const { openModelType, conditionsConfig1 } = storeToRefs(store);
const { setOpenModelType, setConditionsConfig } = store;
// const tableId = computed(() => store.tableId)
const visible = computed({
  get: () => openModelType.value === '5',
  set: (val) => setOpenModelType(val),
});

watch(conditionsConfig1, (val) => {
  if (visible.value) {
    nextTick(() => {
      conditionsConfig.value = val;
      conditions.value = val.value.conditions;
      // 设置 PriorityLevel
      PriorityLevel.value = val?.priorityLevel ? Number(val?.priorityLevel) - 1 : '';
      conditionConfig.value = val.value?.conditionNodes?.[PriorityLevel.value] || {};
      conditionOne.value = conditionConfig.value.conditionOne || '';
      type.value = conditionConfig.value.type || '';
      conditionTwo.value = conditionConfig.value.conditionTwo || '';
    });
  }
});

// const addConditionGroup = () => {
//   if (conditionConfig.value.conditionList) {
//     conditionList.value.push({ conditionOne: '', type: 0, conditionTwo: 0 })
//     // for (var i = 0; i < conditionConfig.value.conditionList.length; i++) {
//     //   conditionList.value.push({ conditionOne: '', type: 0, conditionTwo: 0 })
//     // }
//   }
// };
// const getlist = () => {
//   let params = {
//     pageNum: 1,
//     pageSize: 999999
//   }
//   getlistPreparationPlanVo(params).then(res => {
//     if (res.rows) {
//       projectList.value = res.rows
//     }
//   })
// }
// const sureCondition = () => {
//   // var a = conditionsConfig.value.conditionNodes.splice(PriorityLevel.value - 1, 1)//截取旧下标
//   //   conditionsConfig.value.conditionNodes.splice(conditionConfig.value.priorityLevel - 1, 0, a[0])//填充新下标
//   //   conditionsConfig.value.conditionNodes.map((item, index) => {
//   //       item.priorityLevel = index + 1
//   //   });
//   //   for (var i = 0; i < conditionsConfig.value.conditionNodes.length; i++) {
//   //       conditionsConfig.value.conditionNodes[i].error = $func.conditionStr(conditionsConfig.value, i) == "请设置条件" && i != conditionsConfig.value.conditionNodes.length - 1
//   //   }
//   // conditionsConfig.value.conditionNodes[0].conditionList = conditionList.value
//   setConditionsConfig({
//     value: conditionsConfig.value,
//     flag: true,
//     id: conditionsConfig1.value.id
//   });
//   setOpenModelType(null);
// }
const sureCondition = () => {
  let newList = [];
  let nodeUserList = [];
  if (conditionConfig.value && conditionsConfig.value.value?.conditionNodes?.length) {
    conditionsConfig.value.value.conditionNodes.forEach((item, index) => (item.priorityLevel = index + 1));
    if (conditionOne.value && type.value && conditionTwo.value) {
      nodeUserList = [
        {
          conditionOneName: projectList.value.find((item) => item.id === conditionOne.value)?.planName,
          typeName: conditionTypeMapper[type.value],
          conditionTwoName: mapper[conditionTwo.value],
        },
      ];
    }
  }
  newList = conditionsConfig.value.value.conditionNodes.map((item) => {
    if (item.priorityLevel - 1 === PriorityLevel.value) {
      return {
        ...item,
        conditionOne: conditionOne.value,
        type: type.value,
        conditionTwo: conditionTwo.value,
        nodeUserList: nodeUserList,
      };
    } else {
      return { ...item };
    }
  });
  let config = { ...conditionsConfig.value.value, conditionNodes: newList };
  const newConfig = {
    ...config,
    conditionNodes: config.conditionNodes.map((item) => ({
      ...item,
      error:
        $func.conditionStr(config, item.priorityLevel - 1) === '请设置条件' ||
        $func.conditionStr(config, item.priorityLevel - 1) === '其他条件进入此流程',
    })),
  };
  setConditionsConfig({
    value: { ...newConfig },
    flag: true,
    id: conditionsConfig.value.id,
  });
  setOpenModelType(null);
};
</script>
<style lang="scss" scoped>
.condition_copyer {
  .priority_level {
    position: absolute;
    top: 11px;
    right: 30px;
    width: 100px;
    height: 32px;
    background: rgba(255, 255, 255, 1);
    border-radius: 4px;
    border: 1px solid rgba(217, 217, 217, 1);
    font-size: 12px;
  }

  .condition_content {
    p.tip {
      margin: 20px 0;
      width: 510px;
      text-indent: 17px;
      line-height: 45px;
      background: rgba(241, 249, 255, 1);
      border: 1px solid rgba(64, 163, 247, 1);
      color: #46a6fe;
      font-size: 14px;
    }

    .el-button {
      margin-bottom: 20px;
    }
  }
}
</style>
<style scoped>
:deep(.el-card__header) {
  margin-bottom: 0px !important;
}

.text_box {
  display: flex;
  align-items: center;
  color: #606266;
  margin-bottom: 3px;
  font-size: 14px;
  font-weight: bold;
  font-family: 'Helvetica Neue', 'Helvetica', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', Arial, sans-serif !important;
}
</style>
