<template>
  <div class="add-node-btn-box">
    <div class="add-node-btn">
      <el-popover placement="right-start" v-model="visible" width="auto">
        <div class="add-node-popover-body">
          <a class="add-node-popover-item approver" @click="addType(2)">
            <div class="item-wrapper">
              <el-icon :size="40" color="#FF9753" class="iconFont"><CcTo /></el-icon>
            </div>
            <p>审批人</p>
          </a>
          <a class="add-node-popover-item notifier" @click="addType(4)">
            <div class="item-wrapper">
              <el-icon :size="40" color="#79BBFF" class="iconFont"><ProcessUser /></el-icon>
            </div>
            <p>抄送人</p>
          </a>
          <a class="add-node-popover-item condition" @click="addType(5)">
            <div class="item-wrapper">
              <el-icon :size="40" color="#25C3A9" class="iconFont"><BranchIcon /></el-icon>
            </div>
            <p>条件分支</p>
          </a>
        </div>
        <template #reference>
          <el-button class="btn" type="primary" v-if="!readonly">
            <el-icon :size="20" class="text-[#fff]"><Plus /></el-icon>
          </el-button>
          <span v-else></span>
        </template>
      </el-popover>
    </div>
  </div>
</template>
<script setup>
import ProcessUser from '@/assets/images/processPeople.svg?component';
import CcTo from '@/assets/images/CcToIcon.svg?component';
import BranchIcon from '@/assets/images/processBranchIcon.svg?component';
import { Plus } from '@element-plus/icons-vue';
import { ref } from 'vue';
let props = defineProps({
  childNodeP: {
    type: Object,
    default: () => undefined,
  },
  nodeConfig: {
    type: Object,
    default: () => ({}),
  },
  readonly: { type: Boolean, default: () => false },
});
let emits = defineEmits(['update:childNodeP']);
let visible = ref(false);
const addType = (type) => {
  visible.value = false;
  if (type != 5) {
    let data;
    if (type == 2) {
      data = {
        name: '审批人',
        error: true,
        processName: '2',
        eventId: '',
        children: props.childNodeP,
        nodeUserList: [],
      };
    } else if (type == 4) {
      data = {
        name: '抄送人',
        processName: '4',
        error: true,
        children: props.childNodeP,
        nodeUserList: [],
      };
    }
    emits('update:childNodeP', data);
  } else {
    emits('update:childNodeP', {
      name: '路由',
      processName: '5',
      conditionNodes: [
        {
          name: '条件1',
          error: true,
          processName: '3',
          priorityLevel: 1,
          conditionList: [],
          nodeUserList: [],
          children: props.childNodeP,
        },
        {
          name: '条件2',
          error: true,
          processName: '3',
          priorityLevel: 2,
          conditionList: [],
          nodeUserList: [],
          children: null,
        },
      ],
    });
  }
};
</script>
<style scoped lang="scss">
.add-node-btn-box {
  width: 240px;
  display: -webkit-inline-box;
  display: -ms-inline-flexbox;
  display: inline-flex;
  -ms-flex-negative: 0;
  flex-shrink: 0;
  -webkit-box-flex: 1;
  -ms-flex-positive: 1;
  position: relative;

  &:before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: -1;
    margin: auto;
    width: 2px;
    height: 100%;
    background-color: #cacaca;
  }

  .add-node-btn {
    user-select: none;
    width: 240px;
    padding: 20px 0 32px;
    display: flex;
    -webkit-box-pack: center;
    justify-content: center;
    flex-shrink: 0;
    -webkit-box-flex: 1;
    flex-grow: 1;

    .btn {
      outline: none;
      box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.1);
      width: 30px;
      height: 30px;
      background: #3296fa;
      border-radius: 50%;
      position: relative;
      border: none;
      line-height: 30px;
      -webkit-transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
      transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);

      &:hover {
        transform: scale(1.3);
        box-shadow: 0 13px 27px 0 rgba(0, 0, 0, 0.1);
      }

      &:active {
        transform: none;
        background: #1e83e9;
        box-shadow: 0 2px 4px 0 rgba(0, 0, 0, 0.1);
      }
    }
  }
}
</style>
<style lang="scss" scoped>
.add-node-popover-body {
  display: flex;

  .add-node-popover-item {
    margin-right: 10px;
    cursor: pointer;
    text-align: center;
    flex: 1;
    color: #191f25 !important;

    .item-wrapper {
      user-select: none;
      display: inline-block;
      width: 80px;
      height: 80px;
      margin-bottom: 5px;
      background: #fff;
      border: 1px solid #e2e2e2;
      border-radius: 50%;
      transition: all 0.3s cubic-bezier(0.645, 0.045, 0.355, 1);
      display: flex;
      align-items: center;
      justify-content: center;

      .iconFont {
        font-size: 35px;
        line-height: 80px;
      }
    }

    &.approver {
      .item-wrapper {
        color: #ff943e;
      }
    }

    &.notifier {
      .item-wrapper {
        color: #3296fa;
      }
    }

    &.condition {
      .item-wrapper {
        color: #15bc83;
      }
    }

    &:hover {
      .item-wrapper {
        background: #3296fa;
        box-shadow: 0 10px 20px 0 rgba(50, 150, 250, 0.4);
      }

      .iconFont {
        color: #fff;
      }
    }

    &:active {
      .item-wrapper {
        box-shadow: none;
        background: #eaeaea;
      }

      .iconFont {
        color: inherit;
      }
    }
  }
}
</style>
