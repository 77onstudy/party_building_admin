import http from "@/utils/request";

// 信息聚合：返回实践队id、是否为队长以及研讨会id、是否是研讨会负责人，字段对应的状态见下方返回响应一栏
export function getAllInfo<T>(trainId: any) {
  return http.get<T>({
    url: `/api/coretrain/user/train/identity/${trainId}`,
  });
}

// 申请详情：获取自己的申请记录 获取申请记录(实践队 或 研讨会负责人)
export function getApplicationRecord<T>(trainId: any) {
  return http.get<T>({
    url: `/api/coretrain/user/apply/my/${trainId}`,
  });
}

// 本人研讨会：获取本学院研讨会信息:调用前先检查信息聚合中的研讨会id是否为null
export function getMySeminar<T>(trainId: any) {
  return http.get<T>({
    url: `/api/coretrain/user/seminar/my/${trainId}`,
  });
}

// 申请负责人前：查看当前研讨会的申请状态
// 返回数字。返回0表示暂无负责人也无人申请，可以申请,返回1代表已有负责人，不再开放申请,返回2代表无负责人但已有人申请 提示用户是否继续申请
export function getApplicationStatus<T>(seminarId: any) {
  return http.get<T>({
    url: `/api/coretrain/user/seminar/whether/${seminarId}`,
  });
}

// 申请负责人：申请成为研讨会负责人
export function applySeminarLeader<T>(seminarId: any, contactInfo: any) {
  return http.post<T>({
    url: `/api/coretrain/user/seminar/apply`,
    data: {
      applyFor: seminarId,
      contactInfo: contactInfo, // 联系方式
    },
  });
}

// 负责人：修改研讨会信息
export function alterSeminarInfo<T>(
  seminarId: any,
  theme: any,
  meetingTime: any,
  location: any
) {
  return http.post<T>({
    url: "/api/coretrain/user/seminar/modify",
    data: {
      id: seminarId,
      theme: theme,
      meetingTime: meetingTime,
      location: location,
    },
  });
}

// 负责人：上传研讨会附件
// 上传研讨会文件，成功后返回true；可以用“负责人：获取研讨会附件uri”来获取访问文件的uri,路径参数用于指定上传的类型 0是会议纪要 1是研讨会照片(3~9张)(需要一次性上传),注意：之后上传的同类型的文件，会覆盖之前的文件,提示用户上传的研讨会纪要需要为pdf文件，照片格式支持jpg、jpeg、png(这几个格式都可以在线预览)
export function uploadSeminarFile<T>(
  seminarId: any,
  uploadType: any,
  files: File[]
) {
  const formData = new FormData();
  formData.append("seminarId", seminarId); // 添加 seminarId
  files.forEach((file) => {
    formData.append("files", file); // 添加文件
  });

  return http.post<T>({
    url: `/api/coretrain/user/seminar/upload/${uploadType}`,
    data: formData,
  });
}

// 负责人：获取研讨会附件uri
export function getSeminarAttachment<T>(seminarId: any) {
  return http.get<T>({
    url: `/api/coretrain/user/seminar/files/${seminarId}`,
  });
}

// 负责人：获取研讨会参会人员信息
export function getSeminarPeo<T>(seminarId: any) {
  return http.get<T>({
    url: `/api/coretrain/user/seminar/member/${seminarId}`,
  });
}

// 负责人：上传研讨会参会人员Excel 上传参会人员成功后会导致参会人员研讨会成绩被设置为通过,如果有不合法的数据，会返回字符串信息，用\n作为换行符,如果对总体通过有影响，暂时是不可逆的
export function uploadSeminarExcel<T>(seminarId: any, file: any) {
  return http.post<T>({
    url: `/api/coretrain/user/seminar/upload/member/${seminarId}`,
    data: file,
  });
}
