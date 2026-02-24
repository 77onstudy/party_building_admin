<template>
    <div class="fileList">
        <!-- 顶部按钮 -->
        <div class="top" v-if="!isChecking && !isEditing && !isEditing1">
            <div class="search">
                <input class="search_input" type="text">
                <img class="search_btn" @click="search" src="../../assets/message/search.png">
            </div>
            <div class="selectIsReply">
                <div></div>
                <input id="selectIsReply0" type="radio" name="selectIsReply" :value="false" v-model="radio_value" />
                <label for="selectIsReply0">未回复</label>
                <input id="selectIsReply1" type="radio" name="selectIsReply" :value="true" v-model="radio_value" />
                <label for="selectIsReply1">已回复</label>
            </div>
            <el-popconfirm :title="`您确定要删除${selectNum}条栏目吗？`" confirm-button-text="确认" cancel-button-text="取消"
                @confirm="multipleDelete">
                <template #reference>
                    <el-button style="position: absolute;right: 40px;" auto-insert-space type="danger"
                        :disabled="!selectNum">删除共 {{ selectNum }} 条</el-button>
                </template>
            </el-popconfirm>
        </div>
        <!-- 列表 -->
        <div v-if="!radio_value" v-show="!isChecking && !isEditing && !isEditing1">
            <el-table :data="reply_no" border empty-text="暂无数据" ref="multipleTableRef"
                @selection-change="handleSelectionChange" style="width: 100%; margin-top: 40px;">
                <el-table-column :resizable="false" min-width="30px" type="selection" align="center" />
                <el-table-column prop="senderName" label="发件人" />
                <el-table-column prop="title" label="标题" />
                <el-table-column prop="sendTime" label="时间" sortable>
                    <!-- <template #default="scope">{{scope.row.time.split(".")[0].split("T").join(" ")}}</template> -->
                </el-table-column>
                <el-table-column prop="handlerName" label="处理人" />
                <el-table-column prop="attachment" label="" min-width="100">
                    <template #default="scope">
                        <div style="width:100%;height:30px;display: flex; justify-content: center; align-items: center;">
                            <div>
                                <el-button auto-insert-space @click="check0(scope.row)">查看</el-button>
                                <el-button auto-insert-space @click="edit0(scope.row)">回复</el-button>
                                <el-popconfirm title="您确定要删除这个栏目吗？" confirm-button-text="确认" cancel-button-text="取消"
                                    @confirm="handleDelete(scope.row)">
                                    <template #reference>
                                        <el-button auto-insert-space type="danger">删除</el-button>
                                    </template>
                                </el-popconfirm>
                            </div>
                        </div>
                    </template>
                </el-table-column>
            </el-table>
            <el-pagination v-if="reply_no.length" class="pagination" :current-page="set0.page"
                layout="jumper, prev, pager, next" :page-count="page_count0" @current-change="page_change0" />
        </div>
        <div v-else v-show="!isChecking && !isEditing && !isEditing1">
            <el-table :data="reply_yes" border empty-text="暂无数据" ref="multipleTableRef"
                @selection-change="handleSelectionChange" style="width: 100%; margin-top: 40px;">
                <el-table-column :resizable="false" min-width="30px" type="selection" align="center" />
                <el-table-column prop="senderName" label="发件人" />
                <el-table-column prop="title" label="标题" />
                <el-table-column prop="sendTime" label="时间" sortable>
                    <!-- <template #default="scope">{{scope.row.time.split(".")[0].split("T").join(" ")}}</template> -->
                </el-table-column>
                <el-table-column prop="handlerName" label="处理人" />
                <el-table-column prop="attachment" label="" min-width="150">
                    <template #default="scope">
                        <div style="width:100%;height:30px;display: flex; justify-content: center; align-items: center;">
                            <div>
                                <el-button @click="check0(scope.row)">查看信件</el-button>
                                <el-button @click="check1(scope.row)">查看回复</el-button>
                                <el-button type="warning" @click="edit1(scope.row)">重新回复</el-button>
                                <el-popconfirm title="您确定要删除这个栏目吗？" confirm-button-text="确认" cancel-button-text="取消"
                                    @confirm="handleDelete(scope.row)">
                                    <template #reference>
                                        <el-button auto-insert-space type="danger">删除</el-button>
                                    </template>
                                </el-popconfirm>
                            </div>
                        </div>
                    </template>
                </el-table-column>
            </el-table>
            <el-pagination v-if="reply_yes.length" class="pagination" :current-page="set1.page"
                layout="jumper, prev, pager, next" :page-count="page_count1" @current-change="page_change1" />
        </div>
        <!-- 回信 -->
        <div v-if="isEditing" class="write">
            <img src="../../assets/resource/cross.svg" class="close" @click="closeEdit">
            <div class="write_title">
                <div class="write_title_font">标题</div>
                <input type="text" class="write_title_input" v-model="title" />
            </div>
            <!-- <div class="write_p">
                <div class="write_title_font">对象</div>
                <div>
                    <select class="selectInput" required>
                        <option>全校师生</option>
                    </select>
                </div>
            </div> -->
            <div class="write_input_out">
                <div class="write_title_font">内容</div>
                <textarea class="write_input" v-model="content"></textarea>
            </div>
            <div class="write_addPic">
                <button @click="add_img">
                    <p>添加图片</p>
                    <img src="../../assets/resource/plus.svg" />
                </button>
                <img v-if="picturePath" class="attach_img" :src="pathTrim + picturePath" alt="">
            </div>
            <button class="write_submit" @click="post">发&#12288;送</button>
        </div>
        <!-- 重新回信 -->
        <div v-if="isEditing1" class="write">
            <img src="../../assets/resource/cross.svg" class="close" @click="isEditing1 = false">
            <div class="write_title">
                <div class="write_title_font">标题</div>
                <input type="text" class="write_title_input" v-model="title" />
            </div>
            <div class="write_input_out">
                <div class="write_title_font">内容</div>
                <textarea class="write_input" v-model="content"></textarea>
            </div>
            <div class="write_addPic">
                <button @click="add_img">
                    <p>添加图片</p>
                    <img src="../../assets/resource/plus.svg" />
                </button>
                <img v-if="picturePath" class="attach_img" :src="pathTrim + picturePath" alt="">
            </div>
            <button class="write_submit" @click="post1">重新回复</button>
        </div>
        <!-- 查看 -->
        <div v-if="isChecking" class="check">
            <div class="write_title">
                <div class="check_title_font">发件人</div>
                <div class="check_title_content">{{ item0.senderName }}</div>
            </div>
            <div class="write_title">
                <div class="check_title_font">标题</div>
                <div>
                    <div class="check_title_content">{{ item0.title }}</div>
                </div>
            </div>
            <div v-if="item0.picturePath" class="write_title">
                <div class="check_title_font">图片</div>
                <div>
                    <img style="max-height: 70px;max-width: 300px;" :src="pathTrim + item0.picturePath" alt="">
                </div>
            </div>
            <div class="check_content">
                <div class="write_title_font">内容</div>
                <div class="write_input">{{ item0.content }}</div>
            </div>
            <button class="check_close" @click="closeCheck">关&#12288;闭</button>
        </div>
    </div>
</template>

<script>
import { computed, ref, watch } from "vue";
import { ElTable } from 'element-plus'
import { adminGetMessage, adminReplyMessage, adminDeleteMessage, adminReplyMessageInfo, adminReplyMessage1 } from '@/api/message.ts';
import { getToken } from '@/utils/auth.ts';
import { uploadFile } from "@/api/file"
export default {
    components: {
    },
    data() {
        return {
            pathTrim: import.meta.env.VITE_APP_SERVER_URL + '/d/',
            multipleSelection: [],
            isChecking: false,
            isEditing: false,
            isEditing1: false,
            // 回复信件传参
            title: "",
            content: "",
            picturePath: "",

            // 单选按钮
            radio_value: false,
            // 接口结果
            reply_no: [],
            reply_yes: [],
            // 设置参数(未回复)
            set0: {
                sortBy: null,
                desc: 0,
                status: 0,
                replied: 0,
                page: 1,
            },
            item0: {},
            page_count0: 1,
            // 设置参数(已回复)
            set1: {
                sortBy: null,
                desc: 0,
                status: 0,
                replied: 1,
                page: 1,
            },
            page_count1: 1,
            item1: {},
        };
    },
    created() {
        this.refresh()
    },
    watch: {
        radio_value() {
            this.multipleSelection = []
        }
    },
    computed: {
        selectNum() {
            return this.multipleSelection.length
        }
    },
    methods: {
        add_img() {
            let input = document.createElement('input')
            input.setAttribute('type', 'file')
            input.setAttribute('accept', "image/jpg,image/png,image/gif,image/jpeg,")
            input.click()
            input.onchange = (e) => {
                //console.log('e.target:  ', e.target)
                let file = e.target.files[0]
                let blob = window.URL.createObjectURL(file)
                //console.log(blob)
                // this.src = blob

                let formData = new FormData();
                formData.append('file', file)
                //console.log(formData, 'file')
                // 正在上传
                ElMessage.info('正在上传')
                uploadFile(formData).then((v) => {
                    //console.log(v)
                    if (v.code == 0) {
                        this.picturePath = v.data

                        ElMessage.success('上传成功')
                    }
                })
            }

        },
        page_change0(i) {

            // 未回复
            this.set0.page = i
            adminGetMessage(this.set0).then((v) => {
                if (!v.code) {
                    this.reply_no = v.data
                    this.page_count0 = v.page.pageTotalCount
                }
            })
        },
        page_change1(i) {

            // 未回复
            this.set1.page = i
            adminGetMessage(this.set1).then((v) => {
                if (!v.code) {
                    this.reply_yes = v.data
                    this.page_count1 = v.page.pageTotalCount
                }
            })
        },
        refresh() {
            //console.log(this.set0, this.set1);
            // 未回复
            adminGetMessage(this.set0).then((v) => {
                //console.log(v);
                if (!v.code) {
                    this.reply_no = v.data
                    this.page_count0 = v.page.pageTotalCount
                }
            })
            // 已回复
            adminGetMessage(this.set1).then((v) => {
                //console.log(v);
                if (!v.code) {
                    this.reply_yes = v.data
                    this.page_count1 = v.page.pageTotalCount
                }
            })
        },
        handleSelectionChange(val) {
            this.multipleSelection = val;
            //console.log(val)
        },
        edit0(item) {
            this.isEditing = true
            this.item0 = item

        },
        edit1(item) {
            this.isEditing1 = true
            this.item0 = {}
            this.title = ''
            this.content = ''
            this.picturePath = ''
            adminReplyMessageInfo(item.messageInfoId).then((v) => {
                //console.log(v)
                if (!v.code) {
                    this.item0 = v.data
                    this.title = this.item0.title
                    this.content = this.item0.content
                    this.picturePath = this.item0.picturePath
                } else {
                    this.closeEdit()
                }
            })

        },
        closeEdit() {
            this.isEditing = false
            this.isEditing1 = false
        },
        post() {
            let data = {
                picturePath: this.picturePath,            //发送对象
                title: this.title,                      //信件题目
                content: this.content,                  //信件内容
                replyMessageInfoId: this.item0.messageInfoId,    //所回复的信件的id
            }
            adminReplyMessage(data).then((v) => {
                //console.log(v)
                if (!v.code) {
                    if (v.data) {
                        ElMessage.success('回复成功')
                        this.refresh()
                        setTimeout(() => {
                            this.closeEdit()
                        }, 600);
                    }
                }
            })
        },
        post1() {
            let data = {
                picturePath: this.picturePath,            //发送对象
                title: this.title,                      //信件题目
                content: this.content,                  //信件内容
                replyMessageInfoId: this.item0.messageId,    //所回复的信件的id
            }
            //console.log(data)
            adminReplyMessage1(data).then((v) => {
                //console.log(v)
                if (!v.code) {
                    if (v.data) {
                        ElMessage.success('重新回复成功')
                        this.refresh()
                        setTimeout(() => {
                            this.closeEdit()
                        }, 600);
                    } else {
                        ElMessage.error('重新回复失败')
                    }
                }
            })
        },
        check0(item) {
            this.isChecking = true
            this.item0 = item
        },
        check1(item) {
            this.isChecking = true
            this.item0 = {}
            // this.item0 = item
            adminReplyMessageInfo(item.messageInfoId).then((v) => {
                //console.log(v)
                if (!v.code) {
                    this.item0 = v.data
                }
            })
        },
        closeCheck() {
            this.isChecking = false
        },
        handleDelete(row) {
            //console.log(row)
            adminDeleteMessage([row.messageInfoId]).then((v) => {
                if (!v.code) {
                    ElMessage.success('删除成功')
                    this.refresh()
                }
                else {
                    ElMessage.error('删除失败')
                }
            })
        },
        multipleDelete() {
            if (this.multipleSelection.length) {
                let ids = this.multipleSelection.map(v => v.messageInfoId)
                adminDeleteMessage(ids).then((v) => {
                    if (!v.code) {
                        ElMessage.success('删除成功')
                        this.refresh()
                    } else {
                        ElMessage.error('删除失败')
                    }
                })
            }
        }
    }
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
    width: 100vw;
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
    background-color: #fafafa;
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
    padding: 0 16px;
}

.write_addPic {
    cursor: pointer;
    margin-top: 24px;
    margin-left: 160px;
}

.write_addPic button {
    text-align: left;
    display: flex;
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

.selectInput {
    font-size: 20px;
    width: 442px;
    height: 48px;
    border-radius: 4px;
    border: solid 2px rgb(244, 243, 243);
    outline-color: rgb(199, 36, 47);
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
    padding: 16px;
}

.write_addPic {
    cursor: pointer;
    margin-top: 24px;
    margin-left: 160px;
    display: flex;
    align-items: flex-start;
}

.write_addPic button {
    cursor: pointer;
    text-align: left;
    display: flex;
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

.attach_img {
    margin-left: 24px !important;
    max-height: 320px;
    max-width: 50%;
    display: flex;
}

.write_addPic p {
    margin-left: 16px;
}

.write_addPic button img {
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