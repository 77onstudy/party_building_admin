<template>
  <div class="fileList">
    <!-- 顶部按钮 -->
    <div class="top" v-if="!isChecking && !isEditing">
      <!-- <div class="search">
        <input class="search_input" type="text" />
        <img
          class="search_btn"
          @click="search"
          src="../../assets/message/search.png"
        />
      </div> -->
      <div class="del_file_btn" style="margin-left: 67vw" @click="edit">
        <img src="../../assets/resource/edit.svg" />
        <div class="del_file_font" style="width: 125px; margin-left: 10px">
          添加通知
        </div>
      </div>
    </div>
    <!-- 列表 -->
    <el-table
      :data="tableData"
      border
      empty-text="暂无数据"
      ref="multipleTableRef"
      v-if="!isChecking && !isEditing"
      @selection-change="handleSelectionChange"
      style="width: 100%; margin-top: 40px"
    >
      <el-table-column
        :resizable="false"
        min-width="30px"
        type="selection"
        align="center"
      />
      <el-table-column prop="libraryFileId" label="发布者" />
      <el-table-column prop="title" label="标题" />
      <el-table-column label="是否置顶">
        <template #default="scope">
          <div
            style="
              width: 100%;
              height: 30px;
              display: flex;
              justify-content: center;
              align-items: center;
            "
          >
            <el-button
              auto-insert-space
              @click="handleTop(scope.row.libraryFileId)"
            >
              置顶
            </el-button>
          </div>
        </template>
      </el-table-column>
      <el-table-column prop="updatedTime" label="时间" sortable>
        <!-- <template #default="scope">{{scope.row.time.split(".")[0].split("T").join(" ")}}</template> -->
      </el-table-column>
      <el-table-column prop="attachment" label="操作" min-width="100">
        <template #default="scope">
          <div
            style="
              width: 100%;
              height: 30px;
              display: flex;
              justify-content: center;
              align-items: center;
            "
          >
            <div>
              <el-button auto-insert-space @click="check(scope.$index)"
                >查看</el-button
              >
              <el-popconfirm
                title="您确定要删除这个栏目吗？"
                confirm-button-text="确认"
                cancel-button-text="取消"
                @confirm="handleDelete(scope.$index)"
              >
                <template #reference>
                  <el-button auto-insert-space type="danger">删除</el-button>
                </template>
              </el-popconfirm>
            </div>
          </div>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页查询 -->
    <!-- <div class="bottom_blank" v-if="!isChecking && !isEditing"></div>
      <el-pagination
      v-if="!isChecking && !isEditing"
        class="pagination"
        :current-page="currentPage"
        :page-size="12"
        layout="jumper, prev, pager, next"
        :page-count="pageCount"
        @current-change="handlePageChange"
    /> -->
    <!-- 编辑 -->
    <div v-if="isEditing" class="write">
      <img
        src="../../assets/resource/cross.svg"
        class="close"
        @click="closeEdit"
      />
      <div class="write_title">
        <div class="write_title_font">标题</div>
        <input type="text" class="write_title_input" v-model="title" />
      </div>
      <div class="write_input_out">
        <div class="write_title_font">内容</div>
        <textarea class="write_input" v-model="content"></textarea>
      </div>

      <div class="write_addPic">
        <!-- <button style="float: right;" @click="test">test</button> -->
        <button @click="inputAddFile" v-if="!currentAddFile">
          <p>添加文件</p>
          <img src="../../assets/resource/plus.svg" />
        </button>
        <button @click="removeAddFile" v-if="currentAddFile">
          <p>删除文件</p>
          <img src="../../assets/resource/del.svg" />
        </button>
        <div v-if="currentAddFile" class="file_name">
          {{ currentAddFile.name }}
        </div>
        <input
          type="file"
          ref="add_file"
          id="add_file"
          style="opacity: 0"
          @change="getFile(e)"
        />
      </div>

      <button class="write_submit" @click="finishAdd">发&#12288;送</button>
    </div>
    <!-- 查看 -->
    <div v-if="isChecking" class="check">
      <div class="write_title">
        <div class="check_title_font">发件人</div>
        <div class="check_title_content">
          {{ tableData[this.current].libraryFileId }}
        </div>
      </div>
      <div class="write_title">
        <div class="check_title_font">标题</div>
        <div>
          <div class="check_title_content">
            {{ tableData[this.current].title }}
          </div>
        </div>
      </div>
      <div class="check_content">
        <div class="write_title_font">内容</div>
        <div class="write_input" v-html="current_content"></div>
      </div>
      <div class="write_title" v-if="tableData[current].path !== '' && tableData[current].path">
        <div class="check_title_font">附件</div>
        <div>
          <a :href="tableData[current].path" class="check_title_content">
            {{ decodeURIComponent(tableData[current].path) }}
          </a>
        </div>
      </div>
      <button class="check_close" @click="closeCheck">关&#12288;闭</button>
    </div>
  </div>
</template>

<script>
import { computed, ref, watch } from "vue";
import { ElTable } from "element-plus";
import {
  getNotices,
  topNoticeItem,
  deleteNotice,
  addNotice,
  alterNotice,
} from "@/api/notice.ts";
import { uploadFile } from "@/api/file.ts";
import { getToken } from "@/utils/auth.ts";

import _ from "lodash";
export default {
  components: {},
  data() {
    return {
      data: [],
      tableData: [],
      multipleSelection: [],
      checkIsReply: false,
      isChecking: false,
      isEditing: false,
      current: -1,
      current_content: "aaaaaaaaaaaaaaaaaaaaaaaaa",
      // 参数
      title: "",
      content: "",
      path: "",
      // //分页查询
      // currentPage: 1,
      // pageCount: 1,
      // 添加文件
      add_title: "",
      add_column: "",
      add_text: "",
      currentAddFile: "",
    };
  },
  created() {
    this.refresh();
  },
  methods: {
    refresh() {
      getNotices().then((v) => {
        //console.log(v);
        v.data.map((item) => {
          //console.log(item.updatedTime);
          const date = new Date(item.updatedTime);
          date.setHours(date.getHours() + 8);
          item.updatedTime = date
            .toISOString()
            .split(".")[0]
            .split("T")
            .join(" ");
        });
        this.tableData = v.data;
        for (let i = 0; i < this.tableData.length; i++) {
          if (this.tableData[i].path) {
            this.tableData[i].path =
              import.meta.env.VITE_APP_SERVER_URL +
              "/d/" +
              this.tableData[i].path;
          }
        }
        // this.pageCount = v.page.pageTotalCount;
      });
    },
    search() {},
    /*单项删除*/
    handleDelete(index) {
      //console.log("1111", index);
      deleteNotice(this.tableData[index].libraryFileId).then((v) => {
        this.refresh();
      });
    },
    handleSelectionChange(val) {
      this.multipleSelection = val;
    },
    edit(i) {
      this.replyIndex = i;
      this.isEditing = true;
    },
    // handlePageChange(val) {
    //  this.currentPage = val;
    //  this.refresh()
    // },
    closeEdit() {
      this.title = "";
      this.content = "";
      this.path = "";
      this.currentAddFile = "";
      this.isEditing = false;
    },
    post() {
      if (this.title === "" || this.content === "") {
        ElMessage.error("请完善消息通知内容");
        return;
      }
      //console.log(this.tableData);
      let params = {
        title: this.title,
        text: this.content,
        path: this.path,
        token: getToken(),
      };
      //console.log(params);
      addNotice(params).then((v) => {
        this.refresh();
      });
      this.closeEdit();
    },
    check(i) {
      this.isChecking = true;
      this.current = i;
      this.current_content = this.tableData[i].text;
    },
    closeCheck() {
      this.isChecking = false;
    },
    //文件上传相关
    inputAddFile() {
      //console.log("yes");
      this.$refs.add_file.click();
    },
    getFile(e) {
      this.currentAddFile = this.$refs.add_file.files[0];
    },
    removeAddFile() {
      this.currentAddFile = "";
      //console.log("111", this.currentAddFile);
    },
    finishAdd() {
      //console.log(this.currentAddFile);
      if (this.currentAddFile === "") {
        //console.log("yes");
        this.post(); /*无上传文件时*/
        return;
      }
      let formData = new FormData();
      formData.append("file", this.currentAddFile);
      uploadFile(formData)
        .then((v) => {
          //console.log(v);
          if (v.code == 0) {
            this.path = v.data;
          }
        })
        .then(() => {
          //console.log(this.path);
          this.post();
        });
    },
    handleTop(id) {
      topNoticeItem(id).then((v) => {
        this.refresh();
      });
    },
    // test() {
    //   console.log("test");
    // },
  },
};
</script>
<style scoped>
/* 主页 */
.fileList {
  display: flex;
  position: relative;
  flex-direction: column;
}

.top {
  z-index: 0;
  width: 100%;
  height: 40px;
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
}

.search {
  display: flex;
  height: 40px;
  border-radius: 100px;
  border: solid 2px rgb(228, 72, 80);
}

.search_input {
  height: 35px;
  width: 300px;
  margin-left: 15px;
  border: none;
  outline: none;
}

.search_btn {
  height: 35px;
  width: 35px;
  cursor: pointer;
  line-height: 40px;
  font-size: 16px;
  margin: 1.5px 10px;
  transition: 0.4s;
}

.selectIsReply {
  width: 20vw;
  display: flex;
  align-items: center;
  margin-left: 2vw;
}

.selectIsReply input {
  margin-left: 1vw;
  height: 35px;
}

.selectIsReply p {
  height: 35px;
  line-height: 35px;
  font-size: 18px;
}

.del_file_btn {
  margin-left: 10px;
  transition: 0.4s;
  border-radius: 6px;
  color: white;
  cursor: pointer;
  font-size: 16px;
  background-color: rgb(228, 72, 80);
  height: 40px;
  width: 115px;
  display: flex;
  justify-content: center;
  align-items: center;
}

.del_file_btn:hover {
  background-color: rgba(228, 72, 80, 0.84);
}

.del_file_btn img {
  margin-left: 10px;
  height: 20px;
  width: 20px;
}

.del_file_font {
  margin-left: 10px;
  width: 50px;
  line-height: 40px;
  height: 40px;
  font-size: 16px;
}

/* 修改 */
.close {
  width: 25px;
  position: absolute;
  top: 0;
  right: 15px;
}

.write {
  display: flex;
  font-size: 20px;
  font-family: Noto Sans SC-DemiLight, Noto Sans SC;
  font-weight: normal;
  display: flex;
  flex-direction: column;
}

.write_p {
  margin-left: 160px;
  margin-top: 28px;
  height: 48px;
  width: 552px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.selectInput {
  font-size: 20px;
  width: 442px;
  height: 48px;
  border-radius: 4px;
  border: solid 2px rgb(244, 243, 243);
  outline-color: rgb(199, 36, 47);
}

.write_title {
  margin-left: 160px;
  margin-top: 46px;
  height: 48px;
  width: 1140px;
  display: flex;
  align-items: center;
  /* justify-content: space-between; */
}

.write_title_font {
  color: #2f2f2f;
  font-size: 20px;
  width: 80px;
}

.write_title_input {
  color: #2f2f2f;
  font-size: 18px;
  width: 1005px;
  height: 48px;
  margin-left: 28px;
  border-radius: 4px;
  border: solid 2px rgb(244, 243, 243);
  outline-color: rgb(199, 36, 47);
}

.write_input_out {
  margin-top: 32px;
  margin-left: 160px;
  width: 1140px;
  height: 434px;
  display: flex;
}

.write_input {
  position: relative;
  color: #505050;
  font-size: 18px;
  /* margin-top: 44px; */
  margin-left: 30px;
  resize: none;
  width: 1000px;
  height: 100%;
  border-color: rgb(255, 255, 255);
  /* outline-color: rgb(255, 255, 255); */
  outline: none;
}

.write_addPic {
  cursor: pointer;
  margin-top: 24px;
  margin-left: 160px;
  height: 45px;
}

.write_addPic button {
  text-align: left;
  display: flex;
  position: absolute;
  align-items: center;
  width: 137px;
  height: 36px;
  /* left: 512px; */
  font-size: 18px;
  z-index: 2;
  color: #ffffff;
  background-color: rgb(199, 36, 47);
  border: none;
  border-radius: 10px;
}

.write_addPic p {
  margin-left: 16px;
}

.write_addPic img {
  width: 24px;
  height: 24px;
  margin-left: 7px;
}

.write_addPic input {
  position: absolute;
  margin-top: 2px;
  left: 165px;
  z-index: 1;
  width: 130px;
  height: 33px;
}
.write_addPic .file_name {
  position: absolute;
  margin-top: 2px;
  left: 315px;
  z-index: 1;
  height: 33px;
}

.write_submit {
  margin-top: 66px;
  margin-left: 640px;
  text-align: center;
  line-height: 24px;
  color: white;
  font-size: 18px;
  height: 48px;
  width: 180px;
  background-color: rgb(199, 36, 47);
  border-radius: 80px;
  border: none;
  cursor: pointer;
}

/* 查看 */
.check {
  display: flex;
  font-size: 20px;
  font-family: Noto Sans SC-DemiLight, Noto Sans SC;
  font-weight: normal;
  display: flex;
  flex-direction: column;
}

.check_p {
  margin-left: 160px;
  margin-top: 28px;
  height: 48px;
  width: 552px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.check_title_font {
  color: #2f2f2f;
  font-size: 20px;
  height: 48px;
  line-height: 48px;
  width: 80px;
}

.check_title_content {
  line-height: 48px;
  margin-left: 30px;
  color: #2f2f2f;
  font-size: 18px;
  width: 1030px;
  height: 48px;
}

.check_content {
  margin-top: 56px;
  margin-left: 160px;
  width: 1140px;
  /* height: 320px; */
  display: flex;
}

.check_close {
  margin-top: 66px;
  margin-left: 640px;
  text-align: center;
  line-height: 24px;
  color: white;
  font-size: 18px;
  height: 48px;
  width: 180px;
  background-color: rgb(199, 36, 47);
  border-radius: 80px;
  border: none;
  cursor: pointer;
}
.pagination {
  position: absolute;
  bottom: 40px;
  right: 70px;
}
.bottom_blank {
  height: 120px;
}
</style>