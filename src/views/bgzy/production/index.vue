<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="100px">
      <el-form-item label="项目" prop="project">
        <el-input
          v-model="queryParams.project"
          placeholder="请输入项目"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="排名" prop="globalRank">
        <el-input
          v-model="queryParams.globalRank"
          placeholder="请输入排名"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="控股公司" prop="controllingCompany">
        <el-input
          v-model="queryParams.controllingCompany"
          placeholder="请输入控股公司"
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
          v-hasPermi="['bgzy:production:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['bgzy:production:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['bgzy:production:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['bgzy:production:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="productionList" border @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="项目编号" align="center" prop="propertyID" width="140" :show-overflow-tooltip="true" />
      <el-table-column label="项目名称" align="center" prop="project" :show-overflow-tooltip="true" />
      <el-table-column label="全球排名" align="center" prop="globalRank" width="100" />
      <el-table-column label="地理位置" align="center" prop="location" width="140" :show-overflow-tooltip="true" />
      <el-table-column label="控股企业" align="center" prop="controllingCompany" :show-overflow-tooltip="true" />
      <el-table-column label="矿种" align="center" prop="commodity" width="120" :show-overflow-tooltip="true" />
      <el-table-column label="铁精粉产量（吨）" align="center" prop="concentrateProduction" width="140" :show-overflow-tooltip="true" />
      <el-table-column label="铁矿粉产量（吨）" align="center" prop="finesProduction" width="140" :show-overflow-tooltip="true" />
      <el-table-column label="铁矿石块矿产量（吨）" align="center" prop="lumpProduction" width="150" :show-overflow-tooltip="true" />
      <el-table-column label="铁矿石总产量（吨）" align="center" prop="ironProduction" width="150" :show-overflow-tooltip="true" />
      <el-table-column label="铁矿石产值（百万美元）" align="center" prop="productionValue" width="170" :show-overflow-tooltip="true" />
      <el-table-column label="全球产量占比（%）" align="center" prop="globalShare" width="150" />
      <el-table-column label="累计产量占比（%）" align="center" prop="cumulativeShare" width="150" />
      <el-table-column label="数据时间" align="center" prop="dataTime" width="120" />
      <el-table-column label="数据来源" align="center" prop="dataSource" width="120" :show-overflow-tooltip="true" />
      <el-table-column label="操作" align="center" width="160" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['bgzy:production:edit']">修改</el-button>
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['bgzy:production:remove']">删除</el-button>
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

    <!-- 添加或修改铁矿石消费对话框 -->
    <el-dialog :title="title" v-model="open" width="600px" append-to-body>
      <el-form ref="productionRef" :model="form" :rules="rules" label-width="150px">
        <el-form-item label="项目编号" prop="propertyID">
          <el-input v-model="form.propertyID" placeholder="请输入项目编号" :disabled="form.propertyID != null" />
        </el-form-item>
        <el-form-item label="项目名称" prop="project">
          <el-input v-model="form.project" placeholder="请输入项目名称" />
        </el-form-item>
        <el-form-item label="全球排名" prop="globalRank">
          <el-input v-model="form.globalRank" placeholder="请输入全球排名" />
        </el-form-item>
        <el-form-item label="地理位置" prop="location">
          <el-input v-model="form.location" placeholder="请输入地理位置" />
        </el-form-item>
        <el-form-item label="控股企业" prop="controllingCompany">
          <el-input v-model="form.controllingCompany" placeholder="请输入控股企业" />
        </el-form-item>
        <el-form-item label="矿种" prop="commodity">
          <el-input v-model="form.commodity" placeholder="请输入矿种" />
        </el-form-item>
        <el-form-item label="铁精粉产量（公吨）" prop="concentrateProduction">
          <el-input v-model="form.concentrateProduction" placeholder="请输入铁精粉产量" />
        </el-form-item>
        <el-form-item label="铁矿粉产量（公吨）" prop="finesProduction">
          <el-input v-model="form.finesProduction" placeholder="请输入铁矿粉产量" />
        </el-form-item>
        <el-form-item label="块矿产量（公吨）" prop="lumpProduction">
          <el-input v-model="form.lumpProduction" placeholder="请输入块矿产量" />
        </el-form-item>
        <el-form-item label="铁矿石产量（公吨）" prop="ironProduction">
          <el-input v-model="form.ironProduction" placeholder="请输入铁矿石产量" />
        </el-form-item>
        <el-form-item label="铁矿石产值（百万美元）" prop="productionValue">
          <el-input v-model="form.productionValue" placeholder="请输入铁矿石产值" />
        </el-form-item>
        <el-form-item label="全球产量占比（%）" prop="globalShare">
          <el-input v-model="form.globalShare" placeholder="请输入全球产量占比" />
        </el-form-item>
        <el-form-item label="累计产量占比（%）" prop="cumulativeShare">
          <el-input v-model="form.cumulativeShare" placeholder="请输入累计产量占比" />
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

<script setup name="Production">
import { listProduction, getProduction, delProduction, addProduction, updateProduction } from "@/api/bgzy/production";

const { proxy } = getCurrentInstance();

const productionList = ref([]);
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
    project: undefined,
    globalRank: undefined,
    controllingCompany: undefined
  },
  rules: {
    propertyID: [{ required: true, message: "项目编号不能为空", trigger: "blur" }],
    project: [{ required: true, message: "项目名称不能为空", trigger: "blur" }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询铁矿石消费列表 */
function getList() {
  loading.value = true;
  listProduction(queryParams.value).then(response => {
    productionList.value = response.rows;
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
    project: null,
    globalRank: null,
    location: null,
    controllingCompany: null,
    commodity: null,
    concentrateProduction: null,
    finesProduction: null,
    lumpProduction: null,
    ironProduction: null,
    productionValue: null,
    globalShare: null,
    cumulativeShare: null,
    dataTime: null,
    dataSource: null
  };
  proxy.resetForm("productionRef");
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
  title.value = "添加铁矿石消费";
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset();
  const _propertyID = row.propertyID || ids.value[0];
  getProduction(_propertyID).then(response => {
    form.value = response.data;
    isUpdate.value = true;
    open.value = true;
    title.value = "修改铁矿石消费";
  });
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["productionRef"].validate(valid => {
    if (valid) {
      if (isUpdate.value) {
        updateProduction(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功");
          open.value = false;
          getList();
        });
      } else {
        addProduction(form.value).then(response => {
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
  proxy.$modal.confirm('是否确认删除铁矿石消费编号为"' + _propertyIDs + '"的数据项？').then(function() {
    return delProduction(_propertyIDs);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess("删除成功");
  }).catch(() => {});
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('bgzy/production/export', {
    ...queryParams.value
  }, `production_${new Date().getTime()}.xlsx`)
}

getList();
</script>
