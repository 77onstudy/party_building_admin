<template>
  <div>
    <div class="title-bar">
      <div @click="goBack" class="back-btn noSelect"></div>
      <p class="detail-name">{{ examTitle }}</p>
    </div>
    <div class="top-info">
      <el-select
        v-model="college"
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
      <div class="right-action">
        <!-- <el-input
          v-model="search"
          placeholder="搜索关键词"
          size="large"
          class="topSearch"
        /> -->
    
        <div class="pass"> 报名人数：{{signupCount}}</div>
        <div class="pass">通过人数：{{ passCount }}</div>

        <div class="confirm">
          <el-button
            auto-insert-space
            @click="toExportSign"
            class="redBtn"
            >导出报名数据</el-button
          >
        </div>
        <div class="confirm">
          <el-button auto-insert-space @click="toEnter" class="redBtn"
            >录入成绩</el-button
          >
        </div>
        <div class="confirm">
          <el-button auto-insert-space @click="toExport" class="redBtn"
            >导出数据</el-button
          >
        </div>
        <div class="confirm">
          <el-button 
            v-if="isPublished"
            auto-insert-space 
            @click="changeGradeStatus" 
            class="redBtn"
          >取消发布</el-button>
          
          <el-button 
            v-else
            auto-insert-space 
            @click="changeGradeStatus" 
            class="redBtn"
          >发布成绩</el-button>
        </div>
      </div>
    </div>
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
      <el-table-column label="笔试"
        ><template #default="scope">{{
          JSON.parse(scope.row.detailScore)[0]
        }}</template></el-table-column
      >
      <el-table-column label="论文"
        ><template #default="scope">{{
          JSON.parse(scope.row.detailScore)[1]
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
        <el-form-item label="笔试成绩">
          <el-input v-model="editForm.detailScore1" type="number" />
        </el-form-item>
        <el-form-item label="论文成绩">
          <el-input v-model="editForm.detailScore2" type="number" />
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
import {
  getExamResults,
  getExam,
  getExcel,
  getExcelSign,
  getPass,
  checkPublishGrade,
  publishGrade,
} from "../../api/examinationAndClass.ts";
import { getCollege } from "../../api/studentInfo.ts";
import { updateStudentScoreRD } from "@/api/probationary.ts";

export default {
  data() {
    return {
      examData: [],
      college: "",
      examTitle: "",
      collegeOptions: [],
      search: "",
      statueList: ["未通过", "通过", "缺考", "作弊", "缺考且作弊"],
      itemTotalCount: 0,
      currentPage: 1,
      signupCount: "",
      passCount : "",
      editDialog: false,
      isPublished: null,
      editForm: {
        name: "",
        sno: "",
        major: "",
        detailScore1: "",
        detailScore2: "",
      },
    };
  },
  methods: {
    toEnter() {
      this.$router.push(`${this.$route.path}/grades`);
    },
    toExport() {
      getExcel(this.$route.params.id).then((res) => {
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
      getExamResults(this.$route.params.id, val || -1, this.currentPage).then(
        ({ code: code, data: res }) => {
          if (code === 0) this.examData = res;
        }
      );
    },
    changePage(page) {
      this.currentPage = page;
      this.getDetail();
    },
    getDetail() {
      if (this.$route.params.id) {
        getExam(this.$route.params.id).then(({ code: code, data: res }) => {
          if (code === 0) this.examTitle = res.name;
        });
        getPass(this.$route.params.id,0).then(({code: code,data: res }) => {
          if (code === 0) 
          {this.signupCount = res.signupCount;
          this.passCount= res.passCount}

        });
        getExamResults(
          this.$route.params.id,
          this.college || -1,
          this.currentPage
        ).then(({ code: code, data: res, page: page }) => {
          //console.log("test", code, res);
          if (code === 0) {
            this.examData = res;
            this.itemTotalCount = page.itemTotalCount;
          }
        });
      }
      getCollege().then(({ code: code, data: res }) => {
        if (code === 0) this.collegeOptions = res;
      });
    },
    goBack() {
      if (this.$router.options.history.state.back) {
        this.$router.back();
      } else {
        this.$router.push("/examinationAndClass/applicantsTraining");
      }
    },
    editGrade(row) {
      this.editForm = {
        name: row.name,
        sno: row.sno,
        major: row.major,
        detailScore1: JSON.parse(row.detailScore)[0],
        detailScore2: JSON.parse(row.detailScore)[1],
      };
      this.editDialog = true;
    },
    closeDialog() {
      this.editDialog = false;
    },
    submitForm() {
          let sno = this.editForm.sno;
          let write = this.editForm.detailScore1;
          let paper = this.editForm.detailScore2;
          let practice = 0;
          let test = 0;
          let isPass = 0;
          if (write >= 60 && paper >= 60) {
            isPass = 1;
          }  
          let data = {
            sno: sno,
            write: write,
            paper: paper,
            practice: practice,
            test: test,
            isPass: isPass,
          };
          let examId = this.$route.params.id;
          let isApplicant = 1;
          //console.log(examId,isApplicant,data);
          updateStudentScoreRD(examId,isApplicant,data).then(({ code: code, data: res }) => {
            if (code === 0) {
              ElMessage.success("修改成功");
              this.closeDialog();
              this.getDetail();
              //console.log(res);
            }
            else {
              ElMessage.error("修改失败");
            }
          }).catch((err) => {
            ElMessage.error("请求失败，请检查网络连接");
          });
    },
    async changeGradeStatus() { 
      try {
        // 先执行发布/取消发布操作
        const publishRes = await publishGrade(this.$route.params.id);
        
        if (publishRes.code === 0) {
          // 操作成功后再获取最新状态
          const checkRes = await checkPublishGrade(this.$route.params.id);
          this.isPublished = checkRes.data;
          ElMessage.success(checkRes.data ? "成绩已发布" : "已取消发布");
        } else {
          ElMessage.error("操作失败，请重试");
        }
      } catch (error) {
        ElMessage.error("请求失败，请检查网络");
      }
    },
  },
  mounted() {
    checkPublishGrade(this.$route.params.id).then((res) => {
      this.isPublished = res.data;
    })
  },
  watch: {
    $route() {
      this.getDetail();
    },
  },
  created() {
    this.getDetail();
  },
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
.pass{
  
  border-radius: 10px;
  padding: 0 0px;
  height: 100%;
  font-size: 25px;
  color: #000000;
  display: inline-block;
  margin-left: 45px;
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
</style>