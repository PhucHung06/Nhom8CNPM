import { useEffect, useState } from 'react';
import { Car, FileCheck, ParkingSquare, Plus, Trash2, XCircle } from 'lucide-react';
import { parkingApi } from '../api/parkingApi';
import { householdApi } from '../api/householdApi';
import { getApiErrorMessage } from '../api/axiosClient';
import { formatVnd } from '../utils/formatters';

const VEHICLE_LABELS = { MOTORBIKE: 'Xe máy', CAR: 'Ô tô', BICYCLE: 'Xe đạp' };

export default function ParkingPage() {
  const [tab, setTab] = useState('slots');
  const [summary, setSummary] = useState({
    totalSlots: 0,
    occupiedSlots: 0,
    emptySlots: 0,
    activeVehicles: 0,
    activeContracts: 0,
  });
  const [slots, setSlots] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [contracts, setContracts] = useState([]);
  const [households, setHouseholds] = useState([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [slotModal, setSlotModal] = useState(false);
  const [slotForm, setSlotForm] = useState({ slotCode: '', zone: 'B1', vehicleType: 'MOTORBIKE', monthlyFee: 70000 });

  const [vehicleModal, setVehicleModal] = useState(false);
  const [vehicleForm, setVehicleForm] = useState({
    householdId: '',
    licensePlate: '',
    vehicleType: 'MOTORBIKE',
    brandModel: '',
    color: '',
  });

  const [contractModal, setContractModal] = useState(false);
  const [contractForm, setContractForm] = useState({ vehicleId: '', parkingSlotId: '', monthlyFee: '' });

  const loadAll = async () => {
    try {
      const [sumRes, slotRes, vehRes, conRes, hhRes] = await Promise.all([
        parkingApi.getSummary(),
        parkingApi.getSlots(),
        parkingApi.getVehicles(),
        parkingApi.getContracts(),
        householdApi.getAll({ status: 'ACTIVE' }),
      ]);
      setErrorMsg('');
      setSummary(sumRes.data);
      setSlots(slotRes.data || []);
      setVehicles(vehRes.data || []);
      setContracts(conRes.data || []);
      setHouseholds(hhRes.data || []);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể tải dữ liệu bãi đỗ xe'));
    }
  };

  useEffect(() => {
    void Promise.resolve().then(loadAll);
  }, []);

  const handleCreateSlot = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await parkingApi.createSlot({ ...slotForm, monthlyFee: Number(slotForm.monthlyFee) });
      setSlotModal(false);
      setSlotForm({ slotCode: '', zone: 'B1', vehicleType: 'MOTORBIKE', monthlyFee: 70000 });
      setSuccessMsg('Đã thêm lốt đỗ xe mới');
      await loadAll();
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể tạo lốt đỗ xe'));
    }
  };

  const handleDeleteSlot = async (slot) => {
    if (!window.confirm(`Xóa lốt đỗ "${slot.slotCode}"?`)) return;
    try {
      await parkingApi.deleteSlot(slot.id);
      setSuccessMsg(`Đã xóa lốt đỗ ${slot.slotCode}`);
      await loadAll();
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể xóa lốt đỗ'));
    }
  };

  const handleCreateVehicle = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await parkingApi.createVehicle({ ...vehicleForm, householdId: Number(vehicleForm.householdId) });
      setVehicleModal(false);
      setVehicleForm({ householdId: '', licensePlate: '', vehicleType: 'MOTORBIKE', brandModel: '', color: '' });
      setSuccessMsg('Đã đăng ký phương tiện');
      await loadAll();
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể đăng ký phương tiện'));
    }
  };

  const handleDeleteVehicle = async (v) => {
    if (!window.confirm(`Xóa phương tiện "${v.licensePlate}"?`)) return;
    try {
      await parkingApi.deleteVehicle(v.id);
      setSuccessMsg(`Đã xóa phương tiện ${v.licensePlate}`);
      await loadAll();
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể xóa phương tiện'));
    }
  };

  const handleCreateContract = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const payload = {
        vehicleId: Number(contractForm.vehicleId),
        parkingSlotId: Number(contractForm.parkingSlotId),
      };
      if (contractForm.monthlyFee !== '') payload.monthlyFee = Number(contractForm.monthlyFee);
      await parkingApi.createContract(payload);
      setContractModal(false);
      setContractForm({ vehicleId: '', parkingSlotId: '', monthlyFee: '' });
      setSuccessMsg('Đã tạo hợp đồng thuê lốt đỗ xe');
      await loadAll();
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể tạo hợp đồng bãi đỗ'));
    }
  };

  const handleTerminateContract = async (c) => {
    if (!window.confirm(`Thanh lý hợp đồng lốt ${c.slotCode} (${c.licensePlate})?`)) return;
    try {
      await parkingApi.terminateContract(c.id);
      setSuccessMsg(`Đã thanh lý hợp đồng lốt ${c.slotCode}`);
      await loadAll();
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể thanh lý hợp đồng'));
    }
  };

  return (
    <div className="space-y-5 bg-white text-black">
      <div>
        <h1 className="text-lg font-bold">Quản lý Bãi đỗ xe & Phương tiện</h1>
        <p className="text-slate-600">Quản lý lốt đỗ xe, đăng ký phương tiện và hợp đồng thuê chỗ đỗ</p>
      </div>

      {errorMsg && <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded">{errorMsg}</div>}
      {successMsg && <div className="p-3 bg-green-50 border border-green-300 text-green-800 rounded">{successMsg}</div>}

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <div className="p-3 border border-slate-200 rounded bg-slate-50">
          <div className="text-xs text-slate-500">Tổng số lốt</div>
          <div className="text-lg font-bold num-cell text-left">{summary.totalSlots}</div>
        </div>
        <div className="p-3 border border-slate-200 rounded bg-green-50">
          <div className="text-xs text-slate-600">Lốt còn trống</div>
          <div className="text-lg font-bold text-green-700 num-cell text-left">{summary.emptySlots}</div>
        </div>
        <div className="p-3 border border-slate-200 rounded bg-blue-50">
          <div className="text-xs text-slate-600">Đang sử dụng</div>
          <div className="text-lg font-bold text-blue-700 num-cell text-left">{summary.occupiedSlots}</div>
        </div>
        <div className="p-3 border border-slate-200 rounded bg-slate-50">
          <div className="text-xs text-slate-500">Phương tiện</div>
          <div className="text-lg font-bold num-cell text-left">{summary.activeVehicles}</div>
        </div>
        <div className="p-3 border border-slate-200 rounded bg-slate-50">
          <div className="text-xs text-slate-500">Hợp đồng hiệu lực</div>
          <div className="text-lg font-bold num-cell text-left">{summary.activeContracts}</div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
        <div className="flex gap-2">
          <button
            onClick={() => setTab('slots')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded font-medium ${
              tab === 'slots' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <ParkingSquare className="w-4 h-4" /> Lốt đỗ xe ({slots.length})
          </button>
          <button
            onClick={() => setTab('vehicles')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded font-medium ${
              tab === 'vehicles' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <Car className="w-4 h-4" /> Phương tiện ({vehicles.length})
          </button>
          <button
            onClick={() => setTab('contracts')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded font-medium ${
              tab === 'contracts' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700'
            }`}
          >
            <FileCheck className="w-4 h-4" /> Hợp đồng thuê ({contracts.length})
          </button>
        </div>

        {tab === 'slots' && (
          <button onClick={() => setSlotModal(true)} className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white rounded font-medium">
            <Plus className="w-4 h-4" /> Thêm lốt đỗ
          </button>
        )}
        {tab === 'vehicles' && (
          <button onClick={() => setVehicleModal(true)} className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white rounded font-medium">
            <Plus className="w-4 h-4" /> Đăng ký xe
          </button>
        )}
        {tab === 'contracts' && (
          <button onClick={() => setContractModal(true)} className="flex items-center gap-1.5 px-3 py-2 bg-blue-600 text-white rounded font-medium">
            <Plus className="w-4 h-4" /> Cấp lốt / Tạo hợp đồng
          </button>
        )}
      </div>

      {tab === 'slots' && (
        <div className="border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-slate-100 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 text-cell">Mã lốt</th>
                <th className="py-2.5 px-3 text-cell">Khu vực</th>
                <th className="py-2.5 px-3 text-cell">Loại xe</th>
                <th className="py-2.5 px-3 num-cell">Phí tháng (VNĐ)</th>
                <th className="py-2.5 px-3 text-cell">Trạng thái</th>
                <th className="py-2.5 px-3 text-center">Xóa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {slots.map((s) => (
                <tr key={s.id}>
                  <td className="py-2.5 px-3 text-cell font-mono font-bold text-blue-700">{s.slotCode}</td>
                  <td className="py-2.5 px-3 text-cell">{s.zone}</td>
                  <td className="py-2.5 px-3 text-cell">{VEHICLE_LABELS[s.vehicleType] || s.vehicleType}</td>
                  <td className="py-2.5 px-3 num-cell font-medium">{formatVnd(s.monthlyFee)}</td>
                  <td className="py-2.5 px-3 text-cell">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium ${
                        s.status === 'EMPTY' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                      }`}
                    >
                      {s.status === 'EMPTY' ? 'Còn trống' : 'Đang sử dụng'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      onClick={() => handleDeleteSlot(s)}
                      className="p-1.5 border border-red-200 text-red-600 rounded hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {slots.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    Chưa có dữ liệu lốt đỗ xe nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'vehicles' && (
        <div className="border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-slate-100 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 text-cell">Biển số</th>
                <th className="py-2.5 px-3 text-cell">Căn hộ</th>
                <th className="py-2.5 px-3 text-cell">Loại xe</th>
                <th className="py-2.5 px-3 text-cell">Hãng / Dòng xe</th>
                <th className="py-2.5 px-3 text-cell">Màu sắc</th>
                <th className="py-2.5 px-3 text-center">Xóa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {vehicles.map((v) => (
                <tr key={v.id}>
                  <td className="py-2.5 px-3 text-cell font-mono font-bold text-blue-700">{v.licensePlate}</td>
                  <td className="py-2.5 px-3 text-cell font-medium">{v.apartmentCode}</td>
                  <td className="py-2.5 px-3 text-cell">{VEHICLE_LABELS[v.vehicleType] || v.vehicleType}</td>
                  <td className="py-2.5 px-3 text-cell">{v.brandModel || '—'}</td>
                  <td className="py-2.5 px-3 text-cell">{v.color || '—'}</td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      onClick={() => handleDeleteVehicle(v)}
                      className="p-1.5 border border-red-200 text-red-600 rounded hover:bg-red-50"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {vehicles.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-slate-500">
                    Chưa có phương tiện nào được đăng ký
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'contracts' && (
        <div className="border border-slate-200 rounded-lg overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-slate-100 border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3 text-cell">Mã lốt</th>
                <th className="py-2.5 px-3 text-cell">Căn hộ</th>
                <th className="py-2.5 px-3 text-cell">Biển số</th>
                <th className="py-2.5 px-3 num-cell">Phí tháng (VNĐ)</th>
                <th className="py-2.5 px-3 text-cell">Ngày bắt đầu</th>
                <th className="py-2.5 px-3 text-cell">Trạng thái</th>
                <th className="py-2.5 px-3 text-center">Thanh lý</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {contracts.map((c) => (
                <tr key={c.id}>
                  <td className="py-2.5 px-3 text-cell font-mono font-bold text-blue-700">{c.slotCode}</td>
                  <td className="py-2.5 px-3 text-cell">{c.apartmentCode}</td>
                  <td className="py-2.5 px-3 text-cell font-mono">{c.licensePlate}</td>
                  <td className="py-2.5 px-3 num-cell font-bold">{formatVnd(c.monthlyFee)}</td>
                  <td className="py-2.5 px-3 text-cell">{c.startDate}</td>
                  <td className="py-2.5 px-3 text-cell">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium ${
                        c.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {c.status === 'ACTIVE' ? 'Hiệu lực' : 'Đã thanh lý'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    {c.status === 'ACTIVE' && (
                      <button
                        onClick={() => handleTerminateContract(c)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 border border-red-300 text-red-700 rounded text-xs hover:bg-red-50"
                      >
                        <XCircle className="w-3.5 h-3.5" /> Thanh lý
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {contracts.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    Chưa có hợp đồng thuê lốt đỗ xe nào
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {slotModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-300 w-full max-w-md p-6">
            <h2 className="text-base font-bold mb-4">Thêm lốt đỗ xe mới</h2>
            <form onSubmit={handleCreateSlot} className="space-y-3">
              <input
                required
                placeholder="Mã lốt (VD: B1-M01)"
                value={slotForm.slotCode}
                onChange={(e) => setSlotForm({ ...slotForm, slotCode: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded uppercase"
              />
              <input
                required
                placeholder="Khu vực (VD: B1)"
                value={slotForm.zone}
                onChange={(e) => setSlotForm({ ...slotForm, zone: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded"
              />
              <select
                value={slotForm.vehicleType}
                onChange={(e) => setSlotForm({ ...slotForm, vehicleType: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
              >
                <option value="MOTORBIKE">Xe máy</option>
                <option value="CAR">Ô tô</option>
                <option value="BICYCLE">Xe đạp</option>
              </select>
              <input
                type="number"
                required
                min={0}
                value={slotForm.monthlyFee}
                onChange={(e) => setSlotForm({ ...slotForm, monthlyFee: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setSlotModal(false)} className="px-4 py-2 border rounded">
                  Hủy
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded font-medium">
                  Lưu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {vehicleModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-300 w-full max-w-md p-6">
            <h2 className="text-base font-bold mb-4">Đăng ký phương tiện</h2>
            <form onSubmit={handleCreateVehicle} className="space-y-3">
              <select
                required
                value={vehicleForm.householdId}
                onChange={(e) => setVehicleForm({ ...vehicleForm, householdId: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
              >
                <option value="">-- Chọn hộ gia đình --</option>
                {households.map((h) => (
                  <option key={h.id} value={h.id}>
                    {h.apartmentCode} - {h.headName}
                  </option>
                ))}
              </select>
              <input
                required
                placeholder="Biển số xe (VD: 30A-12345)"
                value={vehicleForm.licensePlate}
                onChange={(e) => setVehicleForm({ ...vehicleForm, licensePlate: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded uppercase"
              />
              <select
                value={vehicleForm.vehicleType}
                onChange={(e) => setVehicleForm({ ...vehicleForm, vehicleType: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
              >
                <option value="MOTORBIKE">Xe máy</option>
                <option value="CAR">Ô tô</option>
                <option value="BICYCLE">Xe đạp</option>
              </select>
              <input
                placeholder="Hãng / Dòng xe"
                value={vehicleForm.brandModel}
                onChange={(e) => setVehicleForm({ ...vehicleForm, brandModel: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded"
              />
              <input
                placeholder="Màu sắc"
                value={vehicleForm.color}
                onChange={(e) => setVehicleForm({ ...vehicleForm, color: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setVehicleModal(false)} className="px-4 py-2 border rounded">
                  Hủy
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded font-medium">
                  Lưu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {contractModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-300 w-full max-w-md p-6">
            <h2 className="text-base font-bold mb-4">Cấp lốt & Tạo hợp đồng bãi đỗ</h2>
            <form onSubmit={handleCreateContract} className="space-y-3">
              <select
                required
                value={contractForm.vehicleId}
                onChange={(e) => setContractForm({ ...contractForm, vehicleId: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
              >
                <option value="">-- Chọn phương tiện --</option>
                {vehicles.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.licensePlate} ({v.apartmentCode} - {VEHICLE_LABELS[v.vehicleType]})
                  </option>
                ))}
              </select>
              <select
                required
                value={contractForm.parkingSlotId}
                onChange={(e) => setContractForm({ ...contractForm, parkingSlotId: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
              >
                <option value="">-- Chọn lốt đỗ còn trống --</option>
                {slots
                  .filter((s) => s.status === 'EMPTY')
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.slotCode} ({s.zone} - {VEHICLE_LABELS[s.vehicleType]} - {formatVnd(s.monthlyFee)})
                    </option>
                  ))}
              </select>
              <input
                type="number"
                min={0}
                placeholder="Phí tháng tùy chỉnh (để trống lấy theo lốt)"
                value={contractForm.monthlyFee}
                onChange={(e) => setContractForm({ ...contractForm, monthlyFee: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setContractModal(false)} className="px-4 py-2 border rounded">
                  Hủy
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded font-medium">
                  Tạo hợp đồng
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}