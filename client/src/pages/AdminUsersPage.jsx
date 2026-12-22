import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, Plus, Search, Trash2, UserCog } from 'lucide-react';
import { adminUserApi } from '../api/adminUserApi';
import { householdApi } from '../api/householdApi';
import { apartmentApi } from '../api/apartmentApi';
import { getApiErrorMessage } from '../api/axiosClient';

const APPROVAL_BADGE = {
  APPROVED: { text: 'Đã duyệt', cls: 'bg-green-100 text-green-800' },
  PENDING: { text: 'Chờ duyệt', cls: 'bg-amber-100 text-amber-800' },
  REJECTED: { text: 'Từ chối', cls: 'bg-red-100 text-red-800' },
};

const RESIDENTIAL_MIN_FLOOR = 6;
const RESIDENTIAL_MAX_FLOOR = 29;

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [households, setHouseholds] = useState([]);
  const [apartments, setApartments] = useState([]);
  const [filters, setFilters] = useState({ keyword: '', role: 'ALL', approvalStatus: 'ALL' });
  const [errorMsg, setErrorMsg] = useState('');
  const [modalError, setModalError] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    username: '',
    password: '',
    fullName: '',
    email: '',
    phone: '',
    role: 'ADMIN',
    householdId: '',
  });

  const [grantModal, setGrantModal] = useState({ open: false, user: null });
  const [grantForm, setGrantForm] = useState({
    approvalStatus: 'APPROVED',
    assignMode: 'NEW',
    householdId: '',
    apartmentId: '',
    headName: '',
    headCccd: '',
    phone: '',
  });

  const loadUsers = useCallback(async () => {
    try {
      const userRes = await adminUserApi.getAll(filters);
      setUsers(userRes.data);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể tải danh sách tài khoản'));
    }
  }, [filters]);

  const loadOptions = useCallback(async () => {
    try {
      const [hhRes, aptRes] = await Promise.all([
        householdApi.getAll({ status: 'ACTIVE' }),
        apartmentApi.getAll().catch(() => ({ data: [] })),
      ]);
      setHouseholds(hhRes.data);
      setApartments(aptRes.data || []);
    } catch {
      // giữ nguyên danh sách dropdown hiện có nếu tải nền lỗi
    }
  }, []);

  const loadData = useCallback(async () => {
    await loadUsers();
    loadOptions();
  }, [loadUsers, loadOptions]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadOptions();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadOptions]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadUsers();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadUsers]);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setModalError('');
    try {
      await adminUserApi.create({
        ...createForm,
        householdId:
          createForm.role === 'RESIDENT' && createForm.householdId ? Number(createForm.householdId) : null,
      });
      setCreateOpen(false);
      setCreateForm({
        username: '',
        password: '',
        fullName: '',
        email: '',
        phone: '',
        role: 'ADMIN',
        householdId: '',
      });
      loadData();
    } catch (err) {
      setModalError(getApiErrorMessage(err, 'Không thể tạo tài khoản'));
    }
  };

  const openGrant = (u) => {
  setGrantForm({
    approvalStatus: u.approvalStatus === 'REJECTED' ? 'REJECTED' : 'APPROVED',
    assignMode: u.householdId ? 'EXISTING' : 'NEW',
    householdId: u.householdId ? String(u.householdId) : '',
    apartmentId: '',
    headName: u.fullName || '',
    headCccd: '',
    phone: u.phone || '',
  });
  setGrantModal({ open: true, user: u });
  setModalError('');
  };

  const handleGrant = async (e) => {
    e.preventDefault();
    setModalError('');

    const isApprovedResident =
      grantForm.approvalStatus === 'APPROVED' && grantModal.user?.role === 'RESIDENT';
    const isCreateNew = isApprovedResident && grantForm.assignMode === 'NEW';

    // Đặt đoạn kiểm tra ở đây (sau khi có biến isCreateNew, trước khi gọi API)
    if (isCreateNew && !grantForm.apartmentId) {
      setModalError('Hiện không còn căn hộ trống ở tầng 6–29 để tạo hộ mới');
      return;
    }

    try {
      await adminUserApi.grantAccess(grantModal.user.id, {
        approvalStatus: grantForm.approvalStatus,
        createNewHousehold: isCreateNew,
        householdId:
          isApprovedResident && !isCreateNew && grantForm.householdId
            ? Number(grantForm.householdId)
            : null,
        apartmentId: isCreateNew && grantForm.apartmentId ? Number(grantForm.apartmentId) : null,
        headName: isCreateNew ? grantForm.headName.trim() : null,
        headCccd: isCreateNew ? grantForm.headCccd.trim() : null,
        phone: isCreateNew && grantForm.phone ? grantForm.phone.trim() : null,
      });
      setGrantModal({ open: false, user: null });
      loadData();
    } catch (err) {
      setModalError(getApiErrorMessage(err, 'Không thể duyệt / gán hộ cho tài khoản'));
    }
  };

  const handleDelete = async (u) => {
    if (!window.confirm(`Xác nhận xóa mềm tài khoản ${u.username}?`)) return;
    try {
      await adminUserApi.remove(u.id);
      loadData();
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể xóa tài khoản'));
    }
  };

  const selectableApartments = apartments.filter((apt) => {
  const floor = Number(apt.floor);
  return (
    floor >= RESIDENTIAL_MIN_FLOOR &&
    floor <= RESIDENTIAL_MAX_FLOOR &&
    apt.status === 'AVAILABLE'
  );
});

const selectableHouseholds = households.filter((h) => {
  if (h.floor != null) {
    const floor = Number(h.floor);
    return floor >= RESIDENTIAL_MIN_FLOOR && floor <= RESIDENTIAL_MAX_FLOOR;
  }
  return /^P(0[6-9]|[12]\d)\d{2}$/.test(h.apartmentCode || '');
});

  return (
    <div className="space-y-4 bg-white text-black">
      {errorMsg && <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded-md">{errorMsg}</div>}

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={filters.keyword}
            onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
            placeholder="Tìm username, họ tên, email..."
            className="w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded-md bg-white"
          />
        </div>
        <select
          value={filters.role}
          onChange={(e) => setFilters({ ...filters, role: e.target.value })}
          className="px-3 py-1.5 border border-slate-300 rounded-md bg-white"
        >
          <option value="ALL">Tất cả vai trò</option>
          <option value="ADMIN">Ban quản lý</option>
          <option value="RESIDENT">Cư dân</option>
        </select>
        <select
          value={filters.approvalStatus}
          onChange={(e) => setFilters({ ...filters, approvalStatus: e.target.value })}
          className="px-3 py-1.5 border border-slate-300 rounded-md bg-white"
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="PENDING">Chờ duyệt</option>
          <option value="APPROVED">Đã duyệt</option>
          <option value="REJECTED">Từ chối</option>
        </select>
        <button
          onClick={() => {
            setModalError('');
            setCreateOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium whitespace-nowrap"
        >
          <Plus className="w-4 h-4" /> Tạo tài khoản
        </button>
      </div>

      <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white">
        <table className="w-full border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-2.5 text-cell">Username</th>
              <th className="py-2.5 px-2.5 text-cell">Họ và tên</th>
              <th className="py-2.5 px-2.5 text-cell">Email</th>
              <th className="py-2.5 px-2.5 text-cell">Vai trò</th>
              <th className="py-2.5 px-2.5 text-center">OTP</th>
              <th className="py-2.5 px-2.5 text-cell">Trạng thái</th>
              <th className="py-2.5 px-2.5 text-cell">Căn hộ</th>
              <th className="py-2.5 px-2.5 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {users.map((u) => {
              const badge = APPROVAL_BADGE[u.approvalStatus] || APPROVAL_BADGE.PENDING;
              const isUnverifiedResident = u.role === 'RESIDENT' && !u.emailVerified;
              const isAdminRow = u.role === 'ADMIN';
              return (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-2.5 text-cell font-medium whitespace-nowrap">{u.username}</td>
                  <td className="py-2.5 px-2.5 text-cell whitespace-nowrap">{u.fullName}</td>
                  <td
                    className="py-2.5 px-2.5 text-cell max-w-[180px] truncate"
                    title={u.email || ''}
                  >
                    {u.email || '—'}
                  </td>
                  <td className="py-2.5 px-2.5 text-cell whitespace-nowrap">
                    {isAdminRow ? 'Ban quản lý' : 'Cư dân'}
                  </td>
                  <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                    <span
                      className={u.emailVerified ? 'text-emerald-700 font-bold' : 'text-amber-700 text-xs'}
                      title={u.emailVerified ? 'Đã xác thực email' : 'Chưa xác thực email'}
                    >
                      {u.emailVerified ? '✓' : 'Chưa'}
                    </span>
                  </td>
                  <td className="py-2.5 px-2.5 text-cell whitespace-nowrap">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${badge.cls}`}>
                      {badge.text}
                    </span>
                  </td>
                  <td className="py-2.5 px-2.5 text-cell whitespace-nowrap">
                    {isAdminRow ? (
                      '—'
                    ) : u.apartmentCode ? (
                      <span className="font-semibold text-blue-700" title={u.householdHeadName || ''}>
                        {u.apartmentCode}
                      </span>
                    ) : (
                      <span className="text-slate-400">Chưa gán</span>
                    )}
                  </td>
                  <td className="py-2.5 px-2.5 text-right whitespace-nowrap">
                    {isAdminRow ? (
                      <span className="text-xs text-slate-400">Quản trị</span>
                    ) : (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => openGrant(u)}
                          disabled={isUnverifiedResident}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs border border-blue-300 text-blue-700 bg-blue-50 rounded hover:bg-blue-100 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
                          title={
                            isUnverifiedResident
                              ? 'Tài khoản chưa xác thực OTP email'
                              : 'Duyệt & gán hộ gia đình'
                          }
                        >
                          <UserCog className="w-3.5 h-3.5" /> Duyệt & Gán hộ
                        </button>
                        <button
                          onClick={() => handleDelete(u)}
                          className="p-1.5 border border-red-200 text-red-600 rounded hover:bg-red-50"
                          title="Xóa"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
            {users.length === 0 && (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-500">
                  Không có tài khoản nào
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {createOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-300 w-full max-w-md p-6">
            <h2 className="text-base font-bold mb-4">Tạo tài khoản mới</h2>
            {modalError && (
              <div className="mb-3 p-2.5 bg-red-50 border border-red-300 text-red-800 rounded">{modalError}</div>
            )}
            <form onSubmit={handleCreateUser} className="space-y-3">
              <div>
                <label htmlFor="admin-create-username" className="block font-medium mb-1">Tên đăng nhập</label>
                <input
                  id="admin-create-username"
                  name="username"
                  type="text"
                  required
                  autoComplete="username"
                  value={createForm.username}
                  onChange={(e) => setCreateForm({ ...createForm, username: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div>
                <label htmlFor="admin-create-password" className="block font-medium mb-1">Mật khẩu (tối thiểu 6 ký tự)</label>
                <input
                  id="admin-create-password"
                  name="password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={createForm.password}
                  onChange={(e) => setCreateForm({ ...createForm, password: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div>
                <label htmlFor="admin-create-fullname" className="block font-medium mb-1">Họ và tên</label>
                <input
                  id="admin-create-fullname"
                  name="fullName"
                  type="text"
                  required
                  value={createForm.fullName}
                  onChange={(e) => setCreateForm({ ...createForm, fullName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="admin-create-email" className="block font-medium mb-1">Email</label>
                  <input
                    id="admin-create-email"
                    name="email"
                    type="email"
                    value={createForm.email}
                    onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label htmlFor="admin-create-role" className="block font-medium mb-1">Vai trò</label>
                  <select
                    id="admin-create-role"
                    name="role"
                    value={createForm.role}
                    onChange={(e) => setCreateForm({ ...createForm, role: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                  >
                    <option value="ADMIN">Ban quản lý</option>
                    <option value="RESIDENT">Cư dân</option>
                  </select>
                </div>
              </div>
              {createForm.role === 'RESIDENT' && (
                <div>
                  <label className="block font-medium mb-1">Gán vào hộ gia đình</label>
                  <select
                    value={createForm.householdId}
                    onChange={(e) => setCreateForm({ ...createForm, householdId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                  >
                    <option value="">-- Chọn sau --</option>
                    {selectableHouseholds.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.apartmentCode} - {h.headName}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded"
                >
                  Hủy
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded font-medium">
                  Tạo tài khoản
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {grantModal.open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-300 w-full max-w-md p-6">
            <h2 className="text-base font-bold mb-3 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-blue-600" /> Duyệt & Gán hộ: {grantModal.user?.username}
            </h2>
            {modalError && (
              <div className="mb-3 p-2.5 bg-red-50 border border-red-300 text-red-800 rounded">{modalError}</div>
            )}
            <form onSubmit={handleGrant} className="space-y-3">
              <div>
                <label className="block font-medium mb-1">Trạng thái duyệt</label>
                <select
                  value={grantForm.approvalStatus}
                  onChange={(e) => setGrantForm({ ...grantForm, approvalStatus: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                >
                  <option value="APPROVED">Phê duyệt</option>
                  <option value="REJECTED">Từ chối</option>
                </select>
              </div>

              {grantForm.approvalStatus === 'APPROVED' && grantModal.user?.role === 'RESIDENT' && (
                <div className="space-y-3 border-t border-slate-200 pt-3">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setGrantForm({ ...grantForm, assignMode: 'NEW' })}
                      className={`flex-1 py-1.5 px-3 rounded text-xs font-medium border ${
                        grantForm.assignMode === 'NEW'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      + Tạo hộ gia đình mới
                    </button>
                    <button
                      type="button"
                      onClick={() => setGrantForm({ ...grantForm, assignMode: 'EXISTING' })}
                      className={`flex-1 py-1.5 px-3 rounded text-xs font-medium border ${
                        grantForm.assignMode === 'EXISTING'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      Gán vào hộ có sẵn
                    </button>
                  </div>

                  {grantForm.assignMode === 'NEW' ? (
                    <div className="space-y-2.5 bg-slate-50 p-3 rounded border border-slate-200">
                      <div>
                        <label htmlFor="grant-apartment-id" className="block text-xs font-medium mb-1">
                          Chọn căn hộ nhà ở (tầng 6–29) *
                        </label>
                        <select
                          id="grant-apartment-id"
                          name="apartmentId"
                          required
                          disabled={selectableApartments.length === 0}
                          value={grantForm.apartmentId}
                          onChange={(e) => setGrantForm({ ...grantForm, apartmentId: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded bg-white disabled:bg-slate-100"
                        >
                          <option value="">
                            {selectableApartments.length === 0
                              ? '-- Không còn căn hộ trống tầng 6–29 --'
                              : '-- Chọn căn hộ trống (tầng 6–29) --'}
                          </option>
                          {selectableApartments.map((apt) => (
                            <option key={apt.id} value={apt.id}>
                              {apt.apartmentCode} (Tầng {apt.floor} - {apt.area} m²)
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label htmlFor="grant-head-name" className="block text-xs font-medium mb-1">
                          Họ tên chủ hộ *
                        </label>
                        <input
                          id="grant-head-name"
                          name="headName"
                          type="text"
                          required
                          value={grantForm.headName}
                          onChange={(e) => setGrantForm({ ...grantForm, headName: e.target.value })}
                          placeholder="VD: Nguyễn Văn An"
                          className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                        />
                      </div>
                      <div>
                        <label htmlFor="grant-head-cccd" className="block text-xs font-medium mb-1">
                          Số CCCD / CMND chủ hộ *
                        </label>
                        <input
                          id="grant-head-cccd"
                          name="headCccd"
                          type="text"
                          required
                          maxLength={12}
                          pattern="[0-9]{9,12}"
                          value={grantForm.headCccd}
                          onChange={(e) =>
                            setGrantForm({ ...grantForm, headCccd: e.target.value.replace(/\D/g, '') })
                          }
                          placeholder="VD: 001204012345"
                          className="w-full px-3 py-2 border border-slate-300 rounded bg-white font-mono"
                        />
                      </div>
                      <div>
                        <label htmlFor="grant-head-phone" className="block text-xs font-medium mb-1">
                          Số điện thoại liên hệ *
                        </label>
                        <input
                          id="grant-head-phone"
                          name="phone"
                          type="text"
                          required
                          maxLength={15}
                          value={grantForm.phone}
                          onChange={(e) => setGrantForm({ ...grantForm, phone: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                        />
                      </div>
                    </div>
                  ) : (
                    <div>
                      <label className="block font-medium mb-1">Hộ gia đình gán quyền *</label>
                      <select
                        required
                        value={grantForm.householdId}
                        onChange={(e) => setGrantForm({ ...grantForm, householdId: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                      >
                        <option value="">-- Chọn hộ gia đình --</option>
                        {selectableHouseholds.map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.apartmentCode} - {h.headName}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setGrantModal({ open: false, user: null })}
                  className="px-4 py-2 border border-slate-300 rounded"
                >
                  Hủy
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded font-medium">
                  Lưu phân quyền
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}