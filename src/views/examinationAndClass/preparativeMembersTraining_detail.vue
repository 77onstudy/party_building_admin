<template>
  <div>
    <div class="title-bar">
      <div @click="goBack" class="back-btn noSelect"></div>
      <p class="detail-name">{{ examTitle }}</p>
    </div>
    <div
      style="display: flex; align-items: center; justify-content: space-between"
    >
      <p class="text-title">状态管理</p>
      <div>
        <el-button class="add-course-btn redBtn" @click="handlePreview"
          >补报名管理</el-button
        >
        <el-button class="add-course-btn redBtn" @click="openOnlineApplicationList"
          >线上课程申请表管理</el-button
        >
      </div>
    </div>

    <div class="switch-bar">
      <div class="switch-item">
        <span>报名状态： </span>
        <el-switch
          v-model="state1"
          active-text="开启"
          inactive-text="关闭"
          :loading="loading1"
          @change="
            () => {
              loading1 = true;
              changeState();
            }
          "
          size="large"
        />
      </div>
      <div class="switch-item">
        <span>选课状态： </span>
        <el-switch
          v-model="state2"
          active-text="开启"
          inactive-text="关闭"
          :loading="loading2"
          @change="
            () => {
              loading2 = true;
              changeState();
            }
          "
          size="large"
        />
      </div>
      <div class="switch-item" v-if="0">
        <span>成绩查询： </span>
        <el-switch
          v-model="state3"
          active-text="开启"
          inactive-text="关闭"
          :loading="loading3"
          @change="
            () => {
              loading3 = true;
              changeState();
            }
          "
          size="large"
        />
      </div>
    </div>
    <div class="section-header">
      <p class="text-title">课程管理</p>
      <div>
        <div class="pass"> 报名人数：{{signupCount}}</div>
        <div class="pass">通过人数：{{ passCount }}</div>
        <el-tooltip
          v-if="isExporting"
          content="正在导出，请稍后"
          placement="top"
          effect="dark"
        >
          <el-button
            @click="toExportSign"
            class="export-data-btn redBtn"
            :disabled="isExporting"
          >
            导出报名数据
          </el-button>
        </el-tooltip>
        
        <el-button
          v-else
          @click="toExportSign"
          class="export-data-btn redBtn"
          :disabled="isExporting"
        >
          导出报名数据
        </el-button>
        <el-button @click="showDialog = true" class="add-course-btn redBtn"
          >添加课程</el-button
        >
      </div>
    </div>
    <CourseTable :tableData="courseData" @editCourse="handleEditCourse" />
    <!--弹窗 ================================================ 添加/ 编辑课程 ==========================================-->
    <el-dialog v-model="showDialog" title="添加课程" width="1000px">
      <el-form :model="courseForm">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="课程名称">
              <el-input v-model="courseForm.name"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="人数上限">
              <el-input v-model="courseForm.limitMember"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="课程类型">
          <el-radio-group v-model="courseForm.type">
            <el-radio :label="0">必修</el-radio>
            <el-radio :label="1">选修</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="课程形式" v-if="courseForm.type === 0">
          <el-radio-group v-model="courseForm.online">
            <el-radio :label="0">线下</el-radio>
            <el-radio :label="1">线上</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开始时间">
              <el-date-picker
                v-model="courseForm.startTime"
                type="datetime"
                format="YYYY-MM-DD HH:mm"
                value-format="YYYY-MM-DD HH:mm:ss"
              ></el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束时间">
              <el-date-picker
                v-model="courseForm.endTime"
                type="datetime"
                format="YYYY-MM-DD HH:mm"
                value-format="YYYY-MM-DD HH:mm:ss"
              ></el-date-picker>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开课地点">
              <el-input v-model="courseForm.location"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="授课讲师">
              <el-input v-model="courseForm.teacher"></el-input>
            </el-form-item>
          </el-col>
        </el-row>
        <!--富文本编辑器-->
        <el-form-item label="课程内容">
          <Editor v-model="courseForm.text" class="write_input">
            <template v-slot:toolbar>
              <span class="ql-formats">
                <select class="ql-font"></select>
                <select class="ql-size"></select>
              </span>
              <span class="ql-formats">
                <button class="ql-bold"></button>
                <button class="ql-italic"></button>
                <button class="ql-underline"></button>
              </span>
              <span class="ql-formats">
                <select class="ql-color"></select>
                <select class="ql-background"></select>
              </span>
              <span class="ql-formats">
                <button class="ql-header" value="1"></button>
                <button class="ql-header" value="2"></button>
                <button class="ql-blockquote"></button>
              </span>
              <span class="ql-formats">
                <button class="ql-list" value="ordered"></button>
                <button class="ql-list" value="bullet"></button>
                <button class="ql-indent" value="-1"></button>
                <button class="ql-indent" value="+1"></button>
              </span>
              <span class="ql-formats">
                <button class="ql-direction" value="rtl"></button>
                <select class="ql-align"></select>
              </span>
              <span class="ql-formats">
                <button class="ql-link"></button>
                <button class="ql-formula"></button>
              </span>
            </template>
          </Editor>
        </el-form-item>
        <!--附件部分-->
        <el-form-item label="文件上传" style="margin-top: 60px">
          <div class="write_addPic">
            <el-button
              @click="inputAddFile"
              v-if="!currentAddFile && !courseForm.path"
              class="btn"
              type="danger"
            >
              <p>添加文件</p>
              <img src="../../assets/resource/plus.svg" />
            </el-button>
            <el-button @click="removeAddFile" v-else class="btn" type="danger">
              <p>删除文件</p>
              <img src="../../assets/resource/del.svg" />
            </el-button>
            <div v-if="courseForm.path || currentAddFile" class="file_name">
              {{ courseForm.path ? courseForm.path : currentAddFile.name }}
            </div>
            <input
              type="file"
              ref="add_file"
              id="add_file"
              style="opacity: 0"
              @change="getFile(e)"
            />
            <span
              v-if="courseForm.path"
              @click="downloadAttachment(courseForm.path)"
              style="
                margin-left: 700px;
                color: #3498db;
                text-decoration: underline;
                cursor: pointer;
                user-select: none;
              "
            >
              下载附件
            </span>
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="showDialog = false">取消</el-button>
        <el-button type="primary" @click="addCourse">确定</el-button>
      </template>
    </el-dialog>
    <!--弹窗结束-->
    <p class="text-title">实践与论文</p>
    <el-button auto-insert-space @click="toGrades" class="redBtn"
      >成绩录入（全部）</el-button
    >
    <el-button auto-insert-space class="redBtn" @click="isexoprtingllcs = true">成绩录入（理论测试）</el-button>
    <post-excel v-if="isexoprtingllcs" @destroy="isexoprtingllcs = false" :uploadApi="'theoreticalTestGradeByExcel'" :templatePath="'./static/理论测试导入模板.xlsx'" :term="courseForm.term"></post-excel>
  </div>

  <!-- 线上课程申请表列表对话框 -->
  <el-dialog v-model="onlineApplicationDialogVisible" title="线上课程申请表列表" width="900px">
    <el-table
      :data="onlineApplicationList"
      style="width: 100%"
      border
      stripe
      header-cell-class-name="table-header"
      size="medium"
    >
      <el-table-column prop="studentName" label="学生姓名" width="100" align="center" />
      <el-table-column prop="sno" label="学号" width="140" align="center" />
      <el-table-column prop="academyName" label="学院名称" width="160" align="center" />
      <el-table-column label="审核状态" width="100" align="center">
        <template #default="scope">
          <el-tag v-if="scope.row.auditStatus === 0" type="info" effect="plain" size="small">未审</el-tag>
          <el-tag v-else-if="scope.row.auditStatus === 1" type="success" effect="plain" size="small">通过</el-tag>
          <el-tag v-else-if="scope.row.auditStatus === 2" type="danger" effect="plain" size="small">驳回</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="rejectReason" label="驳回理由" align="left" show-overflow-tooltip />
      <el-table-column label="操作" width="140" align="center">
        <template #default="scope">
          <el-button size="small" @click="previewOnlineApplication(scope.row.studentId, scope.row.term)" style="margin-right: 8px;">
            预览
          </el-button>
          <el-button size="small" type="primary" @click="auditApplication(scope.row)" v-if="scope.row.auditStatus === 0">
            审核
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </el-dialog>

  <!-- 审核申请表对话框 -->
  <el-dialog v-model="auditDialogVisible" title="审核申请表" width="500px">
    <el-form :model="auditForm">
      <el-form-item label="学生姓名">
        <el-input v-model="auditForm.studentName" disabled />
      </el-form-item>
      <el-form-item label="审核状态">
        <el-radio-group v-model="auditForm.auditStatus">
          <el-radio :label="1">通过</el-radio>
          <el-radio :label="2">驳回</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="驳回理由" v-if="auditForm.auditStatus === 2">
        <el-input
          v-model="auditForm.rejectReason"
          type="textarea"
          placeholder="请输入驳回理由"
          rows="4"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="auditDialogVisible = false">取消</el-button>
      <el-button type="primary" @click="submitAudit">确定</el-button>
    </template>
  </el-dialog>
</template>

<script>
import CourseTable from "@/components/CourseTable.vue";
import Editor from "primevue/editor";
import // getExamResults,
//   getExam,
// getExcel,
// getCollegeStatue,
//   getExamProbationary,
// postExamProbationary,
"@/api/examinationAndClass.ts";
import {
  getTrainDetail,
  postTrainIsOpen,
  postTrainCanSelect,
  getTermClass,
  addOneClass,
  alterOneClass,
  getClassSign,
  getPass,
  getOnlineApplicationList,
  auditOnlineApplication,
  previewOnlineApplication,
} from "@/api/probationary.ts";
import { ElMessage } from "element-plus";
import { uploadFile } from "@/api/file";
import PostExcel from '@/components/lhw/PostExcel.vue';
export default {
  components: { CourseTable, Editor, PostExcel },
  data() {
    return {
      examTitle: "",
      hasInit: false,
      state1: false,
      state2: false,
      state3: false,
      loading1: true,
      loading2: true,
      loading3: true,
      courseData: [],
      showDialog: false,
      editDialog: false,
      courseForm: {
        term: "",
        status: 0,
        type: 0,
        online: 0,
        startTime: "",
        endTime: "",
        location: "",
        teacher: "",
        name: "",
        text: "",
        path: "",
        limitMember: "",
      },
      currentAddFile: "",
      isEditing: false,
      isExporting: false,
      signupCount : 0,
      passCount :0,
      isexoprtingllcs: false, 
      // 线上课程申请表相关
      onlineApplicationDialogVisible: false,
      onlineApplicationList: [],
      auditDialogVisible: false,
      auditForm: {
        studentId: '',
        studentName: '',
        term: '',
        auditStatus: 1,
        rejectReason: ''
      },
    };
  },
  methods: {
    toGrades() {
      let obj = {
        term: this.courseForm.term,
        examTitle: this.examTitle,
      };
      console.log(obj);
      this.$router.push({
        path: `${this.$route.path}/grades`,
        state: { objects: obj },
      });
    },
    handlePreview() {
      let obj = {
        term: this.$route.params.id,
      };
      this.$router.push({
        path: `${this.$route.path}/supplement`,
        state: { objects: obj },
      });
    },
    getDetail() {
      if (this.$route.params.id) {
        getTrainDetail(this.$route.params.id).then(
          ({ code: code, data: res }) => {
            //console.log(res);
            if (code === 0) {
              this.examTitle = "第" + res.term + "期预备党员培训";
              this.courseForm.term = res.term;
              this.getState(res);
            }
          }
        );
      }
      getPass(this.$route.params.id,1,this.$route.params.collegeId).then(({code: code,data: res }) => {
          if (code === 0) 
          {this.signupCount = res.signupCount;
          this.passCount= res.passCount}

        });
    },
    getState(res) {
      this.state1 = res.isOpen;
      this.state2 = res.canSelect;
      // this.state3 = res[2];
      this.loading1 = false;
      this.loading2 = false;
      // this.loading3 = false;
    },
    changeState() {
      // postExamProbationary(this.$route.params.id, [
      //     this.state1,
      //     this.state2,
      //     this.state3,
      // ]).finally(() => {
      //     this.getState();
      // });
      //console.log(this.state1, this.state2)
      const promiseList = [];
      promiseList.push(
        postTrainIsOpen(this.$route.params.id, this.state1).then((v) => {
          //console.log(v)
        })
      );
      promiseList.push(
        postTrainCanSelect(this.$route.params.id, this.state2).then((v) => {
          //console.log(v)
        })
      );
      Promise.all(promiseList).finally(() => {
        this.getDetail();
      });
    },
    toExportSign() {
      ElMessage.success("正在导出，请稍后");
      if (this.isExporting) return;
      this.isExporting = true;
      getClassSign(this.$route.params.id).then((res) => {
        let result = res;
        let blob = new Blob([result], { type: "application/vnd.ms-excel" });
        let url = window.URL.createObjectURL(blob);
        let link = document.createElement("a");
        link.download = this.examTitle + "报名统计数据.xls";
        link.href = url;
        link.click();
        setTimeout(() => {
          this.isExporting = false;
        }, 3000);
      });
    },
    goBack() {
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
    loadCourseData() {
      getTermClass(this.$route.params.id)
        .then((response) => {
          console.log(response);
          if (response.code === 0 && response.data) {
            this.courseData = response.data;
            //console.log(this.courseData);
          } else {
            this.courseData = [];
            //console.error("Failed to fetch course data:", response.message);
          }
        })
        .catch((error) => {
          //console.error("Error fetching course data:", error);
          this.courseData = [];
        });
    },
    addCourse() {
      const fields = [
        "name",
        "startTime",
        "endTime",
        "location",
        "teacher",
        "limitMember",
      ];
      for (const field of fields) {
        if (!this.courseForm[field]) {
          ElMessage.error("所有字段都必须填写完整");
          return; // 如果任何一个字段为空，显示错误并退出
        }
      }
      if (this.currentAddFile) {
        let formData = new FormData();
        formData.append("file", this.currentAddFile);
        uploadFile(formData)
          .then((v) => {
            if (v.code == 0) {
              // add_filePath = "http://101.42.225.75:1234/d/" + v.data
              this.courseForm.path = v.data;
            }
          })
          .then(() => {
            console.log(this.courseForm);
            if (!this.isEditing) {
              addOneClass(this.courseForm)
                .then((response) => {
                  if (response.code === 0) {
                    ElMessage.success("课程添加成功");
                    this.showDialog = false;
                    this.loadCourseData();
                  } else {
                    ElMessage.error("添加课程失败: " + response.msg);
                  }
                })
                .catch((error) => {
                  ElMessage.error("添加课程失败");
                  //console.error("Error adding course:", error);
                });
            } else {
              alterOneClass(this.courseForm)
                .then((response) => {
                  if (response.code === 0) {
                    ElMessage.success("课程修改成功");
                    this.showDialog = false;
                    this.isEditing = false;
                    this.loadCourseData();
                  } else {
                    ElMessage.error("修改课程失败: " + response.msg);
                  }
                })
                .catch((error) => {
                  ElMessage.error("修改课程失败");
                  //console.error("Error adding course:", error);
                });
            }
          });
      } else {
        if (!this.isEditing) {
          addOneClass(this.courseForm)
            .then((response) => {
              if (response.code === 0) {
                ElMessage.success("课程添加成功");
                this.showDialog = false;
                this.loadCourseData();
              } else {
                ElMessage.error("添加课程失败: " + response.msg);
              }
            })
            .catch((error) => {
              ElMessage.error("添加课程失败");
              //console.error("Error adding course:", error);
            });
        } else {
          alterOneClass(this.courseForm)
            .then((response) => {
              if (response.code === 0) {
                ElMessage.success("课程修改成功");
                this.showDialog = false;
                this.isEditing = false;
                this.loadCourseData();
              } else {
                ElMessage.error("修改课程失败: " + response.msg);
              }
            })
            .catch((error) => {
              ElMessage.error("修改课程失败");
              //console.error("Error adding course:", error);
            });
        }
      }
    },
    resetCourseForm() {
      this.courseForm = {
        term: this.courseForm.term,
        status: 1,
        type: 0,
        online: 0,
        startTime: "",
        endTime: "",
        location: "",
        teacher: "",
        name: "",
        text: "",
        path: "",
        limitMember: "",
      };
      this.isEditing = false;
      this.currentAddFile = null;
      this.$refs.add_file.value = null;
    },
    inputAddFile() {
      this.$refs.add_file.click();
    },
    getFile(e) {
      this.currentAddFile = this.$refs.add_file.files[0];
    },
    removeAddFile() {
      this.currentAddFile = null;
      this.courseForm.path = "";
      this.$refs.add_file.value = null;
    },
    handleEditCourse(courseInfo) {
      this.courseForm = { ...courseInfo, type: Number(courseInfo.type), online: Number(courseInfo.online || 0) };
      console.log(this.courseForm);
      this.isEditing = true;
      this.showDialog = true;
    },
    downloadAttachment(path) {
      const fileUrl = import.meta.env.VITE_APP_SERVER_URL + "/d/" + path;
      const link = document.createElement("a");
      link.href = fileUrl;
      link.download = path.split("/").pop();
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    // 线上课程申请表相关方法
    openOnlineApplicationList() {
      this.onlineApplicationDialogVisible = true;
      this.getOnlineApplicationListData();
    },
    getOnlineApplicationListData() {
      getOnlineApplicationList(this.$route.params.id)
        .then(({ code: code, data: res }) => {
          if (code === 0) {
            this.onlineApplicationList = res;
          } else {
            ElMessage.error("获取申请表列表失败");
          }
        })
        .catch((error) => {
          ElMessage.error("获取申请表列表失败");
        });
    },
    previewOnlineApplication(studentId, term) {
      // 显示加载提示
      const loading = ElMessage({
        message: '正在加载预览文件，请稍候...',
        type: 'info',
        duration: 0,
        showClose: true
      });
      
      // 使用API函数获取预览内容
      previewOnlineApplication(studentId, term)
        .then((response) => {
          // 关闭加载提示
          loading.close();
          // 创建Blob URL
          const blob = new Blob([response], { type: 'application/pdf' });
          const url = window.URL.createObjectURL(blob);
          window.open(url, '_blank');
        })
        .catch((error) => {
          // 关闭加载提示
          loading.close();
          ElMessage.error('预览失败，请稍后重试');
          console.error('预览失败:', error);
        });
    },
    auditApplication(row) {
      this.auditForm = {
        studentId: row.studentId,
        studentName: row.studentName,
        term: row.term,
        auditStatus: 1,
        rejectReason: ''
      };
      this.auditDialogVisible = true;
    },
    submitAudit() {
      if (this.auditForm.auditStatus === 2 && !this.auditForm.rejectReason) {
        ElMessage.error("请输入驳回理由");
        return;
      }
      // 只传递后端需要的参数
      const auditParams = {
        studentId: this.auditForm.studentId,
        term: this.auditForm.term,
        auditStatus: this.auditForm.auditStatus,
        rejectReason: this.auditForm.rejectReason
      };
      auditOnlineApplication(auditParams)
        .then(({ code: code, msg: msg }) => {
          if (code === 0) {
            ElMessage.success("审核成功");
            this.auditDialogVisible = false;
            this.getOnlineApplicationListData();
          } else {
            ElMessage.error(msg);
          }
        })
        .catch((error) => {
          ElMessage.error("审核失败");
          console.error("审核失败原因:", error);
        });
    },
  },
  watch: {
    $route() {
      this.getDetail();
    },
    showDialog(newVal) {
      if (!newVal) {
        this.resetCourseForm();
      }
    },
  },
  created() {
    this.getDetail();
    this.loadCourseData();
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

.switch-bar {
  display: flex;
  justify-content: flex-start;
}

.switch-item {
  display: flex;
  align-items: center;
  margin-left: 20px;
  margin-right: 40px;
}

.switch-item :deep(span) {
  font-size: 17px;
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

.add-course-btn {
  margin-right: 20px;
}

.el-dialog .el-form-item {
  margin-bottom: 30px;
}

.el-dialog .el-input,
.el-dialog .el-date-picker {
  width: 100%;
  border-radius: 4px;
}

.el-dialog .el-form-item__label {
  color: #666;
  font-size: 16px;
}

.el-dialog .el-form-item__content {
  margin-left: 20px;
}

.write_addPic {
  cursor: pointer;
  margin-top: 4px;
  margin-left: 16px;
}

.btn {
  cursor: pointer;
  text-align: left;
  display: flex;
  position: absolute;
  align-items: center;
  width: 137px;
  height: 36px;
  font-size: 18px;
  z-index: 2;
  color: #ffffff;
  background-color: rgb(199, 36, 47);
  border: none;
  border-radius: 10px;
}

.write_addPic p {
  margin-left: 16px;
}

.write_addPic img {
  width: 24px;
  height: 24px;
  margin-left: 7px;
}

.write_addPic input {
  position: absolute;
  margin-top: 2px;
  left: 165px;
  z-index: 1;
  width: 130px;
  height: 33px;
}

.write_addPic .file_name {
  position: absolute;
  margin-top: 2px;
  left: 215px;
  z-index: 1;
  height: 33px;
  font-size: small;
}
.write_input {
  position: relative;
  color: #505050;
  font-size: 18px;
  margin-left: 30px;
  resize: none;
  width: 1000px;
  height: 90%;
  outline-color: rgb(199, 36, 47);
}

.write_input :deep(p) {
  white-space: normal;
  overflow: visible;
  text-overflow: clip;
}
.export-data-btn {
  margin-right: 0px;
}
.pass{
  
  border-radius: 5px;
  padding: 0 0px;
  height: 100%;
  font-size: 20px;
  color: #000000;
  display: inline-block;
  margin-right: 10px;
}
</style>