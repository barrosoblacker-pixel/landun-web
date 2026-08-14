div
<template>
  <el-dialog title="选择人员" v-model="visibleDialog" :width="950" append-to-body class="promoter_person">
    <el-row :gutter="20">
      <el-col :span="17">
        <el-tabs v-model="activeName" class="demo-tabs" @tab-click="handleClick">
          <el-tab-pane label="本单位人员" name="first"></el-tab-pane>
          <el-tab-pane label="监理单位人员" name="second"></el-tab-pane>
          <el-tab-pane label="建设单位人员" name="third"></el-tab-pane>
          <!-- <el-tab-pane label="企业监管人员" name="fourth"></el-tab-pane>
            <el-tab-pane label="项目监管人员" name="fifth"></el-tab-pane> -->
        </el-tabs>
        <el-form>
          <el-row :gutter="40">
            <el-col :span="12">
              <el-form-item label="关键字:">
                <el-input clearable @input="handleChange" v-model="queryParams.keywords" placeholder="姓名/部门/岗位/单位名称"></el-input>
              </el-form-item>
            </el-col>
            <el-col :span="24">
              <el-table ref="multipleTableRef" :data="peopleData" @selection-change="handleSelectionChange">
                <el-table-column type="selection" width="55" align="center" />
                <el-table-column prop="nickName" label="单位名称" align="center"></el-table-column>
                <el-table-column prop="nickName" label="姓名" align="center"></el-table-column>
                <el-table-column prop="departmentName" label="部门" align="center"></el-table-column>
                <el-table-column prop="postName" label="岗位" align="center"></el-table-column>、
              </el-table>
              <div class="demo-pagination-block">
                <pagination
                  v-show="peopleTotal > 0"
                  :total="peopleTotal"
                  v-model:page="queryParams.pageNum"
                  v-model:limit="queryParams.pageSize"
                  @pagination="attendeesClick" />
              </div>
            </el-col>
          </el-row>
        </el-form>
      </el-col>
      <el-col :span="7">
        <div style="margin-bottom: 10px">
          已选择 <span style="color: #1890ff">{{ dynamicTags.length }}</span> 人：
        </div>
        <div>
          <el-tag
            style="margin-right: 5px; margin-bottom: 5px"
            round
            v-for="(tag, i) in dynamicTags"
            :key="tag"
            closable
            :disable-transitions="false"
            @close="handleClose(i, tag)">
            {{ tag.nickName }}
          </el-tag>
        </div>
      </el-col>
    </el-row>
    <template #footer>
      <el-button @click="$emit('update:visible', false)">取 消</el-button>
      <el-button type="primary" @click="saveDialog">确 定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, watch, ref } from 'vue';
import { getUsernameList, getProjectGeneral } from '@/api/system/approvalManagement';
import { getDepartmentList, searchVal } from './common';
import { useMyStore } from '@/store/modules/projectsBids';
const bidStore = useMyStore();
let props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  data: {
    type: Array,
    default: () => [],
  },
  isDepartment: {
    type: Boolean,
    default: false,
  },
});
let emits = defineEmits(['update:visible', 'change']);
const multipleTableRef = ref('');
const peopleData = ref([]);
const peopleTotal = ref(0);
const activeName = ref('first');
const queryParams = ref({
  pageNum: 1,
  pageSize: 10,
  keywords: '',
});
const dynamicTags = ref([]);

// const handleClose = (tag) => {
//   dynamicTags.value.splice(dynamicTags.value.indexOf(tag), 1)
// }
const handleSelectionChange = (val) => {
  // 检查 selection 中是否有重复的数据
  const newSelection = val.filter((item) => {
    return !dynamicTags.value.some((selectedItem) => selectedItem.userId === item.userId);
  });
  // 更新 selectedUserList
  dynamicTags.value = [...dynamicTags.value, ...newSelection];
};
const handleClose = (i, tag) => {
  dynamicTags.value.splice(i, 1);
  multipleTableRef.value.toggleRowSelection(tag, false);
};
onMounted(() => {
  activeName.value = 'first';
  let params = {
    pageNum: queryParams.value.pageNum,
    pageSize: queryParams.value.pageSize,
    keywords: queryParams.value.keywords,
  };
  getUsernameList(1, bidStore.deptId, params).then((res) => {
    peopleData.value = res.rows || [];
    peopleTotal.value = res.total || 0;
  });
});
let visibleDialog = computed({
  get() {
    return props.visible;
  },
  set() {
    closeDialog();
  },
});
let checkedDepartmentList = ref([]);
let checkedEmployessList = ref([]);

const handleClick = (tab) => {
  if (tab.props.name == 'first') {
    let params = {
      pageNum: queryParams.value.pageNum,
      pageSize: queryParams.value.pageSize,
      keywords: queryParams.value.keywords,
    };
    getUsernameList(1, bidStore.deptId, params).then((res) => {
      peopleData.value = res.rows || [];
      peopleTotal.value = res.total || 0;
    });
  } else if (tab.props.name == 'second') {
    let params = {
      pageNum: queryParams.value.pageNum,
      pageSize: queryParams.value.pageSize,
      keywords: queryParams.value.keywords,
    };
    // getProjectGeneral(2, bidStore.deptId,params).then(res => {
    //   peopleData.value = res.rows || []
    //   peopleTotal.value = res.total || 0
    // })
    getUsernameList(1, bidStore.deptId, params).then((res) => {
      peopleData.value = res.rows || [];
      peopleTotal.value = res.total || 0;
    });
  } else if (tab.props.name == 'third') {
    let params = {
      pageNum: queryParams.value.pageNum,
      pageSize: queryParams.value.pageSize,
      keywords: queryParams.value.keywords,
    };
    getProjectGeneral(3, bidStore.deptId, params).then((res) => {
      peopleData.value = res.rows || [];
      peopleTotal.value = res.total || 0;
    });
  }
};
watch(
  () => props.visible,
  (val) => {
    if (val) {
      getDepartmentList();
      searchVal.value = '';
      checkedEmployessList.value = props.data
        .filter((item) => item.type === 1)
        .map(({ name, targetId }) => ({
          employeeName: name,
          id: targetId,
        }));
      checkedDepartmentList.value = props.data
        .filter((item) => item.type === 3)
        .map(({ name, targetId }) => ({
          departmentName: name,
          id: targetId,
        }));
    }
  }
);

const closeDialog = () => {
  emits('update:visible', false);
};
let saveDialog = () => {
  // let checkedList = [
  //   ...checkedDepartmentList.value,
  //   ...checkedEmployessList.value
  // ].map(item=>({
  //   type: item.employeeName ? 1: 3,
  //   targetId: item.id,
  //   name: item.employeeName || item.departmentName
  // }))
  emits('change', dynamicTags.value);
};
</script>
