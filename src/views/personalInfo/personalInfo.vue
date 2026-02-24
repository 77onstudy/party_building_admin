<template>
  <div class="admin-profile">
    <el-card class="box-card">
      <template #header>
        <span>管理员个人信息</span>
      </template>
      <div class="admin-info" v-if="manager">
        <el-row>
          <el-col :span="24">
            <el-form :model="manager" label-width="100px">
              <el-form-item label="姓名">
                <el-input v-model="manager.realName" readonly></el-input>
              </el-form-item>
              <el-form-item label="学号/学工号">
                <el-input v-model="manager.managerSno" readonly></el-input>
              </el-form-item>
              <el-form-item label="学院">
                <el-input v-model="manager.academyName" readonly></el-input>
              </el-form-item>
              <el-form-item label="权限">
                <el-input :value="getRoleLabel(manager.role)" readonly></el-input>
              </el-form-item>
              <el-form-item label="具体权限" v-if="isColumnAdmin">
                <el-tag v-for="permission in managerPermissions" :key="permission" class="permission-tag">{{ permission }}</el-tag>
              </el-form-item>
            </el-form>
          </el-col>
        </el-row>
      </div>
      <div v-else>加载中...</div>
    </el-card>
  </div>
</template>

<script>
import { getPersonalInfo } from "@/api/authority.ts";
import { ElMessage } from "element-plus";

export default {
  name: "AdminProfile",
  data() {
    return {
      manager: null,
      isColumnAdmin: false,
      managerPermissions: [],
      adminLabels: {
        ROOT: "超级管理员",
        COLUMN_ADMIN: "校级管理员",
        COLLEGE_ADMIN: "院级管理员",
        SECRETARY: "支部书记",
        ORGANIZER: "支部委员",
        PROPAGATOR: "宣传委员",
        COMMON_USER: "普通用户",
      },
      permissionLabels: {
        notification: "消息通知",
        message: "站内信",
        resource_library: "资源库",
        online_courses_learning: "网上党课学习",
        exams_and_select_courses: "考试与选课",
        student_information: "学生信息",
        party_branch: "支部管理",
        home_page: "首页管理",
        authority_management: "权限管理",
      },
    };
  },
  created() {
    this.fetchManagerData();
  },
  methods: {
    fetchManagerData() {
      getPersonalInfo()
        .then((response) => {
          if (response.code === 0) {
            this.manager = response.data;
            this.checkPermissions();
          } else {
            ElMessage.error(response.msg);
          }
        })
        .catch((error) => {
          console.error("获取管理员数据失败", error);
        });
    },
    getRoleLabel(role) {
      return this.adminLabels[role] || "未知";
    },
    checkPermissions() {
      const managerColumngrant = this.manager.managerColumngrant;
      console.log(managerColumngrant);
      if (managerColumngrant) {
        const grantedPermissions = managerColumngrant.split(',');
        this.managerPermissions = grantedPermissions.map(permission => 
          this.permissionLabels[permission] || permission
        );
        console.log(this.managerPermissions);
        this.isColumnAdmin = true
      }
    },
  },
};
</script>

<style scoped>
.admin-profile {
  padding: 20px;
}
.admin-info {
  margin-top: 20px;
  padding: 20px;
  background-color: #f5f5f5;
  border-radius: 8px;
}
.el-form-item {
  margin-bottom: 20px;
}
.el-input {
  border-radius: 4px;
}
.el-tag {
  margin-right: 5px;
}
.permission-tag {
  margin-right: 5px;
  font-size: 16px; 
  background-color: #ffffff;
  color: #333;
  border-radius: 4px; 
  padding: 5px 10px; 
}
</style>
