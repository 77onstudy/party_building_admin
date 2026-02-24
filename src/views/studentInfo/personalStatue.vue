<template>
  <div>
    <div class="topBar">
      <el-input
        v-model="schoolNumber"
        size="large"
        class="numberInput"
        placeholder="输入学号"
      />
      <div class="confirm">
        <el-button auto-insert-space @click="toSearch" class="redBtn"
          >查询</el-button
        >
      </div>
    </div>
    <div class="mainView">
      <el-table
        v-if="studentInfo"
        :data="[studentInfo]"
        style="width: 100%; margin-top: 20px; margin-bottom: 20px"
        stripe
        class="student-table"
      >
        <el-table-column
          prop="uname"
          label="姓名"
          align="center"
        ></el-table-column>
        <el-table-column
          prop="stuNum"
          label="学号"
          align="center"
        ></el-table-column>
        <el-table-column
          prop="partyBranchName"
          label="党支部"
          align="center"
        ></el-table-column>
      </el-table>
      <el-table
        :data="processMap"
        style="width: 100%; height: 100%"
        :row-key="(row) => row.processId"
      >
        <el-table-column prop="label" align="center" label="节点名称" />
        <el-table-column prop="type" align="center" label="节点类型"
          ><template #default="scope">
            {{ fileNodeIds.includes(scope.row.processId) ? "文件" : "状态" }}
          </template></el-table-column
        >
        <el-table-column prop="status" align="center" label="节点状态">
          <template #default="scope">
            <span
              :style="{
                color: scope.row.status === '已通过' ? '#21b339' : '#c7242f',
                textDecoration: 'underline',
                cursor: 'pointer',
              }"
              @click="
                scope.row.status === '未通过'
                  ? handleStatue(scope.row)
                  : cancelStatue(scope.row)
              "
            >
              {{ scope.row.status }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="comments" align="center" label="备注">
          <template #default="scope">
            <div>
              <div
                v-for="(item, index) in parseAndDisplayComments(
                  scope.row.comments
                )"
                :key="index"
              >
                {{ item }}
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="detail" align="center" label="详情"
          ><template #default="scope">
            <div v-if="scope.row.hasFiles">
              <a
                @click="viewFile(scope.row)"
                style="color: #c7242f; cursor: pointer"
                >查看文件</a
              >
            </div>
            <div v-else>
              {{ scope.row.times }}
            </div>
          </template></el-table-column
        >
        <el-table-column prop="passAt" align="center" label="状态变更时间"
          ><template #default="scope">
            <div
              v-if="
                keyNode.some((kn) => kn.stage === scope.row.processId) &&
                scope.row.status === '已通过'
              "
            >
              <!-- 仅对关键节点显示下拉框 -->
              <el-select
                v-model="scope.row.passAt"
                placeholder="请选择时间"
                popper-append-to-body="false"
                @focus="showTimePicker(scope.row, $event)"
                ><el-option
                  :label="passAt"
                  :value="scope.row.passAt"
                ></el-option>
              </el-select>
            </div>
            <div v-else>
              {{ "" }}
            </div>
          </template></el-table-column
        >
      </el-table>
    </div>
    <!----------------------------------------弹窗1------------------------------------------->
    <el-dialog v-model="visible" title="请填写状态变更时间：" width="35%">
      <div class="modal">
        <el-table
          style="width: 100%; margin: 10px"
          max-height="60vh"
          size="medium"
          :cell-style="{ padding: '8px', fontSize: '14px' }"
          :data="selectData"
          :header-cell-style="{
            background: '#FFF8F9',
            color: '#2F2F2F',
            fontSize: '14px',
          }"
        >
          <el-table-column prop="label" label="节点名称" min-width="70%">
          </el-table-column>
          <el-table-column label="状态变更时间" prop="passAt">
            <template #default="scope">
              <el-date-picker
                type="datetime"
                size="large"
                v-model="tempPassAt"
                format="YYYY-MM-DD-HH:mm"
                value-format="YYYY-MM-DDTHH:mm:ss.000Z"
              ></el-date-picker>
            </template>
          </el-table-column>
        </el-table>

        <div class="modal-tail">
          <el-button
            color="#c7242f"
            @click="confirmUpdateBatch()"
            style="
              width: 90px;
              height: 35px;
              line-height: 35px;
              margin-top: 10px;
              margin-bottom: 3px;
            "
            >确认更改</el-button
          >
        </div>
      </div>
    </el-dialog>
    <!----------------------------------------弹窗2------------------------------------------->
    <el-dialog
      v-model="visible_confirm"
      title="操作确认"
      width="25%"
      :before-close="handleClose"
    >
      <div class="dialog-content" v-if="curoperate == '通过'">
        确定要通过节点“{{ selectData[selectData.length - 1].label }}”吗？
      </div>

      <div class="dialog-content" v-if="curoperate == '撤销'">
        确定要撤销节点“{{ selectData[selectData.length - 1].label }}”吗？
      </div>

      <template v-slot:footer>
        <div style="text-align: center; margin-bottom: 15px; font-size: 14px">
          <el-button
            @click="visible_confirm = false"
            style="width: 60px; height: 30px"
            >取消</el-button
          >
          <el-button
            type="primary"
            @click="confirmUpdateBatch"
            style="width: 60px; height: 30px"
            >确定</el-button
          >
        </div>
        <div
          style="
            color: #c7242f;
            margin-top: 5px;
            margin-bottom: 10px;
            text-align: center;
          "
        ></div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { getUserInfo } from "../../api/user.ts";
import {
  getProcess,
  initStudentsStatue,
  getAllFile,
} from "../../api/studentInfo.ts";
import { ElMessage } from "element-plus";
export default {
  data() {
    return {
      schoolNumber: "",
      tempPassAt: null,
      statusList: [],
      selectData: [],
      username: "",
      studentInfo: null,
      // 节点类型
      visible: false,
      visible_confirm: false,
      // 接口参数
      userid: 0,
      progressId: 0,
      statues: 1,
      passAt: null,
      showTimePickerDropdown: false,
      curoperate: "通过",
      // 关键节点
      keyNode: [
        {
          label: "递交入党申请书",
          value: 0,
          stage: 0,
        },
        {
          label: "群团组织推优",
          value: 1,
          stage: 3,
        },
        {
          label: "入党积极分子",
          value: 4,
          stage: 6,
        },
        {
          label: "发展对象",
          value: 8,
          stage: 15,
        },
        {
          label: "政审",
          value: 2,
          stage: 17,
        },
        {
          label: "党员发展大会",
          value: 8,
          stage: 24,
        },
      ],
      processMap: [], // 表格数据
      fileNodeIds: [0, 8, 18, 23, 33, 30], // 文件类型
      options_little: [
        {
          label: "递交入党申请书",
          value: 0,
          stage: 0,
        },
        {
          label: "入党申请人",
          value: 1,
          stage: 1,
        },
        {
          label: "参加入党申请人学习小组",
          value: 0,
          stage: 2,
        },
        {
          label: "群团组织推优",
          value: 1,
          stage: 3,
        },
        {
          label: "通过网上申请人培训",
          value: 2,
          stage: 4,
        },
        {
          label: "支委会审议并上报支部党委组织",
          value: 3,
          stage: 5,
        },
        {
          label: "入党积极分子",
          value: 4,
          stage: 6,
        },
        {
          label: "通过院级积极分子培训",
          value: 0,
          stage: 7,
        },
        {
          label: "按季度递交思想汇报",
          value: 1,
          stage: 8,
        },
        {
          label: "确定培养联系人",
          value: 2,
          stage: 9,
        },
        {
          label: "支部考察",
          value: 3,
          stage: 10,
        },
        {
          label: "听取党员意见",
          value: 4,
          stage: 11,
        },
        {
          label: "征求群众意见",
          value: 5,
          stage: 12,
        },
        {
          label: "征求党小组、联系人意见",
          value: 6,
          stage: 13,
        },
        {
          label: "支部会讨论并上报上级党委备案",
          value: 7,
          stage: 14,
        },
        {
          label: "发展对象",
          value: 8,
          stage: 15,
        },
        {
          label: "确定2名正式党员为介绍人",
          value: 0,
          stage: 16,
        },

        {
          label: "政审",
          value: 2,
          stage: 17,
        },
        {
          label: "撰写个人自传",
          value: 1,
          stage: 18,
        },
        {
          label: "通过发展对象党校培训",
          value: 3,
          stage: 19,
        },
        {
          label: "材料齐全",
          value: 4,
          stage: 20,
        },
        {
          label: "支部综合审查",
          value: 5,
          stage: 21,
        },
        {
          label: "上级党委预审并公示",
          value: 6,
          stage: 22,
        },
        {
          label: "填写入党志愿书",
          value: 7,
          stage: 23,
        },
        {
          label: "党员发展大会",
          value: 8,
          stage: 24,
        },
        {
          label: "党委谈话、审批",
          value: 9,
          stage: 25,
        },
        {
          label: "报再上一级党委组织部门备案",
          value: 10,
          stage: 26,
        },
        {
          label: "中共预备党员",
          value: 11,
          stage: 27,
        },
        {
          label: "入党宣誓",
          value: 0,
          stage: 28,
        },
        {
          label: "通过预备党员培训",
          value: 1,
          stage: 29,
        },
        {
          label: "季度递交个人小结",
          value: 2,
          stage: 30,
        },
        {
          label: "参加组织生活",
          value: 3,
          stage: 31,
        },
        {
          label: "支部按季度进行考察",
          value: 4,
          stage: 32,
        },
        {
          label: "提出转正申请",
          value: 5,
          stage: 33,
        },
        {
          label: "征求党员、群众意见",
          value: 6,
          stage: 34,
        },
        {
          label: "听取党小组、介绍人意见",
          value: 7,
          stage: 35,
        },
        {
          label: "转正公示",
          value: 8,
          stage: 36,
        },
        {
          label: "转正大会",
          value: 9,
          stage: 37,
        },
        {
          label: "党委审批",
          value: 10,
          stage: 38,
        },
        {
          label: "党员书记谈话",
          value: 11,
          stage: 39,
        },
        {
          label: "中共党员",
          value: 12,
          stage: 40,
        },
      ],
    };
  },
  methods: {
    showTimePicker(row, event) {
      event.preventDefault();
      if (
        this.keyNode.some((kn) => kn.stage === row.processId) &&
        row.status === "已通过"
      ) {
        this.selectData = [row];
        this.tempPassAt = row.passAt;
        //console.log(this.tempPassAt);
        this.curoperate = "通过";
        this.visible = true;
      }
    },
    viewFile(row) {
      getAllFile(this.userid)
        .then((res) => {
          console.log(res);
          let fileType = this.fileNodeIds.indexOf(row.processId) + 1;
          const foundObjects = res.data.filter((obj) => obj.type === fileType);

          if (foundObjects.length > 0) {
            let aggregatedData = foundObjects.map((foundObject) => {
              return {
                id: foundObject.id,
                userName: this.username,
                sno: this.schoolNumber,
                createAt: foundObject.createAt,
                type: fileType,
                title: foundObject.title,
                content: foundObject.content,
                attachment: foundObject.attachment,
              };
            });
            this.$router.push({
              path: "/studentInfo/fileCheck",
              state: { objects: aggregatedData },
            });
          } else {
            // 如果没有找到任何文件，不跳转，只显示错误信息
            ElMessage.error("没有找到相应文件");
          }
        })
        .catch((error) => {
          console.error("文件获取失败", error);
          ElMessage.error("文件获取失败");
        });
    },
    // 重新获取当前学生信息(刷新)
    refresh() {
      const keyNodeMap = this.keyNode.reduce((acc, item) => {
        acc[item.stage] = true;
        return acc;
      }, {});
      getProcess(this.userid).then((res) => {
        ElMessage.success("更新学生信息成功");
        const responseMap = res.data.reduce((acc, item) => {
          acc[item.processId] = item; // 使用processId作为键
          return acc;
        }, {});
        this.processMap = this.options_little.map((option) => {
          const isKeyNode = keyNodeMap.hasOwnProperty(option.stage);
          const rawDate =
            isKeyNode && responseMap[option.stage]
              ? responseMap[option.stage].passAt
              : null;
          const formattedDate = rawDate ? this.formatDate(rawDate) : null; // 格式化日期

          return {
            processId: option.stage,
            label: option.label,
            status:
              responseMap[option.stage] &&
              responseMap[option.stage].status === 1
                ? "已通过"
                : "未通过",
            comments: responseMap[option.stage]
              ? responseMap[option.stage].comments
              : "",
            passAt: formattedDate,
          };
        });
      });
    },
    confirmUpdateBatch() {
      const statusToSet = this.curoperate === "撤销" ? 0 : 1;
      const updateData = this.selectData.map((item) => ({
        userId: this.userid,
        progressId: item.processId,
        status: statusToSet,
        passAt: this.tempPassAt,
      }));
      this.tempPassAt = null;
      //console.log(updateData);
      initStudentsStatue(updateData)
        .then((res) => {
          //console.log(res);
          if (res.msg == "成功") {
            ElMessage.success(res.msg);
            this.refresh();
          } else {
            ElMessage.warning(res.msg);
          }
        })
        .catch((error) => {
          console.error("请求失败", error);
        });
      this.visible = false;
      this.visible_confirm = false;
    },
    handleStatue(clickedRow) {
      this.selectData = [];
      this.tempPassAt = null;
      // 从processMap中找到所有未通过的节点，直到点击的当前节点
      for (const row of this.processMap) {
        if (row.status === "未通过") {
          this.selectData.push(row);
          if (row.processId === clickedRow.processId) break;
        }
      }
      //console.log(this.selectData);
      this.curoperate = "通过";
      this.visible_confirm = true;
    },
    cancelStatue(clickedRow) {
      this.selectData = [];
      this.tempPassAt = null;

      // 从processMap尾部开始遍历
      for (let i = this.processMap.length - 1; i >= 0; i--) {
        const row = this.processMap[i];
        if (row.status === "已通过") {
          this.selectData.push(row);
          if (row.processId === clickedRow.processId) {
            break;
          }
        }
      }
      this.curoperate = "撤销";
      this.visible_confirm = true;
    },
    handleClick(row) {
      this.selectData = [row];
      this.visible = true;
    },
    formatDate(dateString) {
      const date = new Date(dateString);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;
      const day = date.getDate();
      return `${year}-${month}-${day}`;
    },
    toSearch() {
      if (!this.schoolNumber) {
        ElMessage.warning("请输入学号");
        return;
      }
      const keyNodeMap = this.keyNode.reduce((acc, item) => {
        acc[item.stage] = true;
        return acc;
      }, {});

      getUserInfo(this.schoolNumber).then((res) => {
        console.log(res.data);
        this.studentInfo = res.data;
        if (res.data.uid) {
          this.userid = res.data.uid;
          this.username = res.data.uname;
          getProcess(res.data.uid).then((res) => {
            ElMessage.success("获取学生信息成功");
            console.log(res);
            //console.log("学生信息");
            const responseMap = res.data.reduce((acc, item) => {
              acc[item.processId] = item; // 使用processId作为键
              return acc;
            }, {});
            this.processMap = this.options_little.map((option) => {
              const isKeyNode = keyNodeMap.hasOwnProperty(option.stage);
              const rawDate =
                isKeyNode && responseMap[option.stage]
                  ? responseMap[option.stage].passAt
                  : null;
              const formattedDate = rawDate ? this.formatDate(rawDate) : null; // 格式化日期
              const nodeData = responseMap[option.stage];
              const hasFiles =
                nodeData && nodeData.htds && nodeData.htds.length > 0;

              const examResultDetails =
                nodeData &&
                nodeData.examResultDetails &&
                nodeData.examResultDetails.length > 0
                  ? nodeData.examResultDetails[0]
                  : null;

              const times =
                examResultDetails && examResultDetails.examTimes
                  ? "期数：" + examResultDetails.examTimes
                  : "";

              let comments =
                nodeData && nodeData.comments ? nodeData.comments : "";
              if (
                (!comments | comments == "通过：20课") &&
                examResultDetails &&
                examResultDetails.detailScore
              ) {
                comments = examResultDetails.detailScore;
              }

              return {
                processId: option.stage,
                label: option.label,
                status:
                  responseMap[option.stage] &&
                  responseMap[option.stage].status === 1
                    ? "已通过"
                    : "未通过",
                comments: comments,
                passAt: formattedDate,
                hasFiles: hasFiles,
                times: times,
              };
            });
            console.log(this.processMap);
          });
        } else {
          ElMessage.warning("获取学生信息失败，请检查输入的学号");
        }
      });
    },
    parseAndDisplayComments(comments) {
      // 检查是否是数组格式
      if (comments.startsWith("[") && comments.endsWith("]")) {
        try {
          // 解析数组
          const parsed = JSON.parse(comments);
          if (Array.isArray(parsed)) {
            return [
              `实践成绩：${parsed[0] || "暂无"}`,
              `论文成绩：${parsed[1] || "暂无"}`,
              `笔试成绩：${parsed[2] || "暂无"}`,
            ];
          }
        } catch (error) {
          console.error("解析错误", error);
        }
      }
      // 不是数组，直接返回文本
      return [comments];
    },
  },
};
</script>

<style scoped>
.topBar {
  display: flex;
  justify-content: center;
}
.confirm :deep(.el-button) {
  background: #c7242f;
  border-radius: 10px;
  padding: 0 30px;
  height: 100%;
  font-size: 18px;
  color: #ffffff;
  display: inline-block;
  margin-left: 45px;
}
.numberInput {
  text-align: center;
  width: 500px;
  --el-input-height: 50px;
  line-height: 160px !important;
  font-size: 22px !important;
}
.numberInput :deep(.el-input__inner) {
  text-align: center;
}
.mainView {
  margin-top: 40px;
}
.modal {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
}
.modal-tail {
  width: 100%;
  height: 70px;
  display: flex;
  flex-direction: column;
  align-items: center;
  z-index: 10;
}
.student-table {
  margin-bottom: 40px; /* 调整这个值以增加或减少间距 */
}
</style>