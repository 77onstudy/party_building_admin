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
            ('第' + data.times + '期').includes(search.toLowerCase()) ||
            data.name.toLowerCase().includes(search.toLowerCase())
        )
      "
      header-cell-class-name="table-header"
      empty-text="暂无数据"
      style="width: 100%"
    >
      <el-table-column label="期数"
        ><template #default="scope">{{
          "第" + scope.row.times + "期"
        }}</template></el-table-column
      >
      <el-table-column prop="name" label="培训名称" />
      <el-table-column prop="content" label="培训内容" />
      <el-table-column prop="startTime" label="开始时间" sortable>
        <template #default="scope">
          {{ formatTime(scope.row.startTime) }}
        </template>
      </el-table-column>
      <el-table-column prop="endTime" label="结束时间" sortable>
        <template #default="scope">
          {{ formatTime(scope.row.endTime) }}
        </template> </el-table-column
      ><el-table-column align="center" label="操作">
        <template #default="scope">
          <el-button auto-insert-space @click="handlePreview(scope.row.id)"
            >查看</el-button
          >
          <el-button auto-insert-space @click="editTrain(scope.row.times)"
            >修改</el-button
          >
          <el-popconfirm
            title="您确定要删除这场培训吗？"
            confirm-button-text="确认"
            cancel-button-text="取消"
            @confirm="handleDelete(scope.row.id)"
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
      :defaultType="0"
    />
    <addExamDialogForkedFromLjc
      @destroy="editExamDialog = false"
      @refresh="getExamList"
      v-if="editExamDialog"
      :editData="selectedExam"
      :defaultType="0"
    />
    <ExportFourDialog
      v-if="exportDialogVisible"
      @destroy="exportDialogVisible = false"
    />
  </div>
</template>

<script>
import addExamDialogForkedFromLjc from "@/components/lhw/addExamDialogForkedFromLjc.vue";
import ExportFourDialog from "@/components/ExportFourDialog.vue";
import { getExamList, deleteExam } from "../../api/examinationAndClass.ts";
export default {
  components: {
    addExamDialogForkedFromLjc,
    ExportFourDialog,
  },
  data() {
    return {
      addExamDialog: false,
      editExamDialog: false,
      exportDialogVisible: false,
      selectedExam: {},
      types: ["入党申请人培训", "积极分子培训", "预备党员培训"],
      search: "",
      examList: [],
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
      const selected = this.examList.find((exam) => exam.times === term);
      this.selectedExam = selected;
      this.editExamDialog = true;
    },
    formatTime(utcString) {
      if (!utcString) return "";
      const date = new Date(utcString); // 解析 UTC 时间
      // 使用 toLocaleString 格式化为北京时间
      return date
        .toLocaleString("zh-CN", {
          timeZone: "Asia/Shanghai", // 设置为北京时间
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
        .replace(/\//g, "-"); // 将日期中的斜杠替换为短横杠
    },
    handlePreview(val) {
      this.$router.push(`${this.$route.path}/${val}`);
    },
    handleDelete(id) {
      deleteExam(id).then(({ code: code, msg: msg }) => {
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
        this.examList = res.filter((data) => data.userType === 0);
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