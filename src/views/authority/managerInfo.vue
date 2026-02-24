<template>
  <div class="branch">
    <div class="topBar">
      <span class="font-0" v-if="showPagination"
        >支部书记/支部委员授权请前往支部管理</span
      >
      <img
        src="../../assets/back.svg"
        class="back"
        v-if="!showPagination"
        @click="back"
      />
      <el-input
        v-model="sno"
        class="numberInput"
        @change="toSearchSno"
        placeholder="输入学工号"
      />
      <el-button color="#c7242f" @click="toSearchSno" class="searchBtn"
        >查找/添加</el-button
      >
    </div>
    <div class="table">
      <el-table :data="tableData" style="width: 100%">
        <el-table-column type="index" :index="1" label="序号" width="130" />
        <el-table-column prop="realName" label="姓名">
          <template #default="scope">
            <el-button type="text" @click="toDetail(scope.row)">
              {{ scope.row.realName }}
            </el-button>
          </template>
        </el-table-column>
        <el-table-column prop="managerSno" label="学工号" />
        <el-table-column label="学院">
          <template #default="scope">
            {{ scope.row.academyName ? scope.row.academyName : "—" }}
          </template>
        </el-table-column>
        <el-table-column label="身份">
          <template #default="scope">
            {{ adminLabels[scope.row.role] }}
          </template>
        </el-table-column>
        <el-table-column align="center" label="操作">
          <template #default="scope">
            <el-tooltip
              effect="dark"
              content="开发中..."
              placement="top-start"
              v-if="scope.row.role != 'COMMON_USER'"
            >
              <el-button
                link
                style="text-decoration: underline"
                @click="toCheck(scope.row)"
              >
                查看日志
              </el-button>
            </el-tooltip>
            <el-button
              v-if="scope.row.role != 'COMMON_USER'"
              link
              style="color: #c7242f"
              @click="toDelete(scope.row)"
            >
              删除
            </el-button>
            <el-button
              v-if="scope.row.role == 'COMMON_USER'"
              link
              style="color: #00a307"
              @click="toAdd(scope.row)"
            >
              添加
            </el-button>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination">
        <el-pagination
          v-if="showPagination"
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[15, 30, 60, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          :total="totalNum"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
    <!-------------------------------删除弹窗---------------------------------------->
    <el-dialog v-model="deleteVisible" title="操作确认" width="30%" center>
      <div class="font-1">您正在删除以下成员的权限，请确认是否删除</div>
      <div class="font-2">
        <div class="font-2-item">{{ deletePerson.realName }}</div>
        <div class="font-2-item">{{ deletePerson.managerSno }}</div>
        <div class="font-2-item">{{ adminLabels[deletePerson.role] }}</div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button class="dialogBtn" @click="deleteVisible = false"
            >取消</el-button
          >
          <el-button class="dialogBtn" type="primary" @click="confirmDelete">
            删除
          </el-button>
        </div>
      </template>
    </el-dialog>
    <!-------------------------------添加弹窗---------------------------------------->
    <el-dialog v-model="addVisible" title="添加管理员" width="35%" center>
      <div class="font-3">
        姓名<span style="margin-left: 60px">{{ addPerson.realName }}</span>
      </div>
      <div class="font-3">
        学工号<span style="margin-left: 45px">{{ addPerson.managerSno }}</span>
      </div>
      <div class="font-3">
        身份
        <el-select
          style="margin-left: 50px"
          placeholder="请选择身份"
          v-model="selectedRole"
        >
          <el-option
            v-for="item in roleOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
        /></el-select>
      </div>
      <!--选校级管理员-->
      <!-- <div class="dynamic_1" v-if="selectedRole == 'COLUMN_ADMIN'">
        <div class="font-3">权限范围</div>
        <el-checkbox
          v-model="checkAll"
          :indeterminate="isIndeterminate"
          @change="handleCheckAllChange"
          size="large"
        >
          全选
        </el-checkbox>
        <el-checkbox-group
          class="font-3-box"
          v-model="checkList"
          @change="handleCheckListChange"
        >
          <el-checkbox
            class="checkBox-item"
            v-for="item in allCheckList"
            :label="item"
            size="large"
          />
        </el-checkbox-group>
      </div> -->
      <div class="dynamic_2" v-if="selectedRole == 'COLLEGE_ADMIN'">
        <!--选院级管理员-->
        <div class="font-3">
          学院
          <el-select
            style="margin-left: 50px"
            placeholder="请选择学院"
            v-model="selectedCollege"
          >
            <el-option
              v-for="item in collegeOptions"
              :key="item.id"
              :label="item.collegeName"
              :value="item.id"
          /></el-select>
        </div>
      </div>

      <!-- <div
        class="dynamic_3"
        v-if="selectedRole == 'SECRETARY' || selectedRole == 'ORGANIZER'"
      >
        选支部书记/委员
        <div class="font-3">
          支部
          <el-autocomplete
            style="margin-left: 50px; width: 300px"
            v-model="branchName"
            :fetch-suggestions="querySearch"
            :trigger-on-focus="false"
            class="inline-input w-50"
            placeholder="请输入支部名称"
            @select="handleBranchSelect"
          />
        </div>
      </div> -->

      <template #footer>
        <div class="dialog-footer">
          <el-button class="dialogBtn" @click="addVisible = false"
            >取消</el-button
          >
          <el-button class="dialogBtn" type="primary" @click="confrimAdd">
            添加
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script>
import {
  getCollegeList,
  getManagerList,
  revokeAuthority,
  authorize,
  searchManager,
  searchBranch,
} from "@/api/authority.ts";
import { ElMessage } from "element-plus";
export default {
  data() {
    return {
      currentPage: 1,
      pageSize: 15,
      totalNum: 0,
      sno: "",
      deleteVisible: false,
      addVisible: false,
      showPagination: true,
      deletePerson: null,
      addPerson: null,
      selectedRole: null,
      selectedCollege: null,
      isIndeterminate: true,
      checkAll: false,
      branchName: "",
      branchId: null,
      checkList: [],
      _checkList: "",
      adminLabels: {
        ROOT: "超级管理员",
        COLUMN_ADMIN: "校级管理员",
        COLLEGE_ADMIN: "院级管理员",
        SECRETARY: "支部书记",
        ORGANIZER: "支部委员",
        PROPAGATOR: "宣传委员",
        COMMON_USER: "普通用户",
      },
      allCheckList: [
        //"消息通知",
        "站内信",
        "资源库",
        "网上党课学习",
        "考试与选课",
        "学生信息",
        "支部管理",
        "首页管理",
        // "权限管理",
      ],
      _allCheckList: [
        //"notification",
        "message",
        "resource_library",
        "online_courses_learning",
        "exams_and_select_courses",
        "student_information",
        "party_branch",
        "home_page",
        // "authority_management",
      ],
      roleOptions: [
        {
          value: "ROOT",
          label: "超级管理员",
        },
        {
          value: "COLLEGE_ADMIN",
          label: "院级管理员",
        },
        // {
        //   value: "SECRETARY",
        //   label: "支部书记",
        // },
        // {
        //   value: "ORGANIZER",
        //   label: "支部委员",
        // },
      ],
      collegeOptions: [],
      tableData: [
        // {
        //   managerId: 0,
        //   realName: "asdasd",
        //   managerSno: "3022244000",
        //   managerAcademy: null,
        //   academyName: "——",
        //   role: "校级管理员",
        //   managerStatus: 1,
        //   managerIsdeleted: 0,
        //   managerColumngrant: "",
        //   imgId: 0,
        // },
      ],
      restaurants: [],
    };
  },
  methods: {
    back() {
      this.showPagination = true;
      this.refresh();
      this.sno = "";
    },
    handleSizeChange(val) {
      this.pageSize = val;
      this.refresh();
      this.currentPage = 1;
    },
    handleCurrentChange(val) {
      this.currentPage = val;
      this.refresh();
    },
    toSearchSno() {
      if (!this.sno.trim()) {
        ElMessage.error("请输入学工号进行查询");
        return;
      }
      if (!this.sno) {
        this.showPagination = true;
        this.refresh();
      }
      searchManager(this.sno).then((res) => {
        this.tableData = res.data;
        //console.log(res.data);
        this.showPagination = false;
      });
    },
    toSearchBranch() {},
    toDelete(e) {
      //console.log(e);
      this.deletePerson = e;
      this.deleteVisible = true;
    },
    confirmDelete() {
      revokeAuthority(this.deletePerson.managerSno)
        .then((res) => {
          if (res.code == 0) {
            ElMessage.success(res.msg);
          } else {
            ElMessage.error(res.msg + " :" + res.code);
          }
        })
        .then(() => {
          this.deleteVisible = false;
          this.refresh();
        });
    },
    toAdd(e) {
      //console.log(e);
      this.addPerson = e;
      this.addVisible = true;
    },
    confrimAdd() {
      let tmp = JSON.stringify(this.checkList);
      for (let i = 0; i < this.allCheckList.length; i++) {
        tmp = tmp.replace(this.allCheckList[i], this._allCheckList[i]);
      }
      tmp = JSON.parse(tmp);
      for (let i = 0; i < tmp.length; i++) {
        this._checkList += tmp[i];
        if (i != tmp.length - 1) this._checkList += ",";
      }
      if (this.selectedRole == "COLUMN_ADMIN") {
        this.branchId = null;
        this.selectedCollege = null;
      }
      if (this.selectedRole == "COLLEGE_ADMIN") {
        this.branchId = null;
        this._checkList = null;
      }
      if (
        this.selectedRole == "SECRETARY" ||
        this.selectedRole == "ORGANIZER"
      ) {
        this.selectedCollege = null;
        this._checkList = null;
      }
      if(this.selectedRole == "ROOT") {
        this.selectedCollege = null;
        this.branchId = null;
        this._checkList = null;
      }
      let params = {
        targetNum: this.addPerson.managerSno,
        managerName: this.addPerson.realName,
        roleType: this.selectedRole,
        targetAcademy: this.selectedCollege,
        branchId: this.branchId,
        managerColumn: this._checkList,
      };
      //console.log(params);
      authorize(params)
        .then((res) => {
          if (res.code == 0) {
            ElMessage.success(res.msg);
          } else {
            ElMessage.error(res.msg + " :" + res.code);
          }
        })
        .then(() => {
          this.addVisible = false;
          this.refresh();
        });
    },
    handleCheckAllChange(val) {
      this.checkList = val ? this.allCheckList : [];
      this.isIndeterminate = false;
    },
    handleCheckListChange(value) {
      const checkedCount = value.length;
      this.checkAll = checkedCount === this.allCheckList.length;
    },
    refresh() {
      getCollegeList().then((res) => {
        this.collegeOptions = res.data;
      });
      getManagerList(this.currentPage, this.pageSize).then((res) => {
        if (res.code == 0) {
          this.tableData = res.data.list;
          this.totalNum = res.data.count;
          //console.log(res);
        } else {
          ElMessage.warning(res.msg + ":" + res.code);
        }
      });
    },
    querySearch(queryString, cb) {
      if (this.branchName) {
        searchBranch(this.branchName)
          .then((res) => {
            this.restaurants = this.loadAll(res.data);
          })
          .then(() => {
            setTimeout(() => {
              const results = queryString
                ? this.restaurants.filter(this.createFilter(queryString))
                : this.restaurants;
              cb(results);
            }, 300);
          });
      }
      // call callback function to return suggestions
    },
    loadAll(branchList) {
      //console.log(branchList);
      //这element-plus必须得叫这俩属性名才能用el-autocomplete...
      branchList = branchList.map((g) => {
        return {
          link: g.id,
          value: g.name,
        };
      });
      return branchList;
    },
    createFilter(queryString) {
      return (restaurant) => {
        return restaurant.value.indexOf(queryString) === 0;
      };
    },
    handleBranchSelect(e) {
      //console.log(e);
      this.branchId = e.link;
    },
    toDetail(row) {
      // 跳转到详细信息页面，并传递管理员信息
      let obj = {
        name: row.realName,
        sno: row.managerSno,
        academyName: row.academyName,
        role: row.role,
        managerColumngrant: row.managerColumngrant,
      };
      console.log(obj);
      this.$router.push({
        path: `${this.$route.path}/detail`,
        state: { objects: obj },
      });
    },
  },
  mounted() {
    this.refresh();
  },
};
</script>

<style scoped>
.branch {
  width: 100%;
  height: 100%;
  position: relative;
}
.topBar {
  width: 100%;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}
.font-0 {
  position: absolute;
  left: 0;
  color: #c7242f;
}
.back {
  width: 50px;
  height: 50px;
  position: absolute;
  left: -20px;
}
.numberInput {
  width: 240px;
}
.table {
  margin-top: 20px;
}
.searchBtn {
  width: 120px;
  height: 34px;
  border-radius: 5px;
  margin-left: 20px;
}
.font-1 {
  font-size: 18px;
  text-align: center;
}
.font-2 {
  width: 300px;
  margin: 20px auto;
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 18px;
}
.font-2-item {
  color: #c7242f;
}

.dialogBtn {
  width: 100px;
  margin: 0 80px;
}
.font-3 {
  font-size: 18px;
  line-height: 50px;
}
.font-3-box {
  display: flex;
  flex-wrap: wrap;
}
.font-3-box-item {
  font-size: 18px;
}
.pagination {
  margin-top: 30px;
}
</style>
