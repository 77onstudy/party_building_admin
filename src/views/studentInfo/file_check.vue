<template>
  <div class="container">
    <el-icon
      @click="$router.back()"
      style="height: 50px; margin: 20px 5% 0 auto; font-size: 50px"
      ><Close
    /></el-icon>

    <el-row
      v-if="articles.length > 1"
      style="justify-content: center; margin-bottom: 20px"
    >
      <el-select
        v-model="selectedArticleIndex"
        @change="handleArticleChange"
        placeholder="请选择文章"
      >
        <el-option
          v-for="(item, index) in articles"
          :key="index"
          :label="'文件 ' + (index + 1)"
          :value="index"
        ></el-option>
      </el-select>
    </el-row>

    <!-- 表头部分 -->
    <el-row class="personal-info-title">
      <el-col :span="6"><div>姓名</div></el-col>
      <el-col :span="6"><div>学号</div></el-col>
      <el-col :span="6"><div>文件类型</div></el-col>
      <el-col :span="6"><div>递交时间</div></el-col>
    </el-row>

    <!-- 个人信息部分 -->
    <el-row class="personal-info">
      <el-col :span="6"
        ><div>{{ fileInfo.userName }}</div></el-col
      >
      <el-col :span="6"
        ><div>{{ fileInfo.sno }}</div></el-col
      >
      <el-col :span="6"
        ><div>{{ fileName }}</div></el-col
      >
      <el-col :span="6"
        ><div>
          {{
            new Date(Date.parse(fileInfo.createAt)).getFullYear() +
            "-" +
            (new Date(Date.parse(fileInfo.createAt)).getMonth() + 1) +
            "-" +
            new Date(Date.parse(fileInfo.createAt)).getDate()
          }}
        </div></el-col
      >
    </el-row>

    <!-- 文章标题 -->
    <div class="article-title">{{ fileInfo.title }}</div>

    <!-- 正文 -->
    <div class="article-content" v-html="formattedContent"></div>
    <!-- 附件 -->
    <div style="width: 80%" v-if="fileInfo.attachment">
      <div class="file_name">
        {{ fileInfo.attachment }}
      </div>
    </div>
    <!-- 下载附件 -->
    <div style="width: 80%">
      <el-button class="downloadBtn" color="#C7242F" @click="download"
        >下载附件</el-button
      >
    </div>
  </div>
</template>
  
  <script setup lang="ts">
import { ref, onMounted, computed } from "vue";
import { downloadFile } from "../../api/file";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { getFileDetail } from "@/api/studentInfo";

const $router = useRouter();

interface File {
  userName: string;
  sno: string;
  type: number;
  title: string;
  content: string;
  createAt: string;
  status: string;
  id: number;
  file_id: string;
  attachment: string;
}

const articles = ref<File[]>([]);
const selectedArticleIndex = ref(0);

const fileInfo = ref<File>({
  userName: "",
  sno: "",
  type: 0,
  title: "",
  content: "",
  createAt: "",
  status: "",
  id: 0,
  file_id: "",
  attachment: "",
});

const options = [
  {
    label: "全部",
    value: -1,
  },
  {
    label: "入党申请书",
    value: 1,
  },
  {
    label: "思想汇报",
    value: 2,
  },
  {
    label: "个人自传",
    value: 3,
  },
  {
    label: "入党志愿书",
    value: 4,
  },
  {
    label: "转正申请书",
    value: 5,
  },

  {
    label: "个人小结",
    value: 6,
  },
];

const fileName = computed(() => {
  if (fileInfo.value.type <= 6) {
    return options[fileInfo.value.type].label;
  }
});

const formattedContent = computed(() => {
  return fileInfo.value.content.replace(/\\r\\n/g, '<br>');
});

onMounted(async () => {
  articles.value = history.state.objects; // 从history.state.objects获取文章的数组
  //console.log(articles.value);

  // 创建一个Promise数组，每个Promise对应一个getFileDetail调用
  const detailPromises = articles.value.map((article) =>
    getFileDetail(article.id)
  );

  try {
    // 等待所有Promise完成
    const details = await Promise.all(detailPromises);

    // 更新articles中每篇文章的content
    articles.value = articles.value.map((article, index) => {
      const detail = details[index];
      if (detail && detail.data) {
        return { ...article, content: detail.data.content };
      }
      return article;
    });
    updateFileInfo(0);
  } catch (error) {
    console.error("获取文章详情失败", error);
    ElMessage.error("获取文章详情失败");
  }
});

// 当用户选择不同文章时触发
const handleArticleChange = (index: any) => {
  updateFileInfo(index);
};

// 更新显示的文章信息
const updateFileInfo = (index: any) => {
  fileInfo.value = articles.value[index];
  //console.log(fileInfo.value);
};

const article = ref({
  title: "入党申请书",
  content: "这是文章的正文内容...",
});

const download = async () => {
  //console.log(fileInfo.value.attachment);
  if (!fileInfo.value.attachment) {
    ElMessage.warning("无附件");
    return;
  }
  await downloadFile(fileInfo.value.attachment)
    .then((res: any) => {
      //console.log(res);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      let tmp = fileInfo.value.attachment.split("/");
      link.setAttribute("download", tmp[tmp.length - 1]);
      document.body.appendChild(link);
      link.click();
    })
    .catch((err) => {
      ElMessage.error(err);
    });
};
</script>
  
  <style scoped>
.container {
  display: flex;
  flex-direction: column;
  align-items: center;
  background-color: white;
  height: 100%;
  width: 100%;
}

.personal-info {
  display: flex;
  justify-content: space-between;
  width: 60%;
  margin-bottom: 20px;
  font-size: medium;
}

.personal-info-title {
  display: flex;
  justify-content: space-between;
  width: 60%;
  margin-bottom: 20px;
  color: grey;
}

.info-item {
  flex: 1;
  text-align: center;
}

.article-title {
  font-size: 20px;
  font-weight: bold;
  margin-bottom: 30px;
  font-size: x-large;
}

.article-content {
  margin-bottom: 10px;
  height: auto;
  background-color: #fafafa;
  width: 80%;
  overflow: visible; /* 显示超出容器的内容 */
  text-overflow: clip; /* 剪切超出部分，不显示省略符号 */
  white-space: pre-wrap; /* 保留空白符并正常换行 */
}

.action-buttons {
  display: flex;
  justify-content: space-between;
  width: 30%;
  margin-top: 20px;
}
.file_name {
  font-size: 14px;
  padding: 8px 0;
  align-items: flex-start;
}
.downloadBtn {
  font-size: 14px;
  padding: 8px 15px;
  border-radius: 8px;
  align-self: flex-start;
  margin-top: 10px;
}
.custom-button {
  font-size: 16px;
  padding: 10px 20px;
  border-radius: 8px;
}
.approval-comment {
  margin: 10px 0;
  width: 80%;
}
</style>
  