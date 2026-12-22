import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, LogIn, LogOut, Pencil, Search, Users } from 'lucide-react';
import { householdApi } from '../api/householdApi';
import { apartmentApi } from '../api/apartmentApi';
import { residentApi } from '../api/residentApi';
import { getApiErrorMessage } from '../api/axiosClient';
import { formatDate } from '../utils/formatters';

const STATUS_BADGE = {
  ACTIVE: { text: 'Đang cư trú', cls: 'bg-green-100 text-green-800' },
  MOVED_OUT: { text: 'Đã chuyển đi', cls: 'bg-slate-200 text-slate-800' },
};

const RESIDENCE_BADGE = {
  THUONG_TRU: { text: 'Thường trú', cls: 'bg-green-100 text-green-800' },
  TAM_TRU: { text: 'Tạm trú', cls: 'bg-amber-100 text-amber-800' },
  TAM_VANG: { text: 'Tạm vắng', cls: 'bg-slate-200 text-slate-800' },
};

const RESIDENTIAL_MIN_FLOOR = 6;
const RESIDENTIAL_MAX_FLOOR = 29;

export default function HouseholdsPage() {
  const navigate = useNavigate();
  const [households, setHouseholds] = useState([]);
  const [availableApts, setAvailableApts] = useState([]);
  const [filters, setFilters] = useState({ keyword: '', status: 'ALL' });
  const [errorMsg, setErrorMsg] = useState('');
  const [modalError, setModalError] = useState('');

  const [moveInOpen, setMoveInOpen] = useState(false);
  const [moveInForm, setMoveInForm] = useState({
    apartmentId: '',
    headName: '',
    headCccd: '',
    phone: '',
    moveInDate: new Date().toISOString().slice(0, 10),
    headDob: '1990-01-01',
    headGender: 'Nam',
  });

  const [editModal, setEditModal] = useState({ open: false, household: null });
  const [editForm, setEditForm] = useState({ headName: '', headCccd: '', phone: '' });

  const [accountsModal, setAccountsModal] = useState({ open: false, household: null, accounts: [] });
  const [residentsModal, setResidentsModal] = useState({
    open: false,
    household: null,
    residents: [],
    loading: false,
  });

  const openResidents = async (h) => {
    setResidentsModal({ open: true, household: h, residents: [], loading: true });
    try {
      const res = await residentApi.getAll({ householdId: h.id });
      setResidentsModal({ open: true, household: h, residents: res.data || [], loading: false });
    } catch (err) {
      setResidentsModal({ open: false, household: null, residents: [], loading: false });
      setErrorMsg(getApiErrorMessage(err, 'Không thể tải danh sách nhân khẩu của hộ'));
    }
  };

  const loadHouseholds = useCallback(async () => {
    try {
      const res = await householdApi.getAll(filters);
      setHouseholds(res.data);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể tải danh sách hộ gia đình'));
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadHouseholds();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadHouseholds]);

  const openMoveIn = async () => {
    setModalError('');
    try {
      const res = await apartmentApi.getAll({ status: 'AVAILABLE' });
      const residentialApts = (res.data || []).filter((apt) => {
        const floor = Number(apt.floor);
        return (
          floor >= RESIDENTIAL_MIN_FLOOR &&
          floor <= RESIDENTIAL_MAX_FLOOR &&
          apt.status === 'AVAILABLE'
        );
      });
      setAvailableApts(residentialApts);
      setMoveInForm({
        apartmentId: '',
        headName: '',
        headCccd: '',
        phone: '',
        moveInDate: new Date().toISOString().slice(0, 10),
        headDob: '1990-01-01',
        headGender: 'Nam',
      });
      setMoveInOpen(true);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể tải danh sách căn hộ trống'));
    }
  };

  const handleMoveIn = async (e) => {
    e.preventDefault();
    setModalError('');

    const selectedApt = availableApts.find(
      (a) => String(a.id) === String(moveInForm.apartmentId)
    );
    if (!selectedApt) {
      setModalError('Vui lòng chọn căn hộ trống hợp lệ ở tầng 6–29');
      return;
    }

    try {
      await householdApi.moveIn({
        ...moveInForm,
        apartmentId: Number(moveInForm.apartmentId),
      });
      setMoveInOpen(false);
      loadHouseholds();
    } catch (err) {
      setModalError(getApiErrorMessage(err, 'Không thể chuyển hộ đến'));
    }
  };

  const openEdit = (h) => {
    setEditForm({ headName: h.headName, headCccd: h.headCccd, phone: h.phone });
    setEditModal({ open: true, household: h });
    setModalError('');
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setModalError('');
    try {
      await householdApi.update(editModal.household.id, editForm);
      setEditModal({ open: false, household: null });
      loadHouseholds();
    } catch (err) {
      setModalError(getApiErrorMessage(err, 'Không thể cập nhật hộ gia đình'));
    }
  };

  const handleMoveOut = async (h) => {
    if (!window.confirm(`Xác nhận chuyển hộ đi cho căn ${h.apartmentCode} (${h.headName})? Căn hộ sẽ chuyển về AVAILABLE.`)) {
      return;
    }
    try {
      await householdApi.moveOut(h.id, { moveOutDate: new Date().toISOString().slice(0, 10) });
      loadHouseholds();
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể thực hiện Move-out'));
    }
  };

  const openAccounts = async (h) => {
    try {
      const res = await householdApi.getAccounts(h.id);
      setAccountsModal({ open: true, household: h, accounts: res.data });
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể tải tài khoản liên kết hộ'));
    }
  };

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
            placeholder="Tìm căn hộ, chủ hộ, CCCD, SĐT..."
            className="w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded-md bg-white"
          />
        </div>
        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="px-3 py-1.5 border border-slate-300 rounded-md bg-white"
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="ACTIVE">Đang cư trú</option>
          <option value="MOVED_OUT">Đã chuyển đi</option>
        </select>
        <button
          onClick={openMoveIn}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium whitespace-nowrap"
        >
          <LogIn className="w-4 h-4" /> Chuyển hộ đến
        </button>
      </div>

      <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white">
        <table className="w-full border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-2.5 text-cell">Căn hộ</th>
              <th className="py-2.5 px-2.5 text-cell">Chủ hộ</th>
              <th className="py-2.5 px-2.5 text-cell">CCCD</th>
              <th className="py-2.5 px-2.5 text-cell">SĐT</th>
              <th className="py-2.5 px-2.5 text-cell">Ngày vào</th>
              <th className="py-2.5 px-2.5 num-cell">Nhân khẩu</th>
              <th className="py-2.5 px-2.5 num-cell">Tài khoản</th>
              <th className="py-2.5 px-2.5 text-cell">Trạng thái</th>
              <th className="py-2.5 px-2.5 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {households.map((h) => {
              const badge = STATUS_BADGE[h.status] || STATUS_BADGE.ACTIVE;
              return (
                <tr key={h.id} className="hover:bg-slate-50">
                  <td className="py-2.5 px-2.5 text-cell font-semibold text-blue-700 whitespace-nowrap">{h.apartmentCode}</td>
                  <td className="py-2.5 px-2.5 text-cell font-medium whitespace-nowrap">{h.headName}</td>
                  <td className="py-2.5 px-2.5 text-cell font-mono whitespace-nowrap">{h.headCccd}</td>
                  <td className="py-2.5 px-2.5 text-cell whitespace-nowrap">{h.phone}</td>
                  <td className="py-2.5 px-2.5 text-cell whitespace-nowrap">
                    {formatDate(h.moveInDate)}
                    {h.moveOutDate ? ` → ${formatDate(h.moveOutDate)}` : ''}
                  </td>
                  <td className="py-2.5 px-2.5 num-cell whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openResidents(h)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-blue-200 bg-blue-50 text-blue-700 hover:bg-blue-100 font-medium cursor-pointer"
                      title="Xem danh sách nhân khẩu"
                    >
                      <Users className="w-3.5 h-3.5" />
                      {h.residentCount}
                    </button>
                  </td>
                  <td className="py-2.5 px-2.5 num-cell whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openAccounts(h)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 font-medium cursor-pointer"
                      title="Xem tài khoản liên kết"
                    >
                      <KeyRound className="w-3 h-3" />
                      {h.linkedAccountCount}
                    </button>
                  </td>
                  <td className="py-2.5 px-2.5 text-cell whitespace-nowrap">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${badge.cls}`}>
                      {badge.text}
                    </span>
                  </td>
                  <td className="py-2.5 px-2.5 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => openEdit(h)}
                        className="p-1.5 border border-slate-300 rounded hover:bg-slate-100"
                        title="Cập nhật"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      {h.status === 'ACTIVE' && (
                        <button
                          onClick={() => handleMoveOut(h)}
                          className="p-1.5 border border-amber-300 text-amber-800 bg-amber-50 rounded hover:bg-amber-100"
                          title="Chuyển hộ đi"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
            {households.length === 0 && (
              <tr>
                <td colSpan={9} className="py-8 text-center text-slate-500">
                  Chưa có dữ liệu hộ gia đình
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {moveInOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-300 w-full max-w-md p-6">
            <h2 className="text-base font-bold mb-4">Chuyển hộ đến (Move-in)</h2>
            {modalError && (
              <div className="mb-3 p-2.5 bg-red-50 border border-red-300 text-red-800 rounded">{modalError}</div>
            )}
            {availableApts.length === 0 ? (
              <div className="space-y-4">
                <p className="text-slate-700">
                  Hiện không còn căn hộ trống ở tầng 6–29 để chuyển đến.
                </p>
                <div className="flex justify-end">
                  <button onClick={() => setMoveInOpen(false)} className="px-4 py-2 border border-slate-300 rounded">
                    Đóng
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleMoveIn} className="space-y-3">
                <div>
                  <label className="block font-medium mb-1">Chọn căn hộ trống (tầng 6–29)</label>
                  <select
                    required
                    value={moveInForm.apartmentId}
                    onChange={(e) => setMoveInForm({ ...moveInForm, apartmentId: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                  >
                    <option value="">-- Chọn căn hộ trống (tầng 6–29) --</option>
                    {availableApts.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.apartmentCode} (Tầng {a.floor} - {a.area} m²)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Họ tên chủ hộ</label>
                  <input
                    type="text"
                    required
                    value={moveInForm.headName}
                    onChange={(e) => setMoveInForm({ ...moveInForm, headName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Số CCCD chủ hộ (12 chữ số)</label>
                  <input
                    type="text"
                    required
                    maxLength={12}
                    pattern="\d{12}"
                    value={moveInForm.headCccd}
                    onChange={(e) => setMoveInForm({ ...moveInForm, headCccd: e.target.value })}
                    placeholder="001090001234"
                    className="w-full px-3 py-2 border border-slate-300 rounded font-mono"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium mb-1">Số điện thoại</label>
                    <input
                      type="text"
                      required
                      value={moveInForm.phone}
                      onChange={(e) => setMoveInForm({ ...moveInForm, phone: e.target.value })}
                      placeholder="0912345678"
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Ngày chuyển đến</label>
                    <input
                      type="date"
                      required
                      value={moveInForm.moveInDate}
                      onChange={(e) => setMoveInForm({ ...moveInForm, moveInDate: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-medium mb-1">Ngày sinh chủ hộ</label>
                    <input
                      type="date"
                      required
                      value={moveInForm.headDob}
                      onChange={(e) => setMoveInForm({ ...moveInForm, headDob: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Giới tính chủ hộ</label>
                    <select
                      value={moveInForm.headGender}
                      onChange={(e) => setMoveInForm({ ...moveInForm, headGender: e.target.value })}
                      className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                    >
                      <option value="Nam">Nam</option>
                      <option value="Nữ">Nữ</option>
                      <option value="Khác">Khác</option>
                    </select>
                  </div>
                </div>
                <p className="text-xs text-slate-500">
                  Hệ thống sẽ tự động thêm chủ hộ vào danh sách Nhân khẩu (Thường trú).
                </p>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setMoveInOpen(false)}
                    className="px-4 py-2 border border-slate-300 rounded"
                  >
                    Hủy
                  </button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded font-medium">
                    Xác nhận Move-in
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {editModal.open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-300 w-full max-w-md p-6">
            <h2 className="text-base font-bold mb-4">Cập nhật hộ căn {editModal.household?.apartmentCode}</h2>
            {modalError && (
              <div className="mb-3 p-2.5 bg-red-50 border border-red-300 text-red-800 rounded">{modalError}</div>
            )}
            <form onSubmit={handleUpdate} className="space-y-3">
              <div>
                <label className="block font-medium mb-1">Họ tên chủ hộ</label>
                <input
                  type="text"
                  required
                  value={editForm.headName}
                  onChange={(e) => setEditForm({ ...editForm, headName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">CCCD chủ hộ (12 số)</label>
                <input
                  type="text"
                  required
                  maxLength={12}
                  pattern="\d{12}"
                  value={editForm.headCccd}
                  onChange={(e) => setEditForm({ ...editForm, headCccd: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded font-mono"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Số điện thoại</label>
                <input
                  type="text"
                  required
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditModal({ open: false, household: null })}
                  className="px-4 py-2 border border-slate-300 rounded"
                >
                  Hủy
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded font-medium">
                  Lưu thay đổi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {accountsModal.open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-300 w-full max-w-lg p-6">
            <h2 className="text-base font-bold mb-3">
              Tài khoản liên kết hộ {accountsModal.household?.apartmentCode} ({accountsModal.household?.headName})
            </h2>
            <div className="border border-slate-200 rounded overflow-x-auto mb-4">
              <table className="w-full">
                <thead className="bg-slate-100 border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-3 text-left">Username</th>
                    <th className="py-2 px-3 text-left">Họ tên</th>
                    <th className="py-2 px-3 text-left">Email</th>
                    <th className="py-2 px-3 text-left">Trạng thái</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {accountsModal.accounts.map((acc) => (
                    <tr key={acc.id}>
                      <td className="py-2 px-3 text-left font-medium">{acc.username}</td>
                      <td className="py-2 px-3 text-left">{acc.fullName}</td>
                      <td className="py-2 px-3 text-left">{acc.email}</td>
                      <td className="py-2 px-3 text-left">{acc.approvalStatus}</td>
                    </tr>
                  ))}
                  {accountsModal.accounts.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-4 text-center text-slate-500">
                        Chưa có tài khoản cư dân nào được gán vào hộ này
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end">
              <button
                onClick={() => setAccountsModal({ open: false, household: null, accounts: [] })}
                className="px-4 py-2 border border-slate-300 rounded"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {residentsModal.open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-300 w-full max-w-3xl p-6">
            <h2 className="text-base font-bold mb-3">
              Nhân khẩu hộ {residentsModal.household?.apartmentCode} ({residentsModal.household?.headName})
            </h2>
            <div className="border border-slate-200 rounded overflow-x-auto mb-4">
              <table className="w-full border-collapse">
                <thead className="bg-slate-100 border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-3 text-left">Họ và tên</th>
                    <th className="py-2 px-3 text-left">Ngày sinh</th>
                    <th className="py-2 px-3 text-left">Giới tính</th>
                    <th className="py-2 px-3 text-left">CCCD</th>
                    <th className="py-2 px-3 text-left">Quan hệ</th>
                    <th className="py-2 px-3 text-left">Cư trú</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {residentsModal.loading && (
                    <tr>
                      <td colSpan={6} className="py-4 text-center text-slate-500">
                        Đang tải...
                      </td>
                    </tr>
                  )}
                  {!residentsModal.loading &&
                    residentsModal.residents.map((r) => {
                      const rb = RESIDENCE_BADGE[r.residenceStatus] || RESIDENCE_BADGE.THUONG_TRU;
                      return (
                        <tr key={r.id}>
                          <td className="py-2 px-3 text-left font-medium whitespace-nowrap">{r.fullName}</td>
                          <td className="py-2 px-3 text-left whitespace-nowrap">{formatDate(r.dob)}</td>
                          <td className="py-2 px-3 text-left whitespace-nowrap">{r.gender}</td>
                          <td className="py-2 px-3 text-left font-mono whitespace-nowrap">{r.cccdNumber || '—'}</td>
                          <td className="py-2 px-3 text-left whitespace-nowrap">{r.relationshipWithOwner}</td>
                          <td className="py-2 px-3 text-left whitespace-nowrap">
                            <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${rb.cls}`}>
                              {rb.text}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                  {!residentsModal.loading && residentsModal.residents.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-4 text-center text-slate-500">
                        Hộ này chưa có dữ liệu nhân khẩu
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  const id = residentsModal.household?.id;
                  setResidentsModal({ open: false, household: null, residents: [], loading: false });
                  if (id) navigate(`/residents?householdId=${id}`);
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium"
              >
                Quản lý / Thêm nhân khẩu
              </button>
              <button
                type="button"
                onClick={() => setResidentsModal({ open: false, household: null, residents: [], loading: false })}
                className="px-4 py-2 border border-slate-300 rounded"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}