import * as ReaderService from "../services/Reader.service.js";

export const getProfile = async (req, res) => {
    try {
        const readerId = req.params.readerId || req.reader?._id;

        const result = await ReaderService.getProfileService(readerId);

        if (result.error) {
            return res.status(404).json({
                message: result.error
            });
        }

        return res.status(200).json({
            message: "Lấy thông tin độc giả thành công",
            ...result
        });
    }
    catch (error) {
        console.log("Error in getProfile controller:", error);
        return res.status(500).json({ message: "Lỗi hệ thống" });
    }
}

const sendServiceResult = (res, result, successStatus = 200) => {
    if (result.error) return res.status(result.statusCode || 400).json({ message: result.error });
    return res.status(successStatus).json(result);
};

export const getLibrary = async (req, res) => sendServiceResult(res, await ReaderService.getReaderLibraryService(req.reader._id));
export const saveLibraryStory = async (req, res) => sendServiceResult(
    res,
    await ReaderService.saveReaderStoryService(req.reader._id, req.params.storyId),
    201
);
export const removeLibraryStory = async (req, res) => sendServiceResult(
    res,
    await ReaderService.removeReaderStoryService(req.reader._id, req.params.storyId)
);
