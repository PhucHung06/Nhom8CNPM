import { useCallback, useEffect, useMemo, useState } from 'react';
import { HeartHandshake, Lock, Pencil, Plus, Search, Trash2, Users } from 'lucide-react';
import { feeApi } from '../api/feeApi';
import { householdApi } from '../api/householdApi';
import { getApiErrorMessage } from '../api/axiosClient';
import { formatVnd } from '../utils/formatters';

const FEE_TYPE_LABELS = {
  MANDATORY: { text: 'Bắt buộc', cls: 'bg-blue-100 text-blue-800' },
  VOLUNTARY: { text: 'Tự nguyện', cls: 'bg-amber-100 text-amber-800' },
};

const UNIT_LABELS = {
  M2: 'Theo m² (M2)',
  PERSON: 'Theo nhân khẩu (PERSON)',
  HOUSEHOLD: 'Theo hộ (HOUSEHOLD)',
};

const QUICK_FUND_TEMPLATES = [
  'Quỹ Tết Thiếu Nhi 1/6',
  'Quỹ Đêm Hội Trăng Rằm (Trung Thu)',
  'Quỹ Tết Nguyên Đán',
  'Quỹ Vì Người Nghèo',
  'Quỹ Khuyến Học Chung Cư',
];

const QUICK_AMOUNTS = [
  { label: '0đ (Không đóng)', value: 0 },
  { label: '50.000đ', value: 50000 },
  { label: '100.000đ', value: 100000 },
  { label: '200.000đ', value: 200000 },
  { label: '500.000đ', value: 500000 },
];

function getTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export default function FeesPage() {
  const [activeTab, setActiveTab] = useState('catalog'); // catalog | voluntary
  const [fees, setFees] = useState([]);
  const [filters, setFilters] = useState({ keyword: '', feeType: 'ALL', isActive: 'ALL' });
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Modal tạo / sửa khoản thu hoặc quỹ tự nguyện
  const [modalError, setModalError] = useState('');
  const [modal, setModal] = useState({ open: false, editing: null, voluntaryPreset: false });
  const [form, setForm] = useState({
    feeName: '',
    feeType: 'MANDATORY',
    unitPrice: '',
    unit: 'M2',
    description: '',
    isActive: true,
  });

  // Quản lý đóng góp quỹ tự nguyện (US-006)
  const [selectedFundId, setSelectedFundId] = useState(null);
  const [contributions, setContributions] = useState([]);
  const [activeHouseholds, setActiveHouseholds] = useState([]);
  const [contribModal, setContribModal] = useState(false);
  const [contribError, setContribError] = useState('');
  const [contribForm, setContribForm] = useState({
    householdId: '',
    amount: '0',
    contributionDate: getTodayIso(),
    paymentMethod: 'CASH',
    note: '',
  });

  const loadFees = useCallback(async () => {
    try {
      const res = await feeApi.getAll(filters);
      setFees(res.data);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể tải danh mục khoản thu'));
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadFees();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadFees]);

  const voluntaryFunds = useMemo(
    () => fees.filter((f) => f.feeType === 'VOLUNTARY'),
    [fees]
  );

  const selectedFund = useMemo(
    () => voluntaryFunds.find((f) => f.id === selectedFundId) || voluntaryFunds[0] || null,
    [voluntaryFunds, selectedFundId]
  );

  const effectiveFundId = selectedFund?.id ?? null;

  const loadContributions = useCallback(async (fundId) => {
    if (!fundId) return;
    try {
      const res = await feeApi.getContributions(fundId);
      setContributions(res.data);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể tải danh sách đóng góp tự nguyện'));
    }
  }, []);

  useEffect(() => {
    if (activeTab !== 'voluntary' || !effectiveFundId) return;
    let cancelled = false;
    feeApi
      .getContributions(effectiveFundId)
      .then((res) => {
        if (!cancelled) setContributions(res.data);
      })
      .catch((err) => {
        if (!cancelled) setErrorMsg(getApiErrorMessage(err, 'Không thể tải danh sách đóng góp tự nguyện'));
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab, effectiveFundId]);

  useEffect(() => {
    if (activeTab !== 'voluntary') return;
    let cancelled = false;
    householdApi
      .getAll({ status: 'ACTIVE' })
      .then((res) => {
        if (!cancelled) setActiveHouseholds(res.data || []);
      })
      .catch((err) => {
        if (!cancelled) setErrorMsg(getApiErrorMessage(err, 'Không thể tải danh sách hộ gia đình'));
      });
    return () => {
      cancelled = true;
    };
  }, [activeTab]);

  const openCreate = (voluntaryPreset = false) => {
    setForm({
      feeName: '',
      feeType: voluntaryPreset ? 'VOLUNTARY' : 'MANDATORY',
      unitPrice: voluntaryPreset ? '0' : '',
      unit: voluntaryPreset ? 'HOUSEHOLD' : 'M2',
      description: voluntaryPreset ? 'Khoản vận động đóng góp tự nguyện (cho phép đóng 0đ)' : '',
      isActive: true,
    });
    setModal({ open: true, editing: null, voluntaryPreset });
    setModalError('');
  };

  const openEdit = (fee) => {
    if (fee.locked) {
      setErrorMsg(`Khoản thu "${fee.feeName}" đã phát sinh thu tiền, không thể chỉnh sửa.`);
      return;
    }
    setForm({
      feeName: fee.feeName,
      feeType: fee.feeType,
      unitPrice: fee.unitPrice,
      unit: fee.unit,
      description: fee.description || '',
      isActive: fee.isActive,
    });
    setModal({ open: true, editing: fee, voluntaryPreset: fee.feeType === 'VOLUNTARY' });
    setModalError('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setModalError('');
    setSuccessMsg('');
    try {
      const payload = {
        feeName: form.feeName,
        feeType: form.feeType,
        unitPrice: Number(form.unitPrice),
        unit: form.unit,
        description: form.description,
        isActive: Boolean(form.isActive),
      };
      if (modal.editing) {
        await feeApi.update(modal.editing.id, payload);
        setSuccessMsg(`Đã cập nhật khoản thu "${form.feeName}"`);
      } else {
        const created = await feeApi.create(payload);
        setSuccessMsg(`Đã tạo mới khoản thu "${form.feeName}"`);
        if (payload.feeType === 'VOLUNTARY' && created.data?.id) {
          setSelectedFundId(created.data.id);
        }
      }
      setModal({ open: false, editing: null, voluntaryPreset: false });
      loadFees();
    } catch (err) {
      setModalError(getApiErrorMessage(err, 'Không thể lưu khoản thu'));
    }
  };

  const handleDelete = async (fee) => {
    if (fee.locked) {
      setErrorMsg(`Khoản thu "${fee.feeName}" đã phát sinh thu tiền, không thể xóa.`);
      return;
    }
    if (!window.confirm(`Xác nhận xóa mềm khoản thu "${fee.feeName}"?`)) return;
    try {
      await feeApi.remove(fee.id);
      if (selectedFundId === fee.id) {
        setSelectedFundId(null);
      }
      setSuccessMsg(`Đã xóa mềm khoản thu "${fee.feeName}"`);
      loadFees();
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể xóa khoản thu'));
    }
  };

  const openRecordContribution = () => {
    if (!selectedFund) return;
    const contributedIds = new Set(contributions.map((c) => c.householdId));
    const firstAvailable = activeHouseholds.find((h) => !contributedIds.has(h.id));
    setContribForm({
      householdId: firstAvailable ? String(firstAvailable.id) : '',
      amount: String(selectedFund.unitPrice ?? 0),
      contributionDate: getTodayIso(),
      paymentMethod: 'CASH',
      note: '',
    });
    setContribError('');
    setContribModal(true);
  };

  const handleRecordContribution = async (e) => {
    e.preventDefault();
    if (!selectedFund) return;
    setContribError('');
    setSuccessMsg('');
    try {
      const payload = {
        householdId: Number(contribForm.householdId),
        amount: Number(contribForm.amount),
        contributionDate: contribForm.contributionDate || getTodayIso(),
        paymentMethod: contribForm.paymentMethod,
        note: contribForm.note,
      };
      await feeApi.recordContribution(selectedFund.id, payload);
      setContribModal(false);
      setSuccessMsg(
        Number(payload.amount) === 0
          ? `Đã ghi nhận hộ đóng 0đ (không tham gia) cho "${selectedFund.feeName}". Quỹ đã được khóa chỉnh sửa.`
          : `Đã ghi nhận đóng góp ${formatVnd(payload.amount)} cho "${selectedFund.feeName}". Quỹ đã được khóa chỉnh sửa.`
      );
      await Promise.all([loadFees(), loadContributions(selectedFund.id)]);
    } catch (err) {
      setContribError(getApiErrorMessage(err, 'Không thể ghi nhận đóng góp tự nguyện'));
    }
  };

  const handleDeleteContribution = async (c) => {
    if (!window.confirm(`Xác nhận xóa mềm bản ghi đóng góp của căn hộ ${c.apartmentCode}?`)) return;
    try {
      await feeApi.removeContribution(c.id);
      setSuccessMsg(`Đã xóa mềm bản ghi đóng góp của căn hộ ${c.apartmentCode}`);
      if (selectedFund) {
        await Promise.all([loadFees(), loadContributions(selectedFund.id)]);
      }
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể xóa bản ghi đóng góp'));
    }
  };

  const contributedHouseholdIds = useMemo(
    () => new Set(contributions.map((c) => c.householdId)),
    [contributions]
  );

  const zeroContributionCount = useMemo(
    () => contributions.filter((c) => Number(c.amount) === 0).length,
    [contributions]
  );

  return (
    <div className="space-y-5 bg-white text-black">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold text-black">Quản lý Khoản thu & Quỹ tự nguyện (US-006 / PB-006)</h1>
          <p className="text-slate-600">
            Bảng khoản thu động, quản lý quỹ lễ/tết tự nguyện (cho phép đóng 0đ) và tự động khóa sửa khi đã phát sinh thu
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => openCreate(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded font-medium"
          >
            <HeartHandshake className="w-4 h-4" /> Tạo quỹ lễ/tết tự nguyện
          </button>
          <button
            onClick={() => openCreate(false)}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium"
          >
            <Plus className="w-4 h-4" /> Thêm khoản thu
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('catalog')}
          className={`px-4 py-2 rounded font-medium ${
            activeTab === 'catalog'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          Bảng khoản thu động ({fees.length})
        </button>
        <button
          onClick={() => setActiveTab('voluntary')}
          className={`flex items-center gap-1.5 px-4 py-2 rounded font-medium ${
            activeTab === 'voluntary'
              ? 'bg-amber-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <HeartHandshake className="w-4 h-4" /> Quỹ tự nguyện & Ghi nhận đóng góp ({voluntaryFunds.length})
        </button>
      </div>

      {errorMsg && <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded">{errorMsg}</div>}
      {successMsg && <div className="p-3 bg-green-50 border border-green-300 text-green-800 rounded">{successMsg}</div>}

      {/* TAB 1: BẢNG KHOẢN THU ĐỘNG */}
      {activeTab === 'catalog' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 bg-slate-50 p-3 border border-slate-200 rounded-lg">
            <div className="relative md:col-span-2">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={filters.keyword}
                onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
                placeholder="Tìm theo tên khoản thu hoặc mô tả..."
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded bg-white"
              />
            </div>
            <select
              value={filters.feeType}
              onChange={(e) => setFilters({ ...filters, feeType: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded bg-white"
            >
              <option value="ALL">Tất cả loại phí</option>
              <option value="MANDATORY">Bắt buộc (MANDATORY)</option>
              <option value="VOLUNTARY">Tự nguyện (VOLUNTARY)</option>
            </select>
            <select
              value={filters.isActive}
              onChange={(e) => setFilters({ ...filters, isActive: e.target.value })}
              className="px-3 py-2 border border-slate-300 rounded bg-white"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="true">Đang áp dụng</option>
              <option value="false">Tạm ngưng</option>
            </select>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white">
            <table className="w-full border-collapse">
              <thead className="bg-slate-100 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3 text-cell">Tên khoản thu</th>
                  <th className="py-2.5 px-3 text-cell">Loại phí</th>
                  <th className="py-2.5 px-3 text-cell">Đơn vị tính</th>
                  <th className="py-2.5 px-3 num-cell">Đơn giá / Gợi ý (VNĐ)</th>
                  <th className="py-2.5 px-3 text-cell">Trạng thái</th>
                  <th className="py-2.5 px-3 text-cell">Khóa chỉnh sửa</th>
                  <th className="py-2.5 px-3 text-cell">Mô tả</th>
                  <th className="py-2.5 px-3 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {fees.map((fee) => {
                  const typeBadge = FEE_TYPE_LABELS[fee.feeType] || {
                    text: fee.feeType,
                    cls: 'bg-slate-100 text-slate-700',
                  };
                  const isLocked = Boolean(fee.locked);
                  return (
                    <tr key={fee.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 text-cell font-semibold">{fee.feeName}</td>
                      <td className="py-2.5 px-3 text-cell">
                        <span className={`px-2 py-0.5 rounded text-xs font-medium ${typeBadge.cls}`}>
                          {typeBadge.text}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-cell">{UNIT_LABELS[fee.unit] || fee.unit}</td>
                      <td className="py-2.5 px-3 num-cell font-medium">{formatVnd(fee.unitPrice)}</td>
                      <td className="py-2.5 px-3 text-cell">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-medium ${
                            fee.isActive ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-700'
                          }`}
                        >
                          {fee.isActive ? 'Đang áp dụng' : 'Tạm ngưng'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-cell">
                        {isLocked ? (
                          <span
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800"
                            title="Khoản thu đã phát sinh giao dịch nên bị khóa chỉnh sửa và xóa"
                          >
                            <Lock className="w-3 h-3" /> Đã thu (Khóa sửa)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700">
                            Chưa thu
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 text-cell text-slate-600">{fee.description || '—'}</td>
                      <td className="py-2.5 px-3">
                        <div className="flex items-center justify-center gap-2">
                          {fee.feeType === 'VOLUNTARY' && (
                            <button
                              onClick={() => {
                                setSelectedFundId(fee.id);
                                setActiveTab('voluntary');
                              }}
                              className="px-2 py-1 text-xs border border-amber-300 text-amber-800 bg-amber-50 rounded hover:bg-amber-100"
                              title="Ghi nhận đóng góp cho quỹ này"
                            >
                              Thu quỹ
                            </button>
                          )}
                          <button
                            onClick={() => openEdit(fee)}
                            disabled={isLocked}
                            className={`p-1.5 border rounded ${
                              isLocked
                                ? 'border-slate-200 text-slate-300 cursor-not-allowed bg-slate-50'
                                : 'border-slate-300 hover:bg-slate-100'
                            }`}
                            title={isLocked ? 'Không thể sửa vì khoản thu đã phát sinh thu' : 'Chỉnh sửa'}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(fee)}
                            disabled={isLocked}
                            className={`p-1.5 border rounded ${
                              isLocked
                                ? 'border-slate-200 text-slate-300 cursor-not-allowed bg-slate-50'
                                : 'border-red-200 text-red-600 hover:bg-red-50'
                            }`}
                            title={isLocked ? 'Không thể xóa vì khoản thu đã phát sinh thu' : 'Xóa mềm'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {fees.length === 0 && (
                  <tr>
                    <td colSpan={8} className="py-8 text-center text-slate-500">
                      Không có khoản thu nào phù hợp
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}

      {/* TAB 2: QUỸ TỰ NGUYỆN & GHI NHẬN ĐÓNG GÓP (US-006) */}
      {activeTab === 'voluntary' && (
        <div className="space-y-5">
          {/* Danh sách quỹ tự nguyện */}
          <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white">
            <div className="px-4 py-3 bg-amber-50 border-b border-amber-200 flex flex-wrap items-center justify-between gap-2">
              <div className="font-bold text-amber-900 flex items-center gap-2">
                <HeartHandshake className="w-4 h-4" /> Danh sách Quỹ tự nguyện / Lễ Tết
              </div>
              <span className="text-xs text-amber-800">
                Chọn 1 quỹ bên dưới để ghi nhận đóng góp theo hộ (cho phép đóng 0đ). Quỹ đã có đóng góp sẽ tự động khóa chỉnh sửa.
              </span>
            </div>
            <table className="w-full border-collapse">
              <thead className="bg-slate-100 border-b border-slate-200">
                <tr>
                  <th className="py-2.5 px-3 text-cell">Tên quỹ tự nguyện</th>
                  <th className="py-2.5 px-3 num-cell">Mức gợi ý (VNĐ)</th>
                  <th className="py-2.5 px-3 num-cell">Số hộ ghi nhận</th>
                  <th className="py-2.5 px-3 num-cell">Tổng thực thu (VNĐ)</th>
                  <th className="py-2.5 px-3 text-cell">Trạng thái khóa</th>
                  <th className="py-2.5 px-3 text-center">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {voluntaryFunds.map((fund) => {
                  const isSelected = selectedFund?.id === fund.id;
                  const isLocked = Boolean(fund.locked);
                  return (
                    <tr
                      key={fund.id}
                      onClick={() => setSelectedFundId(fund.id)}
                      className={`cursor-pointer ${isSelected ? 'bg-amber-50/70' : 'hover:bg-slate-50'}`}
                    >
                      <td className="py-2.5 px-3 text-cell">
                        <div className="font-semibold text-black">{fund.feeName}</div>
                        {fund.description && <div className="text-xs text-slate-500">{fund.description}</div>}
                      </td>
                      <td className="py-2.5 px-3 num-cell">{formatVnd(fund.unitPrice)}</td>
                      <td className="py-2.5 px-3 num-cell font-medium">{fund.contributionCount ?? 0}</td>
                      <td className="py-2.5 px-3 num-cell font-bold text-green-700">
                        {formatVnd(fund.totalCollectedAmount ?? 0)}
                      </td>
                      <td className="py-2.5 px-3 text-cell">
                        {isLocked ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-red-100 text-red-800">
                            <Lock className="w-3 h-3" /> Đã thu (Khóa sửa)
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-700">
                            Có thể sửa
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => setSelectedFundId(fund.id)}
                            className={`px-2.5 py-1 text-xs rounded border font-medium ${
                              isSelected
                                ? 'bg-amber-600 text-white border-amber-600'
                                : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {isSelected ? 'Đang xem' : 'Xem đóng góp'}
                          </button>
                          <button
                            onClick={() => openEdit(fund)}
                            disabled={isLocked}
                            className={`p-1.5 border rounded ${
                              isLocked
                                ? 'border-slate-200 text-slate-300 cursor-not-allowed bg-slate-50'
                                : 'border-slate-300 hover:bg-slate-100'
                            }`}
                            title={isLocked ? 'Không thể sửa quỹ khi đã có giao dịch thu' : 'Sửa quỹ'}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(fund)}
                            disabled={isLocked}
                            className={`p-1.5 border rounded ${
                              isLocked
                                ? 'border-slate-200 text-slate-300 cursor-not-allowed bg-slate-50'
                                : 'border-red-200 text-red-600 hover:bg-red-50'
                            }`}
                            title={isLocked ? 'Không thể xóa quỹ khi đã có giao dịch thu' : 'Xóa mềm quỹ'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
                {voluntaryFunds.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-slate-500">
                      Chưa có quỹ tự nguyện nào. Hãy bấm &quot;Tạo quỹ lễ/tết tự nguyện&quot; để thêm mới.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          {/* Chi tiết đóng góp của quỹ đang chọn */}
          {selectedFund && (
            <div className="border border-slate-200 rounded-lg overflow-hidden bg-white">
              <div className="px-4 py-3 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-bold text-black flex items-center gap-2">
                    <Users className="w-4 h-4 text-blue-600" />
                    Danh sách đóng góp: {selectedFund.feeName}
                  </h2>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Đã ghi nhận: <strong>{contributions.length}</strong> hộ (trong đó{' '}
                    <strong>{zeroContributionCount}</strong> hộ đóng 0đ) • Tổng thực thu:{' '}
                    <strong className="text-green-700">{formatVnd(selectedFund.totalCollectedAmount ?? 0)}</strong>
                  </p>
                </div>
                <button
                  onClick={openRecordContribution}
                  disabled={!selectedFund.isActive}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded font-medium ${
                    selectedFund.isActive
                      ? 'bg-blue-600 hover:bg-blue-700 text-white'
                      : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                  }`}
                >
                  <Plus className="w-4 h-4" /> Ghi nhận đóng góp (cho phép 0đ)
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-3 text-cell">Căn hộ</th>
                      <th className="py-2.5 px-3 text-cell">Chủ hộ</th>
                      <th className="py-2.5 px-3 num-cell">Số tiền đóng (VNĐ)</th>
                      <th className="py-2.5 px-3 text-cell">Trạng thái</th>
                      <th className="py-2.5 px-3 text-cell">Ngày ghi nhận</th>
                      <th className="py-2.5 px-3 text-cell">Hình thức</th>
                      <th className="py-2.5 px-3 text-cell">Người thu</th>
                      <th className="py-2.5 px-3 text-cell">Ghi chú</th>
                      <th className="py-2.5 px-3 text-center">Xóa</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {contributions.map((c) => {
                      const isZero = Number(c.amount) === 0;
                      return (
                        <tr key={c.id} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 text-cell font-semibold text-blue-700">{c.apartmentCode}</td>
                          <td className="py-2.5 px-3 text-cell">{c.headName}</td>
                          <td className="py-2.5 px-3 num-cell font-bold">{formatVnd(c.amount)}</td>
                          <td className="py-2.5 px-3 text-cell">
                            {isZero ? (
                              <span className="px-2 py-0.5 rounded text-xs font-medium bg-slate-200 text-slate-700">
                                Không đóng (0đ)
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                                Đã đóng góp
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-cell">{c.contributionDate}</td>
                          <td className="py-2.5 px-3 text-cell">{c.paymentMethod}</td>
                          <td className="py-2.5 px-3 text-cell">{c.collectedByName || '—'}</td>
                          <td className="py-2.5 px-3 text-cell text-slate-600">{c.note || '—'}</td>
                          <td className="py-2.5 px-3 text-center">
                            <button
                              onClick={() => handleDeleteContribution(c)}
                              className="p-1.5 border border-red-200 text-red-600 rounded hover:bg-red-50"
                              title="Xóa mềm bản ghi đóng góp"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {contributions.length === 0 && (
                      <tr>
                        <td colSpan={9} className="py-8 text-center text-slate-500">
                          Chưa có hộ nào được ghi nhận đóng góp cho quỹ này
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODAL TẠO / SỬA KHOẢN THU & QUỸ LỄ TẾT */}
      {modal.open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-300 w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-base font-bold mb-4">
              {modal.editing
                ? 'Cập nhật khoản thu'
                : modal.voluntaryPreset
                ? 'Tạo quỹ lễ/tết / khoản thu tự nguyện'
                : 'Thêm khoản thu mới'}
            </h2>
            {modalError && (
              <div className="mb-3 p-2.5 bg-red-50 border border-red-300 text-red-800 rounded">{modalError}</div>
            )}

            {!modal.editing && form.feeType === 'VOLUNTARY' && (
              <div className="mb-3">
                <div className="text-xs text-slate-600 mb-1.5">Gợi ý nhanh quỹ lễ/tết:</div>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_FUND_TEMPLATES.map((tpl) => (
                    <button
                      key={tpl}
                      type="button"
                      onClick={() => setForm({ ...form, feeName: tpl })}
                      className="px-2 py-1 text-xs border border-amber-300 bg-amber-50 text-amber-900 rounded hover:bg-amber-100"
                    >
                      {tpl}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-3">
              <div>
                <label className="block font-medium mb-1">Tên khoản thu / Tên quỹ (duy nhất)</label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={form.feeName}
                  onChange={(e) => setForm({ ...form, feeName: e.target.value })}
                  placeholder={form.feeType === 'VOLUNTARY' ? 'VD: Quỹ Tết Thiếu Nhi 1/6' : 'VD: Phí gửi xe máy'}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Loại phí</label>
                  <select
                    value={form.feeType}
                    onChange={(e) => {
                      const nextType = e.target.value;
                      setForm({
                        ...form,
                        feeType: nextType,
                        unit: nextType === 'VOLUNTARY' ? 'HOUSEHOLD' : form.unit,
                        unitPrice: nextType === 'VOLUNTARY' && form.unitPrice === '' ? '0' : form.unitPrice,
                      });
                    }}
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                  >
                    <option value="MANDATORY">Bắt buộc</option>
                    <option value="VOLUNTARY">Tự nguyện</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium mb-1">Đơn vị tính</label>
                  <select
                    value={form.unit}
                    onChange={(e) => setForm({ ...form, unit: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                  >
                    <option value="M2">Theo m² (M2)</option>
                    <option value="PERSON">Theo người (PERSON)</option>
                    <option value="HOUSEHOLD">Theo hộ (HOUSEHOLD)</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">
                  {form.feeType === 'VOLUNTARY'
                    ? 'Mức đóng gợi ý (VNĐ ≥ 0, để 0đ nếu tùy tâm)'
                    : 'Đơn giá (VNĐ ≥ 0)'}
                </label>
                <input
                  type="number"
                  min={0}
                  step="100"
                  required
                  value={form.unitPrice}
                  onChange={(e) => setForm({ ...form, unitPrice: e.target.value })}
                  placeholder={form.feeType === 'VOLUNTARY' ? '0' : '12000'}
                  className="w-full px-3 py-2 border border-slate-300 rounded text-right"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Mô tả</label>
                <textarea
                  rows={2}
                  maxLength={500}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                />
                <span>
                  {form.feeType === 'VOLUNTARY'
                    ? 'Đang mở vận động đóng góp'
                    : 'Đang áp dụng (tự động đưa vào đợt thu nếu là phí Bắt buộc)'}
                </span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModal({ open: false, editing: null, voluntaryPreset: false })}
                  className="px-4 py-2 border border-slate-300 rounded"
                >
                  Hủy
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded font-medium">
                  Lưu khoản thu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL GHI NHẬN ĐÓNG GÓP TỰ NGUYỆN (CHO PHÉP 0Đ) */}
      {contribModal && selectedFund && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-300 w-full max-w-md p-6">
            <h2 className="text-base font-bold mb-1">Ghi nhận đóng góp tự nguyện</h2>
            <p className="text-xs text-slate-600 mb-4">
              Quỹ: <strong>{selectedFund.feeName}</strong> (Cho phép nhập 0đ nếu hộ không tham gia đóng góp)
            </p>
            {contribError && (
              <div className="mb-3 p-2.5 bg-red-50 border border-red-300 text-red-800 rounded">{contribError}</div>
            )}
            <form onSubmit={handleRecordContribution} className="space-y-3">
              <div>
                <label className="block font-medium mb-1">Hộ gia đình (đang cư trú)</label>
                <select
                  required
                  value={contribForm.householdId}
                  onChange={(e) => setContribForm({ ...contribForm, householdId: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                >
                  <option value="">-- Chọn căn hộ / chủ hộ --</option>
                  {activeHouseholds.map((h) => {
                    const alreadyDone = contributedHouseholdIds.has(h.id);
                    return (
                      <option key={h.id} value={h.id} disabled={alreadyDone}>
                        {h.apartmentCode} — {h.headName} {alreadyDone ? '(Đã ghi nhận)' : ''}
                      </option>
                    );
                  })}
                </select>
              </div>
              <div>
                <label className="block font-medium mb-1">Số tiền đóng góp (VNĐ ≥ 0)</label>
                <input
                  type="number"
                  min={0}
                  step="1000"
                  required
                  value={contribForm.amount}
                  onChange={(e) => setContribForm({ ...contribForm, amount: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded text-right font-semibold"
                />
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {QUICK_AMOUNTS.map((item) => (
                    <button
                      key={item.value}
                      type="button"
                      onClick={() => setContribForm({ ...contribForm, amount: String(item.value) })}
                      className={`px-2 py-1 text-xs rounded border ${
                        Number(contribForm.amount) === item.value
                          ? 'bg-blue-600 text-white border-blue-600'
                          : 'border-slate-300 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-medium mb-1">Ngày ghi nhận</label>
                  <input
                    type="date"
                    required
                    value={contribForm.contributionDate}
                    onChange={(e) => setContribForm({ ...contribForm, contributionDate: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded"
                  />
                </div>
                <div>
                  <label className="block font-medium mb-1">Hình thức</label>
                  <select
                    value={contribForm.paymentMethod}
                    onChange={(e) => setContribForm({ ...contribForm, paymentMethod: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                  >
                    <option value="CASH">Tiền mặt (CASH)</option>
                    <option value="VNPAY">Chuyển khoản / VNPAY</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block font-medium mb-1">Ghi chú</label>
                <input
                  type="text"
                  maxLength={500}
                  value={contribForm.note}
                  onChange={(e) => setContribForm({ ...contribForm, note: e.target.value })}
                  placeholder="VD: Hộ không tham gia / Đóng ủng hộ trực tiếp"
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setContribModal(false)}
                  className="px-4 py-2 border border-slate-300 rounded"
                >
                  Hủy
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded font-medium">
                  Xác nhận ghi nhận
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
