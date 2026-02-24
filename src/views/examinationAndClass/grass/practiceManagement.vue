<template>
  <div>
    <div class="title-bar">
      <div @click="goBack" class="back-btn noSelect"></div>
      <p class="detail-name">{{ `第 ${term || ''} 期基层党组织带头人培训 - 实践管理` }}</p>
    </div>
    
    <div class="top-info">
      <div>
        <el-pagination
          v-model:current-page="currentPage"
          :page-size="pageSize"
          layout="total, prev, pager, next"
          :total="total"
          @current-change="handlePageChange"
        />
      </div>
      <div class="right-action">
        <el-input
          v-model="search"
          placeholder="搜索关键词"
          size="large"
          class="topSearch"
        />
        <el-button 
          type="primary" 
          :disabled="selectedTeams.length === 0"
          @click="handleBatchApprove"
          class="approve-btn"
        >
          批量通过
        </el-button>
        <el-button 
          type="primary" 
          @click="handleSetType"
          class="approve-btn"
        >
          设置实践类型
        </el-button>
      </div>
    </div>
    
    <el-table
      :data="filteredData"
      header-cell-class-name="table-header"
      empty-text="暂无数据"
      style="width: 100%"
      v-loading="loading"
      @row-click="handleRowClick"
      row-key="id"
      :expand-row-keys="expandedRows"
      @selection-change="handleSelectionChange"
    >
      <el-table-column type="selection" width="55" />
      <el-table-column type="expand">
        <template #default="props">
          <div class="members-info">
            <h3 class="members-title">实践队成员</h3>
            <el-table
              :data="props.row.coreTeamMemberVOS"
              style="width: 100%"
              header-cell-class-name="inner-table-header"
            >
              <el-table-column label="姓名" prop="memberName"></el-table-column>
              <el-table-column label="学工号" prop="sno"></el-table-column>
              <el-table-column label="学院" prop="memberAcademy"></el-table-column>
              <el-table-column label="职责">
                <template #default="scope">
                  <span v-if="scope.row.isLeader === 1" class="leader-tag">队长</span>
                  <span v-else>{{ scope.row.memberRole || '成员' }}</span>
                </template>
              </el-table-column>
              <el-table-column label="加入时间">
                <template #default="scope">
                  {{ formatTime(scope.row.createdAt) }}
                </template>
              </el-table-column>
            </el-table>
          </div>
        </template>
      </el-table-column>
      <el-table-column type="index" width="50" />
      <el-table-column label="实践队名称" prop="name"></el-table-column>
      <el-table-column label="类型" prop="typeName"></el-table-column>
      <el-table-column label="成员数量" prop="memberCount"></el-table-column>
      <el-table-column label="创建时间">
        <template #default="scope">
          {{ formatTime(scope.row.createdAt) }}
        </template>
      </el-table-column>
      <el-table-column label="描述" prop="description" show-overflow-tooltip></el-table-column>
      <el-table-column label="实践材料链接" prop="materialLink"></el-table-column>
      <el-table-column label="状态" width="100">
        <template #default="scope">
          <el-tag :type="scope.row.isPassed ? 'success' : 'info'">
            {{ scope.row.isPassed ? '已通过' : '未通过' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120">
        <template #default="scope">
          <el-button 
            size="small" 
            @click.stop="approveSingleTeam(scope.row)"
          >
            通过
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <el-dialog 
    v-model="dialogVisible" 
    :title="`实践类型管理 - 第 ${trainId} 期`" 
    width="60%"
  >
    <div class="type-management">
      <el-button type="primary" @click="handleCreateType" size="small">
        新增类型
      </el-button>
      
      <el-table :data="typeList" style="width: 100%" height="300px">
        <el-table-column prop="name" label="类型名称" />
        <el-table-column prop="description" label="类型描述" />
        <el-table-column label="操作" width="150">  <!-- 从120改为150 -->
          <template #default="{ row }">
            <div style="display: flex; align-items: flex-start; gap: 8px; flex-direction: column;">
              <el-button link type="primary" style="padding:0; width: 100%; text-align: left" @click="handleEditType(row)">编辑</el-button>
              <el-button link type="danger" style="margin:0; padding:0; width: 100%; text-align: left" @click="handleDeleteType(row.id)">
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <el-form 
        v-if="operationType !== ''" 
        :model="typeForm" 
        ref="typeForm" 
        :rules="formRules"
        label-width="100px"
        style="margin-top: 20px"
      >
        <el-form-item label="类型名称" prop="typeName">
          <el-input v-model="typeForm.typeName" />
        </el-form-item>
        <el-form-item label="类型描述">
          <el-input v-model="typeForm.typeDesc" type="textarea" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="submitType" :loading="loading">提交</el-button>
          <el-button @click="dialogVisible = false">取消</el-button>
        </el-form-item>
      </el-form>
    </div>
  </el-dialog>
  </div>
</template>

<script>
import { getPractices, approvePractice, getPracticeType, createPracticeType, deletePracticeType, updatePracticeType, getCoretrainDetail } from "@/api/examinationAndClass.ts";
import { ElMessage, ElMessageBox } from 'element-plus';

export default {
  data() {
    return {
      trainId: 0,
      term:null,
      search: "",
      practiceTeams: [],
      loading: false,
      currentPage: 1,
      pageSize: 5,
      total: 0,
      expandedRows: [],
      selectedTeams: [],
      approveLoading: false,
      dialogVisible: false,
      typeList: [],
      currentType: null,
      operationType: 'create', // create/edit
      typeForm: {
        typeName: '',
        typeDesc: ''
      },
      formRules: {
        typeName: [{ required: true, message: '请输入类型名称', trigger: 'blur' }]
      }
    };
  },
  computed: {
    filteredData() {
      if (!this.search) return this.practiceTeams;
      
      const searchLower = this.search.toLowerCase();
      return this.practiceTeams.filter(team => 
        team.name?.toLowerCase().includes(searchLower) ||
        team.description?.toLowerCase().includes(searchLower) ||
        team.typeName?.toLowerCase().includes(searchLower) ||
        team.coreTeamMemberVOS?.some(member => 
          member.memberName?.toLowerCase().includes(searchLower) ||
          member.sno?.toLowerCase().includes(searchLower) ||
          member.memberAcademy?.toLowerCase().includes(searchLower)
        )
      );
    }
  },
  methods: {
    handlePageChange(page) {
      this.currentPage = page;
      this.fetchData();
    },
    fetchData() {
      this.loading = true;
      getPractices(this.trainId, this.currentPage)
        .then(({ code, data }) => {
          if (code === 0) {
            this.practiceTeams = data.data || [];
            this.total = data.total || 0;
            this.pageSize = data.limit || 5;
          } else {
            ElMessage.error('获取实践队数据失败');
          }
        })
        .catch(err => {
          console.error(err);
          ElMessage.error('获取实践队数据出错');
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
    handleRowClick(row) {
      // 切换展开/收起状态
      if (this.expandedRows.includes(row.id)) {
        this.expandedRows = this.expandedRows.filter(id => id !== row.id);
      } else {
        this.expandedRows = [row.id];
      }
    },
    handleSelectionChange(selection) {
      this.selectedTeams = selection;
    },
    approveSingleTeam(team) {
      ElMessageBox.confirm(
        `确定要通过 "${team.name}" 实践队吗？`,
        '确认操作',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        }
      ).then(() => {
        this.approveTeams([team.id.toString()]);
      }).catch(() => {
        // 用户取消操作
      });
    },
    handleBatchApprove() {
      if (this.selectedTeams.length === 0) {
        ElMessage.warning('请先选择要通过的实践队');
        return;
      }
      
      ElMessageBox.confirm(
        `确定要批量通过选中的 ${this.selectedTeams.length} 个实践队吗？`,
        '确认操作',
        {
          confirmButtonText: '确定',
          cancelButtonText: '取消',
          type: 'warning',
        }
      ).then(() => {
        const teamIds = this.selectedTeams.map(team => team.id.toString());
        this.approveTeams(teamIds);
      }).catch(() => {
        // 用户取消操作
      });
    },
    approveTeams(teamIds) {
      if (this.approveLoading) return;
      
      this.approveLoading = true;
      // 直接使用逗号连接的字符串作为参数
      const formattedIds = teamIds.join(',');
      approvePractice(formattedIds)
        .then(({ code, msg }) => {
          if (code === 0) {
            ElMessage.success('实践队批量通过成功');
            this.fetchData(); // 刷新数据
          } else {
            ElMessage.error(msg || '批量通过失败');
          }
        })
        .catch(err => {
          console.error(err);
          ElMessage.error('批量通过请求出错');
        })
        .finally(() => {
          this.approveLoading = false;
        });
    },
    goBack() {
      if (this.$router.options.history.state.back) {
        this.$router.back();
      } else {
        this.$router.push(`/examinationAndClass/grassrootsPartyOrganizationsLeaderTraining/${this.trainId}`);
      }
    },
    handleSetType() {
      this.loading = true;
      getPracticeType(this.trainId).then(({ code, data }) => {
        if (code === 0) {
          this.typeList = data || [];
          this.dialogVisible = true;
          console.log(this.typeList);
        } else {
          ElMessage.error('获取实践类型失败');
        }
      }).finally(() => this.loading = false);
    },

    handleEditType(type) {
      this.operationType = 'edit';
      this.currentType = type.id;
      this.typeForm = {
        typeName: type.name,
        typeDesc: type.description || ''
      };
    },

    handleDeleteType(typeId) {
      ElMessageBox.confirm('确定要删除这个实践类型吗？', '警告', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        deletePracticeType(typeId).then(({ code }) => {
          if (code === 0) {
            this.typeList = this.typeList.filter(t => t.id !== typeId);
            ElMessage.success('删除成功');
          }
        });
      });
    },

    handleCreateType() {
      this.operationType = 'create';
      this.typeForm = { typeName: '', typeDesc: '' };
    },

    submitType() {
      this.$refs.typeForm.validate(valid => {
        if (valid) {
          const api = this.operationType === 'create' 
            ? createPracticeType 
            : (data) => updatePracticeType(this.currentType, data);
          
          const requestData = { 
            name: this.typeForm.typeName,
            description: this.typeForm.typeDesc,
            trainId: this.trainId
          };

          // 新增加载状态
          this.loading = true;
          
          api(requestData)
            .then(({ code, msg }) => {
              if (code === 0) {
                this.handleSetType();
                ElMessage.success('操作成功');
                this.dialogVisible = false;
              } else {
                // 显示后端返回的错误信息
                ElMessage.error(msg || '操作失败');
              }
            })
            .catch(err => {
              console.error('API请求错误:', err);
              ElMessage.error('请求发送失败，请检查网络');
            })
            .finally(() => {
              this.loading = false;  // 关闭加载状态
            });
        } else {
          // 表单验证失败提示
          ElMessage.warning('请正确填写表单内容');
        }
      });
    }
  },
  created() {
    this.trainId = this.$route.params.id;
    this.fetchData();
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
  align-items: center;
}
.topSearch {
  width: 320px;
  height: 100%;
  --el-input-height: 30px;
  line-height: 140px !important;
  font-size: 17px !important;
  margin-right: 15px;
}
.approve-btn {
  height: 40px;
}
.members-info {
  padding: 20px 50px;
  background-color: #f9f9f9;
}
.members-title {
  margin-bottom: 15px;
  font-size: 16px;
  color: #333;
}
.leader-tag {
  background-color: #409EFF;
  color: white;
  padding: 2px 6px;
  border-radius: 4px;
  font-size: 12px;
}
.inner-table-header {
  background-color: #eef1f6 !important;
  color: #606266;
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

.type-management {
  padding: 10px;
}

.el-button--text {
  min-width: auto;
}
</style>
