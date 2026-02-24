import http from "@/utils/request";

// 查看管理员收到的站内信
export function adminGetMessage<T>(data: any) {
    return http.get<T>({
        url: "/api/message/admin",
        params: {
            sortBy: data.sortBy,
            desc: data.desc,
            status: data.status,
            replied: data.replied,
            page: data.page,
        },
    });
}

// 查看管理员已发送的站内信
export function adminSentMessage<T>(page: any) {
    return http.get<T>({
        url: "/api/message/admin/sent",
        params:{
            page:page,
            desc: 1
        }
    });
}

// 管理员发送站内信（非回复）
export function adminPostMessage<T>(data: any) {
    return http.post<T>({
        url: "/api/message/admin",
        params: {
            studentNumber: data.num,
        },
        data: {
            title: data.title,
            content: data.content,
            attachmentPath: data.attachmentPath,
            picturePath: data.picturePath,
        },
    });
}

// 管理员发送站内信（回复）
export function adminReplyMessage<T>(data: any) {
    return http.post<T>({
        url: "/api/message/admin/reply",
        params: {
            replyMessageInfoId: data.replyMessageInfoId, //发送对象
        },
        data: {
            title: data.title,
            content: data.content,
            attachmentPath: data.attachmentPath,
            picturePath: data.picturePath,
        },
    });
}
// 重新回复
export function adminReplyMessage1<T>(data: any) {
    return http.post<T>({
        url: "/api/message/change",
        params: {
            messageId: data.replyMessageInfoId, //发送对象
        },
        data: {
            title: data.title,
            content: data.content,
            attachmentPath: data.attachmentPath,
            picturePath: data.picturePath,
        },
    });
}

// 删除普通用户站内信
export function adminDeleteMessage<T>(array: any) {
    return http.post<T>({
        url: "/api/message/stu/delete",
        data: array,
    });
}

// 查看管理员回复的站内信
export function adminReplyMessageInfo<T>(replyMessageId: any) {
    return http.get<T>({
        url: "/api/message/admin/reply",
        params: {
            replyMessageId: replyMessageId, //发送对象
        },
    });
}

//管理员发送站内信（批量发送）
export function adminSendMessage<T>(data: any) {
    return http.post<T>({
        url: "/api/message/admin/batch",
        data: {
            title: data.title,
            content: data.content,
            attachmentPath: data.attachmentPath,
            picturePath: data.picturePath,
        },
        params: {
            receiver: data.opt, //发送对象
        },
    });
}

//管理员确认导入Excel
export function adminImportExcel<T>(file: any) {
    return http.post<T>({
        url: "/api/message/importExcel",
        data: file
    });
}


// 管理员确认发送Excel导入的站内信
export function adminCommitExcel<T>(data: any) {
    return http.post<T>({
        url: `/api/message/admin/excel/${data.importId}/commit`,
        data: {
            title: data.title,
            content: data.content,
            attachmentPath: data.attachmentPath,
            picturePath: data.picturePath,
        }
    });
}