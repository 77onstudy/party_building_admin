<template>
  <div>
    <div class="title-bar">
      <div @click="goBack" class="back-btn noSelect"></div>
      <p class="detail-name">{{ `第 ${term || ''} 期基层党组织带头人培训 - 研讨会管理` }}</p>
    </div>
    
    <el-tabs v-model="activeTab" class="seminar-tabs">
      <el-tab-pane label="研讨会列表" name="list">
        <div class="top-info">
          <div class="right-action">
            <el-input
              v-model="search"
              placeholder="搜索关键词"
              size="large"
              class="topSearch"
            />
          </div>
        </div>
        
        <el-table
          :data="filteredData"
          header-cell-class-name="table-header"
          empty-text="暂无数据"
          style="width: 100%"
          v-loading="loading"
        >
          <el-table-column type="index" width="50" />
          <el-table-column label="学院名称" prop="academyName"></el-table-column>
          <el-table-column label="研讨会主题" prop="theme"></el-table-column>
          <el-table-column label="时间">
            <template #default="scope">
              {{ formatTime(scope.row.meetingTime) || '暂未设置' }}
            </template>
          </el-table-column>
          <el-table-column label="地点" prop="location">
            <template #default="scope">
              {{ scope.row.location || '暂未设置' }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200">
            <template #default="scope">
              <el-button size="small" type="primary" @click="goDetail(scope.row)">
                详细信息
              </el-button>
              <el-button size="small" type="primary" @click="viewMembers(scope.row)">
                查看参会人员
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
      
      <el-tab-pane label="负责人申请" name="apply">
        <el-table
          :data="applyList"
          header-cell-class-name="table-header"
          empty-text="暂无申请数据"
          style="width: 100%"
          v-loading="applyLoading"
        >
          <el-table-column type="index" width="50" />
          <el-table-column label="申请人" prop="applicantName"></el-table-column>
          <el-table-column label="学工号" prop="applicantSno"></el-table-column>
          <el-table-column label="学院" prop="applicantAcademy"></el-table-column>
          <el-table-column label="联系方式" prop="contactInfo"></el-table-column>
          <el-table-column label="申请时间">
            <template #default="scope">
              {{ formatTime(scope.row.createdAt) }}
            </template>
          </el-table-column>
          <el-table-column label="状态">
            <template #default="scope">
              <el-tag :type="scope.row.isApproved === 1 ? 'success' : 'info'">
                {{ scope.row.isApproved === 1 ? '已通过' : '待审核' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作">
            <template #default="scope">
              <el-button
                size="small"
                type="success"
                :disabled="scope.row.isApproved === 1"
                @click="approveApplication(scope.row)"
              >
                {{ scope.row.isApproved === 1 ? '已通过' : '通过申请' }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </el-tab-pane>
    </el-tabs>
    
    <!-- 研讨会详情对话框 -->
    <el-dialog v-model="dialogVisible" title="研讨会详情" width="50%">
      <template v-if="currentSeminar">
        <div class="seminar-detail">
          <h3>{{ currentSeminar.academyName }}研讨会</h3>
          <p><strong>主题：</strong>{{ currentSeminar.theme }}</p>
          <p><strong>时间：</strong>{{ formatTime(currentSeminar.meetingTime) || '暂未设置' }}</p>
          <p><strong>地点：</strong>{{ currentSeminar.location || '暂未设置' }}</p>
        </div>
      </template>
    </el-dialog>
    
    <!-- 参会人员对话框 -->
    <el-dialog v-model="membersDialogVisible" title="参会人员列表" width="40%">
      <el-table
        :data="membersList"
        style="width: 100%"
        v-loading="membersLoading"
        empty-text="暂无参会人员"
      >
        <el-table-column type="index" width="50" />
        <el-table-column label="姓名" prop="stuName"></el-table-column>
        <el-table-column label="学工号" prop="sno"></el-table-column>
      </el-table>
    </el-dialog>
  </div>
</template>

<script>
import { 
  getSeminars, 
  getSeminarApplyList, 
  approveSeminarApply, 
  getSeminarMembers,
  getCoretrainDetail 
} from "@/api/examinationAndClass.ts";
import { ElMessage, ElMessageBox } from 'element-plus';

export default {
  data() {
    return {
      trainId: 0,
      term: null,
      search: "",
      activeTab: "list",
      seminars: [],
      loading: false,
      dialogVisible: false,
      currentSeminar: null,
      applyList: [],
      applyLoading: false,
      membersDialogVisible: false,
      membersList: [],
      membersLoading: false,
      currentSeminarId: null
    };
  },
  computed: {
    filteredData() {
      if (!this.search) return this.seminars;
      
      const searchLower = this.search.toLowerCase();
      return this.seminars.filter(seminar => 
        seminar.academyName?.toLowerCase().includes(searchLower) ||
        seminar.theme?.toLowerCase().includes(searchLower) ||
        seminar.location?.toLowerCase().includes(searchLower)
      );
    }
  },
  methods: {
    fetchSeminars() {
      this.loading = true;
      getSeminars(this.trainId)
        .then(({ code, data }) => {
          if (code === 0) {
            this.seminars = data || [];
          } else {
            ElMessage.error('获取研讨会数据失败');
          }
        })
        .catch(err => {
          console.error(err);
          ElMessage.error('获取研讨会数据出错');
        })
        .finally(() => {
          this.loading = false;
        });
    },
    getTerm(){
      getCoretrainDetail(this.trainId).then(({ code, data }) => {
        if (code === 0) {
          this.term = data.term;
          console.log(this.term);
        } else {
          ElMessage.error('获取培训期数失败');
        }
      });
    },
    fetchApplyList() {
      this.applyLoading = true;
      getSeminarApplyList(this.trainId)
        .then(({ code, data }) => {
          if (code === 0) {
            this.applyList = data || [];
          } else {
            ElMessage.error('获取申请列表失败');
          }
        })
        .catch(err => {
          console.error(err);
          ElMessage.error('获取申请列表出错');
        })
        .finally(() => {
          this.applyLoading = false;
        });
    },
    approveApplication(application) {
      ElMessageBox.confirm(
        `确定要通过 ${application.applicantName} 的研讨会负责人申请吗？通过后将清空该学院所有未处理的申请。`,
        '确认操作',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        }
      ).then(() => {
        approveSeminarApply(application.applyId)
          .then(({ code, msg }) => {
            if (code === 0) {
              ElMessage.success('申请已通过');
              this.fetchApplyList(); // 刷新申请列表
            } else {
              ElMessage.error(msg || '操作失败');
            }
          })
          .catch(err => {
            console.error(err);
            ElMessage.error('操作请求出错');
          });
      }).catch(() => {
        // 用户取消操作
      });
    },
    formatTime(utcString) {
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
    },
    viewDetail(seminar) {
      this.currentSeminar = seminar;
      this.dialogVisible = true;
    },
    viewMembers(seminar) {
      this.currentSeminarId = seminar.id;
      this.membersDialogVisible = true;
      this.membersList = [];
      this.fetchSeminarMembers();
    },
    goDetail(seminar) {
      if (!seminar || !seminar.id) {
        ElMessage.error('无法获取研讨会ID，无法跳转');
        return;
      }
      const trainId = this.$route.params.id || this.trainId;
      if (!trainId) {
        ElMessage.error('无法获取培训ID，无法跳转');
        return;
      }
      this.$router.push(`/examinationAndClass/grassrootsPartyOrganizationsLeaderTraining/${trainId}/seminar/${seminar.id}`);
    },
    fetchSeminarMembers() {
      if (!this.currentSeminarId) return;
      
      this.membersLoading = true;
      getSeminarMembers(this.currentSeminarId)
        .then(({ code, data }) => {
          if (code === 0) {
            this.membersList = data || [];
          } else {
            ElMessage.error('获取参会人员失败');
          }
        })
        .catch(err => {
          console.error(err);
          ElMessage.error('获取参会人员出错');
        })
        .finally(() => {
          this.membersLoading = false;
        });
    },
    goBack() {
      if (this.$router.options.history.state.back) {
        this.$router.back();
      } else {
        this.$router.push(`/examinationAndClass/grassrootsPartyOrganizationsLeaderTraining/${this.trainId}`);
      }
    }
  },
  watch: {
    activeTab(newVal) {
      if (newVal === 'apply') {
        this.fetchApplyList();
      } else if (newVal === 'list') {
        this.fetchSeminars();
      }
    },
    membersDialogVisible(newVal) {
      if (newVal && this.currentSeminarId) {
        this.fetchSeminarMembers();
      }
    }
  },
  created() {
    this.trainId = this.$route.params.id;
    this.fetchSeminars();
    this.getTerm();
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
.topSearch {
  width: 320px;
  height: 100%;
  --el-input-height: 30px;
  line-height: 140px !important;
  font-size: 17px !important;
}
.seminar-detail {
  padding: 0 20px;
}
.seminar-detail h3 {
  margin-bottom: 20px;
  font-size: 20px;
}
.seminar-detail p {
  margin-bottom: 10px;
  line-height: 1.5;
}
.seminar-detail h4 {
  margin: 15px 0 10px;
  font-size: 16px;
}
.description {
  background-color: #f8f8f8;
  padding: 10px;
  border-radius: 4px;
  white-space: pre-line;
}
.seminar-tabs {
  margin-top: 20px;
}
.seminar-tabs :deep(.el-tabs__header) {
  margin-bottom: 25px;
}
.apply-btn {
  margin-left: 10px;
}
</style>

<style>
/* 全局样式，解决ElMessageBox样式问题 */
.el-message-box {
  display: inline-block;
  width: auto;
  padding-bottom: 10px;
  vertical-align: middle;
  background-color: #fff;
  border-radius: 4px;
  border: 1px solid #ebeef5;
  font-size: 16px;
  box-shadow: 0 2px 12px 0 rgba(0,0,0,.1);
  text-align: left;
  overflow: hidden;
  backface-visibility: hidden;
  margin: 0 auto;
}

.el-message-box__header {
  position: relative;
  padding: 15px 15px 10px;
}

.el-message-box__title {
  padding-left: 0;
  margin-bottom: 0;
  font-size: 18px;
  line-height: 1;
  color: #303133;
}

.el-message-box__headerbtn {
  position: absolute;
  top: 15px;
  right: 15px;
  padding: 0;
  border: none;
  outline: none;
  background: transparent;
  font-size: 16px;
  cursor: pointer;
}

.el-message-box__close {
  color: #909399;
}

.el-message-box__close:hover {
  color: #409EFF;
}

.el-message-box__content {
  padding: 10px 15px;
  color: #606266;
  font-size: 14px;
}

.el-message-box__btns {
  padding: 5px 15px 0;
  text-align: right;
}

.el-message-box__btns button:nth-child(2) {
  margin-left: 10px;
}

.el-overlay {
  position: fixed;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  z-index: 2000;
  height: 100%;
  background-color: rgba(0,0,0,.5);
  overflow: auto;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
