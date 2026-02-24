<template>
  <teleport to="body">
    <div
      class="popup"
      @click="destroy($event)"
      :style="{ backgroundColor: `rgba(0,0,0,${aniL.alph})` }"
    >
      <div
        class="boat"
        :style="{ transform: `translateY(${aniL.y})`, opacity: aniL.alph1 }"
        @click.stop
      >
        <div class="box">
          <div class="item-title">{{ isEdit ? "修改培训" : "添加培训" }}</div>
          <div class="item-select">
            <span>培训类型</span>
            <el-select
              id="trigger1"
              v-model="selectValue.type"
              class="m-2"
              placeholder="请选择培训内容"
              size="large"
              :disabled="isEdit"
            >
              <el-option
                v-for="item in types"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </div>
          <div class="item-select" v-if="selectValue.type !== 4">
            <span> 培训期数 </span>
            <div class="elinput">
              <el-input
                ref="trigger4"
                v-model="selectValue.times"
                size="large"
                placeholder="请输入培训期数，比如：1"
              />
            </div>
          </div>
          <div class="item-select">
            <span> 培训名称 </span>
            <div class="elinput">
              <el-input
                ref="trigger4"
                v-model="selectValue.name"
                size="large"
                placeholder="请输入培训名称"
              />
            </div>
          </div>
          <div class="item-select" v-if="selectValue.type !== 4">
            <span> 培训时间 </span>
            <div class="elinput">
              <el-date-picker
                size="large"
                v-model="selectValue.date"
                type="datetimerange"
                range-separator="到"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
                value-format="x"
              />
            </div>
          </div>
          <div class="item-select" v-if="selectValue.type !== 4">
            <span> 培训内容 </span>
            <div class="elinput">
              <el-input
                ref="trigger4"
                v-model="selectValue.content"
                type="textarea"
                size="large"
                placeholder="请输入培训内容"
              />
            </div>
          </div>
          <!-- 新增参数区域（仅在类型4时显示） -->
          <template v-if="selectValue.type === 4">
            <div class="item-select">
              <span> 报名时间 </span>
              <div class="elinput">
                <el-date-picker
                  size="large"
                  v-model="selectValue.date"
                  type="datetimerange"
                  range-separator="到"
                  start-placeholder="报名开始时间"
                  end-placeholder="报名结束时间"
                  value-format="x"
                />
              </div>
            </div>
            <div class="item-select">
              <span> 培训期数 </span>
              <div class="elinput">
                <el-input
                  v-model="selectValue.term"
                  size="large"
                  placeholder="请输入培训期数，比如：1"
                />
              </div>
            </div>
            <div class="item-select">
              <span> 培训描述 </span>
              <div class="elinput">
                <el-input
                  v-model="selectValue.description"
                  type="textarea"
                  placeholder="请输入培训描述"
                />
              </div>
            </div>
            <div class="richitem-select">
              <div class="resize-handle"></div>
              <span> 培训通知 </span>
              <div class="richelinput">
                <div id="toolbar">
                  <button class="ql-bold"></button>
                  <button class="ql-italic"></button>
                  <button class="ql-image"></button>
                </div>
                <quill-editor
                  ref="quillEditor"
                  :content="selectValue.notification"
                  @update:content="(val) => (selectValue.notification = val)"
                  contentType="html"
                  :options="editorOptions"
                ></quill-editor>
              </div>
            </div>
          </template>
        </div>
        <div @click="destroy($event)" class="icon_down_box pointer noSelect">
          <div class="icon_down"></div>
          <VividClick></VividClick>
        </div>
        <div @click="toConfirm" class="submitBox pointer noSelect">
          <div>
            {{ isEdit ? "修改" : "提交" }}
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
import axios from "axios";
import { QuillEditor } from "@vueup/vue-quill";
import "@vueup/vue-quill/dist/vue-quill.snow.css";
import { addExam, alterExam , alterCoretrainInfo} from "../../api/examinationAndClass.ts";
import { addTrain, alterTrain, addBaseParty } from "../../api/probationary.ts";
import { getToken as anthGetToken } from "@/utils/auth";

export default {
  name: "Popup_addBranch",
  props: {
    total: {
      required: false,
      type: Number,
    },
    defaultType: {
      required: false,
      default: "",
    },
    editData: {
      type: Object,
      default: () => ({}),
    }, // 新增 props 用于接收编辑的数据
  },
  components: {
    VividClick,
    QuillEditor,
  },
  data() {
    return {
      addLoading: false,
      isEdit: false, // 新增标识，判断是添加还是编辑
      selectValue: {
        type: "",
        times: "",
        name: "",
        date: [],
        content: "",
        term: "",
        description: "",
        notification: "",
      },
      types: [
        {
          value: 0,
          label: "入党申请人培训",
        },
        {
          value: 1,
          label: "积极分子培训",
        },
        {
          value: 2,
          label: "发展对象培训",
        },
        {
          value: 3,
          label: "预备党员培训",
        },
        {
          value: 4,
          label: "骨干培训",
        },
      ],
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
      editorOptions: {
        modules: {
          toolbar: {
            container: "#toolbar",
            handlers: {
              image: this.handleImageUpload,
            },
          },
        },
        placeholder: "请输入报名后通知内容...",
      },
      isResizing: false,
    };
  },
  methods: {
    formatDateTime(timestamp) {
      const date = new Date(timestamp);
      const year = date.getFullYear(); // 获取年份
      const month = date.getMonth() + 1; // 获取月份，要 +1
      const day = date.getDate(); // 获取日期
      return `${year}-${month.toString().padStart(2, "0")}-${day
        .toString()
        .padStart(2, "0")}`; // 格式化为 YYYY-MM-DD
    },
    toConfirm() {
      if (this.selectValue.type === "") {
        ElMessage.warning("请选择培训类型");
        return;
      }
      if (!this.selectValue.name) {
        ElMessage.warning("请输入培训名称");
        return;
      }
      if (this.selectValue.type === 4) {
        if (!this.selectValue.term) {
          ElMessage.warning("请输入培训期数");
          return;
        }
        if (!this.selectValue.description) {
          ElMessage.warning("请输入培训描述");
          return;
        }
        if (!this.selectValue.notification) {
          ElMessage.warning("请输入报名通知");
          return;
        }
      } else {
        if (!this.selectValue.times) {
          ElMessage.warning("请输入培训期数");
          return;
        }
        if (!this.selectValue.content) {
          ElMessage.warning("请输入培训内容");
          return;
        }
      }
      if (!this.selectValue.date[0] || !this.selectValue.date[1]) {
        ElMessage.warning("请输入培训时间");
        return;
      }
      this.addLoading = true;

      if (this.selectValue.type === 3) {
        if (this.isEdit) {
          // 修改模式
          const trainParams = {
            id: this.editData.id,
            term: this.selectValue.times,
            content: this.selectValue.content,
            startTime: this.formatDateTime(this.selectValue.date[0]),
            endTime: this.formatDateTime(this.selectValue.date[1]),
            status: this.editData.status,
            isOpen: this.editData.isOpen,
            canSelect: this.editData.canSelect,
            finished: this.editData.finished,
          };
          alterTrain(trainParams)
            .then(({ code, msg }) => {
              this.handleApiResponse(code, msg);
            })
            .catch(() => {
              this.addLoading = false;
            });
        } else {
          // 添加模式
          const trainParams = {
            term: this.selectValue.times,
            content: this.selectValue.content,
            startTime: this.formatDateTime(this.selectValue.date[0]),
            endTime: this.formatDateTime(this.selectValue.date[1]),
          };
          addTrain(trainParams)
            .then(({ code, msg }) => {
              this.handleApiResponse(code, msg);
            })
            .catch(() => {
              this.addLoading = false;
            });
        }
      } else if (this.selectValue.type === 4) {
        if (this.isEdit) {
          const examParams = {
            trainId: this.editData.id,
            term: this.selectValue.term,
            name: this.selectValue.name,
            description: this.selectValue.description,
            notification: this.selectValue.notification,
            startTime: Number(this.selectValue.date[0]),
            endTime: Number(this.selectValue.date[1]),
          };

          console.log(examParams);
          

          alterCoretrainInfo(
            examParams.trainId,
            examParams.name,
            examParams.term,
            examParams.description,
            examParams.notification,
            examParams.startTime,
            examParams.endTime
          )
            .then(({ code, msg }) => {
              this.handleApiResponse(code, msg);
            })
            .catch(() => {
              this.addLoading = false;
            });
        } else {
          const examParams = {
            name: this.selectValue.name,
            term: this.selectValue.term,
            description: this.selectValue.description,
            notification: this.selectValue.notification,
            startTime: this.selectValue.date[0],
            endTime: this.selectValue.date[1],
          };
          addBaseParty(examParams)
            .then(({ code, msg }) => {
              this.handleApiResponse(code, msg);
            })
            .catch(() => {
              this.addLoading = false;
            });
        }
      } else {
        if (this.isEdit) {
          const examParams = {
            name: this.selectValue.name,
            content: this.selectValue.content,
            times: this.selectValue.times,
            userType: this.selectValue.type,
            startTime: this.selectValue.date[0],
            endTime: this.selectValue.date[1],
          };
          alterExam(examParams, this.editData.id)
            .then(({ code, msg }) => {
              this.handleApiResponse(code, msg);
            })
            .catch(() => {
              this.addLoading = false;
            });
        } else {
          // 添加模式
          const examParams = {
            name: this.selectValue.name,
            content: this.selectValue.content,
            times: this.selectValue.times,
            userType: this.selectValue.type,
            startTime: this.selectValue.date[0],
            endTime: this.selectValue.date[1],
          };
          addExam(examParams)
            .then(({ code, msg }) => {
              this.handleApiResponse(code, msg);
            })
            .catch(() => {
              this.addLoading = false;
            });
        }
      }
    },
    async handleImageUpload() {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.onchange = async () => {
        const file = input.files[0];
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload", "train");

        try {
          const response = await axios.post(
            "/api/coretrain/manager/train/upload/picture",
            formData,
            {
              headers: {
                token: this.getToken(),
                "Content-Type": "multipart/form-data",
              },
            }
          );

          if (response.data.code === 0) {
            const url = response.data.data;
            const quill = this.$refs.quillEditor.getQuill();
            const range = quill.getSelection();
            quill.insertEmbed(range.index, "image", url);
            quill.setSelection(range.index + 1);
            console.log(response);
          }
        } catch (error) {
          ElMessage.error("图片上传失败");
          console.log(error);
        }
      };
      input.click();
    },
    getToken() {
      return anthGetToken();
    },
    handleApiResponse(code, msg) {
      if (code === 0) {
        ElMessage.success(this.isEdit ? "修改培训成功" : "添加培训成功");
        this.$emit("refresh");
        this.destroy_1();
      } else {
        ElMessage.error(msg);
      }
      this.addLoading = false;
    },
    destroy(e) {
      if (
        this.selectValue.type === this.defaultType &&
        !this.selectValue.name &&
        !this.selectValue.times &&
        !this.selectValue.term &&
        !this.selectValue.description &&
        !this.selectValue.notification &&
        (!this.selectValue.date ||
          (!this.selectValue.date[0] && !this.selectValue.date[1])) &&
        !this.selectValue.content
      ) {
        this.destroy_1();
      } else {
        this.mask_1.x = e.clientX;
        this.mask_1.y = e.clientY;
        this.mask_1OX = true;
      }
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
    this.selectValue.type = this.defaultType;

    if (this.editData && Object.keys(this.editData).length > 0) {
      // 若有维护数据则为修改
      this.isEdit = true;
      if (this.defaultType === 4) {
        // 处理骨干培训的编辑数据
        // console.log(this.editData);
        
        this.selectValue = {
          type: this.defaultType,
          term: this.editData.term,
          name: this.editData.name,
          date: [this.editData.startTime, this.editData.endTime],
          description: this.editData.description || "",
          notification: this.editData.notification || "",
        };
        //console.log(this.selectValue);
        
      } else {
        // 其他类型培训的处理不变
        this.selectValue = {
          type: this.defaultType,
          times: this.editData.term ? this.editData.term : this.editData.times,
          name: this.editData.name
            ? this.editData.name
            : "第" + this.editData.term + "期预备党员培训",
          date: [this.editData.startTime, this.editData.endTime],
          content: this.editData.content,
        };
      }
    }

    setTimeout(() => {
      this.aniL.alph = 0.4;
      this.aniL.alph1 = 1;
      this.aniL.y = 0;
    }, 0);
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
  max-height: 900px;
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
  margin-bottom: 30px;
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
  margin-right: 30px;
  width: 80px;
  display: flex;
  flex-direction: row-reverse;
  white-space: nowrap;
}
.item-select > .elinput {
  width: 224px;
  width: 500px;
}
.mainName {
  height: 40px;
  display: flex;
  align-items: center;
  padding-left: 10px;
  overflow: hidden;
}
.itemName {
  /* margin-right: 2px; */
  transition: 0.2s;
  border-radius: 6px;
  white-space: nowrap;
  /* text-overflow: ellipsis; */
  /* overflow: hidden; */
}
.itemName:hover {
  padding: 10px 0;
  color: rgba(199, 36, 48, 1);
  background-color: rgba(255, 255, 255, 0.7);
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

.richitem-select {
  position: relative;
  display: flex;
  flex-direction: column;
  resize: vertical;
  overflow: hidden;
  resize: vertical;
  flex: 1 1 auto;
  height: auto;
}

.richitem-select > * {
  pointer-events: auto;
}

.richitem-select::after {
  content: "";
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 12px;
  cursor: ns-resize;
  background: linear-gradient(
    to bottom,
    transparent 50%,
    rgba(0, 0, 0, 0.1) 50%
  );
  background-size: 100% 3px;
  pointer-events: auto;
  z-index: 1;
}

.richelinput {
  flex: 1;
  display: flex;
  flex-direction: column;
  height: 100% !important;
  min-width: 500px;
  overflow-y: auto;
}

#toolbar {
  flex-shrink: 0;
  position: sticky;
  top: 0;
  background: rgb(250, 250, 250);
  z-index: 3;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.ql-editor {
  height: auto;
  overflow-y: visible;
  border: none;
  border-radius: 0;
  padding-bottom: 40px !important;
  box-sizing: border-box;
}

.ql-container {
  flex: 1;
  overflow: visible !important;
  pointer-events: auto;
  position: relative;
  z-index: 2;
  padding: 0 12px 12px;
  height: auto !important;
}
</style>
