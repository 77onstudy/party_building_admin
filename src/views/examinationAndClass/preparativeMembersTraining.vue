<template>
  <div>
    <div class="topBar">
      <el-input
        v-model="search"
        placeholder="搜索关键词"
        size="large"
        class="topSearch"
      />
      <div class="confirm">
        <el-button auto-insert-space @click="toAdd" class="redBtn"
          >添加培训</el-button
        >
        <el-button auto-insert-space @click="openExportDialog" class="redBtn"
          >导出培训详情</el-button
        >
      </div>
    </div>
    <el-table
      :data="
        examList.filter(
          (data) =>
            !search ||
            (data.term + '').includes(search.toLowerCase()) ||
            (data.content &&
              data.content.toLowerCase().includes(search.toLowerCase())) ||
            (data.term &&
              ('第' + data.term + '期预备党员培训').includes(
                search.toLowerCase()
              ))
        )
      "
      header-cell-class-name="table-header"
      empty-text="暂无数据"
      style="width: 100%"
    >
      <el-table-column label="培训名称">
        <template #default="scope">
          {{ "第" + scope.row.term + "期预备党员培训" }}
        </template>
      </el-table-column>
      <el-table-column prop="content" label="培训内容" />
      <el-table-column prop="startTime" label="开始时间" sortable>
        <template #default="scope">
          {{
            scope.row.startTime &&
            scope.row.startTime.split(".")[0].split("T").join(" ")
          }}
        </template>
      </el-table-column>
      <el-table-column prop="endTime" label="结束时间" sortable>
        <template #default="scope">
          {{
            scope.row.endTime &&
            scope.row.endTime.split(".")[0].split("T").join(" ")
          }}
        </template>
      </el-table-column>
      <el-table-column align="center" label="操作" width="370">
        <template #default="scope">
          <el-button
            auto-insert-space
            @click="handlePreviewScore(scope.row.term)"
            >查看</el-button
          >
          <el-button auto-insert-space @click="handlePreview(scope.row.term)"
            >课程</el-button
          >
          <el-button auto-insert-space @click="editTrain(scope.row.term)"
            >修改</el-button
          >
          <el-popconfirm
            title="您确定要删除这场培训吗？"
            confirm-button-text="确认"
            cancel-button-text="取消"
            @confirm="handleDelete(scope.row.term)"
          >
            <template #reference>
              <el-button auto-insert-space class="redBtn">删除</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>
    <addExamDialogForkedFromLjc
      @destroy="addExamDialog = false"
      @refresh="getExamList"
      v-if="addExamDialog"
      :defaultType="3"
    />
    <addExamDialogForkedFromLjc
      @destroy="editExamDialog = false"
      @refresh="getExamList"
      v-if="editExamDialog"
      :editData="selectedExam"
      :defaultType="3"
    />
  </div>
  <ExportFourDialog
    v-if="exportDialogVisible"
    @destroy="exportDialogVisible = false"
  />
</template>

<script>
import addExamDialogForkedFromLjc from "@/components/lhw/addExamDialogForkedFromLjc.vue";
import ExportFourDialog from "@/components/ExportFourDialog.vue";
import { getExamList, deleteExam } from "@/api/probationary.ts";
export default {
  components: {
    addExamDialogForkedFromLjc,
    ExportFourDialog,
  },
  data() {
    return {
      addExamDialog: false,
      editExamDialog: false,
      selectedExam: {},
      types: ["入党申请人培训", "积极分子培训", "预备党员培训"],
      search: "",
      examList: [],
      exportDialogVisible: false,
    };
  },
  methods: {
    openExportDialog() {
      this.exportDialogVisible = true;
    },
    toAdd() {
      this.addExamDialog = true;
    },
    editTrain(term) {
      const selected = this.examList.find((exam) => exam.term === term);
      this.selectedExam = selected;
      this.editExamDialog = true;
    },
    handlePreview(val) {
      this.$router.push(`${this.$route.path}/${val}`);
    },
    handlePreviewScore(val) {
      this.$router.push(`${this.$route.path}/scores/${val}`);
    },
    handleDelete(term) {
      //console.log('term',term);
      deleteExam(term).then(({ code: code, msg: msg }) => {
        //console.log(code, msg);
        if (code === 0) {
          ElMessage.success("删除培训成功！");
          this.getExamList();
        } else {
          ElMessage.error(msg);
        }
      });
    },
    getExamList() {
      getExamList().then(({ data: res }) => {
        this.examList = res;
        //console.log(this.examList);
      });
    },
  },
  created() {
    this.getExamList();
  },
};
</script>

<style scoped>
.topBar {
  /* margin-top: -50px; */
  display: flex;
  justify-content: flex-end;
  margin-bottom: 30px;
  height: 50px;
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

.topSearch {
  width: 320px;
  --el-input-height: 30px;
  line-height: 140px !important;
  font-size: 17px !important;
}
</style>