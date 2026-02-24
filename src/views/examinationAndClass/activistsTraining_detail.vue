<template>
  <div>
    <div class="title-bar">
      <div @click="goBack" class="back-btn noSelect"></div>
      <p class="detail-name">{{ examTitle }}</p>
    </div>
    <div class="top-info">
      <el-select
        v-if="hasInit"
        v-model="college"
        :disabled="!superManager"
        size="large"
        placeholder="筛选学院"
        @change="changeCollege"
        class="topSearch"
        clearable
        ><el-option
          v-for="item in collegeOptions"
          :key="item.id"
          :label="item.collegeName"
          :value="item.id"
        />
      </el-select>
      <div v-else></div>
      <div class="right-action">
        <el-input
          v-model="search"
          placeholder="搜索关键词"
          size="large"
          class="topSearch"
        />
        <template v-if="hasInit">
          <div class="pass"> 报名人数：{{signupCount}}</div>
        <div class="pass">通过人数：{{ passCount }}</div>
          <div class="confirm">
            <el-button auto-insert-space @click="toEnter" class="redBtn"
              >录入成绩</el-button
            >
          </div>
          <div class="confirm" v-if="!superManager">
            <el-button auto-insert-space @click="toExportSign" class="redBtn"
              >导出报名数据</el-button
            >
          </div>
          <div class="confirm">
            <el-button auto-insert-space @click="toExport" class="redBtn"
              >导出成绩数据</el-button
            >
          </div>
        </template>
        <template v-else>
          <div class="confirm">
            <el-button auto-insert-space @click="toExportSign" class="redBtn"
              >导出报名数据</el-button
            >
          </div>
          <div class="confirm">
            <el-button auto-insert-space @click="toExport" class="redBtn"
              >导出成绩数据</el-button
            >
          </div>
        </template>
      </div>
    </div>
    <template v-if="hasInit">
      <el-table
        :data="
          examData.filter(
            (data) =>
              !search ||
              data.name.toLowerCase().includes(search.toLowerCase()) ||
              data.sno.toLowerCase().includes(search.toLowerCase()) ||
              data.major.toLowerCase().includes(search.toLowerCase()) ||
              data.detailScore.toLowerCase().includes(search.toLowerCase()) ||
              (data.status === 1 ? '合格' : '不合格').includes(
                search.toLowerCase()
              ) ||
              (
                statueList[data.status] +
                (data.comments ? '（' + data.comments + '）' : '')
              )
                .toLowerCase()
                .includes(search.toLowerCase())
          )
        "
        header-cell-class-name="table-header"
        empty-text="暂无数据"
        style="width: 100%"
      >
        <el-table-column label="姓名" prop="name"></el-table-column>
        <el-table-column label="学号" prop="sno"></el-table-column>
        <el-table-column label="专业" prop="major"></el-table-column>
        <el-table-column label="论文"
          ><template #default="scope">{{
            scope.row.detailScore.split(",")[0].slice(1)
          }}</template></el-table-column
        >
        <el-table-column label="实践"
          ><template #default="scope">{{
            scope.row.detailScore.split(",")[1].slice(0)
          }}</template></el-table-column
        >
        <el-table-column label="考试"
          ><template #default="scope">{{
            scope.row.detailScore.split(",")[2].slice(0).split("]")[0]
          }}</template></el-table-column
        >
        <el-table-column label="状态">
          <template #default="scope">{{
            scope.row.status === 1 ? "合格" : "不合格"
          }}</template>
        </el-table-column>
        <el-table-column label="考试状态"
          ><template #default="scope">{{
            statueList[scope.row.status] +
            (scope.row.comments ? "（" + scope.row.comments + "）" : "")
          }}</template></el-table-column
        >
        <!-- 修改学生成绩 -->
        <el-table-column label="操作">
          <template #default="scope">
            <el-button
              type="primary"
              size="small"
              @click="editGrade(scope.row)"
              >修改成绩</el-button
            >
          </template>
        </el-table-column>
      </el-table>
      <el-pagination
        v-if="examData.length > 0"
        class="pagination"
        background
        layout="prev, pager, next, jumper"
        :total="itemTotalCount"
        :page-size="50"
        :current-page="currentPage"
        @update:current-page="(page) => changePage(page)"
      />
    </template>
    <template v-else>
      <el-table
        :data="
          collegeData.filter(
            (data) =>
              !search ||
              data.collegeName.toLowerCase().includes(search.toLowerCase()) ||
              collegeStatueList[data.status]
                .toLowerCase()
                .includes(search.toLowerCase())
          )
        "
        header-cell-class-name="table-header"
        empty-text="暂无数据"
        style="width: 100%"
      >
        <el-table-column label="学院" prop="collegeName"></el-table-column>
        <el-table-column label="当前状态"
          ><template #default="scope">
            {{ collegeStatueList[scope.row.status] }}
          </template></el-table-column
        >
        <el-table-column align="center" label="操作">
          <template #default="scope">
            <el-button auto-insert-space @click="toInit(scope.row.collegeId)"
              >查看</el-button
            >
          </template>
        </el-table-column>
      </el-table>
    </template>
  <!-- 弹出修改成绩页面 -->
  <el-dialog v-model="editDialog" title="修改学生成绩" width="600px">
      <el-form :model="editForm" label-width="100px" class="edit-form">
        <el-form-item label="姓名">
          <el-input v-model="editForm.name" disabled />
        </el-form-item>
        <el-form-item label="学号">
          <el-input v-model="editForm.sno" disabled />
        </el-form-item>
        <el-form-item label="专业">
          <el-input v-model="editForm.major" disabled />
        </el-form-item>
        <el-form-item label="论文">
          <el-input v-model="editForm.paper" type="number"/>
        </el-form-item>
        <el-form-item label="实践">
          <el-input v-model="editForm.practice" type="number"/>
        </el-form-item>
        <el-form-item label="考试">
          <el-input v-model="editForm.test" type="number"/>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button type="primary" @click="submitForm">
        确认
        </el-button>
        <el-button @click="closeDialog">
        取消
        </el-button>
      </template>     
  </el-dialog>

  </div>
</template>

<script>
import { ElMessage } from "element-plus";
import {
  getExamResults,
  getExam,
  getExcel,
  getCollegeStatue,
  getExcelSign,
  getPass,
} from "../../api/examinationAndClass.ts";
import { getCollege } from "../../api/studentInfo.ts";
import { getRole, getAcademyId } from "@/utils/auth";
import { updateStudentScoreJJ } from "@/api/probationary.ts";

export default {
  data() {
    return {
      superManager: true,
      collegeData: [],
      examData: [],
      college: "",
      examTitle: "",
      collegeOptions: [],
      search: "",
      statueList: ["未通过", "通过", "缺考", "作弊", "缺考且作弊"],
      collegeStatueList: [
        "尚未开始",
        "报名开始",
        "报名结束/录入开始",
        "培训结束",
      ],
      hasInit: false,
      itemTotalCount: 0,
      currentPage: 1,
      nowCollege: 0,
      signupCount : 0,
      passCount :0,
      editDialog: false,
      editForm: {
        name: "",
        sno: "",
        major: "",
        paper: "",
        practice: "",
        test: "",
      },
    };
  },
  methods: {
    toEnter() {
      let obj = {
        collegeId: this.nowCollege,
      }
      //console.log(obj);
      this.$router.push({
        path: `${this.$route.path}/grades`,
        state: { objects: obj },
      });
    },
    toExport() {
      getExcel(this.$route.params.id).then((res) => {
        //console.log(res);
        let result = res;
        let blob = new Blob([result], { type: "application/vnd.ms-excel" });
        let url = window.URL.createObjectURL(blob);
        let link = document.createElement("a");
        link.download = this.examTitle + "成绩统计数据.xls";
        link.href = url;
        link.click();
      });
    },
    toExportSign() {
      getExcelSign(this.$route.params.id).then((res) => {
        let result = res;
        let blob = new Blob([result], { type: "application/vnd.ms-excel" });
        let url = window.URL.createObjectURL(blob);
        let link = document.createElement("a");
        link.download = this.examTitle + "报名统计数据.xls";
        link.href = url;
        link.click();
      });
    },
    changeCollege(val) {
      this.currentPage = 1;
      this.nowCollege = val;
      getExamResults(this.$route.params.id, val || -1, this.currentPage).then(
        ({ code: code, data: res, msg: msg }) => {
          if (code === 0) this.examData = res;
        }
      );
    },
    changePage(page) {
      this.currentPage = page;
      this.toInit(this.nowCollege);
    },
    toInit(val) {
      this.nowCollege = val;
      this.search = "";
      this.hasInit = true;
      //console.log(this.$route.params.id, val);
      getExamResults(this.$route.params.id, val || -1, this.currentPage).then(
        ({ code: code, data: res, page: page }) => {
          //console.log(res);
          if (code === 0) {
            this.examData = res;
            this.itemTotalCount = page.itemTotalCount;
          }
        }
      );
      getCollege().then(({ code: code, data: res }) => {
        if (code === 0) {
          this.collegeOptions = res;
          this.$nextTick(() => {
            this.college = val;
          });
        }
      });
    },
    getDetail() {
      if (this.$route.params.id) {
        getExam(this.$route.params.id).then(({ code: code, data: res }) => {
          if (code === 0) this.examTitle = res.name;
        });
        getPass(this.$route.params.id,0,this.$route.params.collegeId).then(({code: code,data: res }) => {
          if (code === 0) 
          {this.signupCount = res.signupCount;
          this.passCount= res.passCount}

        });
        getCollegeStatue(this.$route.params.id).then(
          ({ code: code, data: res }) => {
            if (code === 0) this.collegeData = res;
            // console.log(res);
          }
        );
      }
      if (getRole() == "COLLEGE_ADMIN") {
        this.superManager = false;
        this.nowCollege = parseInt(getAcademyId());
        this.changePage(1);
        return;
      }
      if (this.hasInit) this.toInit();
    },
    goBack() {
      this.currentPage = 1;
      //院管不能看所有学院的详情页
      if (getRole() == "COLLEGE_ADMIN") {
        this.$router.push("/examinationAndClass/activistsTraining");
        return;
      }
      if (this.hasInit) {
        this.hasInit = false;
      } else {
        if (this.$router.options.history.state.back) {
          this.$router.back();
        } else {
          this.$router.push("/examinationAndClass/applicantsTraining");
        }
      }
    },
    // 打开修改成绩对话框并获取学生信息
    editGrade(row) {
      this.editForm = {
        name: row.name,
        sno: row.sno,
        major: row.major,
        paper: row.detailScore.split(",")[0].slice(1),
        practice: row.detailScore.split(",")[1].slice(0),
        test: row.detailScore.split(",")[2].slice(0).split("]")[0],
      };
      this.editDialog = true;
    },
    // 提交修改成绩
    submitForm() {
      let isPass = 0;
      if (this.editForm.paper >= 60 && this.editForm.practice >= 60 && this.editForm.test >= 60) {
        isPass = 1;
      }
      let data = {
        sno: this.editForm.sno,
        write: 0,
        paper: this.editForm.paper,
        practice: this.editForm.practice,
        test: this.editForm.test,
        isPass: isPass,
      };
      let examId = this.$route.params.id;
      let isApplicant = 0;
      updateStudentScoreJJ(examId, isApplicant, data).then(({ code: code, msg: msg }) => {
        if (code === 0) {
          ElMessage.success("修改成功");
          this.closeDialog();
          this.getDetail();
          //console.log(msg);
        }
        else {
          ElMessage.error("修改失败");
        }
      }).catch((err) => {
        ElMessage.error("请求失败，请检查网络连接");
        //console.log(err);
      });
    },
    closeDialog() {
      this.editDialog = false;
    },
  },
  watch: {
    $route() {
      this.getDetail();
    },
  },
  created() {
    this.getDetail();
  },
  mounted() {
    //console.log(history.state.objects);
    if(history.state.objects) {
      this.toInit(history.state.objects.collegeId);
    }
  }
};
</script>

<style scoped>
.detail-name {
  font-size: 21px;
}
.top-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 30px;
  height: 50px;
}
.right-action {
  display: flex;
  justify-content: flex-end;
}
.confirm :deep(.el-button) {
  background: #c7242f;
  border-radius: 10px;
  padding: 0 20px;
  height: 100%;
  font-size: 18px;
  color: #ffffff;
  display: inline-block;
  margin-left: 45px;
}
.topSearch,
.topSearch :deep(.select-trigger),
.topSearch :deep(.el-input) {
  width: 320px;
  height: 100%;
  --el-input-height: 30px;
  line-height: 140px !important;
  font-size: 17px !important;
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
.pagination {
  margin: 30px auto;
}
:deep(.el-pagination) {
  justify-content: center;
}
.pass{
  
  border-radius: 5px;
  padding: 0 0px;
  height: 100%;
  font-size: 30px;
  color: #000000;
  display: inline-block;
  margin-left: 10px;
}
</style>
