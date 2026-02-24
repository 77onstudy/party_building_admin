<template>
  <div class="side">
    <div class="backBtn" @click="goback"></div>
  </div>
  <div class="seminar-container">
    <el-skeleton :rows="5" :loading="loading" animated>
      <template #default>
        <!-- 研讨会基本信息 -->
        <div v-if="seminarInfo" class="seminar-info">
          <el-card shadow="hover">
            <template #header>
              <div class="header">
                <h2 class="title">{{ seminarInfo.theme || "暂无主题" }}</h2>
                <div class="status">
                  <el-tag
                    v-if="isLeader"
                    type="success"
                    effect="dark"
                    size="large"
                    >负责人</el-tag
                  >
                  <el-tag
                    v-else-if="hasApplied"
                    type="warning"
                    effect="dark"
                    size="large"
                    >已申请负责人</el-tag
                  >
                </div>
              </div>
            </template>

            <div class="info-section">
              <div class="info-item">
                <span class="label">地点：</span>
                <span class="value">{{
                  seminarInfo.location || "暂未设置"
                }}</span>
              </div>
              <div class="info-item">
                <span class="label">时间：</span>
                <span class="value">{{
                  seminarInfo.meetingTime || "暂未设置"
                }}</span>
              </div>
              <div class="info-item description">
                <span class="label">描述：</span>
                <div class="description-text">
                  {{ seminarInfo.description || "暂无描述" }}
                </div>
              </div>
            </div>

            <!-- 负责人功能区 -->
            <div v-if="isLeader" class="leader-actions">
              <div class="divider">
                <div class="divider-text">负责人功能</div>
              </div>

              <div class="action-buttons">
                <el-button type="primary" @click="showEditSeminarModal"
                  >修改研讨会信息</el-button
                >
                <el-button type="primary" @click="showUploadMinutesModal"
                  >上传会议纪要</el-button
                >
                <el-button type="primary" @click="showUploadPhotosModal"
                  >上传会议照片</el-button
                >
                <el-button type="primary" @click="showMemberListModal"
                  >查看参会人员</el-button
                >
                <el-button type="primary" @click="showUploadExcelModal"
                  >上传参会人员</el-button
                >
              </div>
            </div>

            <!-- 附件展示区 -->
            <div
              v-if="
                attachments && (attachments.minutesUri || attachments.photosUri)
              "
              class="attachments-section"
            >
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

            <!-- 非负责人申请区 -->
            <div v-if="!isLeader && !hasApplied" class="apply-section">
              <div class="divider">
                <div class="divider-text">申请负责人</div>
              </div>

              <el-button type="primary" @click="showApplyModal"
                >申请成为研讨会负责人</el-button
              >
            </div>
          </el-card>
        </div>
      </template>
    </el-skeleton>

    <!-- 申请成为研讨会负责人对话框 -->
    <el-dialog
      v-model="showApplyDialog"
      title="申请成为研讨会负责人"
      width="500px"
      destroy-on-close
      center
    >
      <p style="margin-bottom: 10px; color: #c7242f">
        *申请后不可取消；如果有其他人通过，自己的申请会被自动删除
      </p>
      <el-form :model="applyForm" label-position="top">
        <el-form-item label="联系方式">
          <el-input
            v-model="applyForm.contactInfo"
            placeholder="请输入您的联系方式"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showApplyDialog = false">取消</el-button>
          <el-button type="primary" @click="submitApply" :loading="submitting"
            >申请</el-button
          >
        </div>
      </template>
    </el-dialog>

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
      </el-form>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showEditDialog = false">取消</el-button>
          <el-button type="primary" @click="submitEdit" :loading="submitting"
            >保存</el-button
          >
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
          <el-button type="primary" @click="submitMinutes" :loading="submitting"
            >上传</el-button
          >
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
          <el-icon><plus /></el-icon>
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
          <el-button type="primary" @click="submitExcel" :loading="submitting"
            >上传</el-button
          >
        </div>
      </template>
    </el-dialog>

    <!-- 申请结果提示对话框 -->
    <el-dialog v-model="showStatusDialog" title="申请提示" width="400px" center>
      <div>
        <p>{{ statusMessage }}</p>
      </div>

      <div v-if="applicationStatus === 2">
        <p style="margin-bottom: 10px; color: #c7242f">
          *申请后不可取消；如果有其他人通过，自己的申请会被自动删除
        </p>
        <el-form :model="applyForm" label-position="top">
          <el-form-item label="联系方式">
            <el-input
              v-model="applyForm.contactInfo"
              placeholder="请输入您的联系方式"
            />
          </el-form-item>
        </el-form>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="showStatusDialog = false">取消</el-button>
          <el-button
            type="primary"
            v-if="applicationStatus === 2"
            @click="submitApply"
            :loading="submitting"
            >确定</el-button
          >
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import {
  ref,
  onMounted,
  computed,
  nextTick,
  shallowRef,
  onBeforeUnmount,
} from "vue";
import { useRoute, useRouter } from "vue-router";
import { getRecentTermId } from "@/api/train";
import { getToken } from "@/utils/auth";
import {
  getAllInfo,
  getApplicationRecord,
  getMySeminar,
  getApplicationStatus,
  applySeminarLeader,
  alterSeminarInfo,
  uploadSeminarFile,
  getSeminarAttachment,
  getSeminarPeo,
  uploadSeminarExcel,
} from "@/api/seminar";
import { ElMessage, ElMessageBox } from "element-plus";
import {
  Document,
  Plus,
  UploadFilled,
  Download,
} from "@element-plus/icons-vue";

const route = useRoute();
const router = useRouter();
const trainId = ref("");

// 基本数据
const loading = ref(false);
const submitting = ref(false);
const userInfo = ref(null);
const seminarInfo = ref(null);
const seminarId = ref(null);
const attachments = ref({
  minutesUri: null,
  photosUri: [],
});

// 申请相关
const hasApplied = ref(false);
const showApplyDialog = ref(false);
const applyForm = ref({
  contactInfo: "",
});
const applicationStatus = ref(0);
const statusMessage = ref("");
const showStatusDialog = ref(false);

// 编辑研讨会信息
const showEditDialog = ref(false);
const editForm = ref({
  theme: "",
  meetingTime: "",
  location: "",
});

// 上传会议纪要
const showMinutesDialog = ref(false);
const minutesFileList = ref([]);
const minutesFile = ref(null);

// 上传会议照片
const showPhotosDialog = ref(false);
const photosFileList = ref([]);

// 参会人员
const showMemberDialog = ref(false);
const memberList = ref([]);
const memberLoading = ref(false);
const memberError = ref(null);

// 上传Excel
const showExcelDialog = ref(false);
const excelFileList = ref([]);
const excelFile = ref(null);

// 计算属性
const isLeader = computed(() => {
  if (!userInfo.value) return false;
  return userInfo.value.isOrganizer === 1;
});

// photo

const token = ref(getToken());
const previewPhotos = computed(() =>
  attachments.value.photosUri.map((p) => `${p}?token=${token.value}`)
);

const viewerVisible = ref(false);
const currentIndex = ref(0);

const showViewer = (index) => {
  currentIndex.value = index;
  viewerVisible.value = true;
};

// 加载用户身份和研讨会信息
const fetchUserInfo = async () => {
  try {
    loading.value = true;

    const response = await getRecentTermId();
    trainId.value = response.data.id;

    // 获取用户身份信息
    const identityRes = await getAllInfo(trainId.value);
    console.log(identityRes);

    if (identityRes.code === 0) {
      userInfo.value = identityRes.data;
      seminarId.value = userInfo.value.seminarId;

      // 检查用户是否已申请
      const applyRes = await getApplicationRecord(trainId.value);
      // console.log(applyRes);

      if (
        applyRes.code === 0 &&
        applyRes.data.length > 0 &&
        applyRes.data[0].applicationType == 1
      ) {
        hasApplied.value = true;
      }

      // 获取研讨会信息
      if (seminarId.value) {
        await fetchSeminarInfo();

        // 获取研讨会附件
        await fetchAttachments();
      }
    } else {
      ElMessage.error(identityRes.msg)
    }
  } catch (err) {
    ElMessage.error(err);
  } finally {
    loading.value = false;
  }
};

// 获取研讨会信息
const fetchSeminarInfo = async () => {
  try {
    const res = await getMySeminar(trainId.value);
    if (res.code === 0) {
      seminarInfo.value = res.data;
    } else {
      ElMessage.error(res.msg);
    }
  } catch (err) {
    ElMessage.error(err)
  }
};

// 获取研讨会附件
const fetchAttachments = async () => {
  try {
    const res = await getSeminarAttachment(seminarId.value);
    if (res.code === 0) {
      attachments.value = {
        minutesUri: res.data.minutesLink || null,
        photosUri: res.data.photoPath || [],
      };
    }
  } catch (err) {
    console.log("获取研讨会附件出错:", err);
  }
};

// 显示申请对话框
const showApplyModal = async () => {
  try {
    const res = await getApplicationStatus(seminarId.value);
    if (res.code === 0) {
      applicationStatus.value = res.data;

      if (applicationStatus.value === 0) {
        // 暂无负责人也无人申请
        showApplyDialog.value = true;
      } else if (applicationStatus.value === 1) {
        // 已有负责人
        statusMessage.value = "该研讨会已有负责人，不再开放申请。";
        showStatusDialog.value = true;
      } else if (applicationStatus.value === 2) {
        // 无负责人但已有人申请
        statusMessage.value =
          "该研讨会目前已有人申请成为负责人，您仍可以继续申请。";
        showStatusDialog.value = true;
      }
    } else {
      ElMessage.error(res.msg || "获取申请状态失败");
    }
  } catch (err) {
    ElMessage.error("网络错误，请稍后重试");
  }
};

// 提交申请
const submitApply = async () => {
  if (!applyForm.value.contactInfo) {
    ElMessage.warning("请输入联系方式");
    return;
  }

  try {
    submitting.value = true;
    const res = await applySeminarLeader(
      seminarId.value,
      applyForm.value.contactInfo
    );

    if (res.code === 0) {
      ElMessage.success("申请已提交");
      showApplyDialog.value = false;
      showStatusDialog.value = false;
      hasApplied.value = true;
    } else {
      ElMessage.error(res.msg || "申请失败");
    }
  } catch (err) {
    ElMessage.error("网络错误，请稍后重试");
  } finally {
    submitting.value = false;
  }
};

// 显示编辑研讨会信息对话框
const showEditSeminarModal = () => {
  editForm.value = {
    theme: seminarInfo.value.theme || "",
    meetingTime: seminarInfo.value.meetingTime || "",
    location: seminarInfo.value.location || "",
  };
  showEditDialog.value = true;
};

// 提交编辑研讨会信息
const submitEdit = async () => {
  if (!editForm.value.theme) {
    ElMessage.warning("请输入研讨会主题");
    return;
  }

  try {
    submitting.value = true;
    const res = await alterSeminarInfo(
      seminarId.value,
      editForm.value.theme,
      editForm.value.meetingTime,
      editForm.value.location
    );

    if (res.code === 0) {
      ElMessage.success("研讨会信息已更新");
      showEditDialog.value = false;
      await fetchSeminarInfo();
    } else {
      ElMessage.error(res.msg || "更新失败");
    }
  } catch (err) {
    ElMessage.error("网络错误，请稍后重试");
  } finally {
    submitting.value = false;
  }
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

    const formData = new FormData();
    formData.append("files", minutesFile.value);

    const res = await uploadSeminarFile(seminarId.value, 0, formData);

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

    const formData = new FormData();
    photosFileList.value.forEach((file) => {
      formData.append("files", file.raw);
    });

    const res = await uploadSeminarFile(seminarId.value, 1, formData);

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

// 显示参会人员列表对话框
const showMemberListModal = async () => {
  showMemberDialog.value = true;
  await fetchMemberList();
};

// 获取参会人员列表
const fetchMemberList = async () => {
  try {
    memberLoading.value = true;
    memberError.value = null;

    const res = await getSeminarPeo(seminarId.value);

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

    const formData = new FormData();
    formData.append("file", excelFile.value);

    const res = await uploadSeminarExcel(seminarId.value, formData);

    if (res.code === 0) {
      ElMessage.success("参会人员Excel上传成功");
      if (res.data && typeof res.data === "string" && res.data.includes("\n")) {
        ElMessage.warning(`警告：${res.data}`);
      }
      showExcelDialog.value = false;
      // 重新获取参会人员列表
      await fetchMemberList();
    } else if (typeof res.data === "string") {
      // 处理不合法数据的情况
      ElMessage.warning("上传成功，但存在以下问题:\n" + res.data);
      showExcelDialog.value = false;
      await fetchMemberList();
    } else {
      ElMessage.error(res.msg || "上传失败");
    }
  } catch (err) {
    ElMessage.error("网络错误，请稍后重试");
  } finally {
    submitting.value = false;
  }
};

const goback = () => {
  router.push("/study/train_notice");
};

// 下载参会人员导入模板
const downloadTemplate = () => {
  const templateUrl = "./static/研讨会参会人员导入模板.xlsx";
  const link = document.createElement("a");
  link.href = templateUrl;
  link.download = "参会人员导入模板.xlsx";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// 页面加载时获取数据
onMounted(fetchUserInfo);
</script>

<style scoped>
.seminar-container {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
}

.error-container {
  margin-bottom: 20px;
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

.apply-section {
  margin-top: 24px;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
}

.upload-minutes-container,
.upload-photos-container,
.upload-excel-container {
  display: flex;
  flex-direction: column;
}

.editor-container {
  height: 400px;
  overflow-y: hidden;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
}

.editor {
  height: 100%;
  overflow-y: auto;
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

:deep(.el-dialog__body) {
  padding: 20px;
}

:deep(.el-dialog__header) {
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
  margin-right: 0;
}

.template-download {
  margin-bottom: 20px;
  display: flex;
  justify-content: flex-end;
}

.backBtn {
  background: url("@/assets/back.svg") center center / 100% no-repeat;
  height: 40px;
  width: 40px;
  top: 0;
  cursor: pointer;
  border-radius: 6px;
  background-color: black;
}
.side {
  position: absolute;
  width: 60px;
  margin-left: 13%;
  margin-top: 1%;
}

@media (max-width: 768px) {
  .header {
    flex-direction: column;
    align-items: flex-start;
  }

  .header .el-tag {
    margin-top: 12px;
  }

  .label {
    width: 100%;
    margin-bottom: 4px;
  }

  .info-item {
    margin-bottom: 20px;
  }

  .action-buttons {
    flex-direction: column;
  }

  .action-buttons .el-button {
    width: 100%;
  }
}
</style>
