<template>
  <div class="coding-container">
    <!-- Row A -->
    <div class="coding-row">
      <div class="row-left">
        <div class="marker">A</div>
        <div class="description">代表自有设备或租赁设备</div>
      </div>
      <div class="row-right">
        <template v-if="aData.length">
          <AutoTooltip v-for="item in aData" :key="item.id" :content="`${item.code} ${item.correlationName}`">
            <div class="code-item">{{ item.code }} {{ item.correlationName }}</div>
          </AutoTooltip>
        </template>
        <div class="empty-state" v-else-if="!loading">
          <el-empty :image-size="40">
            <template #description>
              <div class="text-[13px] text-[#909399]">暂无配置</div>
            </template>
          </el-empty>
        </div>
      </div>
    </div>

    <!-- Row B -->
    <div class="coding-row">
      <div class="row-left">
        <div class="marker">B</div>
        <div class="description">代表设备类型</div>
        <div class="badge-group">
          <el-icon class="config-icon" @click="goToConfig('typeManagement', { active: 'equipmentType' })"><Setting /></el-icon>
        </div>
      </div>
      <div class="row-right">
        <template v-if="equipmentTypeData.length">
          <AutoTooltip v-for="item in equipmentTypeData" :key="item.id" :content="`${item.code} ${item.correlationName}`">
            <div class="code-item">{{ item.code }} {{ item.correlationName }}</div>
          </AutoTooltip>
        </template>
        <div class="empty-state" v-else-if="!loading">
          <el-empty :image-size="40" description=" ">
            <template #description>
              <div class="flex items-center gap-1 text-[13px]">
                <span class="text-[#909399]">暂无数据点击</span>
                <el-icon class="text-[#409eff] cursor-pointer" @click="goToConfig('typeManagement', { active: 'equipmentType' })"
                  ><Setting
                /></el-icon>
                <span class="text-[#409eff] cursor-pointer" @click="goToConfig('typeManagement', { active: 'equipmentType' })">配置</span>
              </div>
            </template>
          </el-empty>
        </div>
      </div>
    </div>

    <!-- Row C -->
    <div class="coding-row">
      <div class="row-left">
        <div class="marker">C</div>
        <div class="description">代表施工队伍</div>
        <div class="badge-group">
          <el-icon class="config-icon" @click="goToConfig('bidSectionGroup')"><Setting /></el-icon>
        </div>
      </div>
      <div class="row-right">
        <template v-if="bidData.length">
          <AutoTooltip v-for="item in bidData" :key="item.id" :content="`${item.code} ${item.correlationName}`">
            <div class="code-item">{{ item.code }} {{ item.correlationName }}</div>
          </AutoTooltip>
        </template>
        <div class="empty-state" v-else-if="!loading">
          <el-empty :image-size="40" description=" ">
            <template #description>
              <div class="flex items-center gap-1 text-[13px]">
                <span class="text-[#909399]">暂无数据点击</span>
                <el-icon class="text-[#409eff] cursor-pointer" @click="goToConfig('bidSectionGroup')"><Setting /></el-icon>
                <span class="text-[#409eff] cursor-pointer" @click="goToConfig('bidSectionGroup')">配置</span>
              </div>
            </template>
          </el-empty>
        </div>
      </div>
    </div>

    <!-- Row D -->
    <div class="coding-row">
      <div class="row-left">
        <div class="marker">D</div>
        <div class="description">代表设备具体名称</div>
        <div class="badge-group">
          <el-icon class="config-icon" @click="goToConfig('typeManagement', { active: 'equipmentType' })"><Setting /></el-icon>
        </div>
      </div>
      <div class="row-right">
        <template v-if="equipmentNameData.length">
          <AutoTooltip v-for="item in equipmentNameData" :key="item.id" :content="`${item.code} ${item.correlationName}`">
            <div class="code-item">{{ item.code }} {{ item.correlationName }}</div>
          </AutoTooltip>
        </template>
        <div class="empty-state" v-else-if="!loading">
          <el-empty :image-size="40" description=" ">
            <template #description>
              <div class="flex items-center gap-1 text-[13px]">
                <span class="text-[#909399]">暂无数据点击</span>
                <el-icon class="text-[#409eff] cursor-pointer" @click="goToConfig('typeManagement', { active: 'equipmentType' })"
                  ><Setting
                /></el-icon>
                <span class="text-[#409eff] cursor-pointer" @click="goToConfig('typeManagement', { active: 'equipmentType' })">配置</span>
              </div>
            </template>
          </el-empty>
        </div>
      </div>
    </div>

    <!-- Row E -->
    <div class="coding-row">
      <div class="row-left">
        <div class="marker">E</div>
        <div class="description">代表系统生成顺序编号</div>
      </div>
      <div class="row-right !flex">
        <template v-if="eData.length">
          <AutoTooltip v-for="item in eData" :key="item.id" :content="`${item.correlationName}（${item.code}）`">
            <div class="code-item no-ellipsis">{{ item.correlationName }}（{{ item.code }}）</div>
          </AutoTooltip>
        </template>
        <div class="empty-state" v-else-if="!loading">
          <el-empty :image-size="40">
            <template #description>
              <div class="text-[13px] text-[#909399]">暂无配置</div>
            </template>
          </el-empty>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Setting } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import { computed } from 'vue';
import AutoTooltip from './AutoTooltip.vue';

const props = defineProps({
  activeName: {
    type: String,
    default: 'equipmentCoding',
  },
  loading: {
    type: Boolean,
    default: false,
  },
  codeData: {
    type: Object,
    default: () => ({}),
  },
});

const router = useRouter();

// 跳转配置页面
const goToConfig = (target, params = {}) => {
  switch (target) {
    case 'bidSectionGroup':
      router.push({ name: 'BIDSECTIONGROUP' });
      break;
    case 'typeManagement':
      router.push({ name: 'FRONTDESKTYPEMANAGEMENTPAGE', query: { active: params.active || 'equipmentType' } });
      break;
  }
};

// 数据处理
const aData = computed(() => props.codeData?.a?.a || []);
const equipmentTypeData = computed(() => props.codeData?.b?.DEVICE_TYPE || []);
const bidData = computed(() => props.codeData?.c?.WORK_CREW || []);
const equipmentNameData = computed(() => props.codeData?.d?.EQUIPMENT_NAME || []);
const eData = computed(() => props.codeData?.e?.e || []);
</script>

<style lang="scss" scoped>
@use './codingCommon.scss' as *;
</style>
