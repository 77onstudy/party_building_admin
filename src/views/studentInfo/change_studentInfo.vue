<template>
  <div>
    <div class="top-info">
      <div class="left-action">
        <!-- 校级管理员: 开关 -->
        <!-- <template v-if="isSchoolAdmin">
          <el-switch
            v-model="isTimeSettingEnabled"
            active-text="开启"
            inactive-text="关闭"
            class="time-switch"
            @change="toggleImport"
          ></el-switch>
          <el-date-picker
            v-if="isTimeSettingEnabled"
            v-model="startTime"
            type="datetime"
            placeholder="开始时间"
            class="time-picker"
            :disabled="!isEditing"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DDTHH:mm:ss.000Z"
          ></el-date-picker>
          <p v-if="isTimeSettingEnabled" style="margin: 20px">~</p>
          <el-date-picker
            v-if="isTimeSettingEnabled"
            v-model="endTime"
            type="datetime"
            placeholder="截止时间"
            class="time-picker"
            :disabled="!isEditing"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DDTHH:mm:ss.000Z"
          ></el-date-picker>
          <el-button
            v-if="!isEditing && isTimeSettingEnabled"
            @click="toggleEditing(true)"
            class="edit-button"
            type="danger"
            >编辑</el-button
          >
          <el-button
            v-if="isEditing"
            @click="saveTimeSettings"
            class="save-button"
            type="danger"
            >完成</el-button
          >
        </template> -->

        <!-- 院级管理员: 显示开始和截止时间 -->
        <!-- <template v-if="isCollegeAdmin">
          <div class="time-display">
            <p class="time-info">
              <el-tag
                :type="isTimeSettingEnabled ? 'success' : 'danger'"
                class="status-tag"
                style="margin-right: 5px"
              >
                {{ isTimeSettingEnabled ? "进行中" : "已结束" }}
              </el-tag>
              院级管理员请在
              <span class="blue-text">{{ formattedStartTime }}</span>
              ~
              <span class="blue-text">{{ formattedEndTime }}</span>
              间完成学生信息导入。
            </p>
          </div>
        </template> -->

        <!-- 其他权限: 提示禁用 -->
        <template v-if="!isSchoolAdmin">
          <div class="time-display">
            <p class="time-info">请联系校级管理员调整</p>
          </div>
        </template>
      </div>

      <div class="right-action" v-if="isSchoolAdmin">
        <!--TODOD: 记得加上v-if="isCollegeAdmin"-->
        <div class="confirm">
          <el-button
            auto-insert-space
            @click="toSubmit"
            class="redBtn"
            :loading="submitLoading"
            >提交</el-button
          >
        </div>
        <div class="confirm">
          <el-button auto-insert-space @click="toDownload" class="redBtn"
            >下载模板</el-button
          >
        </div>
        <el-upload
          ref="upload"
          action=""
          :limit="1"
          :on-change="handleUpload"
          :auto-upload="false"
          :file-list="fileList"
          :show-file-list="false"
          accept="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
        >
          <div class="confirm">
            <el-button
              auto-insert-space
              class="redBtn"
              :loading="uploadLoading"
              :disabled="!isSchoolAdmin"
              >导入</el-button
            >
          </div>
        </el-upload>
      </div>
      <div class="right-action" v-if="isSchoolAdmin">
        <div class="updated-time-container">
          <span v-if="updatedAt" class="time-info">
            上次更新时间: {{ formattedUpdatedAt }}
          </span>
        </div>
      </div>
    </div>
    <el-table
      :data="stuData"
      header-cell-class-name="table-header"
      empty-text="暂无数据"
      style="width: 100%"
    >
      <!-- <el-table-column type="index" width="50" /> -->
      <el-table-column label="学号">
        <template #default="scope">
          <el-input
            class="scoreInput"
            v-model="stuData[scope.$index].stuNo"
            @input="snoCheck($event, scope.$index)"
            :class="{
              'missing-field':
                stuData[scope.$index].missingFields.includes('stuNo'),
            }"
          />
        </template>
      </el-table-column>

      <el-table-column label="姓名">
        <template #default="scope">
          <el-input
            class="scoreInput"
            v-model="stuData[scope.$index].name"
            :class="{
              'missing-field':
                stuData[scope.$index].missingFields.includes('name'),
            }"
          />
        </template>
      </el-table-column>

      <el-table-column label="原始学院">
        <template #default="scope">
          <el-tooltip placement="top" effect="customized">
            <template #content>{{
              stuData[scope.$index].originalCollegeName
            }}</template>
            <el-input
              disabled
              class="scoreInput"
              v-model="stuData[scope.$index].originalCollegeName"
            />
          </el-tooltip>
        </template>
      </el-table-column>

      <el-table-column label="原始支部">
        <template #default="scope">
          <el-tooltip placement="top" effect="customized">
            <template #content>{{
              stuData[scope.$index].originalPartyBranchName
            }}</template>
            <el-input
              disabled
              class="scoreInput"
              v-model="stuData[scope.$index].originalPartyBranchName"
            />
          </el-tooltip>
        </template>
      </el-table-column>

      <el-table-column label="目标学院">
        <template #default="scope">
          <el-input
            class="scoreInput"
            v-model="stuData[scope.$index].targetClassName"
            :class="{
              'missing-field':
                stuData[scope.$index].missingFields.includes('targetClassName'),
            }"
          />
        </template>
      </el-table-column>

      <!-- <el-table-column label="目标专业">
        <template #default="scope">
          <el-input
            class="scoreInput"
            v-model="stuData[scope.$index].targetMajorName"
            :class="{
              'missing-field':
                stuData[scope.$index].missingFields.includes('targetMajorName'),
            }"
          />
        </template>
      </el-table-column> -->

      <el-table-column label="目标支部">
        <template #default="scope">
          <el-input
            class="scoreInput"
            v-model="stuData[scope.$index].targetPartyBranchName"
            :class="{
              'missing-field': stuData[scope.$index].missingFields.includes(
                'targetPartyBranchName'
              ),
            }"
          />
        </template>
      </el-table-column>

      <!-- <el-table-column label="学段">
        <template #default="scope">
          <el-input
            class="scoreInput"
            v-model="stuData[scope.$index].type"
            :class="{
              'missing-field':
                stuData[scope.$index].missingFields.includes('type'),
            }"
          />
        </template>
      </el-table-column> -->

      <!-- <el-table-column label="学院">
        <template #default="scope">
          <el-input
            class="scoreInput"
            v-model="stuData[scope.$index].collegeName"
            :class="{
              'missing-field':
                stuData[scope.$index].missingFields.includes('collegeName'),
            }"
          />
        </template>
      </el-table-column> -->

      <!-- <el-table-column label="年级">
        <template #default="scope">
          <el-input
            class="scoreInput"
            v-model="stuData[scope.$index].grade"
            :class="{
              'missing-field':
                stuData[scope.$index].missingFields.includes('grade'),
            }"
          />
        </template>
      </el-table-column> -->

      <!-- <el-table-column label="政治面貌">
        <template #default="scope">
          <el-input
            class="scoreInput"
            v-model="stuData[scope.$index].politicalFace"
            :class="{
              'missing-field':
                stuData[scope.$index].missingFields.includes('politicalFace'),
            }"
          />
        </template>
      </el-table-column>

      <el-table-column label="当前阶段">
        <template #default="scope">
          <el-input
            class="scoreInput"
            v-model="stuData[scope.$index].mainStatusStr"
            :class="{
              'missing-field':
                stuData[scope.$index].missingFields.includes('mainStatusStr'),
            }"
          />
        </template>
      </el-table-column> -->

      <el-table-column label="操作" width="50">
        <template #default="scope">
          <div class="delete-icon-wrapper">
            <el-icon @click="deleteRow(scope.$index)">
              <Close class="delete-icon" />
            </el-icon>
          </div>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script>
import { getRole } from "@/utils/auth";
import {
  loadChangeMajorStu,
  commitChangeMajorStu,
} from "../../api/studentInfo.ts";

export default {
  data() {
    return {
      errorData: [],
      stuData: [],
      backupStuData: [], // 备份数据, 辅助判断isEdited参数
      college: 0,
      collegeOptions: [],
      fileList: [],
      uploadLoading: false,
      submitLoading: false,
      isSchoolAdmin: false,
      isCollegeAdmin: false,
      // isTimeSettingEnabled: false,
      // startTime: "",
      // endTime: "",
      updatedAt: "",
      // isEditing: false,
      importAvailable: true,
    };
  },
  computed: {
    // formattedStartTime() {
    //   return this.startTime ? this.formatDateTime(this.startTime) : "(暂无)";
    // },
    // formattedEndTime() {
    //   return this.endTime ? this.formatDateTime(this.endTime) : "(暂无)";
    // },
    // formattedUpdatedAt() {
    //   return this.updatedAt ? this.formatDateTime(this.updatedAt) : "(无记录)";
    // },
  },
  methods: {
    // formatDateTime(dateTime) {
    //   const date = new Date(dateTime);
    //   return date
    //     .toLocaleString("zh-CN", {
    //       year: "numeric",
    //       month: "2-digit",
    //       day: "2-digit",
    //       hour: "2-digit",
    //       minute: "2-digit",
    //     })
    //     .replace(/\//g, "-"); // 将斜杠替换为短横线
    // },
    snoCheck(value, index) {
      if (!/^\d{0,10}$/.test(value)) {
        this.stuData[index].sno = parseInt(this.stuData[index].sno / 10);
        ElMessage.error("请输入最多十位数的数字！");
      }
    },
    toSubmit() {
      ElNotification.closeAll();

      // // 判断表格是否填满
      // const allFilled = this.stuData.every((student) => {
      //   return (
      //     student.name &&
      //     student.stuNo &&
      //     student.type &&
      //     student.partyBranchName &&
      //     student.collegeName &&
      //     student.majorName &&
      //     student.className &&
      //     student.grade &&
      //     student.politicalFace &&
      //     student.mainStatusStr
      //   );
      // });

      // if (!allFilled) {
      //   ElMessage.warning("请填完所有表格再提交！");
      //   return; // 阻止提交
      // }

      if (this.stuData && this.stuData.length > 0) {
        this.stuData.forEach((student, index) => {
          // 判断用户输入的是否是数字id
          if (/^\d+$/.test(student.targetPartyBranchName)) {
            student.targetPartyBranchId = Number(student.targetPartyBranchName);
            student.targetPartyBranchName = "";
          }
          //if (/^\d+$/.test(student.targetCollegeName)) {
           // student.targetCollegeId = Number(student.targetCollegeName);
          //  student.targetCollegeName = "";
          //}
          //if (/^\d+$/.test(student.targetMajorName)) {
          //  student.targetMajorId = Number(student.targetMajorName);
          //  student.targetMajorName = "";
          //}
          if (/^\d+$/.test(student.targetClassName)) {
            student.targetCollegeId = Number(student.targetClassName);
            student.targetClassName = "";
          }
          // if (/^\d+$/.test(student.mainStatusStr)) {
          //   student.mainStatusValue = Number(student.mainStatusStr);
          //   student.mainStatusStr = "";
          // }
        });

        this.submitLoading = true;
        const uploadData = this.stuData.map((student) => {
          // if (!student.stuNo) {
          //   student.stuNo = -100;
          // }
          // if (!student.type) {
          //   student.type = -100;
          // }
          // if (!student.grade) {
          //   student.grade = -100;
          // }

          // 使用解构复制 student 对象，去掉 missingFields 字段
          const { missingFields, ...cleanedStudent } = student;
          return cleanedStudent;
        });
        uploadData.forEach((student, index) => {
          if (
            JSON.stringify(student) !==
            JSON.stringify(this.backupStuData[index])
          ) {
            student.isEdited = true;
            console.log(student, this.backupStuData[index]);
          } else {
            student.isEdited = false;
          }
        });

        commitChangeMajorStu(uploadData)
          .then(({ code: code, msg: msg, data: data }) => {
            //console.log(data);
            if (code === 0) {
              if (data.unchecked.length > 0) {
                if (data.error?.length) {
                  ElMessage.warning(`导入失败:存在${data.error.length}个问题`);
                }
                this.errorData = data.error;
                // for (let i = 0; i < this.errorData.length; i++) {
                //   ElMessage.error(this.errorData[i]);
                //   ElNotification.error({
                //     title: "错误",
                //     message: this.errorData[i],
                //     duration: 0, // 不自动关闭
                //   });
                // }
                if (this.errorData.length > 0) {
                  this.errorData = this.errorData.map((error) => ({
                    message: error,
                  }));
                  this.openErrorPage();
                  // console.log(this.errorData); // 检查错误数据
                  // console.log(this.showErrorDialog); // 检查对话框状态
                }
                this.backupStuData = JSON.parse(JSON.stringify(data.unchecked)); // 注意深拷贝
                // 在分配给 this.stuData 之前计算 missingFields(处理样式不更新的问题)
                const updatedStuData = data.unchecked.map((user) => {
                  const missingFields = [];

                  // 处理学号
                  if (user.stuNo === -100 || !user.stuNo) {
                    user.stuNo = "";
                    missingFields.push("stuNo");
                  }

                  // 处理姓名
                  if (!user.name) missingFields.push("name");

                  // 处理目标学院名称
                  if (!user.targetClassName || user.targetCollegeId === -100) {
                    user.targetClassName = "";
                    missingFields.push("targetClassName");
                  }

                  // 处理专业名称
                  // if (!user.targetMajorName || user.targetMajorId === -100) {
                  //   user.targetMajorName = "";
                  //   missingFields.push("targetMajorName");
                  // }

                  // 处理党支部名称
                  if (
                    !user.targetPartyBranchName ||
                    user.targetPartyBranchId === -100
                  ) {
                    user.targetPartyBranchName = "";
                    missingFields.push("targetPartyBranchName");
                  }

                  // 返回更新后的用户对象
                  return {
                    ...user,
                    missingFields, // 更新 missingFields 数组
                  };
                });

                // 更新 stuData 并触发 Vue 的响应式更新
                this.stuData = updatedStuData;
                this.stuData = [...this.stuData]; // 确保 Vue 响应式更新
              } else {
                ElMessage.success("提交成功！");
                this.stuData = [];
              }
            } else {
              ElMessage.error(msg);
            }
          })
          .finally(() => {
            this.submitLoading = false;
          });
      } else {
        ElMessage.warning("请先导入数据哦~");
      }
    },
    toDownload() {
      let a = document.createElement("a");
      a.href = "./static/changeMajor.xlsx";
      a.download = "信息录入模板.xlsx";
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      a.remove();
    },
    deleteRow(index) {
      this.stuData.splice(index, 1);
      ElMessage.success("已删除该行！");
    },
    handleUpload(file, fileList) {
      this.uploadLoading = true;
      let formData = new FormData();
      formData.append("file", file.raw);
      loadChangeMajorStu(formData)
        .then(({ code: code, data: data, msg: msg }) => {
          console.log(code, data, msg);
          if (code === 0) {
            if (data.error?.length) {
              ElMessage.warning(`导入失败:存在${data.error.length}个问题`);
            } else {
              ElMessage.success(`导入成功！`);
            }
            this.errorData = data.error;
            // for (let i = 0; i < this.errorData.length; i++) {
            //   ElMessage.error(this.errorData[i]);
            //   ElNotification.error({
            //     title: "错误",
            //     message: this.errorData[i],
            //     duration: 0, // 不自动关闭
            //   });
            // }
            //Todo: 弹出对话框显示所有错误信息
            if (this.errorData.length > 0) {
              this.errorData = this.errorData.map((error) => ({
                message: error,
              }));
              this.openErrorPage();
            }
            this.stuData = data.userAffiliationsChanges;
            this.backupStuData = JSON.parse(
              JSON.stringify(data.userAffiliationsChanges)
            );

            // 检查缺失数据并添加标志，注意处理 -100 的情况
            this.stuData = data.userAffiliationsChanges.map((user) => {
              const missingFields = [];

              // 处理学号
              if (user.stuNo === -100 || !user.stuNo) {
                user.stuNo = "";
                missingFields.push("stuNo");
              }

              // 处理姓名
              if (!user.name) missingFields.push("name");

              // 处理目标班级名称
              if (!user.targetClassName || user.targetCollegeId === -100) {
                user.targetClassName = "";
                missingFields.push("targetClassName");
              }

              // 处理目标专业名称
              // if (!user.targetMajorName || user.targetMajorId === -100) {
              //   user.targetMajorName = "";
              //   missingFields.push("targetMajorName");
              // }

              // 处理党支部名称
              if (
                !user.targetPartyBranchName ||
                user.tartgetPartyBranchId === -100
              ) {
                user.targetPartyBranchName = "";
                missingFields.push("targetPartyBranchName");
              }

              user.missingFields = missingFields;

              return user;
            });
          } else {
            ElMessage.error(msg);
          }
        })
        .finally(() => {
          this.uploadLoading = false;
          // 重置 fileList 以确保后续上传正常
          this.$refs.upload.clearFiles();

          // 清空fileList
          this.fileList = [];
        });
    },
    // toggleEditing(status) {
    //   this.isEditing = status;
    // },
    // saveTimeSettings() {
    //   // 将状态和开始时间和截止时间发送给后端
    //   const startTimestamp = dayjs(this.startTime).format(
    //     "YYYY-MM-DDTHH:mm:ss+00:00"
    //   );
    //   const endTimestamp = dayjs(this.endTime).format(
    //     "YYYY-MM-DDTHH:mm:ss+00:00"
    //   ); // 注意这里是权宜之计，如果后端接口修改可以正确解析时间了要删掉这两行
    //   this.toggleEditing(false);
    //   // const startTimestamp = this.startTime;
    //   // const endTimestamp = this.endTime;

    //   // const startTimestamp = new Date(this.startTime).getTime();
    //   // const endTimestamp = new Date(this.endTime).getTime();

    //   // const startTimestamp = dayjs(this.startTime).format(
    //   //   "YYYY-MM-DD HH:mm:ss"
    //   // );
    //   // const endTimestamp = dayjs(this.endTime).format("YYYY-MM-DD HH:mm:ss");

    //   toggleImportTime({
    //     start: startTimestamp,
    //     end: endTimestamp,
    //   })
    //     .then((response) => {
    //       if (response && response.code === 0) {
    //         ElMessage.success("导入功能状态已更新！");
    //       } else {
    //         ElMessage.error("更新失败：" + (response?.msg || "未知错误"));
    //       }
    //     })
    //     .catch((error) => {
    //       if (error) {
    //         ElMessage.error("请求异常", error.response);
    //       } else {
    //         ElMessage.error("未知错误");
    //       }
    //     })
    //     .finally(() => {
    //       this.toggleEditing(false);
    //       this.getDetail();
    //     });
    // },
    // getDetail() {
    //   //获取起始时间和终止时间, 判断是否可以importAvailable(时间之外就不可以导入, 记得要有提示)
    //   checkImportAvailability().then(({ code: code, data: data, msg: msg }) => {
    //     //console.log(code, data, msg);
    //     this.isTimeSettingEnabled = data.enableStatus.enabled;
    //     this.startTime = data.enableStatus.startTime;
    //     this.endTime = data.enableStatus.endTime;
    //     this.updatedAt = data.enableStatus.updatedAt;
    //     if (!this.isTimeSettingEnabled) this.importAvailable = false;
    //   });
    // },
    // toggleImport(isEnabled) {
    //   this.isEditing = false;
    //   toggleImportAvailability().then((response) => {
    //     if (response.code === 0) {
    //       ElMessage.success("成功更新！");
    //       this.getDetail();
    //     } else {
    //       ElMessage.error("更新失败：" + response.msg);
    //     }
    //   });
    // },
    openErrorPage() {
      // 将错误信息存储到 sessionStorage 中
      sessionStorage.setItem("errorData", JSON.stringify(this.errorData));

      // 打开独立的 errorPage.html 页面 测试的时候要删去admin
      window.open("errorPage.html", "_blank");
    },
  },
  // watch: {
  //   $route() {
  //     this.getDetail();
  //   },
  // },
  created() {
    //this.getDetail();
    if (getRole() == "COLUMN_ADMIN" || getRole() == "ROOT")
      this.isSchoolAdmin = true;
    else if (getRole() == "COLLEGE_ADMIN") this.isCollegeAdmin = true;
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
.left-action {
  width: 70%;
  display: flex;
  align-items: center;
}
.time-picker {
  margin-left: 20px;
  margin-right: 20px;
}
.time-display {
  display: flex;
  flex-direction: column;
  justify-content: center;
  margin-left: 10px;
}
.time-info {
  font-size: 16px;
  color: #c7242f;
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
.updated-time-container {
  margin-top: auto;
  text-align: right;
  margin-top: 20px;
}
.time-switch {
  margin-right: 20px;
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
.edit-button,
.save-button {
  margin-left: 20px;
  background: #c7242f;
  border-radius: 6px;
  color: #ffffff;
  display: inline-block;
}
.back-btn:active {
  filter: brightness(0.9);
}
.errorInfo {
  width: 100%;
  display: flex;
  justify-content: center;
  flex-direction: column;
  align-items: center;
  margin-top: 20px;
}
.missing-field {
  border: 2px solid red;
  background-color: #ffe6e6;
}
.delete-icon-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
}
.delete-icon {
  cursor: pointer;
  font-size: 22px;
  font-weight: bold;
  color: #f56c6c;
}
.delete-icon:hover {
  color: #ff4d4f;
}
</style>
<style>
.el-upload,
.el-upload .confirm {
  height: 100%;
}

.el-popper.is-customized {
  /* Set padding to ensure the height is 32px */
  padding: 6px 12px;
  background: linear-gradient(90deg, rgb(230, 230, 230), rgb(230, 230, 230));
}

.el-popper.is-customized .el-popper__arrow::before {
  background: linear-gradient(45deg, #e3e4e5, #e3e4e5);
  right: 0;
}
</style>
