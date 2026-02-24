import http from "@/utils/request";

//根据学号获取userId
export function getProcess<T>(params: any) {
  return http.get<T>({
    url: `/api/process/detail/${params}`,
  });
}

//获取所有学院
export function getCollege<T>() {
  return http.get<T>({
    url: `/api/college/all`,
  });
}

//获取所有年级
export function getGrade<T>() {
  return http.get<T>({
    url: `/api/utils/year`,
  });
}

//获取班级---废弃
export function getClass<T>(params: any) {
  return http.get<T>({
    url: `/api/class/list`,
    params,
  });
}

//获取专业
export function getMajor<T>(params: any) {
  return http.get<T>({
    url: `/api/major/all`,
    params,
  });
}

//根据班级Id列表查询user,按班级为单位进行展示---废弃
export function getStudentsByClass<T>(params: any) {
  return http.post<T>({
    url: `/api/users/classList`,
    data: params,
  });
}

//根据专业Id列表查询user,按专业为单位进行展示
export function getStudentsByMajor<T>(params: any) {
  return http.get<T>({
    url: `/api/users/major`,
    params: {
      majorIdList: params.item,
      grade: params.tmp,
    },
  });
}

//批量更新用户状态
export function initStudentsStatue<T>(params: any) {
  return http.post<T>({
    url: `/api/process/updateBatch`,
    data: params,
  });
}

//通过上传excel批量修改用户状态
export function initByExcel<T>(params: any) {
  return http.post<T>({
    url: `/api/process/initializeByExcel`,
    data: params,
  });
}

// 管理员获取用户已提交的文档列表
export function getAllFile<T>(id: any) {
  return http.get<T>({
    url: `/api/file/htd/user/${id}`,
  });
}

// 管理员获取用户文档详情
export function getFileDetail<T>(id: any) {
  return http.get<T>({
    url: `/api/file/htd/${id}`,
  });
}

// 导入新用户界面功能
// 导入新用户
export function loadNewUser<T>(params: any) {
  return http.post<T>({
    url: `/api/newuser/loadexcel`,
    data: params,
  });
}

// 提交新用户
export function commitNewUser<T>(params: any) {
  return http.post<T>({
    url: `/api/newuser/commit`,
    data: params,
  });
}

// 导入功能是否开启
export function checkImportAvailability<T>() {
  return http.get<T>({
    url: `/api/newuser/availcheck`,
  });
}

// 校级控制导入功能是否开启
export function toggleImportAvailability<T>() {
  return http.get<T>({
    url: `/api/newuser/availchange`,
  });
}

// 校级修改导入时间
export function toggleImportTime<T>(params: any) {
  return http.post<T>({
    url: `/api/newuser/updperiod`,
    params: {
      start: params.start,
      end: params.end,
    },
  });
}

//导入
export function loadChangeMajorStu<T>(params: any) {
  return http.post<T>({
    url: `/api/user/majorchange/loadexcel`,
    data: params,
  });
}

// 提交信息
export function commitChangeMajorStu<T>(params: any) {
  return http.post<T>({
    url: `/api/user/majorchange/commit`,
    data: params,
  });
}
