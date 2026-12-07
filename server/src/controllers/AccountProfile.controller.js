import * as AccountProfileService from "../services/AccountProfile.service.js";

const send = async (res, resultPromise) => {
    const result = await resultPromise;
    return result.error
        ? res.status(result.statusCode || 400).json({ message: result.error })
        : res.status(200).json(result);
};

export const updateReaderProfile = (req, res) => send(res, AccountProfileService.updateAccountProfileService("reader", req.reader._id, req.body || {}));
export const updateWriterProfile = (req, res) => send(res, AccountProfileService.updateAccountProfileService("writer", req.writer._id, req.body || {}));
export const updateAdminProfile = (req, res) => send(res, AccountProfileService.updateAccountProfileService("admin", req.admin._id, req.body || {}));

export const uploadReaderAvatar = (req, res) => send(res, AccountProfileService.updateAccountAvatarService("reader", req.reader._id, req.file));
export const uploadWriterAvatar = (req, res) => send(res, AccountProfileService.updateAccountAvatarService("writer", req.writer._id, req.file));
export const uploadAdminAvatar = (req, res) => send(res, AccountProfileService.updateAccountAvatarService("admin", req.admin._id, req.file));

export const changeReaderPassword = (req, res) => send(res, AccountProfileService.changeAccountPasswordService("reader", req.reader._id, req.body || {}));
export const changeWriterPassword = (req, res) => send(res, AccountProfileService.changeAccountPasswordService("writer", req.writer._id, req.body || {}));
export const changeAdminPassword = (req, res) => send(res, AccountProfileService.changeAccountPasswordService("admin", req.admin._id, req.body || {}));
