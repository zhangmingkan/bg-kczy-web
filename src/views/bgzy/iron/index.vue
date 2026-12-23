<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="100px">
      <el-form-item label="矿权名称" prop="propertyName">
        <el-input
          v-model="queryParams.propertyName"
          placeholder="请输入矿权名称"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="核心矿种" prop="primaryCommodity">
        <el-input
          v-model="queryParams.primaryCommodity"
          placeholder="请输入核心矿种"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="国家" prop="country">
        <el-input
          v-model="queryParams.country"
          placeholder="请输入国家"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="矿产品类别" prop="commodityGroup">
        <el-input
          v-model="queryParams.commodityGroup"
          placeholder="请输入矿产品类别"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="矿权所有人" prop="listofOwners">
        <el-input
          v-model="queryParams.listofOwners"
          placeholder="请输入矿权所有人"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="特许权持有人" prop="listofRoyaltyHolders">
        <el-input
          v-model="queryParams.listofRoyaltyHolders"
          placeholder="请输入特许权持有人"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="开发状态" prop="developmentStage">
        <el-input
          v-model="queryParams.developmentStage"
          placeholder="请输入开发状态"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="运营状态" prop="activityStatus">
        <el-input
          v-model="queryParams.activityStatus"
          placeholder="请输入运营状态"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="坐标精度" prop="coordinateAccuracy">
        <el-input
          v-model="queryParams.coordinateAccuracy"
          placeholder="请输入坐标精度"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="Plus"
          @click="handleAdd"
          v-hasPermi="['bgzy:iron:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['bgzy:iron:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['bgzy:iron:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['bgzy:iron:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="ironList" border @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="矿权编号" align="center" prop="mineID" width="140" :show-overflow-tooltip="true" />
      <el-table-column label="矿权名称" align="center" prop="propertyName" :show-overflow-tooltip="true" />
      <el-table-column label="核心矿种" align="center" prop="primaryCommodity" width="120" :show-overflow-tooltip="true" />
      <el-table-column label="国家" align="center" prop="country" width="100" :show-overflow-tooltip="true" />
      <el-table-column label="矿产品类别" align="center" prop="commodityGroup" width="120" :show-overflow-tooltip="true" />
      <el-table-column label="矿权所有人" align="center" prop="listofOwners" :show-overflow-tooltip="true" />
      <el-table-column label="特许权持有人" align="center" prop="listofRoyaltyHolders" :show-overflow-tooltip="true" />
      <el-table-column label="开发状态" align="center" prop="developmentStage" width="110" :show-overflow-tooltip="true" />
      <el-table-column label="运营状态" align="center" prop="activityStatus" width="110" :show-overflow-tooltip="true" />
      <el-table-column label="纬度" align="center" prop="latitude" width="120" />
      <el-table-column label="经度" align="center" prop="longitude" width="120" />
      <el-table-column label="坐标精度" align="center" prop="coordinateAccuracy" width="100" />
      <el-table-column label="操作" align="center" width="160" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['bgzy:iron:edit']">修改</el-button>
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['bgzy:iron:remove']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination
      v-show="total > 0"
      :total="total"
      v-model:page="queryParams.pageNum"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />

    <!-- 添加或修改原始数据 - 铁矿石数据对话框 -->
    <el-dialog :title="title" v-model="open" width="600px" append-to-body>
      <el-form ref="ironRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="矿权编号" prop="mineID">
          <el-input v-model="form.mineID" placeholder="请输入矿权编号" :disabled="form.mineID != null" />
        </el-form-item>
        <el-form-item label="矿权名称" prop="propertyName">
          <el-input v-model="form.propertyName" placeholder="请输入矿权名称" />
        </el-form-item>
        <el-form-item label="核心矿种" prop="primaryCommodity">
          <el-input v-model="form.primaryCommodity" placeholder="请输入核心矿种" />
        </el-form-item>
        <el-form-item label="国家" prop="country">
          <el-input v-model="form.country" placeholder="请输入国家" />
        </el-form-item>
        <el-form-item label="矿产品类别" prop="commodityGroup">
          <el-input v-model="form.commodityGroup" placeholder="请输入矿产品类别" />
        </el-form-item>
        <el-form-item label="矿权所有人" prop="listofOwners">
          <el-input v-model="form.listofOwners" placeholder="请输入矿权所有人" />
        </el-form-item>
        <el-form-item label="特许权持有人" prop="listofRoyaltyHolders">
          <el-input v-model="form.listofRoyaltyHolders" placeholder="请输入特许权持有人" />
        </el-form-item>
        <el-form-item label="开发状态" prop="developmentStage">
          <el-input v-model="form.developmentStage" placeholder="请输入开发状态" />
        </el-form-item>
        <el-form-item label="运营状态" prop="activityStatus">
          <el-input v-model="form.activityStatus" placeholder="请输入运营状态" />
        </el-form-item>
        <el-form-item label="纬度" prop="latitude">
          <el-input-number
            v-model="form.latitude"
            :precision="6"
            :step="0.000001"
            controls-position="right"
            placeholder="请输入纬度"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="经度" prop="longitude">
          <el-input-number
            v-model="form.longitude"
            :precision="6"
            :step="0.000001"
            controls-position="right"
            placeholder="请输入经度"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="坐标精度" prop="coordinateAccuracy">
          <el-input v-model="form.coordinateAccuracy" placeholder="请输入坐标精度" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="cancel">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="Iron">
import { listIron, getIron, delIron, addIron, updateIron } from "@/api/bgzy/iron";

const { proxy } = getCurrentInstance();

const ironList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");
const isUpdate = ref(false);

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    propertyName: undefined,
    primaryCommodity: undefined,
    country: undefined,
    commodityGroup: undefined,
    listofOwners: undefined,
    listofRoyaltyHolders: undefined,
    developmentStage: undefined,
    activityStatus: undefined,
    coordinateAccuracy: undefined
  },
  rules: {
    mineID: [{ required: true, message: "矿权编号不能为空", trigger: "blur" }],
    propertyName: [{ required: true, message: "矿权名称不能为空", trigger: "blur" }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询原始数据 - 铁矿石数据列表 */
function getList() {
  loading.value = true;
  listIron(queryParams.value).then(response => {
    ironList.value = response.rows;
    total.value = response.total;
    loading.value = false;
  });
}

// 取消按钮
function cancel() {
  open.value = false;
  reset();
}

// 表单重置
function reset() {
  form.value = {
    mineID: null,
    propertyName: null,
    primaryCommodity: null,
    country: null,
    commodityGroup: null,
    listofOwners: null,
    listofRoyaltyHolders: null,
    developmentStage: null,
    activityStatus: null,
    latitude: null,
    longitude: null,
    coordinateAccuracy: null
  };
  proxy.resetForm("ironRef");
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
function resetQuery() {
  proxy.resetForm("queryRef");
  handleQuery();
}

// 多选框选中数据
function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.mineID);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
function handleAdd() {
  reset();
  isUpdate.value = false;
  open.value = true;
  title.value = "添加原始数据 - 铁矿石数据";
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset();
  const _mineID = row.mineID || ids.value[0];
  getIron(_mineID).then(response => {
    form.value = response.data;
    isUpdate.value = true;
    open.value = true;
    title.value = "修改原始数据 - 铁矿石数据";
  });
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["ironRef"].validate(valid => {
    if (valid) {
      if (isUpdate.value) {
        updateIron(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功");
          open.value = false;
          getList();
        });
      } else {
        addIron(form.value).then(response => {
          proxy.$modal.msgSuccess("新增成功");
          open.value = false;
          getList();
        });
      }
    }
  });
}

/** 删除按钮操作 */
function handleDelete(row) {
  const _mineIDs = row.mineID || ids.value;
  proxy.$modal.confirm('是否确认删除原始数据 - 铁矿石数据编号为"' + _mineIDs + '"的数据项？').then(function() {
    return delIron(_mineIDs);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess("删除成功");
  }).catch(() => {});
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('bgzy/iron/export', {
    ...queryParams.value
  }, `iron_${new Date().getTime()}.xlsx`)
}

getList();
</script>
