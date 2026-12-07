import Reader from '../models/Reader.js'
import Writer from '../models/Writer.js'
import { READER_ISACTIVE } from '../constants/Reader.constant.js'
import { WRITER_ISACTIVE } from '../constants/Writer.constant.js'

const clearExpiredLocks = (Model, activeStatus, now) => Model.updateMany(
    {
        isActive: { $ne: activeStatus },
        banUntil: { $type: 'date', $lte: now }
    },
    {
        $set: { isActive: activeStatus, banReason: null, banUntil: null }
    }
)

export const reactivateExpiredAccountLocks = async () => {
    const now = new Date()
    const [readers, writers] = await Promise.all([
        clearExpiredLocks(Reader, READER_ISACTIVE.ACTIVE, now),
        clearExpiredLocks(Writer, WRITER_ISACTIVE.ACTIVE, now),
    ])
    return readers.modifiedCount + writers.modifiedCount
}

export const reactivateExpiredAccountLock = async (account, activeStatus) => {
    if (!account || account.isActive === activeStatus || !account.banUntil || new Date(account.banUntil) > new Date()) {
        return account
    }

    const Model = account.constructor
    await Model.updateOne(
        { _id: account._id, isActive: account.isActive, banUntil: account.banUntil },
        { $set: { isActive: activeStatus, banReason: null, banUntil: null } }
    )
    const current = await Model.findById(account._id).select('isActive banReason banUntil').lean()
    if (current) {
        account.isActive = current.isActive
        account.banReason = current.banReason
        account.banUntil = current.banUntil
    }
    return account
}

export const getAccountLockMessage = (account) => {
    const reason = account?.banReason?.trim() || 'Vi phạm quy định nền tảng'
    return `Tài khoản bị khóa vì: ${reason}`
}

export const getLockUntil = (duration) => {
    const daysByDuration = { '3d': 3, '7d': 7 }
    const days = daysByDuration[duration]
    if (!days) return null
    return new Date(Date.now() + days * 24 * 60 * 60 * 1000)
}
