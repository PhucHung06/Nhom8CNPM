import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { apartmentApi } from '../api/apartmentApi';
import { getApiErrorMessage } from '../api/axiosClient';

const ZONES = [
  { key: 'ALL', label: 'Tất cả', minFloor: 1, maxFloor: 30 },
  { key: 'KIOT', label: 'Kiot', minFloor: 1, maxFloor: 1 },
  { key: 'PODIUM', label: 'Khối đế', minFloor: 2, maxFloor: 5 },
  { key: 'RESIDENTIAL', label: 'Nhà ở', minFloor: 6, maxFloor: 29 },
  { key: 'PENTHOUSE', label: 'Penthouse', minFloor: 30, maxFloor: 30 },
];

const PAGE_SIZE = 20;

function getFloorZoneInfo(floor) {
  const f = Number(floor);
  if (f === 1) return { name: 'Kiot', prefix: 'K01' };
  if (f >= 2 && f <= 5) return { name: 'Khối đế', prefix: `D${String(f).padStart(2, '0')}` };
  if (f >= 6 && f <= 29) return { name: 'Nhà ở', prefix: `P${String(f).padStart(2, '0')}` };
  if (f === 30) return { name: 'Penthouse', prefix: 'PH30' };
  return { name: 'Khác', prefix: '' };
}

export default function ApartmentsPage() {
  const [apartments, setApartments] = useState([]);
  const [selectedZone, setSelectedZone] = useState('ALL');
  const [filters, setFilters] = useState({ keyword: '', status: 'ALL', floor: '' });
  const [page, setPage] = useState(1);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [modalError, setModalError] = useState('');

  const [singleModal, setSingleModal] = useState({ open: false, editing: null });
  const [singleForm, setSingleForm] = useState({
    apartmentCode: 'P0601',
    floor: 6,
    area: 65,
    status: 'AVAILABLE',
  });

  const loadApartments = useCallback(async () => {
    try {
      const params = {};
      if (filters.keyword.trim()) params.keyword = filters.keyword.trim();
      if (filters.status !== 'ALL') params.status = filters.status;
      if (filters.floor) params.floor = Number(filters.floor);

      const res = await apartmentApi.getAll(params);
      setApartments(res.data || []);
      setErrorMsg('');
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể tải danh sách căn hộ'));
    }
  }, [filters]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadApartments();
    }, 150);
    return () => clearTimeout(timer);
  }, [loadApartments]);

  const zoneCounts = useMemo(() => {
    const counts = {};
    ZONES.forEach((z) => {
      counts[z.key] = apartments.filter((a) => a.floor >= z.minFloor && a.floor <= z.maxFloor).length;
    });
    return counts;
  }, [apartments]);

  const filteredApartments = useMemo(() => {
    const zoneDef = ZONES.find((z) => z.key === selectedZone) || ZONES[0];
    return apartments
      .filter((a) => a.floor >= zoneDef.minFloor && a.floor <= zoneDef.maxFloor)
      .sort((a, b) => a.floor - b.floor || a.apartmentCode.localeCompare(b.apartmentCode));
  }, [apartments, selectedZone]);

  const totalPages = Math.max(1, Math.ceil(filteredApartments.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filteredApartments.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const openCreateSingle = () => {
    setSingleForm({ apartmentCode: 'P0301', floor: 3, area: 65, status: 'AVAILABLE' });
    setModalError('');
    setSingleModal({ open: true, editing: null });
  };

  const openEditSingle = (apt) => {
    setSingleForm({
      apartmentCode: apt.apartmentCode,
      floor: apt.floor,
      area: apt.area,
      status: apt.status,
    });
    setModalError('');
    setSingleModal({ open: true, editing: apt });
  };

  const handleSingleFloorChange = (val) => {
    const f = Number(val);
    const zone = getFloorZoneInfo(f);
    setSingleForm((prev) => ({
      ...prev,
      floor: val,
      apartmentCode: singleModal.editing ? prev.apartmentCode : `${zone.prefix}01`,
    }));
  };

  const handleSingleSubmit = async (e) => {
    e.preventDefault();
    setModalError('');
    setSuccessMsg('');
    try {
      const payload = {
        apartmentCode: singleForm.apartmentCode.trim().toUpperCase(),
        floor: Number(singleForm.floor),
        area: Number(singleForm.area),
        status: singleForm.status,
      };
      if (singleModal.editing) {
        await apartmentApi.update(singleModal.editing.id, payload);
        setSuccessMsg(`Đã cập nhật thông tin phòng ${payload.apartmentCode}`);
      } else {
        await apartmentApi.create(payload);
        setSuccessMsg(`Đã thêm phòng ${payload.apartmentCode}`);
      }
      setSingleModal({ open: false, editing: null });
      loadApartments();
    } catch (err) {
      setModalError(getApiErrorMessage(err, 'Không thể lưu thông tin căn hộ'));
    }
  };

  const handleDelete = async (apt) => {
    if (!window.confirm(`Xác nhận xóa phòng ${apt.apartmentCode} (Tầng ${apt.floor})?`)) return;
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await apartmentApi.remove(apt.id);
      setSuccessMsg(`Đã xóa phòng ${apt.apartmentCode}`);
      loadApartments();
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể xóa phòng'));
    }
  };

  return (
    <div className="space-y-4 bg-white text-black">
      {errorMsg && <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded-md">{errorMsg}</div>}
      {successMsg && <div className="p-3 bg-green-50 border border-green-300 text-green-800 rounded-md">{successMsg}</div>}

      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap gap-1.5">
          {ZONES.map((z) => (
            <button
              key={z.key}
              onClick={() => {
                setSelectedZone(z.key);
                setPage(1);
              }}
              className={`px-2.5 py-1 rounded-md text-xs font-medium border transition whitespace-nowrap ${
                selectedZone === z.key
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
              }`}
            >
              {z.label} ({zoneCounts[z.key] ?? 0})
            </button>
          ))}
        </div>

        <button
          onClick={openCreateSingle}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md font-medium whitespace-nowrap"
        >
          <Plus className="w-4 h-4" /> Thêm phòng
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={filters.keyword}
            onChange={(e) => {
              setFilters({ ...filters, keyword: e.target.value });
              setPage(1);
            }}
            placeholder="Tìm theo mã phòng..."
            className="w-full pl-9 pr-3 py-1.5 border border-slate-300 rounded-md bg-white"
          />
        </div>
        <select
          value={filters.status}
          onChange={(e) => {
            setFilters({ ...filters, status: e.target.value });
            setPage(1);
          }}
          className="px-3 py-1.5 border border-slate-300 rounded-md bg-white"
        >
          <option value="ALL">Tất cả trạng thái</option>
          <option value="AVAILABLE">Còn trống</option>
          <option value="OCCUPIED">Đang ở</option>
        </select>
        <input
          type="number"
          min={1}
          max={30}
          value={filters.floor}
          onChange={(e) => {
            setFilters({ ...filters, floor: e.target.value });
            setPage(1);
          }}
          placeholder="Tầng 1–30"
          className="w-28 px-3 py-1.5 border border-slate-300 rounded-md bg-white"
        />
      </div>

      <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white">
        <table className="w-full border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-3 text-cell">Mã phòng</th>
              <th className="py-2.5 px-3 text-cell">Khu / Tầng</th>
              <th className="py-2.5 px-3 num-cell">Diện tích (m²)</th>
              <th className="py-2.5 px-3 text-cell">Trạng thái</th>
              <th className="py-2.5 px-3 text-cell">Chủ hộ</th>
              <th className="py-2.5 px-3 num-cell">Nhân khẩu</th>
              <th className="py-2.5 px-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {paginated.map((apt) => (
              <tr key={apt.id} className="hover:bg-slate-50">
                <td className="py-2.5 px-3 text-cell font-mono font-semibold text-blue-700 whitespace-nowrap">
                  {apt.apartmentCode}
                </td>
                <td className="py-2.5 px-3 text-cell whitespace-nowrap">
                  {getFloorZoneInfo(apt.floor).name} · Tầng {apt.floor}
                </td>
                <td className="py-2.5 px-3 num-cell whitespace-nowrap">{Number(apt.area).toFixed(1)}</td>
                <td className="py-2.5 px-3 text-cell whitespace-nowrap">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${
                      apt.status === 'OCCUPIED'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-green-100 text-green-800'
                    }`}
                  >
                    {apt.status === 'OCCUPIED' ? 'Đang ở' : 'Còn trống'}
                  </span>
                </td>
                <td className="py-2.5 px-3 text-cell whitespace-nowrap">
                  {apt.headName ? (
                    <span>
                      {apt.headName} {apt.headPhone ? `(${apt.headPhone})` : ''}
                    </span>
                  ) : (
                    <span className="text-slate-400">—</span>
                  )}
                </td>
                <td className="py-2.5 px-3 num-cell whitespace-nowrap">{apt.residentCount ?? 0}</td>
                <td className="py-2.5 px-3 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      onClick={() => openEditSingle(apt)}
                      className="p-1.5 border border-slate-300 rounded hover:bg-slate-100"
                      title="Sửa"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(apt)}
                      className="p-1.5 border border-red-200 text-red-600 rounded hover:bg-red-50"
                      title="Xóa"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {paginated.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-500">
                  Không có phòng nào phù hợp
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-xs text-slate-600">
          <span>
            Hiển thị {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filteredApartments.length)} /{' '}
            {filteredApartments.length} phòng
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage(Math.max(1, safePage - 1))}
              className="p-1.5 border border-slate-300 rounded disabled:opacity-40 hover:bg-slate-50"
              aria-label="Trang trước"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span>
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage(Math.min(totalPages, safePage + 1))}
              className="p-1.5 border border-slate-300 rounded disabled:opacity-40 hover:bg-slate-50"
              aria-label="Trang sau"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {singleModal.open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-300 w-full max-w-md p-6">
            <h2 className="text-base font-bold mb-4">
              {singleModal.editing ? `Cập nhật phòng ${singleModal.editing.apartmentCode}` : 'Thêm phòng mới'}
            </h2>
            {modalError && (
              <div className="mb-3 p-2.5 bg-red-50 border border-red-300 text-red-800 rounded">{modalError}</div>
            )}
            <form onSubmit={handleSingleSubmit} className="space-y-3">
              <div>
                <label className="block font-medium mb-1">Số tầng (1–30)</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={30}
                  value={singleForm.floor}
                  onChange={(e) => handleSingleFloorChange(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
                <p className="text-xs text-slate-500 mt-1">
                  Khu: <strong>{getFloorZoneInfo(singleForm.floor).name}</strong> · Tiền tố:{' '}
                  <code className="font-mono">{getFloorZoneInfo(singleForm.floor).prefix}XX</code>
                </p>
              </div>
              <div>
                <label className="block font-medium mb-1">Mã phòng</label>
                <input
                  type="text"
                  required
                  value={singleForm.apartmentCode}
                  onChange={(e) => setSingleForm({ ...singleForm, apartmentCode: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded font-mono uppercase"
                />
              </div>
              <div>
                <label className="block font-medium mb-1">Diện tích (m²)</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  min={1}
                  max={450}
                  value={singleForm.area}
                  onChange={(e) => setSingleForm({ ...singleForm, area: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              {singleModal.editing && (
                <div>
                  <label className="block font-medium mb-1">Trạng thái</label>
                  <select
                    value={singleForm.status}
                    onChange={(e) => setSingleForm({ ...singleForm, status: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                  >
                    <option value="AVAILABLE">Còn trống</option>
                    <option value="OCCUPIED">Đang ở</option>
                  </select>
                </div>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSingleModal({ open: false, editing: null })}
                  className="px-4 py-2 border border-slate-300 rounded"
                >
                  Hủy
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded font-medium">
                  Lưu thông tin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
