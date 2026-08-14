<template>
  <section class="project-edit-step">
    <header class="step-heading">
      <span class="step-heading__bar"></span>
      <div class="step-heading__copy">
        <h3>建设程序审批文件</h3>
        <p>选择项目已具备的审批文件，并填写审批信息</p>
      </div>
      <el-popover placement="bottom-end" trigger="click" :width="210">
        <template #reference>
          <el-button class="approval-select-btn" :icon="CirclePlus">选择审批项</el-button>
        </template>
        <el-checkbox v-for="item in checkboxes" :key="item.type" v-model="item.checked" class="approval-checkbox" @change="handleCheck(item)">
          {{ typeLabelMap[item.type] }}
        </el-checkbox>
      </el-popover>
    </header>

    <div v-if="sortedRecords.length" class="approval-list">
      <article v-for="record in sortedRecords" :key="record.type" class="approval-record">
        <div class="approval-record__title">
          <span>{{ record.sort }}</span>
          <strong>{{ typeLabelMap[record.type] }}</strong>
        </div>
        <el-row :gutter="16">
          <el-col :xs="24" :md="8">
            <el-form-item label="审批单位">
              <el-input v-model="record.auditOrg" maxlength="50" placeholder="请输入审批单位" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item label="批准文号">
              <el-input v-model="record.approvalNum" maxlength="50" placeholder="请输入批准文号" />
            </el-form-item>
          </el-col>
          <el-col :xs="24" :md="8">
            <el-form-item label="批准日期">
              <el-date-picker
                v-model="record.approvalTime"
                type="date"
                format="YYYY-MM-DD"
                value-format="x"
                placeholder="请选择批准日期"
                style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
      </article>
    </div>
    <el-empty v-else :image-size="92" description="暂未选择审批文件" />
  </section>
</template>

<script setup>
import { computed } from 'vue';
import { CirclePlus } from '@element-plus/icons-vue';

const props = defineProps({
  typeLabelMap: { type: Object, required: true },
  defaultRecords: { type: Array, required: true },
});

const form = defineModel('form', { type: Object, required: true });
const checkboxes = defineModel('checkboxes', { type: Array, required: true });

const sortedRecords = computed(() => [...(form.value.records || [])].sort((a, b) => a.sort - b.sort));

// 审批项取消后仍由默认记录保留 isShow 状态，提交时与原接口结构保持一致。
function handleCheck(item) {
  if (item.checked) {
    const exists = form.value.records.some((record) => record.type === item.type);
    const source = props.defaultRecords.find((record) => record.type === item.type);
    if (!exists && source) form.value.records.push({ ...source, isShow: true });
    return;
  }
  form.value.records = form.value.records.filter((record) => record.type !== item.type);
}
</script>

<style scoped>
.project-edit-step {
  min-height: 420px;
}

.step-heading {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  margin-bottom: 20px;
  padding-bottom: 14px;
  border-bottom: 1px solid #edf1f7;
}

.step-heading__bar {
  width: 3px;
  height: 18px;
  margin-top: 2px;
  border-radius: 3px;
  background: #2f80ff;
}

.step-heading__copy {
  flex: 1;
}

.step-heading h3,
.step-heading p {
  margin: 0;
}

.step-heading h3 {
  color: #1f2937;
  font-size: 16px;
}

.step-heading p {
  margin-top: 4px;
  color: #9ca3af;
  font-size: 12px;
}

.approval-select-btn {
  border-color: #cfe1ff;
  color: #2f80ff;
}

.approval-checkbox {
  display: flex;
  margin: 8px 0;
}

.approval-list {
  display: grid;
  gap: 12px;
}

.approval-record {
  padding: 16px 18px 0;
  border: 1px solid #e7edf5;
  border-radius: 8px;
  background: #fafcff;
}

.approval-record__title {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 12px;
  color: #374151;
  font-size: 14px;
}

.approval-record__title span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  background: #e8f2ff;
  color: #2f80ff;
  font-size: 12px;
}
</style>
