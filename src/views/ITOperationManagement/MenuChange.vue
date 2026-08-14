<script setup lang="ts">
import {
  addMenuTreeData,
  getMenuTreeData,
  getMenuTreeDetail,
  updateMenuTreeData,
  type MenuManagementDto,
  type MenuTreeVO,
} from '@/data/ITOperationManagement/menuManagement';
import { ElMessage, type ElForm } from 'element-plus';
import { computed, nextTick, ref } from 'vue';
import DefaultDialog from '@/components/biz/DefaultDialog.vue';
import IconSelect from '@/components/base/IconSelect/IconSelect.vue';
import { useLoading } from '@/composables/useLoading';
import { QuestionFilled } from '@element-plus/icons-vue';
import { accountMenuTypeOptions } from '@/enums/auth';
import { useSetupRoutesAndPermission } from '@/composables/useSetupRoutesAndPermission';
const { loading, wrapLoading } = useLoading();

const emit = defineEmits<{
  (event: 'init'): void;
}>();

interface MenuOptionsType {
  menuId: number;
  menuName: string;
  children: MenuOptionsType[] | undefined;
}

const initFormData = {
  menuType: 'APP',
  orderNum: 1,
  visible: true,
  status: true,
  icon: '#',
};
// 添加子集---菜单树选项
const SelectNode = ref<MenuTreeVO[]>([]);
// 新增修改菜单类型
const actionType = ref('');
// 新增修改菜单对应父级菜单id
const changeParentRow = ref<MenuTreeVO>({});
// dialog开关
const dialogVisible = ref(false);
// 表单数据
const form = ref<MenuManagementDto>({ ...initFormData });
// 表单ref引用
const menuFormRef = ref<InstanceType<typeof ElForm>>();
// 菜单树选项
const menuOptions = ref<MenuOptionsType[]>([]);
// 菜单类型枚举
// const menuTypeOptions = ref<OptionsTypes[]>([]);
// 状态枚举
const getStatusOptions = (y: string, n: string) => {
  return [
    { value: true, label: y },
    { value: false, label: n },
  ];
};

const { mapper: menuTypeMapper, options } = accountMenuTypeOptions;
const text = computed(() => menuTypeMapper[form.value?.menuType ?? ''] ?? '');
// 菜单类型枚举
// const updateMenuTypeOptions = (type: string) => {
//   switch (type) {
//     case 'APP':
//       menuTypeOptions.value = options.filter((item) => item.value !== 'APP');
//       break;
//     case 'DIR':
//       menuTypeOptions.value = options.filter((item) => item.value !== 'APP' && item.value !== 'DIR');
//       break;
//     case 'MENU':
//       menuTypeOptions.value = options.filter((item) => item.value === 'BTN');
//       break;
//     default:
//       // menuTypeOptions.value = options;
//       menuTypeOptions.value = options.filter((item) => item.value === 'APP');
//   }
// };

// 表单校验规则
const rules = ref({
  menuName: [{ required: true, message: '菜单名称不能为空', trigger: 'blur' }],
  menuCode: [{ required: true, message: '菜单编号不能为空', trigger: 'blur' }],
  orderNum: [{ required: true, message: '菜单顺序不能为空', trigger: 'blur' }],
  path: [{ required: true, message: '路由地址不能为空', trigger: 'blur' }],
  perms: [{ required: true, message: '权限字符不能为空', trigger: 'blur' }],
});

const cancel = () => {
  reset();
};

// 获取详情信息
const getDetailInfo = async (id: string) => {
  await getMenuTreeDetail(id).then((res) => {
    Object.assign(form.value, res?.data ?? {});
  });
};

/** 表单重置 */
const reset = () => {
  form.value = { ...initFormData };
  SelectNode.value = [];
  changeParentRow.value = {};
  menuFormRef.value?.resetFields();
  dialogVisible.value = false;
  actionType.value = '';
  menuOptions.value = [];
  // menuTypeOptions.value = [];
};

/** 提交按钮 */
const submitForm = () => {
  wrapLoading(async () => {
    await menuFormRef.value?.validate();
    const params = { ...form.value, menuCode: form.value?.menuCode?.trim().toLocaleUpperCase() };
    if (actionType.value === 'add' || actionType.value === 'add-children' || actionType.value === 'addNode') {
      await addMenuTreeData(params).then(() => {
        ElMessage.success('操作成功');
        cancel();
        emit('init');
      });
    } else if (actionType.value === 'edit') {
      await updateMenuTreeData(params).then(() => {
        ElMessage.success('操作成功');
        cancel();
        emit('init');
      });
    }
    await useSetupRoutesAndPermission();
  });
};

const handleOpen = async (type: string, row?: MenuTreeVO, parentType?: string) => {
  nextTick(async () => {
    wrapLoading(async () => {
      dialogVisible.value = true;
      actionType.value = type;
      changeParentRow.value = row ?? {};
      // updateMenuTypeOptions(parentType ?? '');
      switch (type) {
        case 'add':
          form.value = { ...initFormData };
          break;
        case 'edit':
          await getDetailInfo(row?.id ?? '');
          break;
        case 'add-children':
          form.value = { ...initFormData, parentId: row?.id ?? undefined };
          break;
        default:
          break;
      }
      if (type !== 'edit') form.value.menuType = options[0]?.value;
      if (parentType) {
        await getMenuTreeData({ menuType: parentType }).then((res) => {
          SelectNode.value = res?.data ?? [];
        });
      }
    });
  });
};

// 暴露方法，用于打开对话框
defineExpose<{ open: (type: string, row?: MenuTreeVO, parentType?: string) => void }>({
  open: handleOpen,
});
</script>
<template>
  <DefaultDialog
    :title="`${actionType === 'edit' ? '修改' : '添加'}${text ?? ''}`"
    v-model="dialogVisible"
    destroy-on-close
    append-to-bod
    width="750px"
    :before-close="cancel">
    <div v-loading="loading">
      <el-form ref="menuFormRef" :model="form" :rules="rules" label-width="100px">
        <el-row>
          <el-col :span="24" v-if="actionType !== 'addNode' && changeParentRow.menuType !== 'APP'">
            <el-form-item label="上级菜单">
              <el-tree-select
                v-model="form.parentId"
                :data="SelectNode"
                :props="{ value: 'id', label: 'menuName', children: 'children' }"
                value-key="menuId"
                placeholder="选择上级菜单"
                check-strictly />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="菜单类型" prop="menuType">
              <el-radio-group v-model="form.menuType">
                <el-radio v-for="item in options" :key="item?.value" :label="item?.label" :value="item?.value" />
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="24" v-if="form.menuType !== 'BTN'">
            <el-form-item :label="`${text ?? ''}图标`" prop="icon">
              <!-- 图标选择器 -->
              <IconSelect v-model="form.icon" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="`${text ?? ''}名称`" prop="menuName">
              <el-input maxlength="50" v-model="form.menuName" placeholder="请输入菜单名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item :label="`${text ?? ''}编号`" prop="menuCode">
              <el-input v-model="form.menuCode" placeholder="请输入菜单编号" maxlength="50" :disabled="actionType === 'edit'" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="显示排序" prop="orderNum">
              <el-input-number v-model="form.orderNum" controls-position="right" :min="0" />
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.menuType !== 'BTN'">
            <el-form-item>
              <template #label>
                <span>
                  <el-tooltip content="选择是外链则路由地址需要以`http(s)://`开头" placement="top">
                    <el-icon>
                      <QuestionFilled />
                    </el-icon>
                  </el-tooltip>
                  是否外链
                </span>
              </template>
              <el-radio-group v-model="form.isFrame">
                <el-radio v-for="dict in getStatusOptions('是', '否')" :key="dict?.label" :label="dict?.label" :value="dict?.value" />
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.menuType !== 'BTN'">
            <el-form-item prop="path" label="路由地址">
              <el-input v-model="form.path" placeholder="请输入路由地址" maxlength="50" />
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.menuType === 'MENU'">
            <el-form-item prop="component">
              <template #label>
                <span>
                  <el-tooltip content="访问的组件路径，如：`system/user/index`，默认在`views`目录下" placement="top">
                    <el-icon>
                      <QuestionFilled />
                    </el-icon>
                  </el-tooltip>
                  组件路径
                </span>
              </template>
              <el-input v-model="form.component" placeholder="请输入组件路径" maxlength="50" />
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.menuType !== 'APP'">
            <el-form-item prop="perms">
              <el-input v-model="form.perms" placeholder="请输入权限标识" maxlength="100" />
              <template #label>
                <span>
                  <el-tooltip content="控制器中定义的权限字符，如：@SaCheckPermission('system:user:list')" placement="top">
                    <el-icon>
                      <QuestionFilled />
                    </el-icon>
                  </el-tooltip>
                  权限字符
                </span>
              </template>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.menuType === 'MENU'">
            <el-form-item>
              <el-input v-model="form.queryParam" placeholder="请输入路由参数" maxlength="50" />
              <template #label>
                <span>
                  <el-tooltip content='访问路由的默认传递参数，如：`{"id": 1, "name": "ry"}`' placement="top">
                    <el-icon>
                      <QuestionFilled />
                    </el-icon>
                  </el-tooltip>
                  路由参数
                </span>
              </template>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.menuType === 'MENU'">
            <el-form-item>
              <template #label>
                <span>
                  <el-tooltip content="选择是则会被`keep-alive`缓存，需要匹配组件的`name`和地址保持一致" placement="top">
                    <el-icon>
                      <QuestionFilled />
                    </el-icon>
                  </el-tooltip>
                  是否缓存
                </span>
              </template>
              <el-radio-group v-model="form.isCache">
                <el-radio v-for="dict in getStatusOptions('缓存', '不缓存')" :key="dict?.label" :label="dict?.label" :value="dict?.value" />
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12" v-if="form.menuType !== 'BTN'">
            <el-form-item>
              <template #label>
                <span>
                  <el-tooltip content="选择隐藏则路由将不会出现在侧边栏，但仍然可以访问" placement="top">
                    <el-icon>
                      <QuestionFilled />
                    </el-icon>
                  </el-tooltip>
                  显示状态
                </span>
              </template>
              <el-radio-group v-model="form.visible">
                <el-radio v-for="dict in getStatusOptions('显示', '隐藏')" :key="dict?.label" :label="dict?.label" :value="dict?.value" />
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item>
              <template #label>
                <span>
                  <el-tooltip content="选择停用则路由将不会出现在侧边栏，也不能被访问" placement="top">
                    <el-icon>
                      <QuestionFilled />
                    </el-icon>
                  </el-tooltip>
                  菜单状态
                </span>
              </template>
              <el-radio-group v-model="form.status">
                <el-radio v-for="dict in getStatusOptions('正常', '停用')" :key="dict?.label" :label="dict?.label" :value="dict?.value" />
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button :disabled="loading" type="primary" @click="submitForm">确 定</el-button>
        <el-button :disabled="loading" @click="cancel">取 消</el-button>
      </div>
    </template>
  </DefaultDialog>
</template>
