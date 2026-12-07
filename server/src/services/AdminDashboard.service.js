import { deflateRawSync } from "node:zlib";
import Reader from "../models/Reader.js";
import Writer from "../models/Writer.js";
import TopupOrder from "../models/TopupOrder.js";
import ChapterPurchase from "../models/ChapterPurchase.js";
import Story from "../models/Story.js";
import { STORY_STATUS } from "../constants/Story.constants.js";
import { TOPUP_ORDER_STATUS } from "../constants/Topup.constant.js";

const monthKey = (date) => `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;

export const getAdminDashboardStatsService = async () => {
    const now = new Date();
    const firstMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1));
    const [userRows, topupTotal, paidXu, pendingStories, monthlyRows] = await Promise.all([
        Reader.aggregate([
            { $project: { email: { $toLower: "$email" } } },
            { $unionWith: { coll: Writer.collection.name, pipeline: [{ $project: { email: { $toLower: "$email" } } }] } },
            { $group: { _id: "$email" } },
            { $count: "total" }
        ]),
        TopupOrder.aggregate([
            { $match: { status: TOPUP_ORDER_STATUS.PAID } },
            { $group: { _id: null, total: { $sum: "$amountVnd" } } }
        ]),
        ChapterPurchase.aggregate([
            { $group: { _id: null, total: { $sum: "$price" } } }
        ]),
        Story.countDocuments({ status: STORY_STATUS.PENDING }),
        TopupOrder.aggregate([
            { $match: { status: TOPUP_ORDER_STATUS.PAID } },
            { $addFields: { effectivePaidAt: { $ifNull: ["$paidAt", "$createdAt"] } } },
            { $match: { effectivePaidAt: { $gte: firstMonth, $lt: new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)) } } },
            {
                $group: {
                    _id: { $dateToString: { format: "%Y-%m", date: "$effectivePaidAt", timezone: "UTC" } },
                    totalVnd: { $sum: "$amountVnd" }
                }
            },
            { $sort: { _id: 1 } }
        ])
    ]);

    const monthlyMap = new Map(monthlyRows.map(row => [row._id, row.totalVnd]));
    const monthlyRevenue = Array.from({ length: 12 }, (_, index) => {
        const date = new Date(Date.UTC(firstMonth.getUTCFullYear(), firstMonth.getUTCMonth() + index, 1));
        const key = monthKey(date);
        return { month: key, label: `T${date.getUTCMonth() + 1}/${date.getUTCFullYear()}`, revenueVnd: monthlyMap.get(key) || 0 };
    });

    return {
        generatedAt: now.toISOString(),
        kpis: {
            newUsers: userRows[0]?.total || 0,
            totalTopupVnd: topupTotal[0]?.total || 0,
            totalPaidXu: paidXu[0]?.total || 0,
            pendingStories
        },
        monthlyRevenue
    };
};

const xmlEscape = (value) => String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;"
}[character]));

const cellXml = (ref, value) => {
    if (typeof value === "number" && Number.isFinite(value)) return `<c r="${ref}"><v>${value}</v></c>`;
    return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xmlEscape(value)}</t></is></c>`;
};

const columnName = (number) => {
    let name = "";
    while (number > 0) {
        const remainder = (number - 1) % 26;
        name = String.fromCharCode(65 + remainder) + name;
        number = Math.floor((number - 1) / 26);
    }
    return name;
};

const worksheetXml = (rows) => {
    const body = rows.map((row, rowIndex) => {
        const rowNumber = rowIndex + 1;
        const cells = row.map((value, columnIndex) => cellXml(`${columnName(columnIndex + 1)}${rowNumber}`, value)).join("");
        return `<row r="${rowNumber}">${cells}</row>`;
    }).join("");
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${body}</sheetData></worksheet>`;
};

const crc32 = (buffer) => {
    let crc = 0xffffffff;
    for (const byte of buffer) {
        crc ^= byte;
        for (let bit = 0; bit < 8; bit += 1) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
    return (crc ^ 0xffffffff) >>> 0;
};

const createZip = (files) => {
    const localParts = [];
    const centralParts = [];
    let offset = 0;
    for (const [name, content] of files) {
        const nameBuffer = Buffer.from(name, "utf8");
        const source = Buffer.from(content, "utf8");
        const compressed = deflateRawSync(source);
        const checksum = crc32(source);
        const local = Buffer.alloc(30);
        local.writeUInt32LE(0x04034b50, 0);
        local.writeUInt16LE(20, 4);
        local.writeUInt16LE(0x0800, 6);
        local.writeUInt16LE(8, 8);
        local.writeUInt16LE(0, 10);
        local.writeUInt16LE(0x0021, 12);
        local.writeUInt32LE(checksum, 14);
        local.writeUInt32LE(compressed.length, 18);
        local.writeUInt32LE(source.length, 22);
        local.writeUInt16LE(nameBuffer.length, 26);
        localParts.push(local, nameBuffer, compressed);

        const central = Buffer.alloc(46);
        central.writeUInt32LE(0x02014b50, 0);
        central.writeUInt16LE(20, 4);
        central.writeUInt16LE(20, 6);
        central.writeUInt16LE(0x0800, 8);
        central.writeUInt16LE(8, 10);
        central.writeUInt16LE(0, 12);
        central.writeUInt16LE(0x0021, 14);
        central.writeUInt32LE(checksum, 16);
        central.writeUInt32LE(compressed.length, 20);
        central.writeUInt32LE(source.length, 24);
        central.writeUInt16LE(nameBuffer.length, 28);
        central.writeUInt32LE(offset, 42);
        centralParts.push(central, nameBuffer);
        offset += local.length + nameBuffer.length + compressed.length;
    }

    const centralDirectory = Buffer.concat(centralParts);
    const end = Buffer.alloc(22);
    end.writeUInt32LE(0x06054b50, 0);
    end.writeUInt16LE(files.length, 8);
    end.writeUInt16LE(files.length, 10);
    end.writeUInt32LE(centralDirectory.length, 12);
    end.writeUInt32LE(offset, 16);
    return Buffer.concat([...localParts, centralDirectory, end]);
};

export const createAdminDashboardWorkbook = (report) => {
    const { kpis, monthlyRevenue } = report;
    const summaryRows = [
        ["Chỉ số", "Giá trị"],
        ["Tổng người dùng mới", kpis.newUsers],
        ["Tổng doanh thu nạp tiền (VNĐ)", kpis.totalTopupVnd],
        ["Tổng Xu đã thanh toán", kpis.totalPaidXu],
        ["Tổng truyện chờ duyệt", kpis.pendingStories]
    ];
    const revenueRows = [
        ["Tháng", "Doanh thu nạp tiền thực tế (VNĐ)"],
        ...monthlyRevenue.map(item => [item.label, item.revenueVnd])
    ];
    const files = [
        ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>`],
        ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
        ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Tong quan" sheetId="1" r:id="rId1"/><sheet name="Doanh thu thang" sheetId="2" r:id="rId2"/></sheets></workbook>`],
        ["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/></Relationships>`],
        ["xl/worksheets/sheet1.xml", worksheetXml(summaryRows)],
        ["xl/worksheets/sheet2.xml", worksheetXml(revenueRows)]
    ];
    return createZip(files);
};
