<template>
  <div>
    <div class="title-bar">
      <div @click="goBack" class="back-btn noSelect"></div>
      <p class="detail-name">{{ seminarTitle }}</p>
    </div>
    
    <div class="seminar-info">
      <el-card shadow="hover">
        <template #header>
          <div class="header">
            <h2 class="title">{{ seminarInfo.theme || "暂无主题" }}</h2>
            <div class="status">
              <el-tag type="primary" effect="dark" size="large">
                研讨会详情
              </el-tag>
            </div>
          </div>
        </template>

        <div class="info-section">
          <div class="info-item">
            <span class="label">学院：</span>
            <span class="value">{{ seminarInfo.academyName || "暂未设置" }}</span>
          </div>
          <div class="info-item">
            <span class="label">地点：</span>
            <span class="value">{{ seminarInfo.location || "暂未设置" }}</span>
          </div>
          <div class="info-item">
            <span class="label">时间：</span>
            <span class="value">{{ formatTime(seminarInfo.meetingTime) || "暂未设置" }}</span>
          </div>
          <div class="info-item description">
            <span class="label">描述：</span>
            <div class="description-text">
              {{ seminarInfo.description || "暂无描述" }}
            </div>
          </div>
        </div>

        <!-- 研讨会资料 -->
        <div v-if="attachments.minutesUri || (attachments.photosUri && attachments.photosUri.length > 0)" class="attachments-section">
          <div class="divider">
            <div class="divider-text">研讨会资料</div>
          </div>

          <div v-if="attachments.minutesUri" class="attachment-item">
            <span class="label">会议纪要：</span>
            <el-link
              type="primary"
              :href="`${attachments.minutesUri}?token=${token}`"
              target="_blank"
            >
              <el-icon><Document /></el-icon>
              查看会议纪要
            </el-link>
          </div>

          <div
            v-if="attachments.photosUri && attachments.photosUri.length > 0"
            class="attachment-item photos"
          >
            <span class="label">会议照片：</span>
            <div class="photos-container">
              <el-image
                v-for="(photo, index) in previewPhotos"
                :key="index"
                :src="photo"
                fit="cover"
                class="photo-thumbnail"
                @click="showViewer(index)"
              />
            </div>

            <el-image-viewer
              v-if="viewerVisible"
              :url-list="previewPhotos"
              :initial-index="currentIndex"
              @close="viewerVisible = false"
            />
          </div>
        </div>

        <!-- 管理功能 -->
        <div class="admin-actions">
          <div class="divider">
            <div class="divider-text">管理功能</div>
          </div>

          <div class="action-buttons">
            <el-button type="primary" @click="showEditSeminarModal">
              修改研讨会信息
            </el-button>
            <el-button type="primary" @click="showUploadMinutesModal">
              上传会议纪要
            </el-button>
            <el-button type="primary" @click="showUploadPhotosModal">
              上传会议照片
            </el-button>
            <el-button type="primary" @click="showMemberListModal">
              查看参会人员
            </el-button>
            <el-button type="primary" @click="showUploadExcelModal">
              上传参会人员
            </el-button>
          </div>
        </div>
      </el-card>
    </div>

    <!-- 修改研讨会信息对话框 -->
    <el-dialog
      v-model="showEditDialog"
      title="修改研讨会信息"
      width="500px"
      destroy-on-close
      center
    >
      <el-form :model="editForm" label-position="top">
        <el-form-item label="主题">
          <el-input v-model="editForm.theme" placeholder="请输入研讨会主题" />
        </el-form-item>
        <el-form-item label="时间">
          <el-date-picker
            v-model="editForm.meetingTime"
            type="datetime"
            placeholder="选择研讨会时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="地点">
          <el-input
            v-model="editForm.location"
            placeholder="请输入研讨会地点"
          />
        </el-form-item>
        <el-form-item label="描述">
          <el-input
            v-model="editForm.description"
            type="textarea"
            :rows="4"
            placeholder="请输入研讨会描述"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showEditDialog = false">取消</el-button>
          <el-button type="primary" @click="submitEdit" :loading="submitting">
            保存
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 查看参会人员对话框 -->
    <el-dialog
      v-model="showMemberDialog"
      title="参会人员列表"
      width="800px"
      destroy-on-close
      center
    >
      <el-skeleton :rows="5" :loading="memberLoading" animated>
        <template #default>
          <div v-if="memberError" class="error-container">
            <el-alert type="error" :title="memberError" show-icon />
          </div>

          <div v-else>
            <el-empty v-if="!memberList.length" description="暂无参会人员" />

            <el-table
              v-else
              :data="memberList"
              style="width: 100%"
              border
              stripe
            >
              <el-table-column prop="stuName" label="姓名" />
              <el-table-column prop="sno" label="学号" />
              <el-table-column prop="academyName" label="学院" />
            </el-table>
          </div>
        </template>
      </el-skeleton>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showMemberDialog = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 上传会议纪要对话框 -->
    <el-dialog
      v-model="showMinutesDialog"
      title="上传会议纪要"
      width="600px"
      destroy-on-close
      center
    >
      <div class="upload-minutes-container">
        <el-alert
          title="请上传PDF格式的会议纪要文件，上传新文件将覆盖旧文件"
          type="warning"
          :closable="false"
          style="margin-bottom: 20px"
        />

        <el-upload
          class="upload-pdf"
          drag
          action="#"
          :auto-upload="false"
          :on-change="handleMinutesChange"
          :file-list="minutesFileList"
          accept=".pdf"
          :limit="1"
        >
          <el-icon class="el-icon--upload"><upload-filled /></el-icon>
          <div class="el-upload__text">拖拽文件到此处或 <em>点击上传</em></div>
          <template #tip>
            <div class="el-upload__tip">只能上传PDF文件</div>
          </template>
        </el-upload>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showMinutesDialog = false">取消</el-button>
          <el-button type="primary" @click="submitMinutes" :loading="submitting">
            上传
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 上传会议照片对话框 -->
    <el-dialog
      v-model="showPhotosDialog"
      title="上传会议照片"
      width="800px"
      destroy-on-close
      center
    >
      <div class="upload-photos-container">
        <el-alert
          title="请上传3-9张会议照片（jpg、jpeg、png格式），上传新照片将覆盖旧照片"
          type="warning"
          :closable="false"
          style="margin-bottom: 20px"
        />

        <el-upload
          v-model:file-list="photosFileList"
          class="upload-photos"
          action="#"
          list-type="picture-card"
          :auto-upload="false"
          :on-change="handlePhotosChange"
          :on-remove="handlePhotoRemove"
          accept=".jpg,.jpeg,.png"
          :limit="9"
          multiple
        >
          <el-icon><Plus /></el-icon>
        </el-upload>

        <div class="photo-count-info">
          已选择 {{ photosFileList.length }} 张照片
          <span v-if="photosFileList.length < 3" class="warning-text">
            (最少需要3张)
          </span>
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showPhotosDialog = false">取消</el-button>
          <el-button
            type="primary"
            @click="submitPhotos"
            :loading="submitting"
            :disabled="photosFileList.length < 3 || photosFileList.length > 9"
          >
            上传
          </el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 上传参会人员Excel对话框 -->
    <el-dialog
      v-model="showExcelDialog"
      title="上传参会人员Excel"
      width="600px"
      destroy-on-close
      center
    >
      <div class="upload-excel-container">
        <el-alert
          title="上传参会人员Excel后，参会人员的研讨会成绩将被设置为通过"
          type="warning"
          :closable="false"
          style="margin-bottom: 20px"
        />

        <div class="template-download">
          <el-button type="primary" link @click="downloadTemplate">
            <el-icon><Download /></el-icon>
            下载参会人员导入模板
          </el-button>
        </div>

        <el-upload
          class="upload-excel"
          drag
          action="#"
          :auto-upload="false"
          :on-change="handleExcelChange"
          :file-list="excelFileList"
          accept=".xlsx,.xls"
          :limit="1"
        >
          <el-icon class="el-icon--upload"><upload-filled /></el-icon>
          <div class="el-upload__text">
            拖拽Excel文件到此处或 <em>点击上传</em>
          </div>
          <template #tip>
            <div class="el-upload__tip">
              只能上传Excel文件，表格格式需要包含姓名和学号字段
            </div>
          </template>
        </el-upload>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showExcelDialog = false">取消</el-button>
          <el-button type="primary" @click="submitExcel" :loading="submitting">
            上传
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import { ref, onMounted } from "vue";
import { useRoute, useRouter } from "vue-router";
import { 
  getSeminarDetail, 
  getSeminarMembers, 
  uploadExcelSeminar 
} from "@/api/examinationAndClass.ts";
import { alterSeminarInfo, uploadSeminarExcel, getSeminarAttachment, uploadSeminarFile } from "@/api/seminar.ts";
import { ElMessage, ElMessageBox } from "element-plus";
import { Download, UploadFilled, Document, Plus } from "@element-plus/icons-vue";

export default {
  name: "SeminarDetail",
  setup() {
    const route = useRoute();
    const router = useRouter();
    
    const seminarInfo = ref({});
    const seminarTitle = ref("");
    const loading = ref(false);
    const submitting = ref(false);
    
    // 编辑相关
    const showEditDialog = ref(false);
    const editForm = ref({
      theme: "",
      meetingTime: "",
      location: "",
      description: ""
    });
    
    // 参会人员相关
    const showMemberDialog = ref(false);
    const memberList = ref([]);
    const memberLoading = ref(false);
    const memberError = ref(null);
    
    // Excel上传相关
    const showExcelDialog = ref(false);
    const excelFileList = ref([]);
    const excelFile = ref(null);

    // 附件相关
    const attachments = ref({
      minutesUri: null,
      photosUri: []
    });
    const token = ref(localStorage.getItem('token') || '');
    const previewPhotos = ref([]);
    const viewerVisible = ref(false);
    const currentIndex = ref(0);

    // 上传会议纪要相关
    const showMinutesDialog = ref(false);
    const minutesFileList = ref([]);
    const minutesFile = ref(null);

    // 上传会议照片相关
    const showPhotosDialog = ref(false);
    const photosFileList = ref([]);

    // 获取研讨会详情
    const fetchSeminarDetail = async () => {
      try {
        loading.value = true;
        const seminarId = route.params.seminarId;
        const trainId = route.params.id;
        
        const res = await getSeminarDetail(trainId, seminarId);
        if (res.code === 0) {
          seminarInfo.value = res.data;
          seminarTitle.value = `${seminarInfo.value.academyName} - 研讨会详情`;
          // 获取研讨会附件信息
          await fetchAttachments();
        } else {
          ElMessage.error(res.msg || "获取研讨会详情失败");
        }
      } catch (err) {
        ElMessage.error("获取研讨会详情出错");
      } finally {
        loading.value = false;
      }
    };

    // 获取研讨会附件信息
    const fetchAttachments = async () => {
      try {
        const seminarId = route.params.seminarId;
        const res = await getSeminarAttachment(seminarId);
        if (res.code === 0) {
          attachments.value = {
            minutesUri: res.data.minutesLink || null,
            photosUri: res.data.photoPath || []
          };
          // 处理照片预览URL
          previewPhotos.value = attachments.value.photosUri.map(photo => 
            `${photo}?token=${token.value}`
          );
        }
      } catch (err) {
        console.error("获取研讨会附件出错:", err);
      }
    };

    // 显示图片查看器
    const showViewer = (index) => {
      currentIndex.value = index;
      viewerVisible.value = true;
    };

    // 显示上传会议纪要对话框
    const showUploadMinutesModal = () => {
      minutesFileList.value = [];
      showMinutesDialog.value = true;
    };

    // 处理会议纪要文件变更
    const handleMinutesChange = (file) => {
      minutesFile.value = file.raw;
      minutesFileList.value = [file];
    };

    // 提交会议纪要
    const submitMinutes = async () => {
      if (!minutesFile.value) {
        ElMessage.warning("请选择要上传的会议纪要文件");
        return;
      }

      if (minutesFile.value.type !== "application/pdf") {
        ElMessage.warning("只能上传PDF格式的文件");
        return;
      }

      try {
        submitting.value = true;
        const seminarId = route.params.seminarId;

        const formData = new FormData();
        formData.append("files", minutesFile.value);

        const res = await uploadSeminarFile(seminarId, 0, [minutesFile.value]);

        if (res.code === 0) {
          ElMessage.success("会议纪要上传成功");
          showMinutesDialog.value = false;
          await fetchAttachments();
        } else {
          ElMessage.error(res.msg || "上传失败");
        }
      } catch (err) {
        ElMessage.error("网络错误，请稍后重试");
      } finally {
        submitting.value = false;
      }
    };

    // 显示上传会议照片对话框
    const showUploadPhotosModal = () => {
      photosFileList.value = [];
      showPhotosDialog.value = true;
    };

    // 处理会议照片变更
    const handlePhotosChange = (file) => {
      // 验证文件格式
      const isValidType = ["image/jpeg", "image/jpg", "image/png"].includes(
        file.raw.type
      );
      if (!isValidType) {
        ElMessage.warning("只能上传JPG/JPEG/PNG格式的图片");
        return false;
      }
    };

    // 处理移除照片
    const handlePhotoRemove = (file) => {
      photosFileList.value = photosFileList.value.filter(
        (item) => item.uid !== file.uid
      );
    };

    // 提交会议照片
    const submitPhotos = async () => {
      if (photosFileList.value.length < 3) {
        ElMessage.warning("请至少上传3张照片");
        return;
      }

      if (photosFileList.value.length > 9) {
        ElMessage.warning("最多只能上传9张照片");
        return;
      }

      try {
        submitting.value = true;
        const seminarId = route.params.seminarId;

        const files = photosFileList.value.map(file => file.raw);
        const res = await uploadSeminarFile(seminarId, 1, files);

        if (res.code === 0) {
          ElMessage.success("会议照片上传成功");
          showPhotosDialog.value = false;
          await fetchAttachments();
        } else {
          ElMessage.error(res.msg || "上传失败");
        }
      } catch (err) {
        ElMessage.error("网络错误，请稍后重试");
      } finally {
        submitting.value = false;
      }
    };

    // 格式化时间
    const formatTime = (utcString) => {
      if (!utcString) return "";
      const date = new Date(utcString);
      return date
        .toLocaleString("zh-CN", {
          timeZone: "Asia/Shanghai",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit"
        })
        .replace(/\//g, "-");
    };

    // 显示编辑对话框
    const showEditSeminarModal = () => {
      editForm.value = {
        theme: seminarInfo.value.theme || "",
        meetingTime: seminarInfo.value.meetingTime || "",
        location: seminarInfo.value.location || "",
        description: seminarInfo.value.description || ""
      };
      showEditDialog.value = true;
    };

    // 提交编辑
    const submitEdit = async () => {
      try {
        submitting.value = true;
        const seminarId = route.params.seminarId;
        
        const res = await alterSeminarInfo(
          seminarId,
          editForm.value.theme,
          editForm.value.meetingTime,
          editForm.value.location,
          editForm.value.description
        );

        if (res.code === 0) {
          ElMessage.success("研讨会信息已更新");
          showEditDialog.value = false;
          await fetchSeminarDetail();
        } else {
          ElMessage.error(res.msg || "更新失败");
        }
      } catch (err) {
        ElMessage.error("网络错误，请稍后重试");
      } finally {
        submitting.value = false;
      }
    };

    // 显示参会人员列表
    const showMemberListModal = async () => {
      showMemberDialog.value = true;
      await fetchMemberList();
    };

    // 获取参会人员列表
    const fetchMemberList = async () => {
      try {
        memberLoading.value = true;
        memberError.value = null;
        const seminarId = route.params.seminarId;
        
        const res = await getSeminarMembers(seminarId);
        if (res.code === 0) {
          memberList.value = res.data || [];
        } else {
          memberError.value = res.msg || "获取参会人员失败";
        }
      } catch (err) {
        memberError.value = "网络错误，请稍后重试";
      } finally {
        memberLoading.value = false;
      }
    };

    // 显示上传Excel对话框
    const showUploadExcelModal = () => {
      excelFileList.value = [];
      showExcelDialog.value = true;
    };

    // 处理Excel文件变更
    const handleExcelChange = (file) => {
      excelFile.value = file.raw;
      excelFileList.value = [file];
    };

    // 提交Excel
    const submitExcel = async () => {
      if (!excelFile.value) {
        ElMessage.warning("请选择要上传的Excel文件");
        return;
      }

      const isExcel =
        excelFile.value.name.endsWith(".xlsx") ||
        excelFile.value.name.endsWith(".xls");
      if (!isExcel) {
        ElMessage.warning("请上传Excel格式的文件");
        return;
      }

      try {
        submitting.value = true;
        const seminarId = route.params.seminarId;

        const formData = new FormData();
        formData.append("file", excelFile.value);

        const res = await uploadSeminarExcel(seminarId, formData);

        if (res.code === 0) {
          ElMessage.success("参会人员Excel上传成功");
          if (res.data && typeof res.data === "string" && res.data.includes("\n")) {
            ElMessage.warning(`警告：${res.data}`);
          }
          showExcelDialog.value = false;
        } else if (typeof res.data === "string") {
          ElMessage.warning("上传成功，但存在以下问题:\n" + res.data);
          showExcelDialog.value = false;
        } else {
          ElMessage.error(res.msg || "上传失败");
        }
      } catch (err) {
        ElMessage.error("网络错误，请稍后重试");
      } finally {
        submitting.value = false;
      }
    };

    // 下载模板
    const downloadTemplate = () => {
      const templateUrl = "./static/研讨会参会人员导入模板.xlsx";
      const link = document.createElement("a");
      link.href = templateUrl;
      link.download = "参会人员导入模板.xlsx";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    // 返回
    const goBack = () => {
      const trainId = route.params.id;
      router.push(`/examinationAndClass/grassrootsPartyOrganizationsLeaderTraining/${trainId}/seminarManagement`);
    };

    onMounted(fetchSeminarDetail);

    return {
      seminarInfo,
      seminarTitle,
      loading,
      submitting,
      showEditDialog,
      editForm,
      showMemberDialog,
      memberList,
      memberLoading,
      memberError,
      showExcelDialog,
      excelFileList,
      // 附件相关
      attachments,
      token,
      previewPhotos,
      viewerVisible,
      currentIndex,
      // 上传相关
      showMinutesDialog,
      minutesFileList,
      showPhotosDialog,
      photosFileList,
      formatTime,
      showEditSeminarModal,
      submitEdit,
      showMemberListModal,
      showUploadMinutesModal,
      handleMinutesChange,
      submitMinutes,
      showUploadPhotosModal,
      handlePhotosChange,
      handlePhotoRemove,
      submitPhotos,
      showUploadExcelModal,
      handleExcelChange,
      submitExcel,
      downloadTemplate,
      showViewer,
      goBack
    };
  }
};
</script>

<style scoped>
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
.detail-name {
  font-size: 21px;
}

.seminar-info {
  margin-bottom: 30px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  margin: 0;
  font-size: 24px;
  color: var(--el-color-primary);
  font-weight: 600;
}

.info-section {
  margin-bottom: 24px;
}

.info-item {
  margin-bottom: 16px;
  font-size: 16px;
  line-height: 1.6;
}

.label {
  font-weight: 600;
  color: #606266;
  display: inline-block;
  width: 90px;
}

.value {
  color: #303133;
}

.description-text {
  margin-top: 8px;
  padding: 12px;
  background-color: #f9f9f9;
  border-radius: 4px;
  white-space: pre-wrap;
  word-break: break-word;
  max-height: 150px;
  overflow-y: auto;
  line-height: 1.6;
}

.divider {
  position: relative;
  height: 24px;
  margin: 30px 0 20px;
  text-align: center;
  border-top: 1px solid #ebeef5;
}

.divider-text {
  position: absolute;
  top: -12px;
  padding: 0 12px;
  background-color: #fff;
  color: #909399;
  font-size: 16px;
  font-weight: 500;
}

.action-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}

.upload-excel-container {
  display: flex;
  flex-direction: column;
}

.template-download {
  margin-bottom: 20px;
  display: flex;
  justify-content: flex-end;
}

.error-container {
  margin-bottom: 20px;
}

/* 研讨会资料样式 */
.attachments-section {
  margin-top: 24px;
}

.attachment-item {
  margin-bottom: 16px;
}

.photos-container {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 10px;
}

.photo-thumbnail {
  width: 100px;
  height: 100px;
  border-radius: 4px;
  object-fit: cover;
  cursor: pointer;
  transition: transform 0.3s;
}

.photo-thumbnail:hover {
  transform: scale(1.05);
}

/* 上传对话框样式 */
.upload-minutes-container,
.upload-photos-container {
  display: flex;
  flex-direction: column;
}

.photo-count-info {
  margin-top: 16px;
  color: #606266;
}

.warning-text {
  color: var(--el-color-danger);
}

:deep(.el-upload--picture-card) {
  width: 120px;
  height: 120px;
  line-height: 120px;
}

:deep(.el-upload-list--picture-card .el-upload-list__item) {
  width: 120px;
  height: 120px;
}
</style>
