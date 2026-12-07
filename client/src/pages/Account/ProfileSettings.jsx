import { useEffect, useState } from 'react'
import { FiCamera, FiLock, FiSave, FiUser } from 'react-icons/fi'
import {
  changeReaderPassword,
  getReaderProfile,
  updateCurrentReader,
  updateReaderProfile,
  uploadReaderAvatar,
} from '../../services/reader.service'
import {
  changeWriterPassword,
  getWriterProfile,
  updateCurrentWriter,
  updateWriterProfile,
  uploadWriterAvatar,
} from '../../services/writer.service'
import {
  changeAdminPassword,
  getAdminProfile,
  updateCurrentAdmin,
  updateAdminProfile,
  uploadAdminAvatar,
} from '../../services/admin.service'

const PROFILE_APIS = {
  reader: { load: getReaderProfile, save: updateReaderProfile, upload: uploadReaderAvatar, updateLocal: updateCurrentReader, nameKey: 'fullName', label: 'Độc giả' },
  writer: { load: getWriterProfile, save: updateWriterProfile, upload: uploadWriterAvatar, updateLocal: updateCurrentWriter, nameKey: 'penName', label: 'Tác giả' },
  admin: { load: getAdminProfile, save: updateAdminProfile, upload: uploadAdminAvatar, updateLocal: updateCurrentAdmin, nameKey: 'username', label: 'Quản trị viên' },
}

const MAX_AVATAR_SIZE = 2 * 1024 * 1024

const ProfileSettings = ({ accountType }) => {
  const api = PROFILE_APIS[accountType]
  const [profile, setProfile] = useState(null)
  const [displayName, setDisplayName] = useState('')
  const [bio, setBio] = useState('')
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [profileError, setProfileError] = useState('')
  const [profileSuccess, setProfileSuccess] = useState('')
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordError, setPasswordError] = useState('')
  const [passwordSuccess, setPasswordSuccess] = useState('')

  useEffect(() => {
    let active = true
    api.load()
      .then((data) => {
        const user = data?.reader || data?.writer || data?.admin || data?.user
        if (!active || !user) return
        setProfile(user)
        setDisplayName(user[api.nameKey] || '')
        setBio(user.bio || '')
        setAvatarPreview(user.avatarUrl || '')
      })
      .catch((error) => {
        if (active) setProfileError(error.response?.data?.message || 'Không thể tải hồ sơ cá nhân.')
      })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [api])

  const handleAvatarChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    setProfileError('')
    setProfileSuccess('')
    if (file.size > MAX_AVATAR_SIZE) {
      setAvatarFile(null)
      event.target.value = ''
      setProfileError('Dung lượng ảnh không được vượt quá 2MB')
      return
    }
    const extension = file.name.split('.').pop()?.toLowerCase()
    if (!['jpg', 'png'].includes(extension) || !['image/jpeg', 'image/png'].includes(file.type)) {
      setAvatarFile(null)
      event.target.value = ''
      setProfileError('Ảnh đại diện chỉ chấp nhận định dạng .jpg hoặc .png.')
      return
    }
    setAvatarFile(file)
    setAvatarPreview(URL.createObjectURL(file))
  }

  const handleSaveProfile = async (event) => {
    event.preventDefault()
    setProfileError('')
    setProfileSuccess('')
    if (!displayName.trim()) {
      setProfileError('Tên hiển thị không được để trống.')
      return
    }
    setSaving(true)
    try {
      const result = await api.save({ displayName: displayName.trim(), bio })
      let user = result?.user || { ...profile, [api.nameKey]: displayName.trim(), bio }
      setProfile(user)
      api.updateLocal(user)
      if (avatarFile) {
        const avatarResult = await api.upload(avatarFile)
        user = avatarResult?.user || { ...user, avatarUrl: avatarResult?.avatarUrl }
        setAvatarFile(null)
      }
      setProfile(user)
      setAvatarPreview(user.avatarUrl || '')
      api.updateLocal(user)
      setProfileSuccess('Cập nhật thành công')
    } catch (error) {
      setProfileError(error.response?.data?.message || 'Không thể cập nhật hồ sơ.')
    } finally {
      setSaving(false)
    }
  }

  const handlePasswordChange = async (event) => {
    event.preventDefault()
    setPasswordError('')
    setPasswordSuccess('')
    if (passwords.newPassword.length < 8) {
      setPasswordError('Mật khẩu mới phải có từ 8 ký tự trở lên')
      return
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordError('Mật khẩu xác nhận không khớp')
      return
    }
    setPasswordLoading(true)
    try {
      const changePassword = accountType === 'reader'
        ? changeReaderPassword
        : accountType === 'writer' ? changeWriterPassword : changeAdminPassword
      const result = await changePassword(passwords)
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' })
      setPasswordSuccess(result?.message || 'Cập nhật thành công')
    } catch (error) {
      setPasswordError(error.response?.data?.message || 'Không thể đổi mật khẩu.')
    } finally {
      setPasswordLoading(false)
    }
  }

  if (loading) return <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-400">Đang tải hồ sơ...</div>

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header>
        <p className="text-xs font-bold uppercase tracking-wide text-[#1976D2]">{api.label}</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900">Hồ sơ cá nhân</h1>
        <p className="mt-1 text-sm text-slate-500">Cập nhật thông tin hiển thị và bảo mật tài khoản.</p>
      </header>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="mb-5 flex items-center gap-2 text-base font-bold text-slate-900"><FiUser /> Thông tin cá nhân</h2>
        <form onSubmit={handleSaveProfile} className="space-y-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
            <div className="h-24 w-24 overflow-hidden rounded-full border border-slate-200 bg-slate-100">
              {avatarPreview ? <img src={avatarPreview} alt="Ảnh đại diện hiện tại" className="h-full w-full object-cover" /> : (
                <div className="flex h-full w-full items-center justify-center bg-blue-50 text-3xl font-bold text-[#1976D2]">{displayName.charAt(0).toUpperCase() || '?'}</div>
              )}
            </div>
            <div className="space-y-2">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                <FiCamera /> Chọn ảnh đại diện
                <input type="file" accept=".jpg,.png,image/jpeg,image/png" onChange={handleAvatarChange} className="sr-only" />
              </label>
              <p className="text-[11px] text-slate-500">Định dạng .jpg hoặc .png, dung lượng tối đa 2MB.</p>
            </div>
          </div>

          <div className="grid gap-4">
            <label className="space-y-1.5 text-xs font-semibold text-slate-700">
              <span>Tên hiển thị</span>
              <input required value={displayName} onChange={(event) => setDisplayName(event.target.value)} className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none focus:border-[#1976D2]" />
            </label>
            <label className="space-y-1.5 text-xs font-semibold text-slate-700">
              <span>Giới thiệu bản thân</span>
              <textarea rows={4} maxLength={2000} value={bio} onChange={(event) => setBio(event.target.value)} className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none focus:border-[#1976D2]" placeholder="Chia sẻ đôi điều về bạn..." />
            </label>
          </div>
          {profileError && <p role="alert" className="text-sm font-medium text-rose-600">{profileError}</p>}
          {profileSuccess && <p role="status" className="text-sm font-medium text-emerald-700">{profileSuccess}</p>}
          <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#1976D2] px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50">
            <FiSave /> {saving ? 'Đang lưu...' : 'Lưu thông tin'}
          </button>
        </form>
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-xs">
        <h2 className="mb-5 flex items-center gap-2 text-base font-bold text-slate-900"><FiLock /> Đổi mật khẩu</h2>
        <form onSubmit={handlePasswordChange} className="space-y-4">
          {[
            ['currentPassword', 'Mật khẩu cũ'],
            ['newPassword', 'Mật khẩu mới'],
            ['confirmPassword', 'Xác nhận mật khẩu mới'],
          ].map(([key, label]) => (
            <label key={key} className="block max-w-xl space-y-1.5 text-xs font-semibold text-slate-700">
              <span>{label}</span>
              <input
                type="password"
                required
                autoComplete={key === 'currentPassword' ? 'current-password' : 'new-password'}
                value={passwords[key]}
                onChange={(event) => setPasswords((current) => ({ ...current, [key]: event.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-normal outline-none focus:border-[#1976D2]"
              />
            </label>
          ))}
          {passwordError && <p role="alert" className="text-sm font-medium text-rose-600">{passwordError}</p>}
          {passwordSuccess && <p role="status" className="text-sm font-medium text-emerald-700">{passwordSuccess}</p>}
          <button type="submit" disabled={passwordLoading} className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-semibold text-white hover:bg-slate-700 disabled:opacity-50">
            {passwordLoading ? 'Đang cập nhật...' : 'Đổi mật khẩu'}
          </button>
        </form>
      </section>
    </div>
  )
}

export default ProfileSettings
