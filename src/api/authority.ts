import http from "@/utils/request";

export function getCollegeList<T>() {
  return http.get<T>({
    url: "/api/college/all",
  });
}

export function getManagerList<T>(page: number, size: number) {
  return http.get<T>({
    url: "/api/manager/list",
    params: {
      pageNum: page,
      pageSize: size,
    },
  });
}

export function revokeAuthority<T>(managerSno: string) {
  return http.post<T>({
    url: "/api/manager/revoke",
    params: {
      targetNum: managerSno,
    },
  });
}

export function searchManager<T>(Sno: string) {
  return http.get<T>({
    url: "/api/search/list",
    params: {
      sno: Sno,
    },
  });
}

export function searchBranch<T>(inputText: string) {
  return http.get<T>({
    url: "/api/partyBranch/search/list",
    params: {
      searchName: inputText,
    },
  });
}

export function authorize<T>(params: any) {
  return http.post<T>({
    url: "/api/manager/authorize",
    data: {
      targetNum: params.targetNum,
      managerName: params.managerName,
      roleType: params.roleType,
      targetAcademy: params.targetAcademy,
      branchId: params.branchId,
      managerColumn: params.managerColumn,
    },
  });
}

// 获取管理员个人信息
export function getPersonalInfo<T>() {
  return http.get<T>({
    url: "/api/manager",
  });
}