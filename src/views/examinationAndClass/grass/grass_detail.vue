<template>
  <div>
    <div class="title-bar">
      <div @click="goBack" class="back-btn noSelect"></div>
      <p class="detail-name">{{ examTitle }}</p>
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
        <div class="confirm">
          <el-button auto-insert-space @click="toPracticeManagement" class="redBtn"
            >实践管理</el-button
          >
          <el-button auto-insert-space @click="toSeminarManagement" class="redBtn"
            >研讨会管理</el-button
          >
          <el-button auto-insert-space @click="toImport" class="redBtn"
            >导入</el-button
          >
          <el-button auto-insert-space @click="toEXport" class="redBtn"
            >导出</el-button
          >
          <el-button auto-insert-space @click="openLate" class="redBtn"
            >补报名</el-button
          >
        </div>
      </div>
    </div>
    <div class="errorInfo" v-if="errorData.length">
      <div
        class="my-el-message el-message--error"
        v-for="(item, i) in errorData"
        :key="i"
      >
        <i class="el-icon el-message__icon el-message-icon--error">
          <svg viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
            <path
              fill="currentColor"
              d="M512 64a448 448 0 1 1 0 896 448 448 0 0 1 0-896zm0 393.664L407.936 353.6a38.4 38.4 0 1 0-54.336 54.336L457.664 512 353.6 616.064a38.4 38.4 0 1 0 54.336 54.336L512 566.336 616.064 670.4a38.4 38.4 0 1 0 54.336-54.336L566.336 512 670.4 407.936a38.4 38.4 0 1 0-54.336-54.336L512 457.664z"
            ></path>
          </svg>
        </i>
        <p class="el-message__content">{{ item }}</p>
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
      <el-table-column label="学工号" prop="sno"></el-table-column>
      <el-table-column label="姓名" prop="stuName"></el-table-column>
      <el-table-column label="学院" prop="academyName"></el-table-column>
      <el-table-column label="成绩1" prop="scores[0]"></el-table-column>
      <el-table-column label="成绩2" prop="scores[1]"></el-table-column>
      <el-table-column label="成绩3" prop="scores[2]"></el-table-column>
      <el-table-column label="成绩4" prop="scores[3]"></el-table-column>
      <el-table-column label="成绩5" prop="scores[4]"></el-table-column>
      <el-table-column label="实践">
        <template #default="scope">
          {{ scope.row.practice === 1 ? "通过" : "未通过" }}
        </template>
      </el-table-column>
      <el-table-column label="研讨会">
        <template #default="scope">
          {{ scope.row.seminar === 1 ? "通过" : "未通过" }}
        </template>
      </el-table-column>
      <el-table-column label="状态">
        <template #default="scope">
          <span :class="scope.row.isPassed ? 'status-pass' : 'status-fail'">
            {{ scope.row.isPassed ? '通过' : '未通过' }}
          </span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120">
        <template #default="scope">
          <el-button type="primary" size="small" @click="openEditDialog(scope.row)">
            编辑
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    
    <!-- 编辑成绩弹窗 -->
    <el-dialog
      v-model="editDialogVisible"
      title="编辑成绩"
      width="600px"
      :close-on-click-modal="false"
    >
      <div v-if="currentEditRow">
        <div class="edit-student-info">
          <p><strong>学生：</strong>{{ currentEditRow.stuName }}</p>
          <p><strong>学工号：</strong>{{ currentEditRow.sno }}</p>
          <p><strong>学院：</strong>{{ currentEditRow.academyName }}</p>
        </div>
        <el-form :model="editForm" label-width="100px" class="edit-form">
          <el-form-item label="成绩1">
            <el-input v-model="editForm.score1" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="成绩2">
            <el-input v-model="editForm.score2" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="成绩3">
            <el-input v-model="editForm.score3" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="成绩4">
            <el-input v-model="editForm.score4" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="成绩5">
            <el-input v-model="editForm.score5" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="实践">
            <el-select v-model="editForm.practice">
              <el-option :value="1" label="通过" />
              <el-option :value="0" label="未通过" />
            </el-select>
          </el-form-item>
          <el-form-item label="研讨会">
            <el-select v-model="editForm.seminar">
              <el-option :value="1" label="通过" />
              <el-option :value="0" label="未通过" />
            </el-select>
          </el-form-item>
        </el-form>
        <div class="dialog-footer">
          <el-button @click="editDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleConfirmEdit" :loading="submitting">
            确认修改
          </el-button>
        </div>
      </div>
    </el-dialog>
    
    <importFileDialog
      @submit="fetchData"
      @destroy="uploadFile = false"
      :examTitle="examTitle"
      :id="id"
      :template-type="'core'" 
      v-if="uploadFile"
    />
  </div>
</template>

<script>
import importFileDialog from "@/components/lhw/importFileDialogForkedFromLjc.vue";
import {
  getCoretrain,
  postCoretrainGrade,
  alterCoretrainGrade,
  getCoretrainSign,
  getLateSign,
  postLateSign,
} from "@/api/examinationAndClass.ts";
import { ElMessage } from 'element-plus';

export default {
  data() {
    return {
      errorData: [],
      examData: [],
      college: "",
      examTitle: "",
      term: 0,
      id: 0,
      search: "",
      uploadFile: false,
      loading: false,
      currentPage: 1,
      pageSize: 15,
      total: 0,
      editDialogVisible: false,
      currentEditRow: null,
      editForm: {
        score1: '',
        score2: '',
        score3: '',
        score4: '',
        score5: '',
        practice: 0,
        seminar: 0,
      },
      originalForm: null,
      submitting: false,
      latesignid:0,
    };
  },
  components: { importFileDialog },
  computed: {
    filteredData() {
      if (!this.search) return this.examData;
      
      const searchLower = this.search.toLowerCase();
      return this.examData.filter(data => 
        data.stuName?.toLowerCase().includes(searchLower) ||
        data.sno?.toLowerCase().includes(searchLower) ||
        data.academyName?.toLowerCase().includes(searchLower)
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
      getCoretrain(this.id, this.currentPage)
        .then(({ code, data }) => {
          if (code === 0) {
            // 确保scores始终是一个数组，且至少有5个元素
            const examData = (data.data || []).map(item => {
              if (!Array.isArray(item.scores)) {
                item.scores = [];
              }
              // 确保scores至少有5个元素
              while (item.scores.length < 5) {
                item.scores.push('');
              }
              return item;
            });
            
            this.term = data.data[0].term;
            this.examTitle = `第 ${this.term} 期基层党组织带头人培训`;
            this.examData = examData;
            this.total = data.total || 0;
            this.pageSize = data.limit || 15;
          } else {
            ElMessage.error('获取数据失败');
          }
        })
        .catch(err => {
          console.error(err);
          ElMessage.error('获取数据出错');
        })
        .finally(() => {
          this.loading = false;
        });
    },
    openEditDialog(row) {
      this.currentEditRow = row;
      // 复制当前值到编辑表单
      this.editForm = {
        score1: row.scores[0] || '',
        score2: row.scores[1] || '',
        score3: row.scores[2] || '',
        score4: row.scores[3] || '',
        score5: row.scores[4] || '',
        practice: row.practice,
        seminar: row.seminar
      };
      // 备份原始值用于比较
      this.originalForm = JSON.parse(JSON.stringify(this.editForm));
      this.editDialogVisible = true;
    },
    handleConfirmEdit() {
      this.submitting = true;
      
      // 创建一个空对象，只添加修改过的字段
      const changedData = {
        id: this.id,
        userId: this.currentEditRow.userId
      };
      
      // 比较并只添加已修改的字段，未修改的传-1
      if (this.editForm.score1 !== this.originalForm.score1) {
        changedData.score1 = this.editForm.score1 === '' ? null : Number(this.editForm.score1);
      } else {
        changedData.score1 = -1;
      }
      
      if (this.editForm.score2 !== this.originalForm.score2) {
        changedData.score2 = this.editForm.score2 === '' ? null : Number(this.editForm.score2);
      } else {
        changedData.score2 = -1;
      }
      
      if (this.editForm.score3 !== this.originalForm.score3) {
        changedData.score3 = this.editForm.score3 === '' ? null : Number(this.editForm.score3);
      } else {
        changedData.score3 = -1;
      }
      
      if (this.editForm.score4 !== this.originalForm.score4) {
        changedData.score4 = this.editForm.score4 === '' ? null : Number(this.editForm.score4);
      } else {
        changedData.score4 = -1;
      }
      
      if (this.editForm.score5 !== this.originalForm.score5) {
        changedData.score5 = this.editForm.score5 === '' ? null : Number(this.editForm.score5);
      } else {
        changedData.score5 = -1;
      }
      
      if (this.editForm.practice !== this.originalForm.practice) {
        changedData.practice = this.editForm.practice;
      } else {
        changedData.practice = -1;
      }
      
      if (this.editForm.seminar !== this.originalForm.seminar) {
        changedData.seminar = this.editForm.seminar;
      } else {
        changedData.seminar = -1;
      }
      
      alterCoretrainGrade(
        this.id,
        this.currentEditRow.userId,
        changedData.score1,
        changedData.score2,
        changedData.score3,
        changedData.score4,
        changedData.score5,
        changedData.practice,
        changedData.seminar
      )
        .then(({ code, msg }) => {
          if (code === 0) {
            ElMessage.success('成绩更新成功(数据显示可能有延迟)');
            // 更新本地数据
            if (changedData.score1 !== -1 && changedData.score1 !== null) {
              this.currentEditRow.scores[0] = changedData.score1;
            }
            if (changedData.score2 !== -1 && changedData.score2 !== null) {
              this.currentEditRow.scores[1] = changedData.score2;
            }
            if (changedData.score3 !== -1 && changedData.score3 !== null) {
              this.currentEditRow.scores[2] = changedData.score3;
            }
            if (changedData.score4 !== -1 && changedData.score4 !== null) {
              this.currentEditRow.scores[3] = changedData.score4;
            }
            if (changedData.score5 !== -1 && changedData.score5 !== null) {
              this.currentEditRow.scores[4] = changedData.score5;
            }
            if (changedData.practice !== -1) {
              this.currentEditRow.practice = changedData.practice;
            }
            if (changedData.seminar !== -1) {
              this.currentEditRow.seminar = changedData.seminar;
            }
            this.editDialogVisible = false;
          } else {
            ElMessage.error(msg || '成绩更新失败');
          }
        })
        .catch(err => {
          console.error(err);
          ElMessage.error('成绩更新出错');
        })
        .finally(() => {
          this.submitting = false;
        });
    },
    toPracticeManagement() {
      this.$router.push(`${this.$route.path}/practiceManagement`);
    },
    toSeminarManagement() {
      this.$router.push(`${this.$route.path}/seminarManagement`);
    },
    toImport() {
      this.uploadFile = true;
    },
    toEXport(){
        getCoretrainSign(this.id).then(response=>{
          let result = response;
      let blob = new Blob([result], { type: "application/vnd.ms-excel" });
      let url = window.URL.createObjectURL(blob);
      let link = document.createElement("a");
      link.download = "第"+this.term+"期报名结果.xlsx";
      link.href = url;
        link.click();
        })
    },
    openLate(){
      ElMessageBox.prompt('请输入补报名学号', {
    confirmButtonText: '确认',
    cancelButtonText: '取消',
  })
    .then(({ value }) => {
    console.log("开始补报名");
      getLateSign(this.id,value).then(res=>{
        if(!res.code){
          if(!res.data.alreadySignup){
            postLateSign(this.id,res.data.id).then(res1=>{
        if(!res1.data){
          ElMessage({type: 'info',message: '补报名失败',})
          }
          else{
            ElMessage({type: 'success',message: '补报名成功',})
            location.reload();
          }
          })
        }
          
          else{
            ElMessage({type: 'info',message: '已报名',})
          
        }}
        else{
            ElMessage({type: 'info',message: '学号不存在',})
          
        }
        
        
        })
        //location.reload()
      })
    },
    goBack() {
      if (this.$router.options.history.state.back) {
        this.$router.back();
      } else {
        this.$router.push("/examinationAndClass/applicantsTraining");
      }
    }
  },
  created() {
    this.id = this.$route.params.id;
    this.fetchData();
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
.status-pass {
  color: #67C23A;
  font-weight: bold;
}
.status-fail {
  color: #F56C6C;
  font-weight: bold;
}
.edit-student-info {
  margin-bottom: 20px;
  padding: 10px;
  background-color: #f8f8f8;
  border-radius: 4px;
}
.edit-form {
  margin-top: 20px;
}
.dialog-footer {
  margin-top: 20px;
  text-align: right;
}
</style>
<style>
.el-upload,
.el-upload .confirm {
  height: 100%;
}
</style>