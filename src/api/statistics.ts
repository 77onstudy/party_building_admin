import http from "@/utils/request";

export function getCollegeList<T>() {
  return http.get<T>({
    url: "/api/college/all",
  });
}

//根据学院和年份获取培训结果
export function getTrainResult<T>(collegeIds: any, year: any) {
  return http.get<T>({
    url: `/api/manager/train/result/year/${year}`,
    params: {
      collegeIds: collegeIds,
    },
  });
}

export function getStatisticsPre<T>() {
  return http.get<T>({
    url: "/api/manager/status/newCount/pre",
  });
}

export function getStatistics2<T>(params: any) {
  return http.get<T>({
    url: "/api/manager/status/newCount",
    params: {
      collegeIds: params.collegeIds,
      partyBranchIds: params.partyBranchIds,
    },
  });
}

export function updateStatistics<T>() {
  return http.get<T>({
    url: "/api/manager/status/newCount/update",
  });
}

// 管理员导出4则excel
export function getAllExcel<T>(exportList?: any) {
  if (exportList) {
    return http.get<T>({
      url: "/api/manager/export/examResult",
      responseType: "blob",
      params: {
        exportList: exportList,
      },
    });
  } else {
    return http.get<T>({
      url: "/api/manager/export/examResult",
      responseType: "blob",
    });
  }
}

// 管理员按年份(和学院) 查看一年中各阶段考试的情况
export function getTrainResultExcel<T>(collegeIds: any, year: any) {
  //   const token = getToken() || "";
  //   return axios.get(`/api/manager/train/result/export/year/${year}`, {
  //     params: {
  //       collegeIds: collegeIds,
  //     },
  //     responseType: "blob",
  //     headers: {
  //       token: token,
  //     },
  //   });
  return http.get<T>({
    url: `/api/manager/train/result/export/year/${year}`,
    responseType: "blob",
    params: {
      collegeIds: collegeIds,
    },
  });
}

export function getPeopleNum<T>() {
  //   const token = getToken() || "";
  //   return axios.get(`/api/manager/status/newCount/export`, {
  //     params: {
  //       collegeIds: collegeIds,
  //     },
  //     responseType: "blob",
  //     headers: {
  //       token: token,
  //     },
  //   });
  return http.get<T>({
    url: `/api/manager/status/newCount/export`,
    responseType: "blob",
  });
}
