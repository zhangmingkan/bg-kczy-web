<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="80px">
      <el-form-item label="用户ID" prop="userId">
        <el-input
          v-model="queryParams.userId"
          placeholder="请输入用户ID"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="用户账号" prop="userName">
        <el-input
          v-model="queryParams.userName"
          placeholder="请输入用户账号"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="行为类型" prop="behaviorType">
        <el-select
          v-model="queryParams.behaviorType"
          placeholder="请选择行为类型"
          clearable
          style="width: 200px"
        >
          <el-option
            v-for="dict in behaviorTypeOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="行为模块" prop="behaviorModule">
        <el-input
          v-model="queryParams.behaviorModule"
          placeholder="请输入行为模块"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="请求地址" prop="requestUrl">
        <el-input
          v-model="queryParams.requestUrl"
          placeholder="请输入请求地址"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="操作IP" prop="operIp">
        <el-input
          v-model="queryParams.operIp"
          placeholder="请输入操作IP"
          clearable
          style="width: 200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择状态"
          clearable
          style="width: 200px"
        >
          <el-option
            v-for="dict in statusOptions"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="行为时间" style="width: 308px">
        <el-date-picker
          v-model="dateRange"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
        ></el-date-picker>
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
          v-hasPermi="['bgzy:behaviorlog:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="success"
          plain
          icon="Edit"
          :disabled="single"
          @click="handleUpdate"
          v-hasPermi="['bgzy:behaviorlog:edit']"
        >修改</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="danger"
          plain
          icon="Delete"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['bgzy:behaviorlog:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="warning"
          plain
          icon="Download"
          @click="handleExport"
          v-hasPermi="['bgzy:behaviorlog:export']"
        >导出</el-button>
      </el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="behaviorlogList" border @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="日志主键" align="center" prop="logId" width="100" />
      <el-table-column label="用户ID" align="center" prop="userId" width="100" />
      <el-table-column label="用户账号" align="center" prop="userName" :show-overflow-tooltip="true" />
      <el-table-column label="行为类型" align="center" prop="behaviorType">
        <template #default="scope">
          <span>{{ behaviorTypeFormat(scope.row.behaviorType) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="行为模块" align="center" prop="behaviorModule" :show-overflow-tooltip="true" />
      <el-table-column label="请求地址" align="center" prop="requestUrl" :show-overflow-tooltip="true" />
      <el-table-column label="请求方式" align="center" prop="requestMethod" width="100" />
      <el-table-column label="操作IP" align="center" prop="operIp" width="130" :show-overflow-tooltip="true" />
      <el-table-column label="状态" align="center" prop="status">
        <template #default="scope">
          <el-tag :type="scope.row.status === 0 ? 'success' : 'danger'">{{ statusFormat(scope.row.status) }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="行为时间" align="center" prop="behaviorTime" width="180">
        <template #default="scope">
          <span>{{ parseTime(scope.row.behaviorTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" align="center" width="160" class-name="small-padding fixed-width">
        <template #default="scope">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(scope.row)" v-hasPermi="['bgzy:behaviorlog:edit']">修改</el-button>
          <el-button link type="primary" icon="Delete" @click="handleDelete(scope.row)" v-hasPermi="['bgzy:behaviorlog:remove']">删除</el-button>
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

    <!-- 添加或修改用户行为日志对话框 -->
    <el-dialog :title="title" v-model="open" width="600px" append-to-body>
      <el-form ref="behaviorlogRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="用户ID" prop="userId">
          <el-input v-model="form.userId" placeholder="请输入用户ID" />
        </el-form-item>
        <el-form-item label="用户账号" prop="userName">
          <el-input v-model="form.userName" placeholder="请输入用户账号" />
        </el-form-item>
        <el-form-item label="行为类型" prop="behaviorType">
          <el-select v-model="form.behaviorType" placeholder="请选择行为类型" style="width: 100%">
            <el-option
              v-for="dict in behaviorTypeOptions"
              :key="dict.value"
              :label="dict.label"
              :value="dict.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="行为模块" prop="behaviorModule">
          <el-input v-model="form.behaviorModule" placeholder="请输入行为模块" />
        </el-form-item>
        <el-form-item label="请求地址" prop="requestUrl">
          <el-input v-model="form.requestUrl" placeholder="请输入请求地址" />
        </el-form-item>
        <el-form-item label="请求方式" prop="requestMethod">
          <el-select v-model="form.requestMethod" placeholder="请选择请求方式" style="width: 100%">
            <el-option label="GET" value="GET" />
            <el-option label="POST" value="POST" />
            <el-option label="PUT" value="PUT" />
            <el-option label="DELETE" value="DELETE" />
          </el-select>
        </el-form-item>
        <el-form-item label="操作IP" prop="operIp">
          <el-input v-model="form.operIp" placeholder="请输入操作IP" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio
              v-for="dict in statusOptions"
              :key="dict.value"
              :value="dict.value"
            >{{ dict.label }}</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="行为时间" prop="behaviorTime">
          <el-date-picker clearable
            v-model="form.behaviorTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            placeholder="请选择行为时间"
            style="width: 100%"
          >
          </el-date-picker>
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

<script setup name="Behaviorlog">
import { listBehaviorlog, getBehaviorlog, delBehaviorlog, addBehaviorlog, updateBehaviorlog } from "@/api/bgzy/behaviorlog";

const { proxy } = getCurrentInstance();

const behaviorlogList = ref([]);
const open = ref(false);
const loading = ref(true);
const showSearch = ref(true);
const ids = ref([]);
const single = ref(true);
const multiple = ref(true);
const total = ref(0);
const title = ref("");
const dateRange = ref([]);

const behaviorTypeOptions = ref([
  { value: 0, label: "其它" },
  { value: 1, label: "登录" },
  { value: 2, label: "登出" },
  { value: 3, label: "查询" },
  { value: 4, label: "新增" },
  { value: 5, label: "修改" },
  { value: 6, label: "删除" },
  { value: 7, label: "导出" },
  { value: 8, label: "导入" }
]);

const statusOptions = ref([
  { value: 0, label: "成功" },
  { value: 1, label: "失败" }
]);

const data = reactive({
  form: {},
  queryParams: {
    pageNum: 1,
    pageSize: 10,
    userId: undefined,
    userName: undefined,
    behaviorType: undefined,
    behaviorModule: undefined,
    requestUrl: undefined,
    operIp: undefined,
    status: undefined
  },
  rules: {
  }
});

const { queryParams, form, rules } = toRefs(data);

/** 行为类型字典翻译 */
function behaviorTypeFormat(value) {
  return proxy.selectDictLabel(behaviorTypeOptions.value, value);
}

/** 状态字典翻译 */
function statusFormat(value) {
  return proxy.selectDictLabel(statusOptions.value, value);
}

/** 查询用户行为日志列表 */
function getList() {
  loading.value = true;
  listBehaviorlog(proxy.addDateRange(queryParams.value, dateRange.value)).then(response => {
    behaviorlogList.value = response.rows;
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
    logId: null,
    userId: null,
    userName: null,
    behaviorType: null,
    behaviorModule: null,
    requestUrl: null,
    requestMethod: null,
    operIp: null,
    status: 0,
    behaviorTime: null
  };
  proxy.resetForm("behaviorlogRef");
}

/** 搜索按钮操作 */
function handleQuery() {
  queryParams.value.pageNum = 1;
  getList();
}

/** 重置按钮操作 */
function resetQuery() {
  dateRange.value = [];
  proxy.resetForm("queryRef");
  handleQuery();
}

// 多选框选中数据
function handleSelectionChange(selection) {
  ids.value = selection.map(item => item.logId);
  single.value = selection.length != 1;
  multiple.value = !selection.length;
}

/** 新增按钮操作 */
function handleAdd() {
  reset();
  open.value = true;
  title.value = "添加用户行为日志";
}

/** 修改按钮操作 */
function handleUpdate(row) {
  reset();
  const _logId = row.logId || ids.value;
  getBehaviorlog(_logId).then(response => {
    form.value = response.data;
    open.value = true;
    title.value = "修改用户行为日志";
  });
}

/** 提交按钮 */
function submitForm() {
  proxy.$refs["behaviorlogRef"].validate(valid => {
    if (valid) {
      if (form.value.logId != null) {
        updateBehaviorlog(form.value).then(response => {
          proxy.$modal.msgSuccess("修改成功");
          open.value = false;
          getList();
        });
      } else {
        addBehaviorlog(form.value).then(response => {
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
  const _logIds = row.logId || ids.value;
  proxy.$modal.confirm('是否确认删除用户行为日志编号为"' + _logIds + '"的数据项？').then(function() {
    return delBehaviorlog(_logIds);
  }).then(() => {
    getList();
    proxy.$modal.msgSuccess("删除成功");
  }).catch(() => {});
}

/** 导出按钮操作 */
function handleExport() {
  proxy.download('bgzy/behaviorlog/export', {
    ...proxy.addDateRange(queryParams.value, dateRange.value)
  }, `behaviorlog_${new Date().getTime()}.xlsx`)
}

getList();
</script>
