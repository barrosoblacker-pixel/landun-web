<script setup>
import { ref, onMounted, computed } from 'vue';
const chargePersonFlag = ref(false);
const displayTexts = ref([]);
const previewTexts = computed(() => displayTexts.value.slice(0, 2));
const hasMore = computed(() => displayTexts.value.length > 2);
const props = defineProps({
  title: {
    type: String,
    default: '',
  },
  note: {
    type: String,
    default: '',
  },
  isConfig: {
    type: Boolean,
    default: false,
  },
  chargePerson: {
    type: [Object, String],
    default: '',
  },
  switchValue: {
    type: Boolean,
    default: false,
  },
  flexOptions: {
    type: Boolean,
    default: false,
  },
  showEdit: {
    type: Boolean,
    default: true,
  },
  disabled: {
    type: Boolean,
    default: false,
  },
  disabledEdit: {
    type: Boolean,
    default: false,
  },
  disabledEditOrgId: {
    type: Boolean,
    default: false,
  },
  status: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['view', 'edit', 'update:switchValue']); // 添加更新事件

const handleSwitchChange = (val) => {
  emit('update:switchValue', val); // 通知父组件更新
};
onMounted(() => {
  chargePersonFlag.value = (() => {
    try {
      const str = props.chargePerson?.chargePerson?.trim();
      if (!str || str === '{}' || str === '[]') return false;

      const parsed = JSON.parse(str);
      if (Array.isArray(parsed)) return parsed.length > 0;
      if (typeof parsed === 'object' && parsed !== null) {
        return Object.entries(parsed).some(([_, value]) => {
          void _;
          return Array.isArray(value) ? value.length > 0 : true;
        });
      }
      return false;
    } catch {
      return false;
    }
  })();

  displayTexts.value = (() => {
    try {
      const str = props.chargePerson?.chargePerson?.trim();
      if (!str || str === '{}' || str === '[]') return [];

      const parsed = JSON.parse(str);
      if (!parsed || typeof parsed !== 'object') return [];

      return Object.values(parsed)
        .flat()
        .map((item) => item?.displayText)
        .filter(Boolean);
    } catch {
      return [];
    }
  })();
});
</script>
<template>
  <div class="plan-card p-2" :class="{ 'config-mode': isConfig }" v-if="status">
    <div class="card-content" :class="{ 'card-contentflex': flexOptions }">
      <div class="plan-content">
        <div class="plan-info">
          <el-tooltip placement="top" :content="title" effect="dark">
            <div class="plan-title mr-2">{{ title }}</div>
          </el-tooltip>
          <el-tag v-if="isConfig && !chargePersonFlag" type="danger" round>关联责任人</el-tag>
          <el-tag v-if="isConfig && chargePersonFlag" type="success" round>更改责任人</el-tag>
        </div>
        <el-switch v-if="isConfig" :model-value="switchValue" :disabled="disabled" @update:model-value="handleSwitchChange" />
      </div>
      <div class="plan-actions">
        <p class="plan-note">{{ note }}</p>
        <div>
          <button v-if="!isConfig" class="btn-view" @click="$emit('view')">查看</button>
          <button
            v-if="showEdit"
            class="btn-edit ml-4px"
            :disabled="disabledEdit || (isConfig && !switchValue) || disabledEditOrgId"
            @click="$emit('edit')">
            编辑
          </button>
        </div>
      </div>
      <el-tooltip v-if="displayTexts.length" :content="displayTexts.join('、')" placement="top">
        <div class="responsible-person-group">
          <el-tag v-for="(name, index) in previewTexts" :key="index" class="responsible-person m-2" size="small" round>
            {{ name }}
          </el-tag>

          <el-tag v-if="hasMore" class="responsible-person more" size="small" round> ... </el-tag>

          <!-- <el-icon class="delete-icon" @click.stop="handleRemoveChargePerson(index)">
            <i-ep-Close />
          </el-icon> -->
        </div>
      </el-tooltip>
    </div>
  </div>
</template>
<style scoped lang="scss">
.plan-card {
  min-height: 70px;
  background-color: white;
  border-radius: 10px;
  &.config-mode {
    background-color: #f7f7f7;
  }
  .card-content {
    display: flex;
    flex-direction: column;
    justify-content: flex-start;
    height: 100%;
    .plan-content {
      display: flex;
      justify-content: space-between;
      padding-bottom: 10px;
      align-items: center;
      .plan-info {
        display: flex;
        align-items: center;
        .plan-title {
          // 单行文本不换行 显示省略号
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          font-size: 14px;
          max-width: 150px; /* 限制标题最大宽度 */
        }
      }
    }
    .responsible-person {
      font-size: 12px;
      color: #666;
      background-color: #f0f0f0;
      padding: 2px 8px;
      line-height: 20px;
      border-radius: 20px;
    }
    .btn-edit {
      // 正常状态样式
      color: #409eff;
      background: transparent;
      border: none;
      cursor: pointer;

      // 禁用状态样式
      &[disabled] {
        color: #c0c4cc;
        cursor: not-allowed;
        opacity: 0.6;
      }

      &:not([disabled]):hover {
        color: #66b1ff;
      }
    }
  }
  .card-contentflex {
    padding: 8px 14px;
    display: flex;
    justify-content: space-between;
  }
  .plan-actions {
    font-size: 12px;
    display: flex;
    justify-content: space-between;
    button {
      color: #409eff;
    }
  }
  .plan-note {
    color: #999;
  }
}
</style>
