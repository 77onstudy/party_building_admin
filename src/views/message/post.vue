<template>
    <div class="fileList">
        <!-- 顶部按钮 -->
        <div class="top" v-if="!isChecking && !isEditing">
            <div class="search">
                <input class="search_input" type="text">
                <img class="search_btn" @click="search" src="../../assets/message/search.png">
            </div>
            <div class="del_file_btn" style="margin-left: 47vw;" @click="edit">
                <img src="../../assets/resource/edit.svg">
                <div class="del_file_font" style="width: 100px; margin-left: 20px;">写信</div>
            </div>
        </div>
        <!-- 列表 -->
        <el-table :data="tableData" border empty-text="暂无数据" ref="multipleTableRef" v-show="!isChecking && !isEditing"
            @selection-change="handleSelectionChange" style="width: 100%; margin-top: 40px;">
            <el-table-column prop="senderId" label="发件人" />
            <el-table-column prop="receiverId" label="收件人" />
            <el-table-column prop="title" label="标题" />
            <el-table-column prop="sendTime" label="时间" sortable>
                <!-- <template #default="scope">{{scope.row.time.split(".")[0].split("T").join(" ")}}</template> -->
            </el-table-column>
            <el-table-column prop="attachment" label="" width="200">
                <template #default="scope">
                    <div style="width:100%;display: flex; justify-content: center;">
                        <el-button auto-insert-space @click="check(scope.row)">查看</el-button>
                    </div>
                </template>
            </el-table-column>
        </el-table>
        <el-pagination v-if="tableData.length && !isChecking && !isEditing" class="pagination" :current-page="page.cur"
            layout="jumper, prev, pager, next" :page-count="page.size" @current-change="page_change1" />
        <!-- 写信 -->
        <div v-if="isEditing" class="write">
            <img src="../../assets/resource/cross.svg" class="close" @click="closeEdit">
            <div class="write_title">
                <div class="write_title_font">标题</div>
                <input v-model="post.title" type="text" class="write_title_input" />
            </div>
            <div class="write_p">
                <div class="write_title_font">对象</div>
                <div>
                    <select v-model="opt" class="selectInput" required>
                        <option value="0">全部学生</option>
                        <option value="1">所有支书</option>
                        <option value="2">部分用户</option>
                        <option value="3">单个用户</option>
                        <option value="4">学院</option>
                    </select>
                </div>
                <div v-if="opt === '2'" style="margin-left: 30px;">
                    <el-button :type="!importId ? 'warning' : 'success'" @click="popupOX_Filepost = true">{{ !importId ?
                        '需点击上传用户名单' : '已上传用户名单，点击更改' }}</el-button>
                </div>
            </div>
            <div class="write_title" v-if="opt === '3'">
                <div class="write_title_font">学号</div>
                <input v-model="post.num" type="text" class="write_title_input" />
            </div>
            <div class="write_p" v-if="opt === '4'">
                <div class="write_title_font">所在学院</div>
                <el-select v-model="selectValue.v_department" class="selectInput" placeholder="Select" size="large">
                    <el-option v-for="item in selectOption.op_department.slice(1)" :key="item.value" :label="item.label"
                        :value="item.value" />
                </el-select>
            </div>
            <div class="write_input_out">
                <div class="write_title_font">内容</div>
                <textarea v-model="post.content" class="write_input"></textarea>
            </div>
            <div class="write_addPic">
                <button @click="inputFile" v-if="!currentFile">
                    <p>添加文件</p>
                    <img src="../../assets/resource/plus.svg" />
                </button>
                <button @click="removeFile" v-if="currentFile">
                    <p>删除文件</p>
                    <img src="../../assets/resource/del.svg" />
                </button>
                <div v-if="currentFile" class="file_name">{{ currentFile.name }}</div>
                <input type="file" ref="add_file" id="add_file" style=" opacity: 0;" @change="getFile(e)" />
            </div>
            <button class="write_submit" @click="submit">发&#12288;送</button>
        </div>
        <!-- 查看 -->
        <div v-if="isChecking" class="check">
            <div class="write_title">
                <div class="check_title_font">发件人</div>
                <div class="check_title_content">{{ current.name_post }}</div>
            </div>
            <div class="write_title">
                <div class="check_title_font">标题</div>
                <div>
                    <div class="check_title_content">{{ current.title }}</div>
                </div>
            </div>
            <div v-if="current.picturePath" class="write_title">
                <div class="check_title_font">图片</div>
                <div>
                    <img style="max-height: 70px;max-width: 300px;" :src="pathTrim + current.picturePath" alt="">
                </div>
            </div>
            <div class="check_content">
                <div class="write_title_font">内容</div>
                <div class="write_input">{{ current_content }}</div>
            </div>
            <button class="check_close" @click="closeCheck">关&#12288;闭</button>
        </div>
        <ImportExcel @submit="refresh" @destroy="popupOX_Filepost = false" v-if="popupOX_Filepost" />
    </div>
</template>

<script>
import { computed, ref, watch } from "vue";
import { ElTable } from 'element-plus'
import { adminSentMessage, adminSendMessage, adminPostMessage, adminCommitExcel } from '@/api/message.ts';
import { getToken } from '@/utils/auth.ts';
import { uploadFile } from "@/api/file"
import { getCollegeList } from "@/api/branch.ts";
import ImportExcel from '@/components/ljc/message/ImportExcel.vue';
export default {
    components: {
    },
    data() {
        return {
            popupOX_Filepost: false,
            pathTrim: import.meta.env.VITE_APP_SERVER_URL + '/d/',
            tableData: [
            ],
            multipleSelection: [],
            isChecking: false,
            isEditing: false,
            current: -1,
            current_content: "aaaaaaaaaaaaaaaaaaaaaaaaa",

            // page
            page: {
                cur: 1,
                size: 0,
            },

            // 表单
            currentFile: '',
            post: {
                title: '',
                content: '',
                num: ''
            },
            opt: "0",
            selectValue: {
                v_department: "",
                v_grade: "",
                v_type: "",
            },
            selectOption: {
                op_department: [
                    {
                        value: "",
                        label: "全部",
                    },
                    {
                        value: 201,
                        label: "机械工程学院",
                    },
                ],
                op_grade: [
                    {
                        value: "",
                        label: "全部",
                    },
                    {
                        value: "2021",
                        label: "2021",
                    },
                ],
                op_type: [
                    {
                        value: "",
                        label: "全部",
                    },
                    {
                        value: "本科",
                        label: "本科",
                    },
                    {
                        value: "硕士",
                        label: "硕士",
                    },
                    {
                        value: "博士",
                        label: "博士",
                    },
                    {
                        value: "其他",
                        label: "其他",
                    },
                ],
            },
        };
    },
    created() {
        this.refresh()
    },
    methods: {
        refresh() {
            adminSentMessage(this.page.cur).then((v) => {
                this.tableData = v.data
                this.page.size = v.page.pageTotalCount
            })
        },
        search() { },
        handleSelectionChange(val) {
            this.multipleSelection = val;
        },
        edit() {
            this.isEditing = true
        },
        inputFile() {
            //console.log(83479283)
            this.$refs.add_file.click()
        },
        getFile(e) {
            this.currentFile = this.$refs.add_file.files[0]
        },
        removeFile() {
            //console.log(123)
            this.currentFile = null;
        },
        closeEdit() {
            this.isEditing = false
        },
        check(row) {
            this.isChecking = true
            this.current = row
            this.current_content = row.content
        },
        closeCheck() {
            this.isChecking = false
        },
        submit() {
            // 0是所有学生
            // 1是所有支书
            // 2是部分用户
            // 3是单个用户
            // 4是学院

            if (this.currentFile) {
                let formData = new FormData();
                formData.append('file', this.currentFile)
                //console.log(formData, file)
                // 正在上传
                ElMessage.info('正在上传')
                uploadFile(formData).then((v) => {
                    if (v.code == 0) {
                        ElMessage.success('文件上传成功')
                        this.submitTrack(v.data)
                    }
                })
            } else {
                this.submitTrack()
            }

        },
        submitTrack(picturePath) {
            if (this.opt === '0') {
                adminSendMessage({
                    opt: 0,
                    title: this.post.title,
                    content: this.post.content,
                    picturePath: picturePath,
                }).then(v => {
                    //console.log(v)
                    if (!v.code) {
                        ElMessage.success('发送成功')
                        this.refresh();
                        this.closeEdit();
                    }
                })
            } else if (this.opt === '1') {
                adminSendMessage({
                    opt: -1,
                    title: this.post.title,
                    content: this.post.content,
                    picturePath: picturePath,
                }).then(v => {
                    //console.log(v)
                    if (!v.code) {
                        ElMessage.success('发送成功')
                        this.refresh()
                        this.closeEdit()
                    }
                })
            } else if (this.opt === '2') {
                if(!this.importId){
                    ElMessage.error('请先选择要导入的名单')
                    return
                }
                adminCommitExcel({
                    importId: this.importId,
                    title: this.post.title,
                    content: this.post.content,
                    picturePath: picturePath,
                }).then(v => {
                    //console.log(v)
                    if (!v.code) {
                        if (v.data) {
                            ElMessage.success('发送成功')
                            this.refresh()
                            this.closeEdit()
                        } else {
                            ElMessage.error('发送失败')
                        }
                    } else {
                        ElMessage.error('发送失败')
                    }
                })
            } else if (this.opt === '3') {
                adminPostMessage({
                    num: this.post.num,
                    title: this.post.title,
                    content: this.post.content,
                    picturePath: picturePath,
                }).then(v => {
                    //console.log(v)
                    if (!v.code) {
                        if (v.data) {
                            ElMessage.success('发送成功')
                            this.refresh()
                            this.closeEdit()
                        } else {
                            ElMessage.error('发送失败')
                        }
                    } else {
                        ElMessage.error('发送失败,请检查学号等信息')
                    }
                })
            } else if (this.opt === '4') {
                adminSendMessage({
                    opt: this.selectValue.v_department,
                    title: this.post.title,
                    content: this.post.content,
                    picturePath: picturePath,
                }).then(v => {
                    //console.log(v)
                    if (!v.code) {
                        ElMessage.success('发送成功')
                        this.refresh()
                        this.closeEdit()
                    }
                })
            }
            // this.closeEdit()
        },

        page_change1(i) {
            // 未回复
            this.page.cur = i
            adminSentMessage(this.page.cur).then((v) => {
                this.tableData = v.data
                this.page.size = v.page.pageTotalCount
            })

        },
    },
    mounted() {
        getCollegeList().then((v) => {
            //console.log(v);
            this.selectOption.op_department = v.data.map((y) => {
                return {
                    value: y.code,
                    label: y.shortName,
                };
            });
            this.selectOption.op_department.unshift({
                value: "",
                label: "全部",
            });
        });
    }
};
</script>

<script setup>
import { ref, reactive, provide } from 'vue'

const importId = ref(null)

provide('progressStep', ref(0))
provide('file_data', ref([]))
provide('errorText', ref(""))
provide('importId', importId)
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

/* 写信 */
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
}

.selectInput {
    font-size: 20px;
    width: 150px;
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
    padding: 0 20px;
}


.write_addPic {
    cursor: pointer;
    margin-top: 24px;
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
    /* left: 512px; */
    font-size: 18px;
    z-index: 2;
    color: #FFFFFF;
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
    height: 320px;
    display: flex;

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
    border: solid 2px rgb(244, 243, 243);
    outline-color: rgb(199, 36, 47);
    padding: 20px;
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
</style>