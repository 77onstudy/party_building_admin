<template>
  <div>
    <div class="title-bar">
      <div @click="goBack" class="back-btn noSelect"></div>
      <p class="detail-name">{{ examTitle }}</p>
    </div>
    <div class="top-info">
      <el-input
        v-model="schoolNumber"
        size="large"
        class="numberInput"
        placeholder="请输入学号"
        @keydown.enter="toSearch"
      />
      <div class="confirm">
        <el-button auto-insert-space @click="toSearch" class="redBtn"
          >查询</el-button
        >
      </div>
    </div>
    <el-table
      :data="userInfo"
      header-cell-class-name="table-header"
      empty-text="暂无数据"
      style="width: 100%"
    >
      <el-table-column label="姓名" prop="uname"></el-table-column>
      <el-table-column label="学号" prop="stuNum"></el-table-column>
      <el-table-column label="操作" width="120">
        <template #default="scope">
          <el-button @click="enrollInCourse(scope.row)">{{
            isSupplementMode ? "补报名" : "补选该课程"
          }}</el-button>
        </template>
      </el-table-column>
    </el-table>
    <div style="margin-top: 20px">
      <el-button auto-insert-space class="redBtn" @click="toImport"
        >一键导入</el-button
      >
    </div>
    <el-dialog
      v-model="visible_confirm"
      title="操作确认"
      width="25%"
      :before-close="handleClose"
    >
      <div class="dialog-content">
        确定要{{ isSupplementMode ? "补报名" : "补选该课程" }}吗？
      </div>

      <template v-slot:footer>
        <div
          style="
            text-align: center;
            margin-bottom: 15px;
            font-size: 14px;
            display: flex;
          "
        >
          <el-button
            @click="visible_confirm = false"
            style="width: 60px; height: 30px; flex: 1"
            >取消</el-button
          >
          <el-button
            type="primary"
            @click="confirmfun"
            style="width: 60px; height: 30px; flex: 1"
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
    <importFileDialog
      @submit="reload"
      @destroy="uploadFile = false"
      :examTitle="examTitle"
      :term="term"
      v-if="uploadFile"
    />
  </div>
</template>
  
  <script>
import importFileDialog from "@/components/lhw/importFileDialogForkedFromLjc__.vue";
import {
  addClass,
  supplementSignUp,
} from "@/api/probationary.ts";
import { ElMessage } from "element-plus";
import { getUserInfo } from "@/api/user.ts";

export default {
  data() {
    return {
      tabledata: [], // 存储表格数据
      search: "", // 搜索框数据绑定
      cid: 0,
      term: 0,
      schoolNumber: "",
      userInfo: [],
      visible_confirm: false,
      uploadFile: false,
      errorText: [],
      isSupplementMode: this.$route.path.endsWith("supplement"),
    };
  },
  components: { importFileDialog },
  methods: {
    goBack() {
      if (this.$router.options.history.state.back) {
        this.$router.back();
      } else {
        this.$router.push("/examinationAndClass/applicantsTraining");
      }
    },
    toImport() {
      this.uploadFile = true;
    },
    toSearch() {
      getUserInfo(this.schoolNumber)
        .then((response) => {
          if (response) {
            this.userInfo = Array.isArray(response.data)
              ? response.data
              : [response.data];
            console.log(this.userInfo);
          } else {
            console.error("No data returned from getUserInfo API");
          }
        })
        .catch((error) => {
          console.error("Error fetching user information:", error);
        });
    },
    enrollInCourse(row) {
      this.visible_confirm = true;
    },
    confirmfun() {
      if (this.isSupplementMode) {
        supplementSignUp(this.schoolNumber, this.term)
          .then((res) => {
            console.log(res);
            if (res.msg == "成功") {
              ElMessage.success(res.msg);
              this.goBack();
            } else {
              ElMessage.warning(res.msg);
            }
          })
          .catch((error) => {
            console.error("请求失败", error);
          });
      } else {
        addClass(this.schoolNumber, this.cid)
          .then((res) => {
            console.log(res);
            if (res.msg == "成功") {
              ElMessage.success(res.msg);
              this.goBack();
            } else {
              ElMessage.warning(res.msg);
            }
          })
          .catch((error) => {
            console.error("请求失败", error);
          });
      }
      this.visible_confirm = false;
    },
  },
  created() {
    this.term = history.state.objects.term;
    this.cid = history.state.objects.cid;
    this.examTitle = history.state.objects.coursename;
    if (this.isSupplementMode) {
      this.examTitle = "第" + this.term + "期预备党员培训";
    }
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