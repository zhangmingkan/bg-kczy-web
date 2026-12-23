<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="100px">
      <el-form-item label="矿权" prop="property">
        <el-input
          v-model="queryParams.property"
          placeholder="请输入矿权"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="所有权人" prop="owner">
        <el-input
          v-model="queryParams.owner"
          placeholder="请输入所有权人"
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
          v-hasPermi="['bgzy:reserves:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['bgzy:reserves:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['bgzy:reserves:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['bgzy:reserves:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="reservesList" border @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="矿权编号" align="center" prop="propertyID" width="140" :show-overflow-tooltip="true" />
      <el-table-column label="矿权" align="center" prop="property" :show-overflow-tooltip="true" />
      <el-table-column label="所有权人" align="center" prop="owner" :show-overflow-tooltip="true" />
      <el-table-column label="国家" align="center" prop="country" width="100" :show-overflow-tooltip="true" />
      <el-table-column label="风险评分" align="center" prop="riskScore" width="100" />
      <el-table-column label="开发阶段" align="center" prop="developmentStage" width="110" :show-overflow-tooltip="true" />
      <el-table-column label="运营状态" align="center" prop="activityStatus" width="110" :show-overflow-tooltip="true" />
      <el-table-column label="矿产品" align="center" prop="commodity" width="120" :show-overflow-tooltip="true" />
      <el-table-column label="主要储量与资源量" align="center" prop="primaryReserves" :show-overflow-tooltip="true" />
      <el-table-column label="单位" align="center" prop="unit" width="100" />
      <el-table-column label="原地总价值(百万$)" align="center" prop="totalValue" width="140" :show-overflow-tooltip="true" />
      <el-table-column label="统计日期" align="center" prop="reservesDate" width="120" />
      <el-table-column label="数据时间" align="center" prop="dataTime" width="120" />
      <el-table-column label="数据来源" align="center" prop="dataSource" width="120" :show-overflow-tooltip="true" />
      <el-table-column label="操作" align="center" width="160" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['bgzy:reserves:edit']">修改</el-button>
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['bgzy:reserves:remove']">删除</el-button>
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

    <!-- 添加或修改原始数据-铁矿石储量对话框 -->
    <el-dialog :title="title" v-model="open" width="600px" append-to-body>
      <el-form ref="reservesRef" :model="form" :rules="rules" label-width="140px">
        <el-form-item label="矿权编号" prop="propertyID">
          <el-input v-model="form.propertyID" placeholder="请输入矿权编号" :disabled="form.propertyID != null" />
        </el-form-item>
        <el-form-item label="矿权" prop="property">
          <el-input v-model="form.property" placeholder="请输入矿权" />
        </el-form-item>
        <el-form-item label="所有权人" prop="owner">
          <el-input v-model="form.owner" placeholder="请输入所有权人" />
        </el-form-item>
        <el-form-item label="国家" prop="country">
          <el-input v-model="form.country" placeholder="请输入国家" />
        </el-form-item>
        <el-form-item label="风险评分" prop="riskScore">
          <el-input v-model="form.riskScore" placeholder="请输入风险评分" />
        </el-form-item>
        <el-form-item label="开发阶段" prop="developmentStage">
          <el-input v-model="form.developmentStage" placeholder="请输入开发阶段" />
        </el-form-item>
        <el-form-item label="运营状态" prop="activityStatus">
          <el-input v-model="form.activityStatus" placeholder="请输入运营状态" />
        </el-form-item>
        <el-form-item label="矿产品" prop="commodity">
          <el-input v-model="form.commodity" placeholder="请输入矿产品" />
        </el-form-item>
        <el-form-item label="主要储量与资源量" prop="primaryReserves">
          <el-input v-model="form.primaryReserves" placeholder="请输入主要储量与资源量" />
        </el-form-item>
        <el-form-item label="单位" prop="unit">
          <el-input v-model="form.unit" placeholder="请输入单位" />
        </el-form-item>
        <el-form-item label="原地总价值(百万$)" prop="totalValue">
          <el-input v-model="form.totalValue" placeholder="请输入原地总价值(百万$)" />
        </el-form-item>
        <el-form-item label="储量与资源量计价基准日" prop="reservesDate">
          <el-input v-model="form.reservesDate" placeholder="请输入储量与资源量计价基准日" />
        </el-form-item>
        <el-form-item label="数据时间" prop="dataTime">
          <el-input v-model="form.dataTime" placeholder="请输入数据时间" />
        </el-form-item>
        <el-form-item label="数据来源" prop="dataSource">
          <el-input v-model="form.dataSource" placeholder="请输入数据来源" />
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

<script setup name="Reserves">
import { listReserves, getReserves, delReserves, addReserves, updateReserves } from "@/api/bgzy/reserves";

const { proxy } = getCurrentInstance();

const reservesList = ref([]);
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
    property: undefined,
    owner: undefined
  },
  rules: {
    propertyID: [{ required: true, message: "矿权编号不能为空", trigger: "blur" }],
    property: [{ required: true, message: "矿权不能为空", trigger: "blur" }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询原始数据-铁矿石储量列表 */
function getList() {
  loading.value = true;
  listReserves(queryParams.value).then(response => {
    reservesList.value = response.rows;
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
    propertyID: null,
    property: null,
    owner: null,
    country: null,
    riskScore: null,
    developmentStage: null,
    activityStatus: null,
    commodity: null,
    primaryReserves: null,
    unit: null,
    totalValue: null,
    reservesDate: null,
    dataTime: null,
    dataSource: null
  };
  proxy.resetForm("reservesRef");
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
  ids.value = selection.map(item => item.propertyID);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
function handleAdd() {
  reset();
  isUpdate.value = false;
  open.value = true;
  title.value = "添加原始数据-铁矿石储量";
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset();
  const _propertyID = row.propertyID || ids.value[0];
  getReserves(_propertyID).then(response => {
    form.value = response.data;
    isUpdate.value = true;
    open.value = true;
    title.value = "修改原始数据-铁矿石储量";
  });
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["reservesRef"].validate(valid => {
    if (valid) {
      if (isUpdate.value) {
        updateReserves(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功");
          open.value = false;
          getList();
        });
      } else {
        addReserves(form.value).then(response => {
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
  const _propertyIDs = row.propertyID || ids.value;
  proxy.$modal.confirm('是否确认删除原始数据-铁矿石储量编号为"' + _propertyIDs + '"的数据项？').then(function() {
    return delReserves(_propertyIDs);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess("删除成功");
  }).catch(() => {});
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('bgzy/reserves/export', {
    ...queryParams.value
  }, `reserves_${new Date().getTime()}.xlsx`)
}

getList();
</script>
