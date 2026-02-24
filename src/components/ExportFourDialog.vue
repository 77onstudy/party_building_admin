<template>
  <teleport to="body">
    <div
      class="popup"
      @click="destroy($event)"
      :style="{ backgroundColor: `rgba(0,0,0,${aniL.alph})` }"
    >
      <div
        class="boat"
        :style="{
          height: dialogHeight,
          transform: `translateY(${aniL.y})`,
          opacity: aniL.alph1,
        }"
        @click.stop
      >
        <div class="box">
          <div class="item-title">导出培训详情</div>
          <el-radio-group v-model="exportOption" class="item-title">
            <el-radio label="latest">导出最新一期</el-radio>
            <el-radio label="specified">指定期数</el-radio>
          </el-radio-group>
          <div
            v-if="exportOption === 'specified'"
            class="item-select"
            style="margin-left: 10%"
          >
            <span style="font-size: 16px">入党申请人培训期数</span>
            <el-select
              v-model="selectedApplicant"
              placeholder="选择培训期数"
              style="width: 500px"
            >
              <el-option
                v-for="item in applicants"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </div>

          <div
            v-if="exportOption === 'specified'"
            class="item-select"
            style="margin-left: 10%"
          >
            <span style="font-size: 16px">积极分子培训期数</span>
            <el-select
              v-model="selectedActivist"
              placeholder="选择培训期数"
              style="width: 500px"
            >
              <el-option
                v-for="item in activists"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </div>

          <div
            v-if="exportOption === 'specified'"
            class="item-select"
            style="margin-left: 10%"
          >
            <span style="font-size: 16px">发展对象培训期数</span>
            <el-select
              v-model="selectedDeveloping"
              placeholder="选择培训期数"
              style="width: 500px"
            >
              <el-option
                v-for="item in developing"
                :key="item.id"
                :label="item.name"
                :value="item.id"
              />
            </el-select>
          </div>

          <div
            v-if="exportOption === 'specified'"
            class="item-select"
            style="margin-left: 10%"
          >
            <span style="font-size: 16px">预备党员培训期数</span>
            <el-select
              v-model="selectedProbationary"
              placeholder="选择培训期数"
              style="width: 500px"
            >
              <el-option
                v-for="item in probationary"
                :key="item.id"
                :label="item.name"
                :value="item.times"
              />
            </el-select>
          </div>
        </div>

        <div @click="destroy($event)" class="icon_down_box pointer noSelect">
          <div class="icon_down"></div>
          <VividClick></VividClick>
        </div>
        <div @click="toConfirm" class="submitBox pointer noSelect">
          <div>
            确认
            <VividClick></VividClick>
          </div>
        </div>
      </div>
      <transition name="ani1">
        <div @click.stop="mask_1OX = false" class="mask_1" v-if="mask_1OX">
          <div
            @click.stop="
              destroy_1();
              mask_1OX = false;
            "
            class="sure pointer"
            :style="{ top: mask_1.y + 'px', left: mask_1.x + 'px' }"
          >
            <div class="icon_x"></div>
          </div>
        </div>
      </transition>
    </div>
  </teleport>
</template>
  
  <script>
import VividClick from "@/components/ljc/VividClick.vue";
import { getExamList } from "@/api/examinationAndClass";
import { getAllExcel } from "@/api/statistics.ts";
export default {
  name: "ExportFourDialog",
  components: {
    VividClick,
  },
  data() {
    return {
      exportOption: "latest",
      dialogHeight: "400px",
      aniL: {
        alph: 0,
        y: "200px",
        alph1: 0,
      },
      mask_1OX: false,
      mask_1: {
        x: 0,
        y: 0,
      },
      examinationData: [],
      applicants: [], // 入党申请人
      activists: [], // 积极分子
      developing: [], // 发展对象
      probationary: [], // 预备党员
      selectedApplicant: "",
      selectedActivist: "",
      selectedDeveloping: "",
      selectedProbationary: "",
    };
  },
  methods: {
    async fetchData() {
      try {
        const response = await getExamList();
        this.examinationData = response.data;

        // 根据 userType 将数据分类
        this.applicants = this.examinationData.filter(
          (item) => item.userType === 0
        ); // 入党申请人
        this.activists = this.examinationData.filter(
          (item) => item.userType === 1
        ); // 积极分子
        this.developing = this.examinationData.filter(
          (item) => item.userType === 2
        ); // 发展对象
        this.probationary = this.examinationData.filter(
          (item) => item.userType === 3
        ); // 预备党员
        // console.log(this.applicants);
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    },
    toConfirm() {
      let exportList = [];

      // 根据选中的培训期数收集 ID
      if (this.exportOption === "specified") {
        if (
          !this.selectedApplicant ||
          !this.selectedActivist ||
          !this.selectedDeveloping ||
          !this.selectedProbationary
        ) {
          ElMessage.warning("请确保所有培训都已选择！");
          return;
        }

        const exportList = [
          this.selectedApplicant,
          this.selectedActivist,
          this.selectedDeveloping,
          this.selectedProbationary,
        ].join(",");

        getAllExcel(exportList)
          .then((res) => {
            let result = res;
            let blob = new Blob([result], { type: "application/vnd.ms-excel" });
            let url = window.URL.createObjectURL(blob);
            let link = document.createElement("a");
            link.download = "培训结果.xls";
            link.href = url;
            link.click();
          })
          .catch((error) => {
            ElMessage.error("导出失败");
          });
      } else {
        getAllExcel().then((res) => {
          let result = res;
          let blob = new Blob([result], { type: "application/vnd.ms-excel" });
          let url = window.URL.createObjectURL(blob);
          let link = document.createElement("a");
          link.download = "最新一期培训结果.xls";
          link.href = url;
          link.click();
        });
      }
    },
    destroy(e) {
      this.destroy_1();
    },
    destroy_1() {
      document.getElementById("app").scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
      this.aniL.alph = 0;
      this.aniL.alph1 = 0;
      this.aniL.y = "200px";
      setTimeout(() => {
        this.$emit("destroy");
      }, 600);
    },
  },
  mounted() {
    setTimeout(() => {
      this.aniL.alph = 0.4;
      this.aniL.alph1 = 1;
      this.aniL.y = 0;
    }, 0);
    this.fetchData();
  },
  watch: {
    exportOption(newVal) {
      if (newVal === "specified") {
        this.dialogHeight = "700px";
      } else {
        this.dialogHeight = "400px";
      }
    },
  },
};
</script>
  
  <style scoped>
.popup {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  transition: 0.3s;
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 999;
}

.boat {
  position: absolute;
  height: 78%;
  width: 58%;
  border-radius: 20px;
  box-shadow: 0px -3px 9px rgba(0, 0, 0, 0.1);
  /* background-color: rgba(255,255,255,.9); */
  /* background-image: linear-gradient(180deg , rgba(255,255,255,0.88) 0, rgba(250,250,250,1) 100%); */
  background-color: rgb(250, 250, 250);
  transition: transform 0.34s, opacity 0.4s;

  overflow: hidden;
}
.boat::-webkit-scrollbar {
  -webkit-appearance: none;
  width: 0px;
  height: 0px;
}
.box {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  padding: 100px 100px;
  overflow: overlay;
  font-size: 18px;
}
.item-title {
  padding-left: 22px;
  font-size: 24px;
  color: rgba(0, 0, 0, 0.3);
  margin-bottom: 50px;
}
.icon_down_box {
  position: absolute;
  left: 0;
  right: 0;
  height: 70px;
  width: 100%;
  transition: 0.4s;
}
.icon_down {
  position: absolute;
  left: 0;
  right: 0;
  height: 70px;
  width: 100%;
  opacity: 0.23;
  background: url("@/assets/homepage/down.svg") center center / 2.1% no-repeat;
}
.icon_down_box:hover {
  background-color: rgba(0, 0, 0, 0.04);
}
.mask_1 {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999;
  background-color: rgba(0, 0, 0, 0.6);
}
.sure {
  width: 110px;
  height: 110px;
  position: fixed;
  color: white;
  /* background-color: rgb(255, 0, 0); */
  background-image: radial-gradient(
    rgba(255, 0, 0, 1),
    rgba(255, 0, 0, 0.8) 30%,
    rgba(255, 0, 0, 0)
  );
  border-radius: 50%;
  transform: translate(-50%, -50%);
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 40px;
}
.icon_x {
  opacity: 0.7;
  height: 100%;
  width: 100%;
  background: url("@/assets/homepage/x.svg") center center / 36% no-repeat;
}

.icon_x::after {
  content: "退出内容不会保存";
  white-space: nowrap;
  font-size: 16px;
  position: absolute;
  bottom: -40px;
  left: 50%;
  transform: translateX(-50%);
}

.submitBox {
  position: absolute;
  overflow: hidden;
  left: 50%;
  /* top: 0; */
  bottom: 48px;
  transform: translateX(-50%);
  /* height: 300px; */
  /* width: 400px; */
  /* background-color: aquamarine; */
}
.submitBox > div {
  width: 160px;
  height: 52px;
  /* position: absolute; */
  /* left: 0; */
  /* bottom: 50%; */
  border-radius: 26px;
  /* box-shadow: 3px 3px 5px rgba(0, 0, 0, .3); */
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: rgba(235, 55, 64, 0.9);
  color: white;
  /* display: none; */
}
.item-select {
  display: flex;
  align-items: center;
  margin-bottom: 18px;
  transition: 0.12s;
  padding: 8px 18px;
}
.item-select:hover {
  background-color: rgba(0, 0, 0, 0.02);
}
.item-select > span {
  color: rgba(0, 0, 0, 0.76);
  margin-right: 31px;
  width: 80px;
  display: flex;
  flex-direction: row-reverse;
  white-space: nowrap;
}
.item-select > .elinput {
  width: 224px;
  width: 500px;
}
</style>