import http from "@/utils/request";

//获取考试总表
export function getExamList<T>() {
  return http.get<T>({
    url: `/api/exam/all`,
  });
}

//删除考试
export function deleteExam<T>(id: any) {
  return http.get<T>({
    url: `/api/exam/${id}/delete`,
  });
}

//删除预备党员考试
export function deletepProbationaryExam<T>(id: any) {
  return http.post<T>({
    url: `/api/probationary/train/del/id/${id}`,
  });
}

//添加考试
export function addExam<T>(data: any) {
  return http.post<T>({
    url: `/api/exam/new`,
    data: data,
  });
}

//修改考试
export function alterExam<T>(data: any, examId: any) {
  return http.post<T>({
    url: `/api/exam/${examId}/update`,
    data: data,
  });
}

//获取考试详情
export function getExam<T>(id: any) {
  return http.get<T>({
    url: `/api/exam/${id}/detail`,
  });
}

//获取预备党员培训状态
export function getExamProbationary<T>(id: any) {
  return http.get<T>({
    url: `/api/exam/probationary/${id}`,
  });
}

//修改预备党员培训状态
export function postExamProbationary<T>(id: any, data: any) {
  return http.post<T>({
    url: `/api/exam/probationary/${id}`,
    data: data,
  });
}

//获取考试成绩
export function getExamResults<T>(
  examId: any = -1,
  collegeId: any = -1,
  page: number
) {
  const params = {
    page,
  };
  return http.get<T>({
    url: `/api/exam/${examId}/results/${collegeId}`,
    params,
  });
}

//导出数据
export function getExcel<T>(examId: any) {
  return http.get<T>({
    url: `/api/exam/export/analyse/${examId}`,
    responseType: "blob",
  });
}

//获取各学院状态
export function getCollegeStatue<T>(examId: any) {
  return http.get<T>({
    url: `/api/exam/activist/list/${examId}`,
  });
}

//导出数据
export function getExcelSign<T>(examId: any) {
  return http.get<T>({
    url: `/api/exam/export/attendee/${examId}`,
    responseType: "blob",
  });
}

//提交Excel结果
export function submitExcel<T>(examId: any, importId: any) {
  return http.get<T>({
    url: `/api/exam/excel/${importId}/commit/${examId}`,
  });
}

//上传Excel - activist
export function uploadExcelActivist<T>(FormData: any) {
  return http.post<T>({
    url: "/api/exam/excel/activist",
    data: FormData,
  });
}

//上传Excel - applicant
export function uploadExcelApplicant<T>(FormData: any) {
  return http.post<T>({
    url: "/api/exam/excel/applicant",
    data: FormData,
  });
}

//更新信息 - 所有类型
export function updateExcel<T>(FormData: any) {
  return http.post<T>({
    url: "/api/exam/excel/update",
    data: FormData,
  });
}

//上传Excel - probationary
export function uploadExcelProbationary<T>(FormData: any) {
  return http.post<T>({
    url: "/api/exam/excel/probationary",
    data: FormData,
  });
}

// 院级管理员修改培训状态
export function updateStatus<T>(examId: any, newStatus: any) {
  return http.post<T>({
    url: `/api/exam/activist/${examId}/update`,
    params: { status: newStatus },
  });
}

// 院级管理员查看培训状态
export function getStatus<T>(examId: any, collegeId: any) {
  return http.get<T>({
    url: `/api/exam/activist/${examId}/${collegeId}`,
  });
}
//查看通过情况
export function getPass<T>(examId: any, probationary: any, collegeIds: string) {
  return http.get<T>({
    url: `/api/manager/examResult/${probationary}`,
    params: {
      examId: examId,
      collegeIds: collegeIds,
      probationary: probationary,
    },
  });
}
//获取基层培训考试数据
export function getBaseExam<T>() {
  return http.get<T>({
    url: `/api/coretrain/manager/train/list`,
  });
}

//添加基层培训
export function addBaseExam<T>(data: any) {
  return http.post<T>({
    url: `/api/coretrain/manager/train/new`,
    data: data,
  });
}
//更改发布成绩状态
export function publishGrade<T>(examId: any) {
  return http.get<T>({
    url: `/api/exam/publish`,
    params: { examId: examId },
  });
}
//查看发布成绩状态
export function checkPublishGrade<T>(examId: any) {
  return http.get<T>({
    url: `/api/exam/publish/status`,
    params: { examId: examId },
  });
}
//导出“导出excel成绩
export function getCoretrainSign<T>(trainId: any) {
  return http.get<T>({
    url: `/api/coretrain/manager/export/signup/${trainId}`,
    responseType: 'blob',
    
  });
};

// 实践管理
export const getPractices = <T>(trainId:any, page: any) => {
  return http.get<T>({ 
    url: "/api/coretrain/manager/team/list" ,
    params: {
      trainId: trainId,
      page: page,
    },
  });
};


//通过：管理员根据id批量通过实践队实践
export function approvePractice<T>(list: string) {
  return http.post<T>({
    url: `/api/coretrain/manager/team/approve`,
    params: { list },
  });
}

//研讨会管理
// 获取研讨会列表
export const getSeminars = <T>(trainId: any) => {
  return http.get<T>({ 
    url: `/api/coretrain/manager/seminar/list/${trainId}`
  });
};

// 获取申请成为研讨会负责人的列表
export const getSeminarApplyList = <T>(trainId: any) => {
  return http.get<T>({
    url: `/api/coretrain/manager/seminar/apply/list/${trainId}`,
  });
};

// 通过成为研讨会负责人的申请
export const approveSeminarApply = <T>(applyId: any) => {
  return http.get<T>({
    url: `/api/coretrain/manager/seminar/apply/approve/${applyId}`,
  });
};

// 查看研讨会参会人员
export const getSeminarMembers = <T>(seminarId: any) => {
  return http.get<T>({
    url: `/api/coretrain/manager/seminar/member/${seminarId}`,
  });
};

// 获取研讨会详情（管理端）
export const getSeminarDetail = <T>(trainId: any, seminarId: any) => {
  return http.get<T>({
    url: `/api/coretrain/manager/seminar/detail/${trainId}/${seminarId}`,
  });
};

export const uploadExcelSeminar = <T>(data: FormData) => {
  return http.post<T>({
    url: "/api/seminar/import",
    data,
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const approveApplicant = <T>(applicantId: number) => {
  return http.post<T>({
    url: `/api/seminar/applicant/${applicantId}/approve`,
  });
};

// 骨干培训成绩

// 查看：管理员分页查看该期培训学生成绩
export function getCoretrain<T>(trainId: any, page: any) {
  return http.get<T>({
    url: `/api/coretrain/manager/train/scores/list/${trainId}`,
    params: { page: page },
  });
}

// 导入：通过excel导入课程成绩 返回字符串，用\n作为换行符，错误数据将不会被导入 重复导入将覆盖前面的数据!!注意：留空将导致该项成绩置空，而不是保留之前的成绩
// 查看：管理员分页查看该期培训学生成绩
export function postCoretrainGrade<T>(trainId: any, file: any) {
  return http.get<T>({
    url: `/api/coretrain/manager/seminar/score/upload/${trainId}`,
    data: file,
  });
}

// 修改：根据培训id和用户id修改单个培训成绩
export function alterCoretrainGrade<T>(
  trainId: any,
  userId: any,
  score1: any,
  score2: any,
  score3: any,
  score4: any,
  score5: any,
  practice: any,
  seminar: any
) {
  return http.post<T>({
    url: `/api/coretrain/manager/train/scores/modify`,
    data: {
      trainId: trainId,
      userId: userId,
      score1: score1,
      score2: score2,
      score3: score3,
      score4: score4,
      score5: score5,
      practice: practice, // 实践 1通过0未通过
      seminar: seminar, // 研讨会 1通过0不通过
    },
  });
}

// 修改：修改骨干培训信息
export function alterCoretrainInfo<T>(
  trainId: any,
  name: any,
  term: any,
  description: any,
  notification: any,
  startTime: any,
  endTime: any
) {
  return http.post<T>({
    url: `/api/coretrain/manager/train/modify/${trainId}`,
    data: {
      name: name,
      term: term,
      description: description,
      notification: notification,
      startTime: startTime,
      endTime: endTime,
    },
  });
}

// 详情：根据id获取培训详细信息
export function getCoretrainDetail<T>(trainId: any) {
  return http.get<T>({
    url: `/api/coretrain/manager/train/${trainId}`,
  });
}

// 删除：根据id删除某期培训
export function deleteCoretrain<T>(trainId: any) {
  return http.get<T>({
    url: `/api/coretrain/manager/train/delete/${trainId}`,
  });
}

//结束：根据id结束某期培训
export function endCoretrain<T>(trainId: any) {
  return http.get<T>({
    url: `/api/coretrain/manager/train/finish/${trainId}`,
  });
}

//获取获取培训的实践队类型
export function getPracticeType<T>(trainId: any) {
  return http.get<T>({
    url: `/api/coretrain/manager/practice/type/${trainId}`,
  }); 
}

//修改培训的实践队类型
export function updatePracticeType<T>(typeId: any, data: any) {
  return http.post<T>({
    url: `/api/coretrain/manager/practice/type/modify/${typeId}`,
    data: data,
  });
}

//删除培训的实践队类型
export function deletePracticeType<T>(typeId: any) {
  return http.get<T>({
    url: `/api/coretrain/manager/practice/type/delete/${typeId}`,
  });
}

//新增培训的实践队类型
export function createPracticeType<T>(data: any) {
  return http.post<T>({
    url: `/api/coretrain/manager/practice/type/new`,
    data: data,
  });
}

export function getLateSign<T>(trainId:any ,sno:any){
  return http.get<T>({
    url:`/api/coretrain/manager/check/lateSignup`,
    params: {
      trainId: trainId,
      sno: sno,
    },
  })
}


export function postLateSign<T>(trainId:any ,userId:any){
  return http.get<T>({
    url:`/api/coretrain/manager/lateSignup`,
    params: {
      trainId: trainId,
      userId: userId,
    },
  })
}
