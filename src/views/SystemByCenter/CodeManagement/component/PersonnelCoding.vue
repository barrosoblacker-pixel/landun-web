<template>
  <div class="coding-container">
    <!-- Row A -->
    <div class="coding-row">
      <div class="row-left">
        <div class="marker">A</div>
        <div class="description">代表项目部/施工队伍</div>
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
        <div class="description">代表部门/施工队伍</div>
      </div>
      <div class="row-right coding-groups row-right--compact">
        <div class="sub-row">
          <div class="sub-label">
            <span class="icon-text">部门</span>
            <el-icon class="blue-icon cursor-pointer" @click="goToConfig('userManage')"><Setting /></el-icon>
          </div>
          <div class="options">
            <template v-if="deptData.length">
              <AutoTooltip v-for="item in deptData" :key="item.id" :content="`${item.code} ${item.correlationName}`">
                <div class="code-item">{{ item.code }} {{ item.correlationName }}</div>
              </AutoTooltip>
            </template>
            <div class="empty-state compact-empty" v-else-if="!loading">
              <el-empty :image-size="40" description=" ">
                <template #description>
                  <div class="flex items-center gap-1 text-[13px]">
                    <span class="text-[#909399]">暂无数据点击</span>
                    <el-icon class="text-[#409eff] cursor-pointer" @click="goToConfig('userManage')"><Setting /></el-icon>
                    <span class="text-[#409eff] cursor-pointer" @click="goToConfig('userManage')">配置</span>
                  </div>
                </template>
              </el-empty>
            </div>
          </div>
        </div>
        <div class="sub-row">
          <div class="sub-label">
            <span class="icon-text">施工队伍</span>
            <el-icon class="blue-icon cursor-pointer" @click="goToConfig('bidSectionGroup')"><Setting /></el-icon>
          </div>
          <div class="options">
            <template v-if="bidData.length">
              <AutoTooltip v-for="item in bidData" :key="item.id" :content="`${item.code} ${item.correlationName}`">
                <div class="code-item">{{ item.code }} {{ item.correlationName }}</div>
              </AutoTooltip>
            </template>
            <div class="empty-state compact-empty" v-else-if="!loading">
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
      </div>
    </div>

    <!-- Row C -->
    <div class="coding-row">
      <div class="row-left">
        <div class="marker">C</div>
        <div class="description">代表职务/作业工种</div>
      </div>
      <div class="row-right coding-groups row-right--large">
        <div class="sub-row">
          <div class="sub-label">
            <span class="icon-text">职务</span>
            <el-icon class="blue-icon cursor-pointer" @click="goToConfig('userManage')"><Setting /></el-icon>
          </div>
          <div class="options">
            <template v-if="postData.length">
              <AutoTooltip v-for="item in postData" :key="item.id" :content="`${item.code} ${item.correlationName}`">
                <div class="code-item">{{ item.code }} {{ item.correlationName }}</div>
              </AutoTooltip>
            </template>
            <div class="empty-state" v-else-if="!loading">
              <el-empty :image-size="40" description=" ">
                <template #description>
                  <div class="flex items-center gap-1 text-[13px]">
                    <span class="text-[#909399]">暂无数据点击</span>
                    <el-icon class="text-[#409eff] cursor-pointer" @click="goToConfig('userManage')"><Setting /></el-icon>
                    <span class="text-[#409eff] cursor-pointer" @click="goToConfig('userManage')">配置</span>
                  </div>
                </template>
              </el-empty>
            </div>
          </div>
        </div>
        <div class="sub-row">
          <div class="sub-label">
            <span class="icon-text">作业工种</span>
            <el-icon class="blue-icon cursor-pointer" @click="goToConfig('typeManagement', { active: 'homeworkType' })"><Setting /></el-icon>
          </div>
          <div class="options">
            <template v-if="homeworkData.length">
              <AutoTooltip v-for="item in homeworkData" :key="item.id" :content="`${item.code} ${item.correlationName}`">
                <div class="code-item">{{ item.code }} {{ item.correlationName }}</div>
              </AutoTooltip>
            </template>
            <div class="empty-state" v-else-if="!loading">
              <el-empty :image-size="40" description=" ">
                <template #description>
                  <div class="flex items-center gap-1 text-[13px]">
                    <span class="text-[#909399]">暂无数据点击</span>
                    <el-icon class="text-[#409eff] cursor-pointer" @click="goToConfig('typeManagement', { active: 'homeworkType' })"
                      ><Setting
                    /></el-icon>
                    <span class="text-[#409eff] cursor-pointer" @click="goToConfig('typeManagement', { active: 'homeworkType' })">配置</span>
                  </div>
                </template>
              </el-empty>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Row D -->
    <div class="coding-row">
      <div class="row-left">
        <div class="marker">D</div>
        <div class="description">代表系统生成顺序编号</div>
      </div>
      <div class="row-right !flex flex-1">
        <template v-if="dData.length">
          <div class="code-item no-ellipsis" v-for="item in dData" :key="item.id">{{ item.correlationName }}（{{ item.code }}）</div>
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
    default: 'personnelCoding',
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
    case 'userManage':
      router.push({ name: 'BEFOREBEFOREUSERMANAGEMENT', query: { openDrawer: 1 } });
      break;
    case 'bidSectionGroup':
      router.push({ name: 'BIDSECTIONGROUP' });
      break;
    case 'typeManagement':
      router.push({ name: 'FRONTDESKTYPEMANAGEMENTPAGE', query: { active: params.active || 'homeworkType' } });
      break;
  }
};

// 数据处理
const aData = computed(() => props.codeData?.a?.a || []);
const deptData = computed(() => props.codeData?.b?.DEPARTMENT || []);
const bidData = computed(() => props.codeData?.b?.WORK_CREW || []);
const postData = computed(() => props.codeData?.c?.POSITION || []);
const homeworkData = computed(() => props.codeData?.c?.HOMEWORK_OCCUPATION || []);
const dData = computed(() => props.codeData?.d?.d || []);
</script>

<style lang="scss" scoped>
@use './codingCommon.scss' as *;
</style>
