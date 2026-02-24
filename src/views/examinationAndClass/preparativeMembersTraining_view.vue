<template>
  <div>
    <div class="title-bar">
      <div @click="goBack" class="back-btn noSelect"></div>
      <p class="detail-name">{{ currentCourse }}</p>
    </div>
    <!-- <div class="top-info">
      <div class="right-action">
        <el-input
          v-model="search"
          placeholder="搜索关键词"
          size="large"
          class="topSearch"
        />
      </div>
    </div> -->
    <el-table
      :data="tabledata"
      header-cell-class-name="table-header"
      empty-text="暂无数据"
      style="width: 100%"
    >
      <el-table-column type="index" width="50" />
      <el-table-column label="姓名" prop="name"></el-table-column>
      <el-table-column label="学号" prop="sno"></el-table-column>
      <el-table-column label="执行操作" prop="opt">
        <template #default="scope">
          <el-button type="primary" @click="adjustSchedule(scope.row)"
            >调课</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <!--弹窗-->
    <el-dialog v-model="showDialog" title="调课操作" width="400px">
      <div style="margin: 20px">
        <p style="margin-bottom: 10px; font-size: 16px">
          <strong>姓名：</strong>
          <span style="color: #555">{{
            currentStudent ? currentStudent : "未指定"
          }}</span>
        </p>
        <p style="margin-bottom: 20px; font-size: 16px">
          <strong>当前课程：</strong>
          <span style="color: #555">{{
            currentCourse ? currentCourse : "未指定"
          }}</span>
        </p>
        <el-select
          v-model="selectedClass"
          placeholder="请选择课程"
          style="width: 100%"
        >
          <el-option
            v-for="item in currentClassOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          ></el-option>
        </el-select>
      </div>
      <span slot="footer" class="dialog-footer">
        <el-button @click="showDialog = false" size="medium">取消</el-button>
        <el-button type="primary" @click="submitChange" size="medium"
          >确定</el-button
        >
      </span>
    </el-dialog>
  </div>
</template>
  
  <script>
import { getStudent, getTermClass, alterClass } from "@/api/probationary.ts";
import { ElMessage } from "element-plus";

export default {
  data() {
    return {
      tabledata: [], 
      search: "", 
      currentStudent: "",
      currentSno: "",
      currentCourse: "",
      currentClassOptions: [],
      selectedClass: null,
      term: 0,
      cid: 0,
      showDialog: false,
    };
  },
  methods: {
    fetchData(term, cid) {
      getStudent(term, cid)
        .then((response) => {
          //console.log(response);
          if (response.data) {
            this.tabledata = response.data;
            // console.log(this.tabledata);
          } else {
            console.error("No data returned from the API");
          }
        })
        .catch((error) => {
          console.error("Error fetching data:", error);
        });
    },
    goBack() {
      if (this.$router.options.history.state.back) {
        this.$router.back();
      } else {
        this.$router.push("/examinationAndClass/applicantsTraining");
      }
    },
    adjustSchedule(student) {
      this.currentStudent = student.name;
      this.currentSno = student.sno;
      this.loadClasses(); // 加载课程选项
      this.showDialog = true;
    },
    loadClasses() {
      getTermClass(this.term)
        .then((response) => {
          const now = new Date();
          this.currentClassOptions = response.data.filter((classInfo) => {
            return (
              classInfo.id !== this.cid
            );
          });
        })
        .catch((error) => {
          console.error("Error loading classes:", error);
        });
    },
    submitChange() {
      console.log(this.selectedClass);
      let obj = {
        sno: this.currentSno,
        oldCid: this.cid,
        term: this.term,
        newCid: this.selectedClass,
      };
      alterClass(obj)
        .then((response) => {
          if(response.code) {
            ElMessage.error(response.msg);
            return;
          }
          ElMessage.success("课程调整成功！");
          this.showDialog = false; 
          this.fetchData(this.term, this.cid);
        })
        .catch((error) => {
          console.error("Error submitting changes:", error);
          ElMessage.error("课程调整失败，请重试！");
        });
    },
  },
  created() {
    console.log(history.state);
    this.term = history.state.objects.term;
    this.cid = history.state.objects.cid;
    this.currentCourse = history.state.objects.coursename;
    this.fetchData(this.term, this.cid);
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
.my-el-message {
  --el-message-padding: 11.25px 14.25px;
  width: fit-content;
  max-width: calc(100% - 2rem);
  box-sizing: border-box;
  border-radius: var(--el-border-radius-base);
  border-width: var(--el-border-width);
  border-style: var(--el-border-style);
  border-color: var(--el-message-border-color);
  background-color: var(--el-message-bg-color);
  transition: opacity var(--el-transition-duration), transform 0.4s, top 0.4s;
  padding: var(--el-message-padding);
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}
.my-el-message .el-message-icon--error {
  color: var(--el-message-text-color);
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
  margin-left: 15px;
}
.topSearch,
.topSearch :deep(.select-trigger),
.topSearch :deep(.el-input) {
  width: 320px;
  height: 100%;
  --el-input-height: 30px;
  line-height: 140px !important;
  font-size: 17px !important;
  margin-right: 30px;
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
</style>
<style>
.el-upload,
.el-upload .confirm {
  height: 100%;
}
</style>