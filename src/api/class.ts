import http from "@/utils/request";

//返回管理员权限内学院范围
export function getCollege_authed<T>() {
  return http.get<T>({
    url: "/api/college/authed",
  });
}

//查询该名称已有班级
export function searchClassName<T>(name: string) {
  return http.get<T>({
    url: "/api/class/likes",
    params: {
      name,
    },
  });
}

//管理员创建班级
export function createClass<T>(
  classname: string,
  collegeid: number,
  grade: number
) {
  return http.post<T>({
    url: "/api/class/create",
    data: {
      classname: classname,
      collegeid: collegeid,
      grade: grade,
    },
  });
}

//获取班级列表
export function getClassList<T>(collegeId: number, grade: number) {
  return http.get<T>({
    url: "/api/class/list",
    params: {
      collegeId: collegeId,
      grade: grade,
    },
  });
}
