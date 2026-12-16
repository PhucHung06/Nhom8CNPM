import { useCallback, useEffect, useMemo, useState } from 'react';
import { Building2, Layers, Pencil, Plus, Search, TableProperties, Trash2 } from 'lucide-react';
import { apartmentApi } from '../api/apartmentApi';
import { getApiErrorMessage } from '../api/axiosClient';

const ZONES = [
  { key: 'ALL', label: 'Tất cả 30 tầng', minFloor: 1, maxFloor: 30, prefix: '' },
  { key: 'KIOT', label: 'Tầng 1 • Kiot', minFloor: 1, maxFloor: 1, prefix: 'K01' },
  { key: 'PODIUM', label: 'Tầng 2–5 • Khối đế', minFloor: 2, maxFloor: 5, prefix: 'D02–D05' },
  { key: 'RESIDENTIAL', label: 'Tầng 6–29 • Nhà ở', minFloor: 6, maxFloor: 29, prefix: 'P06–P29' },
  { key: 'PENTHOUSE', label: 'Tầng 30 • Penthouse', minFloor: 30, maxFloor: 30, prefix: 'PH30' },
];

const DEFAULT_FLOOR_TEMPLATES = {
  KIOT: [60, 60, 60, 60, 60, 60], // 6 kiot x 60m2 = 360m2
  PODIUM: [90, 90, 90, 90], // 4 lô khối đế x 90m2 = 360m2
  RESIDENTIAL: [60, 65, 70, 75, 85], // 5 căn hộ ở = 355m2
  PENTHOUSE: [175, 175], // 2 penthouse = 350m2
};

function getFloorZoneInfo(floor) {
  const f = Number(floor);
  if (f === 1) return { key: 'KIOT', name: 'Kiot thương mại', badgeCls: 'bg-purple-100 text-purple-800', prefix: 'K01' };
  if (f >= 2 && f <= 5) {
    return {
      key: 'PODIUM',
      name: 'Khối đế dịch vụ',
      badgeCls: 'bg-amber-100 text-amber-800',
      prefix: `D${String(f).padStart(2, '0')}`,
    };
  }
  if (f >= 6 && f <= 29) {
    return {
      key: 'RESIDENTIAL',
      name: 'Căn hộ nhà ở',
      badgeCls: 'bg-blue-100 text-blue-800',
      prefix: `P${String(f).padStart(2, '0')}`,
    };
  }
  if (f === 30) {
    return { key: 'PENTHOUSE', name: 'Penthouse', badgeCls: 'bg-rose-100 text-rose-800', prefix: 'PH30' };
  }
  return { key: 'OTHER', name: 'Khác', badgeCls: 'bg-slate-100 text-slate-700', prefix: '' };
}

function buildBatchRows(fromFloor, toFloor, customAreas) {
  const rows = [];
  const start = Math.max(1, Math.min(30, Number(fromFloor) || 1));
  const end = Math.max(start, Math.min(30, Number(toFloor) || start));

  for (let f = start; f <= end; f += 1) {
    const zone = getFloorZoneInfo(f);
    const areas = customAreas && customAreas.length > 0 ? customAreas : DEFAULT_FLOOR_TEMPLATES[zone.key] || [65];
    areas.forEach((area, idx) => {
      const roomNo = String(idx + 1).padStart(2, '0');
      rows.push({
        apartmentCode: `${zone.prefix}${roomNo}`,
        floor: f,
        area: Number(area),
        zoneName: zone.name,
        status: 'AVAILABLE',
      });
    });
  }
  return rows;
}

export default function ApartmentsPage() {
  const [apartments, setApartments] = useState([]);
  const [selectedZone, setSelectedZone] = useState('ALL');
  const [filters, setFilters] = useState({ keyword: '', status: 'ALL', floor: '' });
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [modalError, setModalError] = useState('');

  // Modal thêm / sửa 1 căn hộ
  const [singleModal, setSingleModal] = useState({ open: false, editing: null });
  const [singleForm, setSingleForm] = useState({
    apartmentCode: 'P0601',
    floor: 6,
    area: 65,
    status: 'AVAILABLE',
  });

  // Modal sinh hàng loạt theo bảng
  const [batchOpen, setBatchOpen] = useState(false);
  const [batchConfig, setBatchConfig] = useState({
    preset: 'ALL_BUILDING',
    fromFloor: 6,
    toFloor: 29,
    areasText: '60, 65, 70, 75, 85',
  });
  const [batchSubmitting, setBatchSubmitting] = useState(false);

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

  // Thống kê tổng hợp theo 4 phân khu
  const zoneSummary = useMemo(() => {
    return ZONES.filter((z) => z.key !== 'ALL').map((z) => {
      const items = apartments.filter((a) => a.floor >= z.minFloor && a.floor <= z.maxFloor);
      const occupied = items.filter((a) => a.status === 'OCCUPIED').length;
      const totalArea = items.reduce((sum, a) => sum + Number(a.area || 0), 0);
      return {
        ...z,
        total: items.length,
        occupied,
        available: items.length - occupied,
        totalArea,
      };
    });
  }, [apartments]);

  // Lọc theo tab phân khu & gom nhóm theo tầng
  const groupedByFloor = useMemo(() => {
    const zoneDef = ZONES.find((z) => z.key === selectedZone) || ZONES[0];
    const filtered = apartments.filter(
      (a) => a.floor >= zoneDef.minFloor && a.floor <= zoneDef.maxFloor
    );

    const map = new Map();
    filtered.forEach((apt) => {
      if (!map.has(apt.floor)) map.set(apt.floor, []);
      map.get(apt.floor).push(apt);
    });

    return Array.from(map.entries())
      .sort((a, b) => a[0] - b[0])
      .map(([floor, rooms]) => ({
        floor,
        zone: getFloorZoneInfo(floor),
        rooms: rooms.sort((x, y) => x.apartmentCode.localeCompare(y.apartmentCode)),
        totalArea: rooms.reduce((s, r) => s + Number(r.area || 0), 0),
        availableCount: rooms.filter((r) => r.status === 'AVAILABLE').length,
      }));
  }, [apartments, selectedZone]);

  // Danh sách xem trước cho Modal tạo hàng loạt
  const batchPreviewRows = useMemo(() => {
    if (batchConfig.preset === 'ALL_BUILDING') {
      return [
        ...buildBatchRows(1, 1, DEFAULT_FLOOR_TEMPLATES.KIOT),
        ...buildBatchRows(2, 5, DEFAULT_FLOOR_TEMPLATES.PODIUM),
        ...buildBatchRows(6, 29, DEFAULT_FLOOR_TEMPLATES.RESIDENTIAL),
        ...buildBatchRows(30, 30, DEFAULT_FLOOR_TEMPLATES.PENTHOUSE),
      ];
    }
    const parsedAreas = batchConfig.areasText
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => !Number.isNaN(n) && n > 0);
    return buildBatchRows(batchConfig.fromFloor, batchConfig.toFloor, parsedAreas);
  }, [batchConfig]);

  const handlePresetChange = (preset) => {
    if (preset === 'ALL_BUILDING') {
      setBatchConfig({ preset, fromFloor: 1, toFloor: 30, areasText: 'Theo chuẩn từng phân khu' });
    } else if (preset === 'KIOT') {
      setBatchConfig({ preset, fromFloor: 1, toFloor: 1, areasText: '60, 60, 60, 60, 60, 60' });
    } else if (preset === 'PODIUM') {
      setBatchConfig({ preset, fromFloor: 2, toFloor: 5, areasText: '90, 90, 90, 90' });
    } else if (preset === 'RESIDENTIAL') {
      setBatchConfig({ preset, fromFloor: 6, toFloor: 29, areasText: '60, 65, 70, 75, 85' });
    } else if (preset === 'PENTHOUSE') {
      setBatchConfig({ preset, fromFloor: 30, toFloor: 30, areasText: '175, 175' });
    }
  };

  const handleBatchSubmit = async (e) => {
    e.preventDefault();
    setModalError('');
    setSuccessMsg('');
    setBatchSubmitting(true);
    try {
      const payload = batchPreviewRows.map((r) => ({
        apartmentCode: r.apartmentCode,
        floor: r.floor,
        area: r.area,
        status: 'AVAILABLE',
      }));
      const res = await apartmentApi.batchCreate(payload);
      const createdCount = Array.isArray(res.data) ? res.data.length : payload.length;
      setBatchOpen(false);
      setSuccessMsg(`Đã khởi tạo thành công ${createdCount} phòng mới (các mã trùng đã được tự động giữ nguyên).`);
      loadApartments();
    } catch (err) {
      setModalError(getApiErrorMessage(err, 'Không thể khởi tạo hàng loạt danh sách phòng'));
    } finally {
      setBatchSubmitting(false);
    }
  };

  const openCreateSingle = () => {
    setSingleForm({ apartmentCode: 'P0601', floor: 6, area: 65, status: 'AVAILABLE' });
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
      apartmentCode: prev.editing ? prev.apartmentCode : `${zone.prefix}01`,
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
    <div className="space-y-5 bg-white text-black">
      {/* Tiêu đề & Nút thao tác */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold">Quản lý Căn hộ & Mặt bằng 30 tầng (PB-003)</h1>
          <p className="text-slate-600">
            Chung cư BlueMoon (450 m²/sàn): Tầng 1 Kiot • Tầng 2–5 Khối đế • Tầng 6–29 Nhà ở • Tầng 30 Penthouse
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setModalError('');
              setBatchOpen(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-medium"
          >
            <TableProperties className="w-4 h-4" /> Khởi tạo bảng hàng loạt
          </button>
          <button
            onClick={openCreateSingle}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium"
          >
            <Plus className="w-4 h-4" /> Thêm phòng lẻ
          </button>
        </div>
      </div>

      {errorMsg && <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded">{errorMsg}</div>}
      {successMsg && <div className="p-3 bg-green-50 border border-green-300 text-green-800 rounded">{successMsg}</div>}

      {/* Bảng tổng hợp quy mô 4 phân khu */}
      <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white">
        <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 font-bold flex items-center gap-2">
          <Building2 className="w-4 h-4 text-blue-600" /> Bảng tổng hợp cơ cấu mặt bằng tòa nhà BlueMoon
        </div>
        <table className="w-full border-collapse text-sm">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="py-2 px-3 text-left">Phân khu chức năng</th>
              <th className="py-2 px-3 text-left">Quy ước mã phòng</th>
              <th className="py-2 px-3 text-right">Tổng số phòng</th>
              <th className="py-2 px-3 text-right">Đang ở (OCCUPIED)</th>
              <th className="py-2 px-3 text-right">Còn trống (AVAILABLE)</th>
              <th className="py-2 px-3 text-right">Tổng diện tích (m²)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {zoneSummary.map((z) => (
              <tr
                key={z.key}
                onClick={() => setSelectedZone(z.key)}
                className={`cursor-pointer hover:bg-blue-50/50 ${selectedZone === z.key ? 'bg-blue-50/70' : ''}`}
              >
                <td className="py-2 px-3 font-medium">{z.label}</td>
                <td className="py-2 px-3 font-mono text-xs text-slate-700">{z.prefix}XX</td>
                <td className="py-2 px-3 text-right font-semibold">{z.total}</td>
                <td className="py-2 px-3 text-right text-blue-700 font-medium">{z.occupied}</td>
                <td className="py-2 px-3 text-right text-green-700 font-medium">{z.available}</td>
                <td className="py-2 px-3 text-right font-mono">{z.totalArea.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Tab chọn phân khu & Thanh tìm kiếm */}
      <div className="space-y-3 bg-slate-50 p-3 border border-slate-200 rounded-lg">
        <div className="flex flex-wrap gap-2">
          {ZONES.map((z) => (
            <button
              key={z.key}
              onClick={() => setSelectedZone(z.key)}
              className={`px-3 py-1.5 rounded text-xs font-medium border ${
                selectedZone === z.key
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-100'
              }`}
            >
              {z.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="relative md:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={filters.keyword}
              onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
              placeholder="Tìm theo mã phòng (VD: K0101, D0201, P0601, PH3001)..."
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded bg-white"
            />
          </div>
          <select
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            className="px-3 py-2 border border-slate-300 rounded bg-white"
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="AVAILABLE">Còn trống (AVAILABLE)</option>
            <option value="OCCUPIED">Đang ở (OCCUPIED)</option>
          </select>
          <input
            type="number"
            min={1}
            max={30}
            value={filters.floor}
            onChange={(e) => setFilters({ ...filters, floor: e.target.value })}
            placeholder="Lọc theo tầng (1–30)..."
            className="px-3 py-2 border border-slate-300 rounded bg-white"
          />
        </div>
      </div>

      {/* Bảng danh sách gom nhóm theo từng tầng */}
      {groupedByFloor.length === 0 ? (
        <div className="p-8 border border-slate-200 rounded-lg text-center text-slate-500">
          Chưa có dữ liệu phòng trong phân khu này. Bấm <strong>Khởi tạo bảng hàng loạt</strong> ở góc trên để sinh tự động.
        </div>
      ) : (
        <div className="space-y-4">
          {groupedByFloor.map((group) => (
            <div key={group.floor} className="border border-slate-200 rounded-lg overflow-x-auto bg-white">
              <div className="px-4 py-2.5 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold">
                  <Layers className="w-4 h-4 text-blue-600" />
                  <span>Tầng {String(group.floor).padStart(2, '0')}</span>
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${group.zone.badgeCls}`}>
                    {group.zone.name}
                  </span>
                </div>
                <div className="text-xs text-slate-600 flex items-center gap-4">
                  <span>
                    Tổng số: <strong>{group.rooms.length}</strong> phòng
                  </span>
                  <span>
                    Diện tích sử dụng: <strong>{group.totalArea.toFixed(1)} / 450 m²</strong>
                  </span>
                  <span>
                    Còn trống: <strong className="text-green-700">{group.availableCount}/{group.rooms.length}</strong>
                  </span>
                </div>
              </div>

              <table className="w-full border-collapse">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="py-2 px-3 text-left">Mã phòng</th>
                    <th className="py-2 px-3 text-left">Tầng</th>
                    <th className="py-2 px-3 text-right">Diện tích (m²)</th>
                    <th className="py-2 px-3 text-left">Trạng thái</th>
                    <th className="py-2 px-3 text-left">Chủ hộ / Đơn vị thuê</th>
                    <th className="py-2 px-3 text-right">Nhân khẩu</th>
                    <th className="py-2 px-3 text-right">Thao tác</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {group.rooms.map((apt) => (
                    <tr key={apt.id} className="hover:bg-slate-50">
                      <td className="py-2 px-3 font-mono font-bold text-blue-700">{apt.apartmentCode}</td>
                      <td className="py-2 px-3">{apt.floor}</td>
                      <td className="py-2 px-3 text-right font-mono">{Number(apt.area).toFixed(1)}</td>
                      <td className="py-2 px-3">
                        <span
                          className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${
                            apt.status === 'OCCUPIED'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-green-100 text-green-800'
                          }`}
                        >
                          {apt.status === 'OCCUPIED' ? 'Đang ở (OCCUPIED)' : 'Còn trống (AVAILABLE)'}
                        </span>
                      </td>
                      <td className="py-2 px-3">
                        {apt.headName ? (
                          <span>
                            {apt.headName} {apt.headPhone ? `(${apt.headPhone})` : ''}
                          </span>
                        ) : (
                          <span className="text-slate-400">Chưa có hộ</span>
                        )}
                      </td>
                      <td className="py-2 px-3 text-right">{apt.residentCount ?? 0}</td>
                      <td className="py-2 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            onClick={() => openEditSingle(apt)}
                            className="p-1.5 border border-slate-300 rounded hover:bg-slate-100"
                            title="Sửa thông tin phòng"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(apt)}
                            className="p-1.5 border border-red-200 text-red-600 rounded hover:bg-red-50"
                            title="Xóa phòng"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      )}

      {/* Modal 1: Khởi tạo hàng loạt theo bảng quy chuẩn */}
      {batchOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-300 w-full max-w-3xl p-6 max-h-[90vh] flex flex-col">
            <h2 className="text-base font-bold mb-1">Khởi tạo bảng mặt bằng chung cư BlueMoon (30 tầng)</h2>
            <p className="text-xs text-slate-600 mb-4">
              Hệ thống tự động sinh mã phòng theo đúng quy ước tầng và bỏ qua các mã đã có trong cơ sở dữ liệu.
            </p>

            {modalError && (
              <div className="mb-3 p-2.5 bg-red-50 border border-red-300 text-red-800 rounded">{modalError}</div>
            )}

            <form onSubmit={handleBatchSubmit} className="space-y-4 flex-1 overflow-hidden flex flex-col">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-slate-50 p-3 rounded border border-slate-200">
                <div>
                  <label className="block text-xs font-medium mb-1">Mẫu phân khu</label>
                  <select
                    value={batchConfig.preset}
                    onChange={(e) => handlePresetChange(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                  >
                    <option value="ALL_BUILDING">Toàn bộ tòa nhà (30 tầng - 144 phòng)</option>
                    <option value="KIOT">Chỉ Tầng 1 - Kiot (6 phòng)</option>
                    <option value="PODIUM">Chỉ Tầng 2–5 - Khối đế (16 phòng)</option>
                    <option value="RESIDENTIAL">Chỉ Tầng 6–29 - Nhà ở (120 căn)</option>
                    <option value="PENTHOUSE">Chỉ Tầng 30 - Penthouse (2 căn)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Từ tầng $\rightarrow$ Đến tầng</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      min={1}
                      max={30}
                      disabled={batchConfig.preset === 'ALL_BUILDING'}
                      value={batchConfig.fromFloor}
                      onChange={(e) => setBatchConfig({ ...batchConfig, fromFloor: Number(e.target.value) })}
                      className="w-full px-2.5 py-2 border border-slate-300 rounded bg-white disabled:bg-slate-100"
                    />
                    <span>-</span>
                    <input
                      type="number"
                      min={1}
                      max={30}
                      disabled={batchConfig.preset === 'ALL_BUILDING'}
                      value={batchConfig.toFloor}
                      onChange={(e) => setBatchConfig({ ...batchConfig, toFloor: Number(e.target.value) })}
                      className="w-full px-2.5 py-2 border border-slate-300 rounded bg-white disabled:bg-slate-100"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium mb-1">Diện tích các phòng/sàn (m²)</label>
                  <input
                    type="text"
                    disabled={batchConfig.preset === 'ALL_BUILDING'}
                    value={batchConfig.areasText}
                    onChange={(e) => setBatchConfig({ ...batchConfig, areasText: e.target.value })}
                    placeholder="VD: 60, 65, 70, 75, 85"
                    className="w-full px-3 py-2 border border-slate-300 rounded bg-white disabled:bg-slate-100"
                  />
                </div>
              </div>

              {/* Bảng xem trước danh sách phòng sẽ tạo */}
              <div className="border border-slate-200 rounded overflow-y-auto flex-1">
                <div className="px-3 py-2 bg-slate-100 border-b border-slate-200 text-xs font-bold flex justify-between">
                  <span>Bảng xem trước danh sách sẽ khởi tạo</span>
                  <span className="text-blue-700">Tổng cộng: {batchPreviewRows.length} phòng</span>
                </div>
                <table className="w-full border-collapse text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 sticky top-0">
                    <tr>
                      <th className="py-2 px-3 text-left">STT</th>
                      <th className="py-2 px-3 text-left">Mã phòng</th>
                      <th className="py-2 px-3 text-left">Tầng</th>
                      <th className="py-2 px-3 text-left">Phân khu</th>
                      <th className="py-2 px-3 text-right">Diện tích (m²)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {batchPreviewRows.map((row, idx) => (
                      <tr key={row.apartmentCode}>
                        <td className="py-1.5 px-3 text-slate-500">{idx + 1}</td>
                        <td className="py-1.5 px-3 font-mono font-bold text-blue-700">{row.apartmentCode}</td>
                        <td className="py-1.5 px-3">Tầng {row.floor}</td>
                        <td className="py-1.5 px-3">{row.zoneName}</td>
                        <td className="py-1.5 px-3 text-right font-mono">{row.area.toFixed(1)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setBatchOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={batchSubmitting || batchPreviewRows.length === 0}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-medium disabled:opacity-50"
                >
                  {batchSubmitting ? 'Đang khởi tạo...' : `Khởi tạo ${batchPreviewRows.length} phòng`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal 2: Thêm / Sửa một phòng đơn lẻ */}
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
                  Phân khu: <strong>{getFloorZoneInfo(singleForm.floor).name}</strong> • Tiền tố chuẩn:{' '}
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
                <label className="block font-medium mb-1">Diện tích (m² — tối đa 450 m²)</label>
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
                    <option value="AVAILABLE">Còn trống (AVAILABLE)</option>
                    <option value="OCCUPIED">Đang ở (OCCUPIED)</option>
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