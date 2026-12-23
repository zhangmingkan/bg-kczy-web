<template>
  <div class="app-container">
    <el-form :model="queryParams" :inline="true" class="mb8">
      <el-form-item label="行为时间">
        <el-date-picker
          v-model="dateRange"
          type="daterange"
          value-format="YYYY-MM-DD HH:mm:ss"
          range-separator="-"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          style="width: 360px"
          :default-time="[new Date(2000, 1, 1, 0, 0, 0), new Date(2000, 1, 1, 23, 59, 59)]"
        />
      </el-form-item>
      <el-form-item label="IP/账号 TopN">
        <el-select v-model="queryParams.topN" style="width: 120px">
          <el-option v-for="item in topNOptions" :key="item" :label="'Top ' + item" :value="item" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" :loading="loading" @click="handleQuery">查询</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="20">
      <el-col :xs="24" :lg="24" class="card-box">
        <el-card v-loading="loading">
          <template #header>
            <span>每日行为趋势</span>
            <span class="stat-total">{{ dailyRangeText || '最近 90 天' }}</span>
          </template>
          <div ref="dailyChartRef" class="chart" />
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12" class="card-box">
        <el-card v-loading="loading">
          <template #header>
            <span>行为模块统计</span>
            <span class="stat-total">总计 {{ totalCount }} 次</span>
          </template>
          <div ref="moduleChartRef" class="chart" />
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="12" class="card-box">
        <el-card v-loading="loading">
          <template #header>
            <span>操作IP统计</span>
            <span class="stat-total">Top {{ queryParams.topN }}</span>
          </template>
          <div ref="ipChartRef" class="chart" />
        </el-card>
      </el-col>
      <el-col :xs="24" :lg="24" class="card-box">
        <el-card v-loading="loading">
          <template #header>
            <span>登录账号操作排名</span>
            <span class="stat-total">Top {{ queryParams.topN }}</span>
          </template>
          <div ref="userChartRef" class="chart" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup name="BehaviorlogStat">
import * as echarts from "echarts";
import { getBehaviorModuleStat, getBehaviorIpStat, getBehaviorUserStat, getBehaviorDailyStat } from "@/api/bgzy/behaviorlog";

const loading = ref(false);
const totalCount = ref(0);
const dailyRangeText = ref("");
const dateRange = ref([]);
const queryParams = reactive({
  topN: 10
});

const topNOptions = [5, 10, 15, 20];

const moduleChartRef = ref(null);
const ipChartRef = ref(null);
const userChartRef = ref(null);
const dailyChartRef = ref(null);
let moduleChart = null;
let ipChart = null;
let userChart = null;
let dailyChart = null;

/** 初始化图表实例 */
function initCharts() {
  dailyChart = echarts.init(dailyChartRef.value);
  moduleChart = echarts.init(moduleChartRef.value);
  ipChart = echarts.init(ipChartRef.value);
  userChart = echarts.init(userChartRef.value);
}

/** 查询统计条件 */
function buildParams() {
  return {
    beginTime: dateRange.value && dateRange.value.length > 0 ? dateRange.value[0] : undefined,
    endTime: dateRange.value && dateRange.value.length > 0 ? dateRange.value[1] : undefined,
    topN: queryParams.topN
  };
}

/** 查询统计数据 */
function getStatData() {
  loading.value = true;
  const params = buildParams();
  Promise.all([
    getBehaviorDailyStat({ beginTime: params.beginTime, endTime: params.endTime }),
    getBehaviorModuleStat({ beginTime: params.beginTime, endTime: params.endTime }),
    getBehaviorIpStat(params),
    getBehaviorUserStat(params)
  ]).then(([dailyRes, moduleRes, ipRes, userRes]) => {
    const dailyData = dailyRes.data || [];
    dailyRangeText.value = dailyData.length > 0
      ? `${dailyData[0].name} ~ ${dailyData[dailyData.length - 1].name}`
      : "";
    const moduleData = moduleRes.data || [];
    totalCount.value = moduleData.reduce((sum, item) => sum + Number(item.value || 0), 0);
    renderDailyChart(dailyData);
    renderModuleChart(moduleData);
    renderIpChart(ipRes.data || []);
    renderUserChart(userRes.data || []);
  }).catch(() => {
  }).finally(() => {
    loading.value = false;
  });
}

/** 每日行为趋势折线图 */
function renderDailyChart(data) {
  dailyChart.setOption({
    tooltip: {
      trigger: "axis",
      formatter: "{b}<br/>行为记录数：{c}"
    },
    grid: { left: "3%", right: "3%", top: "10%", bottom: "3%", containLabel: true },
    xAxis: {
      type: "category",
      boundaryGap: false,
      data: data.map(item => item.name),
      axisLabel: { formatter: value => value.substring(5) }
    },
    yAxis: {
      type: "value",
      minInterval: 1,
      splitLine: { lineStyle: { type: "dashed" } }
    },
    series: [
      {
        name: "行为记录数",
        type: "line",
        smooth: true,
        symbol: "circle",
        symbolSize: 6,
        data: data.map(item => Number(item.value)),
        itemStyle: { color: "#E6A23C" },
        lineStyle: { width: 2 },
        areaStyle: { color: "rgba(230, 162, 60, 0.15)" }
      }
    ]
  }, true);
}

/** 行为模块柱状图 */
function renderModuleChart(data) {
  const sorted = [...data].sort((a, b) => Number(a.value) - Number(b.value));
  moduleChart.setOption({
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      formatter: "{b}<br/>访问次数：{c}"
    },
    grid: { left: "3%", right: "10%", top: "3%", bottom: "3%", containLabel: true },
    xAxis: {
      type: "value",
      minInterval: 1,
      splitLine: { lineStyle: { type: "dashed" } }
    },
    yAxis: {
      type: "category",
      data: sorted.map(item => item.name),
      axisTick: { show: false }
    },
    series: [
      {
        name: "访问次数",
        type: "bar",
        data: sorted.map(item => Number(item.value)),
        barMaxWidth: 22,
        itemStyle: { color: "#409EFF", borderRadius: [0, 4, 4, 0] },
        label: { show: true, position: "right" }
      }
    ]
  }, true);
}

/** IP 占比饼图 */
function renderIpChart(data) {
  ipChart.setOption({
    tooltip: {
      trigger: "item",
      formatter: "{b}<br/>访问次数：{c}（{d}%）"
    },
    legend: { type: "scroll", bottom: 0 },
    series: [
      {
        name: "IP访问次数",
        type: "pie",
        radius: ["38%", "65%"],
        center: ["50%", "45%"],
        avoidLabelOverlap: true,
        itemStyle: { borderRadius: 8, borderColor: "#fff", borderWidth: 2 },
        label: { formatter: "{b}\n{c}次" },
        data: data.map(item => ({ name: item.name, value: Number(item.value) }))
      }
    ]
  }, true);
}

/** 账号排名柱状图 */
function renderUserChart(data) {
  const sorted = [...data].sort((a, b) => Number(a.value) - Number(b.value));
  userChart.setOption({
    tooltip: {
      trigger: "axis",
      axisPointer: { type: "shadow" },
      formatter: "{b}<br/>操作次数：{c}"
    },
    grid: { left: "3%", right: "8%", top: "3%", bottom: "3%", containLabel: true },
    xAxis: {
      type: "value",
      minInterval: 1,
      splitLine: { lineStyle: { type: "dashed" } }
    },
    yAxis: {
      type: "category",
      data: sorted.map(item => item.name),
      axisTick: { show: false }
    },
    series: [
      {
        name: "操作次数",
        type: "bar",
        data: sorted.map(item => Number(item.value)),
        barMaxWidth: 22,
        itemStyle: { color: "#67C23A", borderRadius: [0, 4, 4, 0] },
        label: { show: true, position: "right" }
      }
    ]
  }, true);
}

/** 图表自适应 */
function resizeCharts() {
  [dailyChart, moduleChart, ipChart, userChart].forEach(chart => chart && chart.resize());
}

/** 搜索按钮操作 */
function handleQuery() {
  getStatData();
}

/** 重置按钮操作 */
function resetQuery() {
  dateRange.value = [];
  queryParams.topN = 10;
  getStatData();
}

onMounted(() => {
  initCharts();
  window.addEventListener("resize", resizeCharts);
  getStatData();
});

onBeforeUnmount(() => {
  window.removeEventListener("resize", resizeCharts);
  [dailyChart, moduleChart, ipChart, userChart].forEach(chart => chart && chart.dispose());
  dailyChart = null;
  moduleChart = null;
  ipChart = null;
  userChart = null;
});
</script>

<style scoped>
.card-box {
  margin-bottom: 20px;
}

.chart {
  height: 380px;
}

.stat-total {
  float: right;
  color: #909399;
  font-size: 13px;
  font-weight: normal;
}
</style>
