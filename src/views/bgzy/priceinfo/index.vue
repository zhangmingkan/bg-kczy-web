<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="110px">
      <el-form-item label="产品一级类别" prop="productFirstCategory">
        <el-input
          v-model="queryParams.productFirstCategory"
          placeholder="请输入产品一级类别"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="数据对应日期" prop="dataTime">
        <el-date-picker
          clearable
          v-model="queryParams.dataTime"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="请选择数据对应的日期"
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="港口名称" prop="portName">
        <el-input
          v-model="queryParams.portName"
          placeholder="请输入港口名称"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="产品品种" prop="productType">
        <el-input
          v-model="queryParams.productType"
          placeholder="请输入产品品种"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="产品品味" prop="productGrade">
        <el-input
          v-model="queryParams.productGrade"
          placeholder="请输入产品品味"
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
          v-hasPermi="['bgzy:priceinfo:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['bgzy:priceinfo:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['bgzy:priceinfo:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['bgzy:priceinfo:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="priceinfoList" border @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="主键唯一ID" align="center" prop="id" width="100" />
      <el-table-column label="产品一级类别" align="center" prop="productFirstCategory" width="130" :show-overflow-tooltip="true" />
      <el-table-column label="数据对应的日期" align="center" prop="dataTime" width="120">
        <template #default="scope">
          <span>{{ parseTime(scope.row.dataTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="港口名称" align="center" prop="portName" width="120" :show-overflow-tooltip="true" />
      <el-table-column label="产品品种" align="center" prop="productType" width="120" :show-overflow-tooltip="true" />
      <el-table-column label="产品品味" align="center" prop="productGrade" width="110" :show-overflow-tooltip="true" />
      <el-table-column label="供货商名称" align="center" prop="supplierName" :show-overflow-tooltip="true" />
      <el-table-column label="产品均价" align="center" prop="productPrice" width="100" />
      <el-table-column label="涨跌" align="center" prop="riseFall" width="90" :show-overflow-tooltip="true" />
      <el-table-column label="价格时间" align="center" prop="priceTime" width="110" :show-overflow-tooltip="true" />
      <el-table-column label="数据单位" align="center" prop="dataUnit" width="110" :show-overflow-tooltip="true" />
      <el-table-column label="备注说明" align="center" prop="productRemark" :show-overflow-tooltip="true" />
      <el-table-column label="操作" align="center" width="160" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['bgzy:priceinfo:edit']">修改</el-button>
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['bgzy:priceinfo:remove']">删除</el-button>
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

    <!-- 添加或修改港口品种供货价格信息对话框 -->
    <el-dialog :title="title" v-model="open" width="600px" append-to-body>
      <el-form ref="priceinfoRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="产品一级类别" prop="productFirstCategory">
          <el-input v-model="form.productFirstCategory" placeholder="请输入产品一级类别" />
        </el-form-item>
        <el-form-item label="数据对应日期" prop="dataTime">
          <el-date-picker
            clearable
            v-model="form.dataTime"
            type="date"
            value-format="YYYY-MM-DD"
            placeholder="请选择数据对应的日期"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="港口名称" prop="portName">
          <el-input v-model="form.portName" placeholder="请输入港口名称" />
        </el-form-item>
        <el-form-item label="产品品种" prop="productType">
          <el-input v-model="form.productType" placeholder="请输入产品品种" />
        </el-form-item>
        <el-form-item label="产品品味" prop="productGrade">
          <el-input v-model="form.productGrade" placeholder="请输入产品品味" />
        </el-form-item>
        <el-form-item label="供货商名称" prop="supplierName">
          <el-input v-model="form.supplierName" placeholder="请输入供货商名称" />
        </el-form-item>
        <el-form-item label="产品均价" prop="productPrice">
          <el-input-number
            v-model="form.productPrice"
            :precision="2"
            :step="0.01"
            :min="0"
            controls-position="right"
            placeholder="请输入产品均价"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="价格时间" prop="priceTime">
          <el-input v-model="form.priceTime" placeholder="请输入价格时间（如：晚盘价格）" />
        </el-form-item>
        <el-form-item label="数据单位" prop="dataUnit">
          <el-input v-model="form.dataUnit" placeholder="请输入数据单位（如：元/吨）" />
        </el-form-item>
        <el-form-item label="备注说明" prop="productRemark">
          <el-input v-model="form.productRemark" type="textarea" :rows="3" placeholder="请输入备注说明" />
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

<script setup name="Priceinfo">
import { listPriceinfo, getPriceinfo, delPriceinfo, addPriceinfo, updatePriceinfo } from "@/api/bgzy/priceinfo";

const { proxy } = getCurrentInstance();

const priceinfoList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    productFirstCategory: undefined,
    dataTime: undefined,
    portName: undefined,
    productType: undefined,
    productGrade: undefined
  },
  rules: {
    productFirstCategory: [{ required: true, message: "产品一级类别不能为空", trigger: "blur" }],
    dataTime: [{ required: true, message: "数据对应的日期不能为空", trigger: "change" }],
    portName: [{ required: true, message: "港口名称不能为空", trigger: "blur" }],
    productType: [{ required: true, message: "产品品种不能为空", trigger: "blur" }],
    productGrade: [{ required: true, message: "产品品味不能为空", trigger: "blur" }],
    productPrice: [{ required: true, message: "产品均价不能为空", trigger: "blur" }]
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 查询港口品种供货价格信息列表 */
function getList() {
  loading.value = true;
  listPriceinfo(queryParams.value).then(response => {
    priceinfoList.value = response.rows;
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
    id: null,
    productFirstCategory: null,
    dataTime: null,
    portName: null,
    productType: null,
    productGrade: null,
    supplierName: null,
    productPrice: null,
    priceTime: null,
    dataUnit: null,
    productRemark: null,
    createTime: null,
    updateTime: null
  };
  proxy.resetForm("priceinfoRef");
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
  ids.value = selection.map(item => item.id);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
function handleAdd() {
  reset();
  open.value = true;
  title.value = "添加港口品种供货价格信息";
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset();
  const _id = row.id || ids.value[0];
  getPriceinfo(_id).then(response => {
    form.value = response.data;
    open.value = true;
    title.value = "修改港口品种供货价格信息";
  });
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["priceinfoRef"].validate(valid => {
    if (valid) {
      if (form.value.id != null) {
        updatePriceinfo(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功");
          open.value = false;
          getList();
        });
      } else {
        addPriceinfo(form.value).then(response => {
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
  const _ids = row.id || ids.value;
  proxy.$modal.confirm('是否确认删除港口品种供货价格信息编号为"' + _ids + '"的数据项？').then(function() {
    return delPriceinfo(_ids);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess("删除成功");
  }).catch(() => {});
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('bgzy/priceinfo/export', {
    ...queryParams.value
  }, `priceinfo_${new Date().getTime()}.xlsx`)
}

getList();
</script>
