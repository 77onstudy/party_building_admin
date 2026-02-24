<template>
  <div ref="branch" class="branch">
    <div class="box">
      <div class="toolBar">
        <div class="leftFlex">
          <div class="selectCom">
            <span>所在学院</span>
            <el-select
              v-model="selectCollege"
              class="m-2"
              @change="select"
              placeholder="Select"
              size="large"
            >
              <el-option
                v-for="item in collegeOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </div>
          <div class="selectCom">
            <span>年级</span>
            <el-select
              v-model="selectGrade"
              class="m-2 i-1"
              placeholder="Select"
              size="large"
              @change="select"
            >
              <el-option
                v-for="item in gradeOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </div>
        </div>
        <div class="btn2" @click="openPopup">
          <div>创建班级</div>
        </div>
      </div>
      <div class="mainBox">
        <el-table :data="tableData" style="width: 100%">
          <el-table-column prop="classId" label="班级id" width="120" />
          <el-table-column prop="className" label="班级名称" />
        </el-table>
      </div>
    </div>
    <popUpAddClass @destroy="popupOX = false" v-if="popupOX" />
    <!-- mask -->
  </div>
</template>

<script>
import VividClick from "@/components/ljc/VividClick.vue";
import FullView from "@/components/ljc/FullView.vue";
import popUpAddClass from "@/components/popUpAddClass.vue";
import { getAcademy, getAcademyId } from "@/utils/auth.ts";
import { getUtilYear } from "@/api/branch.ts";
import { getCollege_authed, getClassList } from "@/api/class.ts";

export default {
  components: {
    VividClick,
    FullView,
    popUpAddClass,
  },
  data() {
    return {
      popupOX: false,
      loadOX: false,
      selectCollege: null,
      selectGrade: null,
      collegeOptions: [],
      gradeOptions: [],
      tableData: [],
      assets: [
        {
          OX: false,
          children: [{}, {}, {}],
        },
        {
          OX: false,
          children: [{}],
        },
        {
          OX: false,
          children: [{}, {}],
        },
        {
          OX: false,
          children: [{}, {}, {}, {}],
        },
        {
          OX: false,
          children: [{}, {}],
        },
      ],
    };
  },
  methods: {
    select() {
      getClassList(this.selectCollege, this.selectGrade).then((v) => {
        this.tableData = v.data;
      });
    },
    openPopup() {
      this.popupOX = true;
      this.$refs.branch.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    },
    extendPop(o, i) {
      let dom = this.$refs["levelBox" + i][0];
      let popHeight = parseInt(getComputedStyle(dom).height);
      if (!!popHeight) {
        o.popHeight = popHeight;
      }
      o.OX = !o.OX;
      if (o.OX) {
        setTimeout(() => {
          this.$refs["focusView" + i][0].scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }, 310);
      } else {
        setTimeout(() => {
          if (this.$refs["focusView" + (i - 1)]) {
            this.$refs["focusView" + (i - 1)][0].scrollIntoView({
              behavior: "smooth",
              block: "start",
            });
          }
        }, 0);
      }
    },
  },
  mounted() {
    this.assets = [];
    this.loadOX = true;
    getCollege_authed().then((v) => {
      if (v.data) {
        this.collegeOptions = v.data.map((y) => {
          return {
            value: y.id,
            label: y.collegeName,
          };
        });
        this.selectCollege = this.collegeOptions[0].value;
      }
    });
    getUtilYear().then((v) => {
      this.gradeOptions = v.data.map((y) => {
        return {
          value: y.toString(),
          label: y,
        };
      });
    });
  },
};
</script>

<style scoped>
.ani4-enter-active,
.ani4-leave-active {
  transition: all 0.5s;
}

.ani4-enter-from,
.ani4-leave-to {
  opacity: 0;
  height: 0 !important;
  padding-top: 0 !important;
  padding-bottom: 0 !important;
  min-height: unset !important;
}

.ani4-enter-to,
.ani4-leave-from {
  padding-top: 26px !important;
  padding-bottom: 26px !important;
  min-height: unset !important;
}

.branch {
  width: 100%;
  position: relative;
  height: 100%;
}

.box {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;

  padding: 30px 10px;
  display: flex;
  flex-direction: column;
  overflow: overlay;
  font-size: 17px;
}

.toolBar {
  height: 50px;
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.leftFlex {
  display: flex;
  align-items: center;
}

.selectCom {
  margin-right: 50px;
  display: flex;
  align-items: center;
}

.selectCom > span {
  margin-right: 20px;
}

.flex-1 {
  flex: 1;
}

.flex-2 {
  flex: 2;
}

.flex-3 {
  flex: 3;
}

.flex-4 {
  flex: 4.2;
}

.flex-5 {
  flex: 6;
}

.mainBox {
  --borderColor: rgba(0, 0, 0, 0.2);
}

.list {
  display: flex;
  background-color: #fff;
  border: solid 1px var(--borderColor);
  border-top: 0;
}

.list-first {
  border-top: solid 1px var(--borderColor);
}

.list-item {
  background-color: rgba(0, 0, 0, 0.01);
}

.item {
  display: flex;
  justify-content: center;
  align-items: center;
  border-left: solid 1px var(--borderColor);
  padding: 5px;
}

.item-first {
  border-left: 0;
}

.btn1 {
  border-radius: 6px;
  color: rgba(199, 36, 48, 1);
  text-decoration: underline;
  user-select: none;
  cursor: pointer;
  position: relative;
  padding: 3px 16px;
  /* color: white; */
  /* background-color: rgba(199,36,48,1); */
}

.btn1:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.levelBox {
  border-bottom: solid 1px var(--borderColor);
  min-height: 100px;
  padding: 26px 30px;
}

.popBox {
  height: 100%;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 3px 6px rgba(0, 0, 0, 0.1);
}

.btn2 {
  border-radius: 6px;
  user-select: none;
  cursor: pointer;
  position: relative;
  padding: 10px 30px;
  flex-shrink: 0;
  transition: 0.4s;
  color: white;
  background-color: rgb(228, 72, 80);
  overflow: hidden;
}

.btn2:hover {
  background-color: rgba(228, 72, 80, 0.84);
}

.ani-loading-box {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.3);
  cursor: not-allowed;
}

@keyframes loading {
  from {
    transform: translateX(-100%);
  }

  to {
    transform: translateX(100%);
  }
}

.ani-loading-box > div {
  animation: loading 2s infinite;
  height: 100%;
  width: 100%;
  background-image: linear-gradient(
    -90deg,
    rgba(255, 255, 255, 0.7) 0,
    rgba(255, 255, 255, 0.8) 5%,
    rgba(255, 255, 255, 0.6) 20%,
    rgba(255, 255, 255, 0)
  );
}

.margin-right {
  margin-right: 50px;
}

.m-2 {
  width: 220px;
}

.i-1 {
  width: 140px;
}
</style>
