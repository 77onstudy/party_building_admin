import http from "@/utils/request";

//获取考试总表
export function getExamList<T>() {
  return http.get<T>({
    url: `/api/probationary/train`,
  });
}
//删除考试
export function deleteExam<T>(term: any) {
  return http.post<T>({
    url: `/api/probationary/train/del/term/${term}
        `,
  });
}

// 获取培训详情
export function getTrainDetail<T>(term: any) {
  return http.get<T>({
    url: `/api/probationary/train/${term}`,
  });
}

// 获取预备党员培训状态
export function getTrainProbationary<T>(id: any) {
  return http.get<T>({
    url: `/api/probationary/train/probationary/${id}`,
  });
}

// /api/probationary/train/open/{term}/{isOpen}
// 按期数修改是否开放培训
export function postTrainIsOpen<T>(term: any, isOpen: any) {
  return http.post<T>({
    url: `/api/probationary/train/open/${term}/${isOpen}`,
  });
}

// 按期数修改能否选课
export function postTrainCanSelect<T>(term: any, canSelect: any) {
  return http.post<T>({
    url: `/api/probationary/train/select/${term}/${canSelect}`,
  });
}

// 添加培训
export function addTrain<T>(params: any) {
  return http.post<T>({
    url: `/api/probationary/train`,
    headers: {
      "Content-Type": "application/json; charset=utf-8", // 设置内容类型为 JSON
    },
    data: JSON.stringify({
      // 把参数对象转换为 JSON 字符串
      term: params.term,
      content: params.content,
      startTime: params.startTime,
      endTime: params.endTime,
    }),
  });
}

// 获取某一期所有课程
export function getTermClass<T>(term: any) {
  return http.get<T>({
    url: `/api/probationary/course/term/${term}`,
  });
}

// 获取某一期培训课程报名学生信息
export function getStudent<T>(term: any, cid: any) {
  return http.get<T>({
    url: `/api/probationary/sc/student/${term}/${cid}`,
  });
}

// 调课
export function alterClass<T>(params: any) {
  return http.post<T>({
    url: `/api/probationary/sc/adjust`,
    headers: {
      "Content-Type": "application/json; charset=utf-8", // 设置内容类型为 JSON
    },
    data: JSON.stringify({
      term: params.term,
      oldCid: params.oldCid,
      newCid: params.newCid,
      sno: params.sno,
    }),
  });
}

//补选
export function addClass<T>(sno: any, cid: any) {
  return http.post<T>({
    url: `/api/probationary/student/selectClass/${sno}/${cid}`,
  });
}

// 导出报名数据
export function getClassSign<T>(term: any) {
  return http.get<T>({
    url: `/api/exam/export/probationary/${term}`,
    responseType: "blob",
  });
}

// 添加课程
export function addOneClass<T>(params: any) {
  const limitAsNumber = isNaN(Number(params.limitMember))
    ? 0
    : Number(params.limitMember);
  return http.post<T>({
    url: `/api/probationary/course`,
    headers: {
      "Content-Type": "application/json; charset=utf-8", // 设置内容类型为 JSON
    },
    data: JSON.stringify({
      term: params.term,
      startTime: params.startTime,
      endTime: params.endTime,
      location: params.location,
      status: params.status,
      type: params.type,
      teacher: params.teacher,
      name: params.name,
      text: params.text,
      path: params.path,
      limitMember: limitAsNumber,
      online: params.online || 0,
    }),
  });
}

// 修改课程
export function alterOneClass<T>(params: any) {
  const limitAsNumber = isNaN(Number(params.limitMember))
    ? 0
    : Number(params.limitMember);
  return http.post<T>({
    url: `/api/probationary/course/update`,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
    },
    data: JSON.stringify({
      id: params.id,
      term: params.term,
      startTime: params.startTime,
      endTime: params.endTime,
      location: params.location,
      status: params.status,
      type: params.type,
      teacher: params.teacher,
      name: params.name,
      text: params.text,
      path: params.path,
      limitMember: limitAsNumber,
      online: params.online || 0,
    }),
  });
}

//录入必修课成绩
export function requiredCourseExcel<T>(
  term: any,
  courseId: any,
  FormData: any
) {
  return http.post<T>({
    url: `/api/probationary/excel/course/${term}/${courseId}`,
    data: FormData,
  });
}

// 录入结业成绩
export function completeCourseExcel<T>(term: any, FormData: any) {
  return http.post<T>({
    url: `/api/probationary/excel/completion/${term}`,
    data: FormData,
  });
}

// 录入骨干培训成绩
export function coreTrainExcel<T>(id: any, FormData: any) {
  return http.post<T>({
    url: `/api/coretrain/manager/seminar/score/upload/${id}`,
    data: FormData,
  }); 
}

// 管理员进行补报名
export function supplementSignUp<T>(sno: any, term: any) {
  return http.post<T>({
    url: `/api/probationary/student/signUp/${sno}/${term}`,
    params: {
      sno: sno,
      term: term,
    },
  });
}

// 根据Excel补报名+补选
export function supplementSignUpByExcel<T>(term: any, FormData: any) {
  return http.post<T>({
    url: `/api/probationary/excel/lateSignUp/${term}`,
    data: FormData,
  });
}

// 修改培训
export function alterTrain<T>(params: any) {
  return http.post<T>({
    url: `/api/probationary/train/update`,
    headers: {
      "Content-Type": "application/json; charset=utf-8", // 设置内容类型为 JSON
    },
    data: JSON.stringify({
      id: params.id,
      term: params.term,
      status: params.status,
      startTime: params.startTime,
      endTime: params.endTime,
      isOpen: params.isOpen,
      canSelect: params.canSelect,
      finished: params.finished,
      content: params.content,
    }),
  });
}

//获取某一期所有学生的培训情况
export function getAllStudentScore<T>(term: any, page: any) {
  return http.get<T>({
    url: `/api/probationary/student/term/${term}`,
    params: {
      term: term,
      page: page,
    },
  });
}

//获取某一期某个学生的培训情况
export function getSingleStudentScore<T>(term: any, page: any, sno: any) {
  return http.get<T>({
    url: `/api/probationary/student/term/${term}`,
    params: {
      term: term,
      page: page,
      sno: sno,
    },
  });
}

// 更改单个成绩
export function updateOneScore<T>(isCourse: any, params: any) {
  const requestParams: any = {
    studentId: params.studentId,
    term: params.term,
    score: params.score,
    courseId: params.courseId,
  };

  if (isCourse === 0) {
    requestParams.modifyId = params.modifyId;
  }

  return http.get<T>({
    url: `/api/probationary/student/modify/result/${isCourse}`,
    params: requestParams,
  });
}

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

// 录入理论测试成绩
export function theoreticalTestGradeByExcel<T>(term: any, FormData: any) {
  return http.post<T>({
    url: `/api/probationary/student/export/excel/isPassTest/${term}`,
    data: FormData,
  });
}

// 导出全部成绩
export function updateAllScoreInExcel<T>(term: any) {
  return http.get<T>({
    url: `/api/probationary/excel/export/result/${term}`,
  });
}

// 下载导出的预备党员培训成绩
export function downloadScore<T>(term: any) {
  return http.get<T>({
    url: `/api/probationary/excel/download/resultExcel/${term}`,
    responseType: "blob",
  });
}

//修改入党申请人成绩
export function updateStudentScoreRD<T>(examId:any,isApplicant:any,data:any) {
    return http.get<T>({
        url: `/api/exam/changeDetailScore/${examId}/${isApplicant}`,
        params: {
            sno: data.sno,
            write: data.write,
            paper: data.paper,
            practice: data.practice,
            test: data.test,
            isPass: data.isPass,
        },
    });
}

//修改入党积极分子成绩
export function updateStudentScoreJJ<T>(examId:any,isApplicant:any,data:any) {
    return http.get<T>({
        url: `/api/exam/changeDetailScore/${examId}/${isApplicant}`,
        params: {
            sno: data.sno,
            write: data.write,
            paper: data.paper,
            practice: data.practice,
            test: data.test,
            isPass: data.isPass,
        },
    });
}

//修改发展对象成绩
export function updateStudentScoreFZ<T>(examId:any,isApplicant:any,data:any) {
    return http.get<T>({
        url: `/api/exam/changeDetailScore/${examId}/${isApplicant}`,
        params: {
            sno: data.sno,
            write: data.write,
            paper: data.paper,
            practice: data.practice,
            test: data.test,
            isPass: data.isPass,
        },
    });
}

//添加基层党组织培训
export function addBaseParty<T>(data: any) {
    return http.post<T>({
      url: `/api/coretrain/manager/train/new`,
      data: data, 
    }) 
}

// 获取线上课程申请表列表
export function getOnlineApplicationList<T>(term: any) {
  return http.get<T>({
    url: `/api/probationary/student/online-application/list`,
    params: {
      term: term
    }
  });
}

// 在线预览申请表
export function previewOnlineApplication<T>(studentId: any, term: any) {
  return http.get<T>({
    url: `/api/probationary/student/online-application/preview`,
    params: {
      studentId: studentId,
      term: term
    },
    responseType: "blob"
  });
}

// 审核申请表
export function auditOnlineApplication<T>(params: any) {
  return http.get<T>({
    url: `/api/probationary/student/online-application/audit`,
    params: {
      studentId: params.studentId,
      term: params.term,
      auditStatus: params.auditStatus,
      rejectReason: params.rejectReason
    }
  });
}
