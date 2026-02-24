<template>
  <div>
    <div class="title-bar">
      <div @click="goBack" class="back-btn noSelect"></div>
      <p class="detail-name">{{ examTitle }}</p>
    </div>

    <div class="section-header">
      <p class="text-title">学生成绩管理</p>
      <div class="search">
        <el-input
          style="flex: 2"
          placeholder="请输入学号"
          @keyup.enter="search"
          v-model="input"
          ref="snoInput"
        ></el-input>
        <el-button type="danger" style="margin-left: 10px" @click="search"
          >搜索</el-button
        >
        <el-button
          type="danger"
          style="margin-left: 10px"
          @click="updateAllScoreInExcel"
          v-if="!isUpdating"
          >更新成绩文件</el-button
        >
        <el-button v-else type="danger" style="margin-left: 10px" disabled
          >正在更新</el-button
        >
        <el-button
          type="danger"
          style="margin-left: 10px"
          @click="downloadScore"
          >导出</el-button
        >
      </div>
    </div>

    <!--学生成绩table展示部分-->
    <el-table
      v-if="tableData[0] != null"
      :data="tableData"
      header-cell-class-name="table-header"
      empty-text="暂无数据"
      style="width: 100%; margin-bottom: 10px"
    >
      <el-table-column prop="stuName" label="姓名" />
      <el-table-column prop="sno" label="学号" />
      <el-table-column prop="paperScore" label="论文成绩" />
      <el-table-column prop="practiceScore" label="实践成绩" />
      <el-table-column label="理论测试">
        <template #default="scope">
          {{ scope.row.isPassTest ? "通过" : "未通过" }}
        </template>
      </el-table-column>

      <el-table-column label="选修">
        <template #default="scope">
          <el-tooltip
            v-if="scope.row.courses?.[0]"
            class="item"
            effect="dark"
            :content="scope.row.courses[0].courseName"
            placement="top"
          >
            <span>{{
              scope.row.courses[0].score != null
                ? scope.row.courses[0].score
                : ""
            }}</span>
          </el-tooltip>
        </template>
      </el-table-column>

      <el-table-column label="必修1">
        <template #default="scope">
          <el-tooltip
            v-if="scope.row.courses?.[1]"
            class="item"
            effect="dark"
            :content="scope.row.courses[1].courseName"
            placement="top"
          >
            <span>{{
              scope.row.courses[1].score != null
                ? scope.row.courses[1].score
                  ? "通过"
                  : "未通过"
                : ""
            }}</span>
          </el-tooltip>
        </template>
      </el-table-column>

      <el-table-column label="必修2">
        <template #default="scope">
          <el-tooltip
            v-if="scope.row.courses?.[2]"
            class="item"
            effect="dark"
            :content="scope.row.courses[2].courseName"
            placement="top"
          >
            <span>{{
              scope.row.courses[2].score != null
                ? scope.row.courses[2].score
                  ? "通过"
                  : "未通过"
                : ""
            }}</span>
          </el-tooltip>
        </template>
      </el-table-column>

      <el-table-column label="必修3">
        <template #default="scope">
          <el-tooltip
            v-if="scope.row.courses?.[3]"
            class="item"
            effect="dark"
            :content="scope.row.courses[3].courseName"
            placement="top"
          >
            <span>{{
              scope.row.courses[3].score != null
                ? scope.row.courses[3].score
                  ? "通过"
                  : "未通过"
                : ""
            }}</span>
          </el-tooltip>
        </template>
      </el-table-column>

      <el-table-column label="操作">
        <template #default="scope">
          <el-button @click="openEditDialog(scope.row)"> 修改 </el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-table v-else>暂无数据</el-table>

    <el-pagination
      v-model:current-page="currentPage"
      :page-size="15"
      layout="total, prev, pager, next, jumper"
      @current-change="handleCurrentChange"
      :total="total"
    />

    <!--====================================================== 弹窗 ================================================-->
    <!--TODO: 加上三个课成绩修改 -->
    <el-dialog v-model="dialogVisible" title="修改学生成绩" width="600px">
      <el-form :model="editableData" label-width="100px">
        <el-form-item label="学生姓名"
          >：
          {{ editableData.stuName }}
        </el-form-item>
        <el-form-item label="学生学号"
          >：
          {{ editableData.sno }}
        </el-form-item>

        <!-- 选择要修改的内容 -->
        <el-form-item label="成绩科目">
          <el-select
            v-model="selectedOption"
            placeholder="请选择需要修改成绩的项目"
          >
            <el-option label="论文" value="paperScore"></el-option>
            <el-option label="实践" value="practiceScore"></el-option>
            <el-option label="理论测试" value="isPassTest"></el-option>
            <el-option
              label="选修"
              value="electiveCourse"
              v-if="editableData.courses && editableData.courses.length > 0"
            ></el-option>
            <el-option
              label="必修1"
              value="requiredCourse1"
              v-if="editableData.courses && editableData.courses.length > 0"
            ></el-option>
            <el-option
              label="必修2"
              value="requiredCourse2"
              v-if="editableData.courses && editableData.courses.length > 0"
            ></el-option>
            <el-option
              label="必修3"
              value="requiredCourse3"
              v-if="editableData.courses && editableData.courses.length > 0"
            ></el-option>
          </el-select>
        </el-form-item>

        <!-- 论文和实践分数输入框 -->
        <el-form-item v-if="selectedOption === 'paperScore'" label="论文成绩">
          <el-input v-model="editableData.paperScore" />
        </el-form-item>
        <el-form-item
          v-if="selectedOption === 'practiceScore'"
          label="实践成绩"
        >
          <el-input v-model="editableData.practiceScore" />
        </el-form-item>

        <!-- 理论测试选择 -->
        <el-form-item v-if="selectedOption === 'isPassTest'" label="理论测试">
          <el-select v-model="editableData.isPassTest">
            <el-option label="通过" :value="true"></el-option>
            <el-option label="未通过" :value="false"></el-option>
          </el-select>
        </el-form-item>

        <!-- 选修和必修课程名称和成绩 -->
        <el-form-item
          v-if="
            [
              'electiveCourse',
              'requiredCourse1',
              'requiredCourse2',
              'requiredCourse3',
            ].includes(selectedOption)
          "
          label="课程名称"
        >
          <p>{{ getCourseName(selectedOption) }}</p>
        </el-form-item>

        <el-form-item v-if="selectedOption === 'electiveCourse'" label="成绩">
          <el-input
            v-model="editableData.courses[getSelectedCourseIndex()].score"
            placeholder="请输入选修课程成绩"
          />
        </el-form-item>

        <el-form-item
          v-else-if="
            ['requiredCourse1', 'requiredCourse2', 'requiredCourse3'].includes(
              selectedOption
            )
          "
          label="成绩"
        >
          <el-select
            v-model="editableData.courses[getSelectedCourseIndex()].score"
          >
            <el-option label="通过" :value="1"></el-option>
            <el-option label="未通过" :value="0"></el-option>
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitEdit">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>
  
  <script>
import {
  getAllStudentScore,
  getTrainDetail,
  getSingleStudentScore,
  updateOneScore,
  updateAllScoreInExcel,
  downloadScore,
} from "@/api/probationary.ts";
import { ElMessage } from "element-plus";
import { ref } from "vue";

export default {
  data() {
    return {
      examTitle: "",
      term: 0,
      tableData: [],
      dialogVisible: false,
      editableData: {
        stuName: "",
        sno: "",
        paperScore: "",
        practiceScore: "",
        isPassTest: null,
        courseScore: null,
      },
      selectedOption: "",
      currentIndex: -1,
      currentPage: 1,
      total: 0,
      input: "",
      isUpdating: false,
    };
  },
  methods: {
    getCourseName(option) {
      const courseIndexMap = {
        electiveCourse: 0,
        requiredCourse1: 1,
        requiredCourse2: 2,
        requiredCourse3: 3,
      };
      const index = courseIndexMap[option];
      return this.editableData.courses?.[index]?.courseName || "无数据";
    },
    getSelectedCourseIndex() {
      const courseIndexMap = {
        electiveCourse: 0,
        requiredCourse1: 1,
        requiredCourse2: 2,
        requiredCourse3: 3,
      };
      return courseIndexMap[this.selectedOption];
    },
    search(event) {
      // 监听回车键
      const sno = this.input;
      if (sno) {
        getSingleStudentScore(this.term, this.currentPage, sno).then((res) => {
          if (res.code === 0) {
            this.tableData = res.data.data.map((student) => {
              // 排序 courses，将选修课（type: true）放在第一个
              if (student.courses) {
                student.courses.sort((a, b) => {
                  return b.type - a.type;
                });
              }
              return student;
            });
            this.total = res.data.total;
            console.log(this.tableData);
          } else {
            ElMessage.error("未找到该学号的学生信息");
            this.tableData = [];
            this.total = 0;
          }
        });
      } else {
        this.refresh();
      }
    },
    handleCurrentChange(val) {
      this.currentPage = val;
      this.refresh();
    },
    getDetail() {
      if (this.$route.params.id) {
        getTrainDetail(this.$route.params.id).then(
          ({ code: code, data: res }) => {
            //console.log(res);
            if (code === 0) {
              this.term = res.term;
              this.examTitle = "第" + res.term + "期预备党员培训";
              this.refresh();
            }
          }
        );
      }
    },
    goBack() {
      if (this.$router.options.history.state.back) {
        this.$router.back();
      } else {
        this.$router.push("/examinationAndClass/applicantsTraining");
      }
    },
    openEditDialog(row) {
      this.editableData = { ...row }; // 克隆对象
      this.dialogVisible = true;
      this.currentIndex = this.tableData.findIndex(
        (item) => item.sno === row.sno
      );
    },
    submitEdit() {
      const isCourse = [
        "electiveCourse",
        "requiredCourse1",
        "requiredCourse2",
        "requiredCourse3",
      ].includes(this.selectedOption)
        ? 1
        : 0;
      let score = null;
      if (this.selectedOption === "paperScore") {
        score = this.editableData.paperScore;
      } else if (this.selectedOption === "practiceScore") {
        score = this.editableData.practiceScore;
      } else if (this.selectedOption === "isPassTest") {
        score = this.editableData.isPassTest ? "1" : "0";
      } else if (this.selectedOption === "electiveCourse") {
        score = this.editableData.courses[this.getSelectedCourseIndex()].score;
      } else {
        score = this.editableData.courses[this.getSelectedCourseIndex()].score
          ? "1"
          : "0";
      }

      // 设置 courseId 和 modifyId 值
      const courseId =
        isCourse === 1
          ? this.editableData.courses[this.getSelectedCourseIndex()].cid
          : null;
      let modifyId = null;
      if (isCourse === 0) {
        modifyId =
          this.selectedOption === "paperScore"
            ? "1"
            : this.selectedOption === "practiceScore"
            ? "2"
            : this.selectedOption === "isPassTest"
            ? "3"
            : null;
      }

      // 构造请求参数

      const params = {
        studentId: this.editableData.studentId,
        term: this.term,
        score: score,
        courseId: courseId,
        modifyId: modifyId,
      };

      // 调用接口
      updateOneScore(isCourse, params)
        .then((response) => {
          if (response.code === 0) {
            ElMessage.success("成绩修改成功");
            this.dialogVisible = false;
            this.refresh();
          } else {
            ElMessage.error("修改失败，请重试");
          }
        })
        .catch((error) => {
          ElMessage.error("请求失败，请检查网络连接");
        });
    },
    resetDialogData() {
      this.selectedOption = "";
      this.editableData = {
        stuName: "",
        sno: "",
        paperScore: "",
        practiceScore: "",
        isPassTest: null,
        courseScore: null,
      };
    },
    refresh() {
      console.log(this.currentPage);
      getAllStudentScore(this.term, this.currentPage).then((res) => {
        if (res.code === 0) {
          this.tableData = res.data.data.map((student) => {
            // 排序 courses，将选修课（type: true）放在第一个
            if (student.courses) {
              student.courses.sort((a, b) => {
                return b.type - a.type;
              });
              if (student.courses.type) {
                if (!student.courses.some((course) => course.type === true)) {
                  student.courses.unshift({
                    score: null,
                    type: true,
                  });
                }
              }
            }
            return student;
          });
          this.total = res.data.total;
        }
      });
    },
    downloadScore() {
      downloadScore(this.term).then((res) => {
        let result = res;
        let blob = new Blob([result], { type: "application/vnd.ms-excel" });
        let url = window.URL.createObjectURL(blob);
        let link = document.createElement("a");
        link.download = "第" + this.term + "期预备党员成绩数据.xls";
        link.href = url;
        link.click();
      });
    },
    updateAllScoreInExcel() {
      // Disable the button
      this.isUpdating = true;

      // Store the timestamp in localStorage
      const now = Date.now();
      localStorage.setItem("updateAllScoreTimestamp", now);

      updateAllScoreInExcel(this.term)
        .then((response) => {
          if (response.code === 0) {
            ElMessage.success(response.msg);
          } else {
            ElMessage.error(response.msg);
            this.isUpdating = false;
            localStorage.removeItem("updateAllScoreTimestamp");
          }
        })
        .catch(() => {
          ElMessage.error(response.msg);
          this.isUpdating = false;
          localStorage.removeItem("updateAllScoreTimestamp");
        })
        .finally(() => {
          setTimeout(() => {
            this.isUpdating = false;
            localStorage.removeItem("updateAllScoreTimestamp");
          }, 120000);
        });
    },

    checkUpdateButtonState() {
      const storedTimestamp = localStorage.getItem("updateAllScoreTimestamp");
      if (storedTimestamp) {
        const timeElapsed = Date.now() - parseInt(storedTimestamp, 10);
        if (timeElapsed < 120000) {
          this.isUpdating = true;
          setTimeout(() => {
            this.isUpdating = false;
            localStorage.removeItem("updateAllScoreTimestamp");
          }, 120000 - timeElapsed);
        } else {
          localStorage.removeItem("updateAllScoreTimestamp");
        }
      }
    },
  },
  watch: {
    $route() {
      this.getDetail();
    },
    dialogVisible(val) {
      if (!val) {
        this.resetDialogData();
      }
    },
  },
  created() {
    this.getDetail();
    this.checkUpdateButtonState();
  },
};
</script>
  
  <style scoped>
.detail-name {
  font-size: 21px;
}

.text-title {
  font-size: 24px;
  margin: 15px 0;
  margin-bottom: 5px;
}

.title-bar {
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-bottom: 20px;
}

.back-btn {
  background: url("@/assets/back.svg") center center / 100% no-repeat;
  height: 40px;
  width: 40px;
  cursor: pointer;
  border-radius: 6px;
  margin-right: 20px;
}

.back-btn:active {
  filter: brightness(0.9);
}
.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.search {
  width: 35%;
  display: flex;
  flex-direction: row;
}
</style>