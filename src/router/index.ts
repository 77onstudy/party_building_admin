import { createRouter, createWebHashHistory } from "vue-router";
import { getToken, getRole, getPermission } from "@/utils/auth";
import ref from "vue";
import { time } from "echarts";
let routes: any = [
  {
    path: "/",
    component: () => import("@/views/home.vue"),
    meta: {
      title: "主页",
      requireAuth: true,
    },
    redirect: "/statistics",
    children: [
      // {
      //   path: "/notice",
      //   meta: {
      //     title: "消息通知",
      //     requireAuth: true,
      //   },
      //   redirect: "/notice/list",
      //   children: [
      //     {
      //       path: "/notice/list",
      //       component: () => import("@/views/notice/list.vue"),
      //       meta: {
      //         title: "通知列表",
      //       },
      //     },
      //   ],
      // },
      {
        path: "/statistics",
        meta: {
          title: "校级统计",
          requireAuth: true,
        },
        redirect: "/statistics/info",
        children: [
          {
            path: "/statistics/info",
            component: () => import("@/views/statistics/statistics.vue"),
            meta: {
              title: "统计信息",
            },
          },
        ],
      },
      {
        path: "/message",
        meta: {
          title: "站内信",
          requireAuth: true,
        },
        redirect: "/message/get",
        children: [
          {
            path: "/message/get",
            component: () => import("@/views/message/get.vue"),
            meta: {
              title: "收件箱",
            },
          },

          {
            path: "/message/post",
            component: () => import("@/views/message/post.vue"),
            meta: {
              title: "发件箱",
            },
          },
        ],
      },
      {
        path: "/resource",
        meta: {
          title: "资源库",
          requireAuth: true,
        },
        redirect: "/resource/columnList",
        children: [
          {
            path: "/resource/columnList",
            component: () => import("@/views/resource/columnList.vue"),
            meta: {
              title: "栏目列表",
            },
          },

          {
            path: "/resource/fileList",
            component: () => import("@/views/resource/fileList.vue"),
            meta: {
              title: "文件列表",
            },
          },
        ],
      },
      {
        path: "/examinationAndClass",
        meta: {
          title: "考试与选课",
          requireAuth: true,
        },
        redirect: "/examinationAndClass/applicantsTraining",
        component: () => import("@/views/examinationAndClass/examTable.vue"),
        children: [
          // {
          //   path: "/examinationAndClass/trainingSummary",
          //   component: () =>
          //     import("@/views/examinationAndClass/trainingSummary.vue"),
          //   meta: {
          //     title: "培训总表",
          //   },
          // },
          {
            path: "/examinationAndClass/applicantsTraining",
            component: () =>
              import("@/views/examinationAndClass/applicantsTraining.vue"),
            meta: {
              title: "入党申请人培训",
            },
          },
          {
            path: "/examinationAndClass/applicantsTraining/:id",
            component: () =>
              import(
                "@/views/examinationAndClass/applicantsTraining_detail.vue"
              ),
            meta: {
              title: "入党申请人培训 - 详情",
            },
          },
          {
            path: "/examinationAndClass/applicantsTraining/:id/grades",
            component: () =>
              import(
                "@/views/examinationAndClass/applicantsTraining_grades.vue"
              ),
            meta: {
              title: "入党申请人培训 - 成绩录入",
            },
          },
          {
            path: "/examinationAndClass/activistsTraining",
            component: () =>
              import("@/views/examinationAndClass/activistsTraining.vue"),
            meta: {
              title: "积极分子培训",
            },
          },
          {
            path: "/examinationAndClass/activistsTraining/:id",
            component: () =>
              import(
                "@/views/examinationAndClass/activistsTraining_detail.vue"
              ),
            meta: {
              title: "积极分子培训 - 详情",
            },
          },
          {
            path: "/examinationAndClass/activistsTraining/:id/grades",
            component: () =>
              import(
                "@/views/examinationAndClass/activistsTraining_grades.vue"
              ),
            meta: {
              title: "积极分子培训 - 成绩录入",
            },
          },
          {
            path: "/examinationAndClass/developmentObjectTraining",
            component: () =>
              import(
                "@/views/examinationAndClass/developmentObjectTraining.vue"
              ),
            meta: {
              title: "发展对象培训",
            },
          },
          {
            path: "/examinationAndClass/developmentObjectTraining/:id",
            component: () =>
              import(
                "@/views/examinationAndClass/developmentObjectTraining_detail.vue"
              ),
            meta: {
              title: "发展对象培训 - 详情",
            },
          },
          {
            path: "/examinationAndClass/developmentObjectTraining/:id/grades",
            component: () =>
              import(
                "@/views/examinationAndClass/developmentObjectTraining_grades.vue"
              ),
            meta: {
              title: "发展对象培训 - 成绩录入",
            },
          },
          {
            path: "/examinationAndClass/preparativeMembersTraining",
            component: () =>
              import(
                "@/views/examinationAndClass/preparativeMembersTraining.vue"
              ),
            meta: {
              title: "预备党员培训",
            },
          },
          {
            path: "/examinationAndClass/preparativeMembersTraining/:id",
            component: () =>
              import(
                "@/views/examinationAndClass/preparativeMembersTraining_detail.vue"
              ),
            meta: {
              title: "预备党员培训 - 详情",
            },
          },
          {
            path: "/examinationAndClass/preparativeMembersTraining/scores/:id",
            component: () =>
              import(
                "@/views/examinationAndClass/preparativeMembersTraining_student_score.vue"
              ),
            meta: {
              title: "预备党员培训 - 学生成绩详情",
            },
          },
          {
            path: "/examinationAndClass/preparativeMembersTraining/:id/grades",
            component: () =>
              import(
                "@/views/examinationAndClass/preparativeMembersTraining_grades.vue"
              ),
            meta: {
              title: "预备党员培训 - 实践与论文成绩录入",
            },
          },
          {
            path: "/examinationAndClass/preparativeMembersTraining/:id/classesGrades",
            component: () =>
              import(
                "@/views/examinationAndClass/preparativeMembersTraining_grades_classes.vue"
              ),
            meta: {
              title: "预备党员培训 - 课程成绩录入",
            },
          },
          {
            path: "/examinationAndClass/preparativeMembersTraining/:id/view",
            component: () =>
              import(
                "@/views/examinationAndClass/preparativeMembersTraining_view.vue"
              ),
            meta: {
              title: "预备党员培训 - 查看报名详情",
            },
          },
          {
            path: "/examinationAndClass/preparativeMembersTraining/:id/supplementcourse",
            component: () =>
              import(
                "@/views/examinationAndClass/preparativeMembersTraining_supplement.vue"
              ),
            meta: {
              title: "预备党员培训 - 补选",
            },
          },
          {
            path: "/examinationAndClass/preparativeMembersTraining/:id/supplement",
            component: () =>
              import(
                "@/views/examinationAndClass/preparativeMembersTraining_supplement.vue"
              ),
            meta: {
              title: "预备党员培训 - 补报名",
            },
          },
          {
            path: "/examinationAndClass/gradesManagement",
            component: () =>
              import("@/views/examinationAndClass/gradesManagement.vue"),
            meta: {
              title: "成绩管理",
            },
          },
          {
            path: "/examinationAndClass/grassrootsPartyOrganizationsLeaderTraining",
            component: () =>
              import("@/views/examinationAndClass/grassrootsPartyOrganizationsLeaderTraining.vue"), 
            meta: { 
              title: '基层党组织带头人培训',
             }
          },
          {
            path: "/examinationAndClass/grassrootsPartyOrganizationsLeaderTraining/:id",
            component: () =>
              import("@/views/examinationAndClass/grass/grass_detail.vue"), 
            meta: { 
              title: '基层党组织带头人培训 - 详情',
             }
          },
          {
            path: '/examinationAndClass/grassrootsPartyOrganizationsLeaderTraining/:id/practiceManagement',
            component: () => 
              import('@/views/examinationAndClass/grass/practiceManagement.vue'),
            meta: { 
              title: '实践管理',
            }
          },
          {
            path: '/examinationAndClass/grassrootsPartyOrganizationsLeaderTraining/:id/seminarManagement',
            component: () => 
              import('@/views/examinationAndClass/grass/seminarManagement.vue'),
            meta: { 
              title: '研讨会管理',
             }
          },
          {
            path: '/examinationAndClass/grassrootsPartyOrganizationsLeaderTraining/:id/seminar/:seminarId',
            name: 'grass-seminar-detail',
            component: () =>
              import('@/views/examinationAndClass/grass/seminar_detail.vue'),
            meta: {
              title: '研讨会详情',
            }
          },
        ],
      },
      {
        path: "/studentInfo",
        meta: {
          title: "学生信息",
          requireAuth: true,
        },
        redirect: "/studentInfo/initStatue",
        children: [
          {
            path: "/studentInfo/initInfo",
            component: () => import("@/views/studentInfo/init_stuinfo.vue"),
            meta: {
              title: "导入学生信息",
            },
          },
          {
            path: "/studentInfo/initStatue",
            component: () => import("@/views/studentInfo/initStatue.vue"),
            meta: {
              title: "状态初始化",
            },
          },
          {
            path: "/studentInfo/personalStatue",
            component: () => import("@/views/studentInfo/personalStatue.vue"),
            meta: {
              title: "个人状态更改",
            },
          },
          {
            path: "/studentInfo/fileCheck",
            component: () => import("@/views/studentInfo/file_check.vue"),
            meta: {
              title: "查看文件",
            },
          },
          {
            path: "/studentInfo/changeInfo",
            component: () =>
              import("@/views/studentInfo/change_studentInfo.vue"),
            meta: {
              title: "所属学院调整",
            },
          },
          {
            path: "/studentInfo/createClass",
            component: () => import("@/views/studentInfo/createClass.vue"),
            meta: {
              title: "班级管理",
            },
          },
        ],
      },
      {
        path: "/homepage",
        meta: {
          title: "首页管理",
          requireAuth: true,
        },
        redirect: "/homepage/swiper",
        children: [
          {
            path: "/homepage/swiper",
            component: () => import("@/views/homepage/swiper.vue"),
            meta: {
              title: "轮播图",
            },
          },
          {
            path: "/homepage/notice",
            component: () => import("@/views/homepage/notice.vue"),
            meta: {
              title: "近期通知",
            },
          },
          {
            path: "/homepage/recommend",
            component: () => import("@/views/homepage/recommend.vue"),
            meta: {
              title: "推荐阅读",
            },
          },
          {
            path: "/homepage/fileadd",
            component: () => import("@/views/homepage/fileadd.vue"),
            meta: {
              title: "推荐阅读",
            },
          },
        ],
      },
      {
        path: "/branch",
        meta: {
          title: "支部管理",
          requireAuth: true,
        },
        redirect: "/branch/branchList",
        children: [
          {
            path: "/branch/branchList",
            component: () => import("@/views/branch/branch.vue"),
            meta: {
              title: "支部列表",
            },
          },
          {
            path: "/branch/memberView",
            component: () => import("@/views/branch/memberView.vue"),
          },
          {
            path: "/branch/memberControl",
            component: () => import("@/views/branch/memberControl.vue"),
            meta: {
              title: "人员管理",
            },
          },
        ],
      },
      {
        path: "/lesson20",
        meta: {
          title: "网上党课学习",
          requireAuth: true,
        },
        redirect: "/lesson20/lesson20",
        children: [
          {
            path: "/lesson20/lesson20",
            component: () => import("@/views/lesson20/lesson20.vue"),
            meta: {
              title: "课程管理",
            },
          },
          {
            path: "/lesson20/article20",
            component: () => import("@/views/lesson20/article20.vue"),
            meta: {
              title: "文章管理",
            },
          },
          {
            path: "/lesson20/question20",
            component: () => import("@/views/lesson20/question20.vue"),
            meta: {
              title: "试题管理",
            },
          },
        ],
      },
      {
        path: "/authority",
        meta: {
          title: "权限管理",
          requireAuth: true,
        },
        redirect: "/authority/managerInfo",
        children: [
          {
            path: "/authority/managerInfo",
            component: () => import("@/views/authority/managerInfo.vue"),
            meta: {
              title: "管理员信息",
            },
          },
          {
            path: "/authority/managerInfo/detail",
            component: () => import("@/views/authority/detailInfo.vue"),
            meta: {
              title: "管理员详情",
            },
          },
        ],
      },
      {
        path: "/personalInfo",
        meta: {
          title: "个人中心",
        },
        redirect: "/personalInfo/info",
        children: [
          {
            path: "/personalInfo/info",
            component: () => import("@/views/personalInfo/personalInfo.vue"),
            meta: {
              title: "个人信息",
            },
          },
        ],
      },
    ],
  },
  {
    path: "/login",
    component: () => import("@/views/login/login.vue"),
    meta: {
      title: "登录",
      requireAuth: false,
    },
  },
];

const allCheckList = [
  "/notice",
  "/message",
  "/resource",
  "/lesson20",
  "/examinationAndClass",
  "/studentInfo",
  "/branch",
  "/homepage",
  // "权限管理",
];
const _allCheckList = [
  "notification",
  "message",
  "resource_library",
  "online_courses_learning",
  "exams_and_select_courses",
  "student_information",
  "party_branch",
  "home_page",
  // "authority_management",
];

const handleMenus = (coll: number) => {
  if (coll == 0) {
    //院管
    routes[0].children = routes[0].children.filter((child: any) => {
      if (child.path == "/authority") return 0;
      if (child.path == "/notice") return 0;
      if (child.path == "/resource") return 0;
      if (child.path == "/lesson20") return 0;
      if (child.path == "/homepage") return 0;
      if (child.path == "/personalInfo") return 1;
      else return 1;
    });
    for (let i = 0; i < routes[0].children.length; i++) {
      if (routes[0].children[i].path == "/examinationAndClass") {
        routes[0].children[i].children = routes[0].children[i].children.filter(
          (e: any) => {
            //console.log(e.meta.title);
            if (
              e.meta.title.includes("积极分子培训") ||
              e.meta.title.includes("发展对象培训")
            ) {
              return 1;
            } else return 0;
          }
        );
      }
      //console.log(routes[0].children[i].children);
    }
  } else {
    //校管
    let arr: any = getPermission();
    for (let i = 0; i < allCheckList.length; i++) {
      arr = arr.replace(_allCheckList[i], allCheckList[i]);
    }
    arr = arr.split(",");
    //console.log(arr);
    routes[0].children = routes[0].children.filter((e: any) => {
      if (e.path == "/authority") return false;
      if (e.path == "/personalInfo") return true;
      //console.log(e);
      let judge = false;
      arr.forEach((e2: any) => {
        if (e.path == e2) judge = true;
      });
      return judge;
    });
    //console.log(routes[0].children);
  }
};

if (getRole() == "COLLEGE_ADMIN") {
  handleMenus(0);
}
if (getRole() == "COLUMN_ADMIN") {
  handleMenus(1);
}

const router = createRouter({
  history: createWebHashHistory(),
  routes: routes,
  scrollBehavior: () => ({ top: 0 }),
});
router.beforeEach(async (to, from, next) => {
  let token = getToken();
  if (to.meta.requireAuth && !token) {
    next({
      path: "/login",
      query: {
        from: to.path,
      },
    });
  } else {
    window.document.title =
      to.meta.title == undefined
        ? "天津大学学生党建平台管理端"
        : `${to.meta.title} - 天津大学学生党建平台管理端`;
    next();
  }
});

export default router;
