<template>
  <div>
    <div class="search_history" v-if="showHistory">
      <div
        v-for="(item, index) in searchHistories"
        :key="index"
        @mousedown.prevent="setHistory(item)"
        :class="
          index < searchHistories.length - 1
            ? 'search_history_item'
            : 'search_history_item0'
        "
      >
        {{ item }}
      </div>
    </div>
    <div class="fileList">
      <!-- 顶部按钮 -->
      <div class="top" v-if="!isAdding && !isEditing">
        <div class="search">
          <input
            class="search_input"
            type="text"
            v-model="searchName"
            @focus="openHistory"
            @blur="closeHistory"
          />
          <img
            class="search_btn"
            @click="search"
            src="../../assets/resource/search.png"
          />
        </div>
        <div>
          <select class="select" v-model="column" @click="setColumn" required>
            <option v-for="col in columns">{{ col.name }}</option>
          </select>
        </div>
        <div class="del_file_btn" style="margin-left: 32vw" @click="addFile">
          <img src="../../assets/resource/plus.svg" />
          <div class="del_file_font" style="width: 100px">添加文件</div>
        </div>
        <el-popconfirm
          title="您确定要删除文件吗？"
          confirm-button-text="确认"
          cancel-button-text="取消"
          @confirm="multipleDelete"
        >
          <template #reference>
            <div class="del_file_btn">
              <img src="../../assets/resource/del.svg" />
              <div class="del_file_font">删除</div>
            </div>
          </template>
        </el-popconfirm>
      </div>
      <!-- 列表 -->
      <el-table
        :data="tableData"
        border
        empty-text="暂无数据"
        ref="multipleTableRef"
        v-if="!isAdding && !isEditing"
        @selection-change="handleSelectionChange"
        style="width: 100%; margin-top: 40px"
      >
        <el-table-column
          :resizable="false"
          min-width="30px"
          type="selection"
          align="center"
        />
        <el-table-column prop="title" label="文件名称" />
        <el-table-column prop="createdTime" label="上传时间" sortable>
          <!-- <template #default="scope">{{scope.row.time.split(".")[0].split("T").join(" ")}}</template> -->
        </el-table-column>
        <!-- <el-table-column prop="num" label="文件数量" /> -->
        <el-table-column prop="path" label="附件">
          <template #default="scope">
            <a :href="scope.row.path" v-if="scope.row.path">{{
              scope.row.title
            }}</a>
            <p v-if="!scope.row.path">无</p>
          </template>
        </el-table-column>
        <el-table-column prop="attachment" label="" width="150">
          <template #default="scope">
            <div
              style="
                width: 100%;
                height: 30px;
                display: flex;
                justify-content: center;
              "
            >
              <div
                class="del_file_btn"
                style="width: 60px; height: 30px"
                @click="
                  editFile(
                    scope.row.libraryFileId,
                    scope.row.title,
                    scope.row.path,
                    scope.row.text,
                    scope.row.createdTime
                  )
                "
              >
                <div class="del_file_font">编辑</div>
              </div>
            </div>
          </template>
        </el-table-column>
      </el-table>
      <!-- 分页查询 -->
      <div class="bottom_blank" v-if="!isAdding && !isEditing"></div>
      <el-pagination
        v-if="!isAdding && !isEditing"
        class="pagination"
        :current-page="currentPage"
        :page-size="12"
        layout="jumper, prev, pager, next"
        :page-count="pageCount"
        @current-change="handlePageChange"
      />
      <!-- 添加文件 -->
      <div v-if="isAdding" class="write">
        <img src="../../assets/resource/back.svg" class="back" @click="back" />
        <div class="write_title">
          <div class="write_title_font">标题</div>
          <input type="text" class="write_title_input" v-model="add_title" />
        </div>
        <div class="write_p">
          <div class="write_title_font">所属栏目</div>
          <div>
            <select class="selectInput" v-model="add_column" required>
              <option v-for="col in columns">{{ col.name }}</option>
            </select>
          </div>
        </div>
        <div class="write_input_out">
          <div class="write_title_font">内容</div>
          <Editor v-model="add_text" class="write_input">
            <template v-slot:toolbar>
              <span class="ql-formats">
                <select class="ql-font"></select>
                <select class="ql-size"></select>
              </span>
              <span class="ql-formats">
                <button class="ql-bold"></button>
                <button class="ql-italic"></button>
                <button class="ql-underline"></button>
              </span>
              <span class="ql-formats">
                <select class="ql-color"></select>
                <select class="ql-background"></select>
              </span>
              <span class="ql-formats">
                <button class="ql-header" value="1"></button>
                <button class="ql-header" value="2"></button>
                <button class="ql-blockquote"></button>
              </span>
              <span class="ql-formats">
                <button class="ql-list" value="ordered"></button>
                <button class="ql-list" value="bullet"></button>
                <button class="ql-indent" value="-1"></button>
                <button class="ql-indent" value="+1"></button>
              </span>
              <span class="ql-formats">
                <button class="ql-direction" value="rtl"></button>
                <select class="ql-align"></select>
              </span>
              <span class="ql-formats">
                <button class="ql-link"></button>
                <button class="ql-formula"></button>
              </span>
            </template>
          </Editor>
          <!-- <textarea class="write_input" v-model="add_text"></textarea> -->
        </div>
        <div class="write_addPic">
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
          <div style="display: flex; align-items: center; margin-left: 600px"><p>创建时间：</p>
            <el-date-picker
              v-model="add_time"
              type="datetime"
              placeholder="选择日期时间"
              style="margin-right: 20px"
              format="YYYY-MM-DD-HH:mm:ss"
              value-format="YYYY-MM-DD HH:mm:ss"
            >
            </el-date-picker>
          </div>
        </div>
        <button class="write_submit" @click="finishAdd">完&#12288;成</button>
      </div>
      <!-- 编辑文件 -->
      <div v-if="isEditing" class="write">
        <img src="../../assets/resource/back.svg" class="back" @click="back" />
        <div class="write_title">
          <div class="write_title_font">标题</div>
          <input type="text" class="write_title_input" v-model="edit_title" />
        </div>
        <!-- <div class="write_p">
                <div class="write_title_font">所属栏目</div>
                <div>
                    <select class="selectInput" v-model="edit_column" required>
                        <option v-for="col in columns">{{col.name}}</option>
                    </select>
                </div>
            </div> -->
        <div class="write_input_out">
          <div class="write_title_font">内容</div>
          <!-- <wangEditor class="write_input" v-model="edit_text"/> -->
          <Editor v-model="edit_text" class="write_input">
            <template v-slot:toolbar>
              <span class="ql-formats">
                <select class="ql-font"></select>
                <select class="ql-size"></select>
              </span>
              <span class="ql-formats">
                <button class="ql-bold"></button>
                <button class="ql-italic"></button>
                <button class="ql-underline"></button>
              </span>
              <span class="ql-formats">
                <select class="ql-color"></select>
                <select class="ql-background"></select>
              </span>
              <span class="ql-formats">
                <button class="ql-header" value="1"></button>
                <button class="ql-header" value="2"></button>
                <button class="ql-blockquote"></button>
              </span>
              <span class="ql-formats">
                <button class="ql-list" value="ordered"></button>
                <button class="ql-list" value="bullet"></button>
                <button class="ql-indent" value="-1"></button>
                <button class="ql-indent" value="+1"></button>
              </span>
              <span class="ql-formats">
                <button class="ql-direction" value="rtl"></button>
                <select class="ql-align"></select>
              </span>
              <span class="ql-formats">
                <button class="ql-link"></button>
                <button class="ql-formula"></button>
              </span>
            </template>
          </Editor>
          <!-- <textarea class="write_input" v-model="edit_text"></textarea> -->
        </div>
        <div class="write_addPic">
          <button @click="inputEditFile" v-if="!currentEditFile">
            <p>添加文件</p>
            <img src="../../assets/resource/plus.svg" />
          </button>
          <button @click="removeEditFile" v-if="edit_filePath || currentEditFile">
            <p>删除文件</p>
            <img src="../../assets/resource/del.svg" />
          </button>
          <div v-if="edit_filePath || currentEditFile" class="file_name">
            {{ edit_filePath? edit_filePath: currentEditFile.name }}
          </div>
          <input
            type="file"
            ref="edit_file"
            id="edit_file"
            style="opacity: 0"
            @change="getFileEdit(e)"
          />
          <div style="display: flex; align-items: center; margin-left: 600px"><p>创建时间：</p>
            <el-date-picker
              v-model="edit_time"
              type="datetime"
              placeholder="选择日期时间"
              style="margin-right: 20px"
              format="YYYY-MM-DD-HH:mm:ss"
              value-format="YYYY-MM-DD HH:mm:ss"
            >
            </el-date-picker>
          </div>
        </div>
        <button class="write_submit" @click="finishEdit">完&#12288;成</button>
      </div>
    </div>
  </div>
</template>

<script>
import { computed, ref, watch } from "vue";
import { ElTable } from "element-plus";
import request from "@/utils/pub-use.ts";
import {
  getResourceFile,
  getColumnFile,
  searchResourceFile,
  deleteResourceFile,
  addResourceFile,
  getColumn,
  alterResourceFile,
} from "@/api/resource.ts";
import { uploadFile, downloadFile } from "@/api/file.ts";
import Editor from "primevue/editor";
export default {
  components: {
    Editor,
  },
  data() {
    return {
      searchName: "",
      column: "",
      columns: [],
      tableData: [],
      multipleSelection: [],
      isAdding: false,
      isEditing: false,
      //分页查询
      currentPage: 1,
      pageCount: 1,
      // 添加文件
      add_title: "",
      add_column: "",
      add_text: "",
      currentAddFile: "",
      //编辑文件
      editId: -1,
      edit_title: "",
      edit_column: "",
      edit_text: "",
      currentEditFile: "",
      edit_filePath: "",
      edit_time: "",
      add_time: "",
      //搜索历史
      searchHistories: [
        "111asfdl,kj,hasgfujasgfdikluasdghfkjihsidfdlkhsamegfkjihsadgfkjhsdgfkjlysadgfkjashdgfkjysaegfkjyasegfdbjashdgfkjaysdhgfi",
        "222",
        "333",
        "444",
        "555",
        "666",
        "777",
        "888",
        "999",
        "000",
      ],
      showHistory: false,
    };
  },
  created() {
    getColumn().then((v) => {
      let temp = v.data;
      function sortRule(a, b) {
        return a.position - b.position;
      }
      temp.sort(sortRule);
      let columns = [];
      for (let i = 0; i < temp.length; i++) {
        let c = { name: temp[i].name, columnId: temp[i].columnId };
        columns.push(c);
      }
      this.columns = columns;
      this.column = columns[0].name;
      if (this.$route.query.column) {
        this.column = this.$route.query.column;
      }
      this.refresh();
    });
  },
  methods: {
    refresh() {
      let id;
      for (let i = 0; i < this.columns.length; i++) {
        if (this.column === this.columns[i].name) {
          id = this.columns[i].columnId;
        }
      }
      let params = { columnId: parseInt(id), page: this.currentPage };
      getColumnFile(params).then((v) => {
        console.log(v);
        this.tableData = v.data;
        for (let i = 0; i < this.tableData.length; i++) {
          if (this.tableData[i].path) {
            this.tableData[i].path =
              import.meta.env.VITE_APP_SERVER_URL +
              "/d/" +
              this.tableData[i].path;
          }
        }
        this.pageCount = v.page.pageTotalCount;
      });
    },
    handlePageChange(val) {
      this.currentPage = val;
      this.refresh();
    },
    setColumn() {
      this.refresh();
    },
    openHistory() {
      this.showHistory = true;
      const history = JSON.parse(localStorage.getItem("searchHistory") || "[]");
      this.searchHistories = history;
    },
    closeHistory() {
      this.showHistory = false;
    },
    search() {
      if (this.searchName) {
        searchResourceFile(this.searchName).then((v) => {
          let id;
          for (let j = 0; j < this.columns.length; j++) {
            if (this.column === this.columns[j].name)
              id = this.columns[j].columnId;
          }
          this.tableData = [];
          for (let i = 0; i < v.data.length; i++) {
            if (id === v.data[i].columnId) {
              this.tableData.push(v.data[i]);
            }
          }
        });
        let history = JSON.parse(localStorage.getItem("searchHistory") || "[]");
        history.unshift(this.searchName);
        if (history.length > 10) {
          history = history.slice(0, 10);
        }
        localStorage.setItem("searchHistory", JSON.stringify(history));
        this.searchName = "";
      } else {
        this.refresh();
      }
    },
    handleSelectionChange(val) {
      this.multipleSelection = val;
    },
    multipleDelete() {
      for (let i = 0; i < this.multipleSelection.length; i++) {
        deleteResourceFile(this.multipleSelection[i].libraryFileId).then(
          (v) => {
            this.refresh();
          }
        );
      }
    },
    addFile() {
      this.isAdding = true;
    },
    editFile(id, title, path, text, updated_time) {
      //console.log(path);
      this.isEditing = true;
      this.editId = id;
      this.edit_title = title;
      this.edit_filePath = path;
      this.edit_text = text;
      this.edit_time = updated_time;
    },
    inputAddFile() {
      this.$refs.add_file.click();
    },
    inputEditFile() {
      this.$refs.edit_file.click();
    },
    getFile(e) {
      this.currentAddFile = this.$refs.add_file.files[0];
    },
    getFileEdit(e) {
      this.currentEditFile = this.$refs.edit_file.files[0];
    },
    removeAddFile() {
      this.currentAddFile = null;
    },
    removeEditFile() {
      this.currentEditFile = null;
      this.edit_filePath = false
    },
    finishAdd() {
      let id;
      for (let i = 0; i < this.columns.length; i++) {
        if (this.add_column === this.columns[i].name) {
          id = this.columns[i].columnId;
        }
      }
      if (this.currentAddFile) {
        let add_filePath = "";
        let formData = new FormData();
        formData.append("file", this.currentAddFile);
        uploadFile(formData)
          .then((v) => {
            if (v.code == 0) {
              // add_filePath = "http://101.42.225.75:1234/d/" + v.data
              add_filePath = v.data;
            }
          })
          .then(() => {
            let params = {
              text: this.add_text,
              columnId: id,
              path: add_filePath,
              title: this.add_title,
              updatedTime: this.add_time ? this.add_time: this.getDate,
            };
            console.log("p", params);
            addResourceFile(params).then((v) => {
              //console.log(1)
              this.refresh();
              this.isAdding = false;
              this.add_text = "";
              this.add_title = "";
              this.add_time = "";
              this.back();
            });
          });
      } else {
        let params = {
          text: this.add_text,
          columnId: id,
          path: "",
          title: this.add_title,
          updatedTime: this.add_time? this.add_time: this.getDate,
        };
        console.log("p", params);
        addResourceFile(params).then((v) => {
          //console.log(1)
          this.refresh();
          this.isAdding = false;
          this.add_text = "";
          this.add_title = "";
          this.add_time = "";
          this.back();
        });
      }
    },
    finishEdit() {
      if (this.currentEditFile) {
        let edit_filePath = "";
        let formData = new FormData();
        formData.append("file", this.currentEditFile);
        uploadFile(formData)
          .then((v) => {
            if (v.code == 0) {
              // add_filePath = "http://101.42.225.75:1234/d/" + v.data
              this.edit_filePath = v.data;
            }
          })
          .then(() => {
            let params = {
              libraryFile: this.editId,
              text: this.edit_text,
              path: this.edit_filePath,
              title: this.edit_title,
              updatedTime: this.edit_time ? this.edit_time: this.getDate,
            };
            alterResourceFile(params).then((v) => {
              this.refresh();
              this.isEditing = false;
              this.editId = -1;
              this.edit_text = "";
              this.edit_filePath = "";
              this.edit_file = "";
              this.edit_time = "";
              this.back();
            });
          });
      } else {
        let params = {
          libraryFile: this.editId,
          text: this.edit_text,
          path: this.edit_filePath,
          title: this.edit_title,
          updatedTime: this.edit_time? this.edit_time : this.getDate,
        };
        console.log(params);
        alterResourceFile(params).then((v) => {
          this.refresh();
          this.isEditing = false;
          this.editId = -1;
          this.edit_text = "";
          this.edit_filePath = "";
          this.edit_file = "";
          this.edit_time = "";
          this.back();
        });
      }
    },
    getDate() {
      const nowDate = new Date();
      const date = {
        year: nowDate.getFullYear(),
        month: nowDate.getMonth() + 1,
        date: nowDate.getDate(),
      };
      const newmonth = date.month >= 10 ? date.month : "0" + date.month;
      const day = date.date >= 10 ? date.date : "0" + date.date;
      return date.year + "-" + newmonth + "-" + day;
    },
    setHistory(i) {
      this.searchName = i;
      this.closeHistory();
    },
    back() {
      this.isAdding = false;
      this.isEditing = false;
      this.currentAddFile = null;
      this.currentEditFile = null;
      this.add_column = null;
      this.add_title = null;
      this.add_text = null;
    },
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
  background-color: #fafafa;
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

.search_history {
  width: 340px;
  background-color: #eeeeee;
  position: absolute;
  z-index: 100;
  top: 175px;
  transform: translateX(16px);
  border-radius: 0 0 10px 10px;
}

.search_history_item {
  height: 40px;
  width: 320px;
  margin-left: 10px;
  line-height: 40px;
  padding-left: 10px;
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  border-bottom: 1px solid #ffffff;
}

.search_history_item0 {
  height: 40px;
  width: 320px;
  margin-left: 10px;
  line-height: 40px;
  padding-left: 10px;
  cursor: pointer;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.select {
  margin-left: 30px;
  font-size: 20px;
  width: 150px;
  height: 40px;
  border-radius: 5px;
  border: solid 2px rgb(244, 243, 243);
  outline-color: rgb(244, 243, 243);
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

.bottom_blank {
  height: 120px;
}

.pagination {
  position: absolute;
  bottom: 40px;
  right: 70px;
}

/* 添加文件 */
.write {
  position: relative;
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
}

.selectInput {
  font-size: 20px;
  width: 200px;
  height: 48px;
  border-radius: 4px;
  margin-left: 28px;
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
  height: 90%;
  /* border: solid 2px rgb(244, 243, 243); */
  outline-color: rgb(199, 36, 47);
}

.write_input :deep(p) {
  white-space: normal;
  /* 确保文本可以换行 */
  overflow: visible;
  /* 确保内容可以超出容器边界 */
  text-overflow: clip;
  /* 确保文本不会被省略显示 */
}

.write_addPic {
  cursor: pointer;
  margin-top: 84px;
  margin-left: 160px;
}

.write_addPic button {
  cursor: pointer;
  text-align: left;
  display: flex;
  position: absolute;
  align-items: center;
  width: 137px;
  height: 36px;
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

.back {
  position: absolute;
  top: 40px;
  left: 30px;
  height: 60px;
}
</style>
