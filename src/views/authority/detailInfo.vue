<template>
    <div class="admin-profile">
      <div class="title-bar">
        <div @click="goBack" class="back-btn noSelect"></div>
        <p class="detail-name">管理员个人信息</p>
      </div>
      <el-card class="box-card">
        <div class="admin-info" v-if="manager">
          <el-row>
            <el-col :span="24">
              <el-form :model="manager" label-width="100px">
                <el-form-item label="姓名">
                  <el-input v-model="manager.name" readonly></el-input>
                </el-form-item>
                <el-form-item label="学号/学工号">
                  <el-input v-model="manager.sno" readonly></el-input>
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
  
  <script lang="ts">
  import { defineComponent } from 'vue';
  import { ElMessage } from 'element-plus';
  
  type Role = 'ROOT' | 'COLUMN_ADMIN' | 'COLLEGE_ADMIN' | 'SECRETARY' | 'ORGANIZER' | 'PROPAGATOR' | 'COMMON_USER';
  
  interface Manager {
    name: string;
    sno: string;
    academyName: string;
    role: Role;
    managerColumngrant: string;
  }
  
  export default defineComponent({
    name: "AdminProfile",
    data() {
      return {
        manager: null as Manager | null,
        isColumnAdmin: false,
        managerPermissions: [] as string[],
        adminLabels: {
          ROOT: "超级管理员",
          COLUMN_ADMIN: "校级管理员",
          COLLEGE_ADMIN: "院级管理员",
          SECRETARY: "支部书记",
          ORGANIZER: "支部委员",
          PROPAGATOR: "宣传委员",
          COMMON_USER: "普通用户",
        } as Record<Role, string>,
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
        } as Record<string, string>,
      };
    },
    mounted() {
      this.fetchManagerData();
    },
    methods: {
      fetchManagerData() {
        this.manager = history.state.objects as Manager;
        this.checkPermissions();
      },
      getRoleLabel(role: Role) {
        return this.adminLabels[role] || "未知";
      },
      checkPermissions() {
        if (this.manager) {
          const managerColumngrant = this.manager.managerColumngrant;
          if (managerColumngrant) {
            const grantedPermissions = managerColumngrant.split(',');
            this.managerPermissions = grantedPermissions.map(permission => 
              this.permissionLabels[permission] || permission
            );
            this.isColumnAdmin = true;
          }
        }
      },
      goBack() {
        this.$router.back();
      },
    },
  });
  </script>
  
  <style scoped>
  .admin-profile {
    padding: 20px;
  }
  .title-bar {
    display: flex;
    align-items: center;
    margin-bottom: 20px;
  }
  .detail-name {
    font-size: 21px;
  }
  .back-btn {
    background: url("@/assets/back.svg") center center / 100% no-repeat;
    height: 40px;
    width: 40px;
    cursor: pointer;
    border-radius: 6px;
    margin-right: 20px;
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
  