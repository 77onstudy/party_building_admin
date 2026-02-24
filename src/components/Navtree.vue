<template>
  <div class="navTree noSelect">
    <div class="fixedNav">
      <img src="../assets/logo.png" class="logo" />
      <div class="navItems" @mouseleave="handleOut">
        <div
          class="navItem"
          v-for="(item, i) in navList"
          :key="i"
          @mouseover="handleHover(i)"
          @click="clickItem(item.url)"
        >
          <img
            :src="require(currentItem == i ? '_' + item.src : item.src)"
            class="navLogo"
          />
          <p
            class="navText"
            :style="hoverItem == i || currentItem == i ? 'color:#c7242f' : ''"
          >
            {{ item.title }}
          </p>
        </div>
        <div :class="'capsule' + (isResizing ? ' noTrans' : '')" ref="capsule">
          <Transition duration="550" name="nested">
            <div
              class="menu"
              v-if="showMenu && navList[hoverItem].children.length"
            >
              <div class="trueMenu">
                <div
                  class="menuItem"
                  @mouseover="
                    handleMouseEnter(navList[hoverItem].children, subItem)
                  "
                  v-for="(subItem, j) in navList[hoverItem].children"
                  :key="j"
                  @click="clickItem(subItem.url)"
                  :style="
                    $route.path.includes(subItem.url) ? 'color:#c7242f' : ''
                  "
                >
                  <span
                    :style="
                      $route.path.includes(subItem.url)
                        ? 'color:#c7242f;font-weight:700'
                        : 'font-weight:700'
                    "
                  >
                    · </span
                  >{{ subItem.title }}
                  <Transition duration="550" name="nested">
                    <div
                      class="moreMenu"
                      v-if="
                        subItem.children &&
                        subItem.children.length &&
                        subItem.show
                      "
                    >
                      <div class="trueMenu">
                        <p
                          class="menuItem"
                          v-for="(sub, k) in subItem.children"
                          :key="k"
                          @click.stop="clickItem(sub.url)"
                          :style="
                            $route.path.includes(sub.url)
                              ? 'color:#c7242f'
                              : 'color:#505050'
                          "
                        >
                          <span
                            :style="
                              $route.path.includes(sub.url)
                                ? 'color:#c7242f;font-weight:700'
                                : 'font-weight:700'
                            "
                          >
                            · </span
                          >{{ sub.title }}
                        </p>
                      </div>
                    </div>
                  </Transition>
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import require from "@/utils/pub-use";
import { getRole, getPermission } from "@/utils/auth";
export default {
  data() {
    return {
      defaultActive: "",
      currentItem: -1,
      hoverItem: -1,
      showMenu: false,
      isResizing: false,
      allCheckList: [
        "消息通知",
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
        "notification",
        "message",
        "resource_library",
        "online_courses_learning",
        "exams_and_select_courses",
        "student_information",
        "party_branch",
        "home_page",
        // "authority_management",
      ],
      navList: [
        // {
        //   title: "消息通知",
        //   src: "nav1.png",
        //   url: "/notice/list",
        //   children: [
        //     {
        //       title: "通知列表",
        //       url: "/notice/list",
        //     },
        //   ],
        // },
        {
          title: "校级统计",
          src: "nav1.png",
          url: "/statistics/info",
          children: [
            {
              title: "校级统计",
              url: "/statistics/info",
            },
          ],
        },
        {
          title: "站内信",
          src: "nav2.png",
          url: "/message/get",
          children: [
            {
              title: "收件箱",
              url: "/message/get",
            },
            {
              title: "发件箱",
              url: "/message/post",
            },
          ],
        },
        {
          title: "资源库",
          src: "nav3.png",
          url: "/resource/columnList",
          children: [
            {
              title: "栏目列表",
              url: "/resource/columnList",
            },
            {
              title: "文件列表",
              url: "/resource/fileList",
            },
          ],
        },
        {
          title: "网上党课学习",
          src: "nav4.png",
          url: "/lesson20/lesson20",
          children: [
            {
              title: "课程管理",
              url: "/lesson20/lesson20",
            },
            {
              title: "文章管理",
              url: "/lesson20/article20",
            },
            {
              title: "试题管理",
              url: "/lesson20/question20",
            },
          ],
        },
        {
          title: "考试与选课",
          src: "nav5.png",
          url: "/examinationAndClass/applicantsTraining",
          children: [
            // {
            //   title: "培训总表",
            //   url: "/examinationAndClass/trainingSummary",
            // },
            {
              title: "入党申请人培训",
              url: "/examinationAndClass/applicantsTraining",
            },
            {
              title: "积极分子培训",
              url: "/examinationAndClass/activistsTraining",
            },
            {
              title: "发展对象培训",
              url: "/examinationAndClass/developmentObjectTraining",
            },
            {
              title: "预备党员培训",
              url: "/examinationAndClass/preparativeMembersTraining",
              // children: [
              //   {
              //     title: "课程管理",
              //     url: "/examinationAndClass/1",
              //   },
              //   {
              //     title: "课程成绩录入",
              //     url: "/examinationAndClass/2",
              //   },
              //   {
              //     title: "结业成绩录入",
              //     url: "/examinationAndClass/3",
              //   },
              //   {
              //     title: "成绩管理",
              //     url: "/examinationAndClass/gradesManagement",
              //   },
              //   {
              //     title: "个人成绩微调",
              //     url: "/examinationAndClass/5",
              //   },
              // ],
            },
            {
              title: "骨干培训",
              url: "/examinationAndClass/grassrootsPartyOrganizationsLeaderTraining", 
            },
            // {
            //   title: "违纪管理",
            //   url: "/examinationAndClass/disciplinaryManagement",
            // },
          ],
        },
        {
          title: "学生管理",
          src: "nav6.png",
          url: "/studentInfo/initStatue",
          children: [
            
            {
              title: "个人状态更改",
              url: "/studentInfo/personalStatue",
            },
            {
              title: "学院/支部初始化",
              url: "/studentInfo/changeInfo",
            },
            {
              title: "批量状态初始化",
              url: "/studentInfo/initStatue",
            },
            // {
            //   title: "班级管理",
            //   url: "/studentInfo/createClass",
            // },
          ],
        },
        {
          title: "支部管理",
          src: "nav7.png",
          url: "/branch/branchList",
          children: [
            {
              title: "支部列表",
              url: "/branch/branchList",
            },
          ],
        },
        {
          title: "首页管理",
          src: "nav8.png",
          url: "/homepage/swiper",
          children: [
            {
              title: "轮播图",
              url: "/homepage/swiper",
            },
            {
              title: "近期通知",
              url: "/homepage/notice",
            },
            {
              title: "推荐阅读",
              url: "/homepage/recommend",
            },
          ],
        },
        {
          title: "权限管理",
          src: "nav9.png",
          url: "/authority/managerInfo",
          children: [
            {
              title: "管理员信息",
              url: "/authority/managerInfo",
            },
          ],
        },
        {
          title: "个人中心",
          src: "nav10.png",
          url: "/personalInfo/info",
          children: [
            {
              title: "个人信息",
              url: "/personalInfo/info",
            },
          ],
        },
      ],
    };
  },
  methods: {
    handleHover(val) {
      this.hoverItem = val;
      this.showMenu = true;
      this.updatePlace();
    },
    handleMouseEnter(item, subItem) {
      item.map((item) => (item.show = false));
      subItem.show = true;
    },
    handleMouseOut(subItem) {
      subItem.show = false;
    },
    handleOut() {
      this.hoverItem = this.currentItem;
      this.showMenu = false;
      this.updatePlace();
    },
    require(url) {
      return require(url);
    },
    clickItem(url) {
      this.currentItem = this.hoverItem;
      this.showMenu = false;
      this.$router.push(url);
    },
    updatePlace(val = false) {
      if (val) {
        this.isResizing = true;
        this.$refs.capsule.style.opacity = "0";
        this.$nextTick(() => {
          this.$refs.capsule.style.top = 5 * this.hoverItem + "rem";
          this.$refs.capsule.style.opacity = "1";
          setTimeout(() => {
            this.isResizing = false;
          }, 0);
        });
      } else {
        this.$refs.capsule.style.opacity = "1";
        this.$refs.capsule.style.top = 5 * this.hoverItem + "rem";
      }
    },
    updateItem() {
      for (let i = 0; i < this.navList.length; i++) {
        if (this.$route.path.includes(this.navList[i].url)) {
          this.currentItem = i;
          this.hoverItem = i;
        }
        for (let j = 0; j < this.navList[i].children.length; j++) {
          if (this.$route.path.includes(this.navList[i].children[j].url)) {
            this.currentItem = i;
            this.hoverItem = i;
          }
        }
      }
    },
  },
  created() {
    //院级管理员没权限的页面
    if (getRole() == "COLLEGE_ADMIN") {
      this.navList = this.navList.filter((e) => {
        //console.log(e);
        if (e.title == "权限管理") return 0;
        if (e.title == "消息通知") return 0;
        if (e.title == "资源库") return 0;
        if (e.title == "网上党课学习") return 0;
        if (e.title == "首页管理") return 0;
        else return 1;
      });
      for (let i = 0; i < this.navList.length; i++) {
        if (this.navList[i].title == "考试与选课") {
          this.navList[i].url = "/examinationAndClass/activistsTraining";
          this.navList[i].children = this.navList[i].children.filter((e) => {
            if (e.title !== "积极分子培训" && e.title !== "发展对象培训") {
              return 0;
            } else return 1;
          });
        }
      }
    }
    //校级管理员没权限的页面
    if (getRole() == "COLUMN_ADMIN") {
      let arr = getPermission();
      for (let i = 0; i < this.allCheckList.length; i++) {
        arr = arr.replace(this._allCheckList[i], this.allCheckList[i]);
      }
      arr = arr.split(",");
      //console.log(arr);
      this.navList = this.navList.filter((e) => {
        if (e.title == "权限管理") return false;
        if (e.title == "个人中心") return true;

        //console.log(e);
        let judge = false;
        arr.forEach((e2) => {
          if (e.title == e2) judge = true;
        });
        return judge;
      });
    }
  },
  mounted() {
    this.updateItem();
    this.updatePlace(true);
  },
  watch: {
    $route(to, from) {
      this.updateItem();
      this.updatePlace(from.path === "/");
    },
  },
};
</script>

<style scoped>
.navTree {
  background-color: #ffffff;
  position: relative;
}
.fixedNav {
  position: fixed;
  width: 300px;
}
.logo {
  width: 234px;
  margin: 20px auto;
  margin-bottom: 25px;
  display: block;
  cursor: pointer;
}
.navItems {
  position: relative;
}
.navItem {
  height: 60px;
  display: flex;
  align-items: center;
  cursor: pointer;
  box-sizing: content-box;
  margin: 20px 24px;
  border-radius: 4px;
}
.navItem:hover {
  background-color: #fdebed;
}
.navLogo {
  width: 32px;
  height: 32px;
  margin-left: 40px;
  margin-right: 24px;
}
.navText {
  font-size: 20px;
}
.capsule {
  width: 8px;
  height: 60px;
  background-color: #f2404c;
  border-radius: 8px 0 0 8px;
  margin: 0;
  position: absolute;
  right: 0;
  top: 0;
  opacity: 0;
  transition: all 0.5s;
}
.menu {
  padding-left: 40px;
  transform: translateY(-50%);
  top: 50%;
  position: relative;
}
.trueMenu {
  min-width: 220px;
  padding: 18px 0;
  background-color: #ffffff;
  transition: all 0.5s;
  border-radius: 8px;
}
.menuItem {
  font-size: 20px;
  margin: 10px;
  padding-left: 24px;
  cursor: pointer;
  position: relative;
}
.moreMenu {
  transform: translateY(-50%);
  top: 50%;
  padding-left: 220px;
  position: absolute;
}
.menuItem:hover {
  color: #c7242f;
}
.nested-enter-active,
.nested-leave-active {
  transition: all 0.3s ease-in-out;
}
.nested-leave-active {
  transition-delay: 0.15s;
}
.nested-enter-from,
.nested-leave-to {
  transform: translateY(-50%) translateX(30px);
  opacity: 0;
}
.noTrans {
  transition: opacity 0.5s !important;
}
</style>
