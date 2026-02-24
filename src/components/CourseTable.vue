<template>
  <el-table
    :data="tableData"
    header-cell-class-name="table-header"
    empty-text="暂无数据"
    style="width: 100%"
  >
    <el-table-column prop="name" label="课程名称" />
    <el-table-column label="课程类型" width="80">
      <template #default="scope">
        {{ scope.row.type === false ? "必修" : "选修" }}
      </template>
    </el-table-column>
    <el-table-column label="授课方式" width="100">
      <template #default="scope">
        {{ scope.row.type === false ? (scope.row.online === 1 ? "线上" : "线下") : "-" }}
      </template>
    </el-table-column>
    <el-table-column label="开课时间" sortable width="220"
      ><template #default="scope">
        {{ scope.row.startTime }} ~<br> {{ scope.row.endTime }}
      </template></el-table-column
    >
    <el-table-column prop="location" label="开课地点" />
    <el-table-column prop="teacher" label="主讲人/视频名称" />
    <el-table-column prop="limitMember" label="人数上限" />
    <el-table-column align="center" label="操作">
      <template #default="scope">
        <el-button
          auto-insert-space
          @click="handleRow(scope.row)"
          >编辑</el-button
        >
      </template>
    </el-table-column>
    <el-table-column align="center" label="报名情况">
      <template #default="scope">
        <el-button
          auto-insert-space
          @click="handlePreview(scope.row.id, scope.row.name, 1)"
          >查看</el-button
        >
      </template>
    </el-table-column>
    <el-table-column align="center" label="成绩录入">
      <template #default="scope">
        <el-button
          auto-insert-space
          @click="handlePreview(scope.row.id, scope.row.name, 2)"
          >录入</el-button
        >
      </template>
    </el-table-column>
    <el-table-column align="center" label="补选">
      <template #default="scope">
        <el-button
          auto-insert-space
          @click="handlePreview(scope.row.id, scope.row.name, 3)"
          >补选</el-button
        >
      </template>
    </el-table-column>
  </el-table>
</template>

<script>
export default {
  props: ["tableData"],
  data() {
    return {};
  },
  methods: {
    handlePreview(cid, coursename, type) {
      let obj = {
        term: this.$route.params.id,
        cid: cid,
        coursename: coursename,
      };
      if (type == 1) {
        this.$router.push({
          path: `${this.$route.path}/view`,
          state: { objects: obj },
        });
      } else if (type == 2) {
        this.$router.push({
          path: `${this.$route.path}/classesGrades`,
          state: { objects: obj },
        });
      } else if (type == 3) {
        this.$router.push({
          path: `${this.$route.path}/supplementcourse`,
          state: { objects: obj },
        });
      } 
    },
    handleRow (rowData) {
      this.$emit('editCourse', rowData);
    }
  },
};
</script>

<style scoped>
</style>