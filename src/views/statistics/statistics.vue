<template>
  <div class="background">
    <img src="../../assets/statistics/emblem.svg" alt="" />
  </div>

  <div class="main">
    <!-- 左半 -->
    <div class="detail_0">
      <!-- 选择框容器 -->
      <div class="select-container">
        <p style="width: 20%">
          {{ selectVisible ? "学院(筛选): " : "年份(筛选): " }}
        </p>
        <!-- 学院选择框 -->
        <el-select
          v-show="selectVisible"
          v-model="selectedCollege_0"
          multiple
          collapse-tags
          clearable
          filterable
          placeholder="学院"
          style="width: 40%; margin-left: 20px"
          @change="handleSelect0"
        >
          <el-option
            v-for="(info, id) in groupedBranches"
            :key="id"
            :label="info.name"
            :value="id"
          />
        </el-select>

        <!-- 年份选择框 -->
        <el-select
          v-model="selectedYears"
          placeholder="年份"
          style="width: 40%; margin: 0 20px"
          @change="handleSelect0"
        >
          <el-option
            v-for="(year, index) in years"
            :key="index"
            :label="year"
            :value="year"
          />
        </el-select>
        <el-button
          auto-insert-space
          @click="exportExcel"
          class="redBtn"
          style="width: 10%"
          >导出</el-button
        >
      </div>
      <div ref="chart_0" style="height: 60%"></div>
      <div ref="chart_1" style="height: 40%"></div>
      <!-- <div class="list">
                <div v-for="item in list_0" class="list-item" :key="item">
                    <div class="m">
                        <img :src="getIconPath(item.icon)" />
                        <div class="font1">{{ item.name }}</div>
                        <div class="font2">{{ item.num }}</div>
                    </div>
                </div>
            </div> -->
    </div>
    <!-- 右半 -->
    <div class="detail">
      <!-- 选择框容器 -->
      <div class="select-container">
        <p style="width: 23%">
          {{ selectVisible ? "学院/支部(筛选): " : "支部(筛选)：" }}
        </p>
        <!-- 学院选择框 -->
        <el-select
          v-show="selectVisible"
          v-model="selectedCollege"
          multiple
          collapse-tags
          clearable
          filterable
          placeholder="学院"
          style="width: 40%; margin-left: 20px"
          @change="handleSelect2"
        >
          <el-option
            v-for="(info, id) in groupedBranches"
            :key="id"
            :label="info.name"
            :value="id"
          />
        </el-select>

        <!-- 支部选择框 -->
        <el-select
          v-model="selectedBranches"
          multiple
          collapse-tags
          clearable
          filterable
          placeholder="支部"
          style="width: 40%; margin: 0 20px"
          :disabled="!selectedCollege.length"
          @change="handleSelect2"
        >
          <el-option
            v-for="branch in selectedCollege.flatMap(
              (collegeId) => groupedBranches[collegeId]?.branches || []
            )"
            :key="branch.partyBranchId"
            :label="branch.partyBranchName"
            :value="branch.partyBranchId"
          />
        </el-select>
        <el-button
          auto-insert-space
          @click="exportNum"
          class="redBtn"
          style="width: 10%"
          v-if="selectVisible"
          >导出</el-button
        >
      </div>
      <div ref="chart" style="width: 100%; height: 28vh"></div>
      <div class="list">
        <div v-for="item in list" class="list-item" :key="item">
          <div class="m">
            <img :src="getIconPath(item.icon)" />
            <div class="font1">{{ item.name }}</div>
            <div class="font2">{{ item.num }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { watchEffect } from "vue";
import { ref, onMounted, computed, watch } from "vue";
import {
  getCollegeList,
  getStatisticsPre,
  getStatistics2,
  getTrainResult,
  getTrainResultExcel,
  getPeopleNum,
} from "@/api/statistics.ts";
import { getGrade } from "@/api/studentInfo.ts";
import { getRole, getAcademyId } from "@/utils/auth";
import * as echarts from "echarts";
const selectVisible = ref(true);
const selectedYears = ref(2024);
const groupedBranches = ref({});
const selectedCollege_0 = ref([]);
const selectedCollege = ref([]);
const selectedBranches = ref([]);
const years = ref([]);

watch(selectedCollege, () => {
  selectedBranches.value = [];
});

if (getRole() == "COLLEGE_ADMIN") {
  selectVisible.value = false;
}
function getIconPath(iconName) {
  return new URL(`../../assets/statistics/${iconName}.svg`, import.meta.url)
    .href;
}

const info = ref();
const info_0 = ref();

let list = ref([
  { name: "入党申请人", num: 0, icon: "icon1" },
  { name: "积极分子", num: 0, icon: "icon2" },
  { name: "发展对象", num: 0, icon: "icon3" },
  { name: "预备党员", num: 0, icon: "icon4" },
  { name: "正式党员", num: 0, icon: "icon5" },
  { name: "非申请人", num: 0, icon: "icon6" },
]);

const chart_0 = ref(null);
const chart_1 = ref(null);
const chart = ref(null);

onMounted(() => {
  getGrade().then((res) => {
    years.value = res.data;
  });
  if (getRole() == "COLLEGE_ADMIN") {
    selectedCollege_0.value.push(getAcademyId());
  }
  let p1 = selectedCollege_0.value.join(",");
  getTrainResult(p1, selectedYears.value).then((res) => {
    if (res.code === 0) {
      info_0.value = res.data;
      Object.keys(info_0.value).forEach((key) => {
        if (
          [
            "applicantTrains",
            "activistTrains",
            "developTrains",
            "probationaryTrains",
          ].includes(key)
        ) {
          let arr = info_0.value[key].map((obj) => {
            return {
              name: obj.trainName,
              value: obj.signupCount,
              signupCount: obj.signupCount,
              passCount: obj.passCount,
              passPercent: obj.passPercent,
            };
          });
          info_0.value[key] = arr;
        }
      });
      watchEffect(() => {
        initChart_0(info_0.value);
        initChart_1(info_0.value);
      });
    }
  });

  getStatisticsPre().then((res) => {
    if (res.code === 0) {
      const data = res.data;
      groupedBranches.value = {};

      for (const college in data) {
        const collegeInfo = college.match(
          /CollegeVo\(id=(\d+), collegeName=(.+)\)/
        );
        const collegeId = collegeInfo[1];
        const collegeName = collegeInfo[2];

        // 为当前学院分组支部
        groupedBranches.value[collegeId] = {
          name: collegeName,
          branches: data[college],
        };

        if (getRole() == "COLLEGE_ADMIN") {
          selectedCollege.value = [collegeId]; // 将值设为当前学院的 ID
        }
      }

      getStatistics2({
        collegeIds: "",
        partyBranchIds: "",
      }).then((res) => {
        info.value = res.data;
        watchEffect(() => {
          list.value = [
            {
              name: "入党申请人",
              num: info.value.applicant,
              icon: "icon1",
            },
            {
              name: "积极分子",
              num: info.value.activistTotal,
              icon: "icon2",
            },
            {
              name: "发展对象",
              num: info.value.developTotal,
              icon: "icon3",
            },
            {
              name: "预备党员",
              num: info.value.probationary,
              icon: "icon4",
            },
            {
              name: "正式党员",
              num: info.value.partyMember,
              icon: "icon5",
            },
            {
              name: "非申请人",
              num: info.value.notApplicant,
              icon: "icon6",
            },
          ];
          initChart(
            info.value.applicant,
            info.value.activistTotal,
            info.value.developTotal,
            info.value.probationary,
            info.value.partyMember,
            info.value.notApplicant,
            info.value.total
          );
        });
      });
    }
  });
});

const exportExcel = () => {
  let p1 = selectedCollege_0.value.join(",");
  getTrainResultExcel(p1, selectedYears.value).then((res) => {
    // let result = res.data;
    // let contentDisposition = res.headers['content-disposition']; // 获取响应头中的 Content-Disposition
    // let fileName = "阶段考试情况.xls";

    // if (contentDisposition) {
    //   let fileNameMatch = contentDisposition.match(/filename\*?=['"]?(?:UTF-8['"]*)?([^'";\n]+)/i);
    //   if (fileNameMatch && fileNameMatch[1]) {
    //     fileName = decodeURIComponent(fileNameMatch[1]);
    //   }
    // }

    // let blob = new Blob([result], { type: "application/vnd.ms-excel" });
    // let url = window.URL.createObjectURL(blob);
    // let link = document.createElement("a");
    // link.download = fileName;
    // link.href = url;
    // link.click();
    // window.URL.revokeObjectURL(url);
    let result = res;
    let blob = new Blob([result], { type: "application/vnd.ms-excel" });
    let url = window.URL.createObjectURL(blob);
    let link = document.createElement("a");
    link.download = selectedYears.value + "年培训情况.xlsx";
    link.href = url;
    link.click();
  });
};

const exportNum = () => {
  getPeopleNum().then((res) => {
    let result = res;
    let blob = new Blob([result], { type: "application/vnd.ms-excel" });
    let url = window.URL.createObjectURL(blob);
    let link = document.createElement("a");
    link.download = "各阶段人数.xlsx";
    link.href = url;
    link.click();
  });
};

const handleSelect0 = () => {
  let p1 = selectedCollege_0.value.join(",");
  getTrainResult(p1, selectedYears.value).then((res) => {
    info_0.value = res.data;
    Object.keys(info_0.value).forEach((key) => {
      if (
        [
          "applicantTrains",
          "activistTrains",
          "developTrains",
          "probationaryTrains",
        ].includes(key)
      ) {
        let arr = info_0.value[key].map((obj) => {
          return {
            name: obj.trainName,
            value: obj.signupCount,
            signupCount: obj.signupCount,
            passCount: obj.passCount,
            passPercent: obj.passPercent,
          };
        });
        info_0.value[key] = arr;
      }
    });
  });
};

const handleSelect2 = () => {
  let p1 = selectedCollege.value.join(",");
  let p2 = selectedBranches.value.join(",");
  if (p1 == "") p2 = "";
  getStatistics2({ collegeIds: p1, partyBranchIds: p2 }).then((res) => {
    info.value = res.data;
  });
};

let myChart;
function initChart(a, b, c, d, e, f, t) {
  let dom = chart.value;
  if (dom) {
    // 2. 判断 dom 是否为空或未定义
    if (myChart != null && myChart != "" && myChart != undefined) {
      // 3. 已存在则调用 dispose() 方法销毁
      myChart.dispose();
    }
    myChart = echarts.init(dom);

    var option;
    option = {
      tooltip: {
        trigger: "item",
      },
      legend: {
        orient: "vertical",
        left: "63%",
        top: "middle",
        itemWidth: 10,
        itemHeight: 10,
        icon: "circle",
      },
      series: [
        {
          type: "pie",
          radius: ["45%", "65%"],
          center: ["33%", "50%"],
          avoidLabelOverlap: false,
          itemStyle: {
            borderRadius: 20,
            borderColor: "#fff",
            borderWidth: 10,
          },
          label: {
            show: false,
          },
          emphasis: {
            label: {
              show: false,
              fontSize: 40,
              fontWeight: "bold",
            },
          },
          labelLine: {
            show: false,
          },
          data: [
            { value: a, name: "正式党员", itemStyle: { color: "#21B339" } },
            { value: b, name: "预备党员", itemStyle: { color: "#FFC346" } },
            { value: c, name: "发展对象", itemStyle: { color: "#FA734A" } },
            { value: d, name: "积极分子", itemStyle: { color: "#FF8B8E" } },
            { value: e, name: "入党申请人", itemStyle: { color: "#FF416C" } },
            { value: f, name: "非申请人", itemStyle: { color: "#FF6AB2" } },
          ],
        },
      ],
    };
    var total = 0;
    option.series[0].data.forEach(function (dataItem) {
      total += dataItem.value;
    });
    // 在饼图中心显示总和
    option.series[0].label = {
      show: true,
      position: "center",
      formatter: "{total|" + t + "}\n{label|总数}",
      rich: {
        total: {
          fontSize: 30,
          fontWeight: "bold",
        },
        label: {
          fontSize: 14,
          color: "#777",
        },
      },
    };
    option && myChart.setOption(option);
  }
}

let myChart_0;
function initChart_0(param) {
  let dom = chart_0.value;
  if (dom) {
    // 2. 判断 dom 是否为空或未定义
    if (myChart_0 != null && myChart_0 != "" && myChart_0 != undefined) {
      // 3. 已存在则调用 dispose() 方法销毁
      myChart_0.dispose();
    }
    myChart_0 = echarts.init(dom);

    var option = {
      tooltip: {
        trigger: "item",
        formatter: function (params) {
          var data = params.data;
          var label = data.name + "<br>";
          if (data.passCount !== undefined) {
            label += "报名人数: " + data.signupCount + "<br>";
            label += "通过人数: " + data.passCount + "<br>";
            label += "通过率: " + (data.passPercent * 100).toFixed(2) + "%";
          }
          return label;
        },
      },
      series: [
        // 内层饼图：四种培训的总报名人数
        {
          name: "培训类别",
          type: "pie",
          label: {
            position: "inner",
          },
          itemStyle: {
            borderRadius: 10,
          },
          padAngle: 3,
          minAngle: 3,
          radius: ["40%", "60%"], // 设置内层饼图的半径
          data: [
            {
              value: param.applicantTrainTotal,
              name: "入党申请人培训",
              signupCount: param.applicantTrainTotal,
              passCount: param.applicantTrainPass,
              passPercent: param.applicantTrainPassPercent,
            },
            {
              value: param.probationaryTrainTotal,
              name: "预备党员培训",
              signupCount: param.probationaryTrainTotal,
              passCount: param.probationaryTrainPass,
              passPercent: param.probationaryTrainPassPercent,
            },
            {
              value: param.activistTrainTotal,
              name: "入党积极分子培训",
              signupCount: param.activistTrainTotal,
              passCount: param.activistTrainPass,
              passPercent: param.activistTrainPassPercent,
            },
            {
              value: param.developTrainTotal,
              name: "发展对象培训",
              signupCount: param.developTrainTotal,
              passCount: param.developTrainPass,
              passPercent: param.developTrainPassPercent,
            },
          ],
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowOffsetY: 0,
              shadowColor: "rgba(0, 0, 0, 0.5)",
            },
          },
        },
        // 外层饼图：每种培训的具体某一期
        {
          name: "具体培训",
          type: "pie",
          radius: ["70%", "90%"], // 设置外层饼图的半径
          itemStyle: {
            borderRadius: 10,
          },
          padAngle: 3,
          minAngle: 3,
          data: [
            ...param.applicantTrains,
            ...param.probationaryTrains,
            ...param.activistTrains,
            ...param.developTrains,
          ],
          emphasis: {
            itemStyle: {
              shadowBlur: 10,
              shadowOffsetX: 0,
              shadowOffsetY: 0,
              shadowColor: "rgba(0, 0, 0, 0.5)",
            },
          },
        },
      ],
    };
    option && myChart_0.setOption(option);
  }
}

let myChart_1;
function initChart_1(param) {
  let dom = chart_1.value;
  if (dom) {
    // 2. 判断 dom 是否为空或未定义
    if (myChart_1 != null && myChart_1 != "" && myChart_1 != undefined) {
      // 3. 已存在则调用 dispose() 方法销毁
      myChart_1.dispose();
    }
    myChart_1 = echarts.init(dom);

    var option = {
      tooltip: {
        trigger: "axis",
        axisPointer: {
          // Use axis to trigger tooltip
          type: "shadow", // 'shadow' as default; can also be 'line' or 'shadow'
        },
        formatter: function (params) {
          var label = params[0].name + "<br>";
          label += "报名人数：" + (params[0].value + params[1].value) + "<br>";
          label += params[0].seriesName + ": " + params[0].value + "<br>";
          label += params[1].seriesName + ": " + params[1].value + "<br>";
          label +=
            "通过率：" +
            (params[0].value + params[1].value
              ? (
                  (params[0].value / (params[0].value + params[1].value)) *
                  100
                ).toFixed(2)
              : 0) +
            "%";
          return label;
        },
      },
      legend: {},
      grid: {
        left: "3%",
        right: "4%",
        bottom: "10%",
        containLabel: true,
      },
      xAxis: {
        type: "value",
      },
      yAxis: {
        type: "category",
        data: [
          "入党申请人培训",
          "入党积极分子培训",
          "发展对象培训",
          "预备党员培训",
        ],
      },
      series: [
        {
          name: "通过",
          type: "bar",
          barWidth: "50%",
          stack: "total",
          itemStyle: {
            normal: {
              color: "#3BA272",
            },
          },
          label: {
            show: true,
          },
          emphasis: {
            focus: "series",
          },
          data: [
            param.applicantTrainPass,
            param.activistTrainPass,
            param.developTrainPass,
            param.probationaryTrainPass,
          ],
        },
        {
          name: "未通过",
          type: "bar",
          barWidth: "20%",
          barMaxWidth: 50,
          stack: "total",
          label: {
            show: true,
          },
          itemStyle: {
            normal: {
              color: "#e2e3e4",
            },
          },
          emphasis: {
            focus: "series",
          },
          data: [
            param.applicantTrainTotal - param.applicantTrainPass,
            param.activistTrainTotal - param.activistTrainPass,
            param.developTrainTotal - param.developTrainPass,
            param.probationaryTrainTotal - param.probationaryTrainPass,
          ],
        },
      ],
    };
    option && myChart_1.setOption(option);
  }
}
</script>

<style scoped>
.main {
  position: relative;
  display: flex;
  box-shadow: 0px 4px 16px 0px #00000014;
}

.select-container {
  display: flex;
  align-items: center;
  margin: 20px;
}

.info {
  z-index: 1;
  position: absolute;
  width: 700px;
  height: 552px;
}

.info .font1 {
  color: #2f2f2f;
  font-size: clamp(2.5rem, 0.489rem + 1.05vw, 5rem);
}

.info .font2 {
  color: #9f9f9f;
  font-size: 24px;
  margin-top: 15px;
}

.background {
  position: absolute;
  top: 30%;
  left: 45%;
}

.background img {
  width: 80%;
  height: 80%;
  filter: blur(40px);
}
.detail_0 {
  z-index: 1;
  width: 50%;
  padding-bottom: 40px;
  border-radius: 5px;
  background-color: #ffffff;
  overflow: hidden;
}
.detail {
  z-index: 1;
  width: 50%;
  padding-bottom: 40px;
  border-radius: 5px;
  background-color: #ffffff;
  overflow: hidden;
}

.list {
  width: 100%;
  height: 50%;
  display: flex;
  flex-wrap: wrap;
  padding-left: 30px;
  padding-right: 30px;
}
.list-item {
  flex: 1 1 calc(30% - 30px);
  margin-left: 10px;
  margin-right: 10px;
  max-width: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
}
.m {
  width: 90%;
  height: 90%;
  background-color: #fafafa;
  padding: 20px;
  padding-bottom: 0px;
  border-radius: 12px;
}
.m img {
  height: 40%;
}
.m .font1 {
  font-size: 16px;
  color: #505050;
}
.m .font2 {
  font-size: 24px;
  color: #c7242f;
}
</style>
