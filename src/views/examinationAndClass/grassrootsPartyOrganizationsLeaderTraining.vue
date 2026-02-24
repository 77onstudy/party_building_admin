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
        <!-- <el-button auto-insert-space @click="openExportDialog" class="redBtn"
          >导出培训详情</el-button
        > -->
      </div>
    </div>
    <el-table
      :data="
        examList.filter(
          (data) =>
            !search ||
            ('第' + data.term + '期').includes(search.toLowerCase()) ||
            data.name.toLowerCase().includes(search.toLowerCase())
        )
      "
      header-cell-class-name="table-header"
      empty-text="暂无数据"
      style="width: 100%"
    >
      <el-table-column label="期数"
        ><template #default="scope">{{
          "第" + scope.row.term + "期"
        }}</template></el-table-column
      >
      <el-table-column prop="name" label="培训名称" />
      <el-table-column prop="startTime" label="报名开始时间" sortable>
        <template #default="scope">
          {{ formatTime(scope.row.startTime) }}
        </template>
      </el-table-column>
      <el-table-column prop="endTime" label="报名结束时间" sortable>
        <template #default="scope">
          {{ formatTime(scope.row.endTime) }}
        </template> 
      </el-table-column>
      <el-table-column prop="endTime" label="培训状态" sortable>
        <template #default="scope">
          <el-tag :type="scope.row.isFinished ? 'danger' : 'success'" effect="dark">
            {{ scope.row.isFinished ? '已结束' : '进行中' }}
          </el-tag>
        </template> 
      </el-table-column>
      <el-table-column align="center" label="操作">
        <template #default="scope">
          <el-button style="margin: 0;" auto-insert-space @click="handlePreview(scope.row.id)"
            >查看</el-button
          >
          <el-button style="margin: 0;" auto-insert-space @click="editTrain(scope.row)"
            >修改</el-button
          >
          <el-popconfirm
            title="您确定要删除这场培训吗？"
            confirm-button-text="确认"
            cancel-button-text="取消"
            @confirm="handleDelete(scope.row.id)"
          >
            <template #reference>
              <el-button style="margin: 0;" auto-insert-space class="redBtn">删除</el-button>
            </template>
          </el-popconfirm>
          <el-popconfirm
            title="您确定要结束这场培训吗？"
            confirm-button-text="确认"
            cancel-button-text="取消"
            @confirm="handleover(scope.row.id)"
          >
            <template #reference>
              <el-button style="margin: 0;" auto-insert-space class="redBtn">结束培训</el-button>
            </template>
          </el-popconfirm>
        </template>
      </el-table-column>
    </el-table>
    <addExamDialogForkedFromLjc
      @destroy="addExamDialog = false"
      @refresh="getList"
      v-if="addExamDialog"
      :defaultType="4"
      :editData="currentEditData"
    />
  </div>
</template>

<script>
import {getBaseExam, getCoretrainDetail, deleteCoretrain, endCoretrain} from '@/api/examinationAndClass';
import addExamDialogForkedFromLjc from "@/components/lhw/addExamDialogForkedFromLjc.vue";
import { ElMessage } from 'element-plus';

export default {
  name: "grassrootsPartyOrganizationsLeaderTraining",
  data() {
    return {
      search: "",
      examList: [],
      page: 1,
      addExamDialog: false,
      currentEditData: null,
      loading: false,
      deleteLoading: false
    };
  },
  methods: {
    getList() {
      getBaseExam().then(({ code, data }) => {
        if (code === 0) {
          this.examList = data;
          console.log(this.examList);
        }
      });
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
    toAdd() {
      this.currentEditData = null; // 清空编辑数据
      this.addExamDialog = true;
    },
    handlePreview(val) {
      this.$router.push(`${this.$route.path}/${val}`);
    },
    editTrain(trainData) {
      this.loading = true;
      // 先调用 getCoretrainDetail 获取完整的培训信息，包括富文本内容
      getCoretrainDetail(trainData.id)
        .then(({ code, data }) => {
          if (code === 0) {
            // 获取成功，更新 currentEditData 并打开编辑窗口
            this.currentEditData = data;
            this.addExamDialog = true;
          } else {
            ElMessage.error('获取培训详情失败');
          }
        })
        .catch(err => {
          console.error('获取培训详情出错:', err);
          ElMessage.error('获取培训详情出错');
        })
        .finally(() => {
          this.loading = false;
        });
    },
    handleDelete(id) {
      // 防止重复点击
      if (this.deleteLoading) return;
      
      this.deleteLoading = true;
      // 调用删除API
      deleteCoretrain(id)
        .then(({ code, msg }) => {
          if (code === 0) {
            ElMessage.success('删除培训成功');
            // 刷新列表
            this.getList();
          } else {
            ElMessage.error(msg || '删除培训失败');
          }
        })
        .catch(err => {
          console.error('删除培训出错:', err);
          ElMessage.error('删除培训出错');
        })
        .finally(() => {
          this.deleteLoading = false;
        });
    },
    handleover(id) {
      endCoretrain(id).then(({ code, msg }) => {
        if (code === 0) {
          ElMessage.success('结束培训成功');
          // 刷新列表
          this.getList();
        } else {
          //ElMessage.error(msg || '结束培训失败');
          ElMessage.error(msg);
        }
      });
    },
    openExportDialog() {
      // 处理导出逻辑
    }
  },
  mounted() {
    this.getList();
  },
}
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