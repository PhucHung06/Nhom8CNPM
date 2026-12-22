import { useEffect, useState } from 'react';
import { Bell, Building2, Car, CheckCheck, CreditCard, Eye, Pencil, Plus, Receipt, Trash2, Users, Zap } from 'lucide-react';
import { residentApi } from '../api/residentApi';
import { getApiErrorMessage } from '../api/axiosClient';
import { formatDateTime, formatNumber, formatVnd } from '../utils/formatters';

const SERVICE_NAMES = {
  ELECTRICITY: 'Điện (kWh)',
  WATER: 'Nước (m³)',
  INTERNET: 'Internet',
};

const VEHICLE_TYPE_LABELS = {
  MOTORBIKE: 'Xe máy',
  CAR: 'Ô tô',
  BICYCLE: 'Xe đạp',
};

const TRANSACTION_STATUS_LABELS = {
  SUCCESS: { text: 'Thành công', cls: 'bg-green-100 text-green-800' },
  PENDING: { text: 'Đang chờ', cls: 'bg-amber-100 text-amber-800' },
  FAILED: { text: 'Thất bại', cls: 'bg-red-100 text-red-800' },
};

const PAYMENT_METHOD_LABELS = {
  CASH: 'Tiền mặt',
  VNPAY: 'VNPAY',
  BANK_TRANSFER: 'Chuyển khoản',
};

export default function ResidentHomePage() {
  const [activeTab, setActiveTab] = useState('household');
  const [data, setData] = useState({ assigned: false, household: null, residents: [] });
  const [utilities, setUtilities] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [parkingContracts, setParkingContracts] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [vehicleModal, setVehicleModal] = useState({ open: false, editing: null });
  const [vehicleForm, setVehicleForm] = useState({
    licensePlate: '',
    vehicleType: 'MOTORBIKE',
    brandModel: '',
    color: '',
  });
  const [vehicleModalError, setVehicleModalError] = useState('');
  const [detailModal, setDetailModal] = useState({ open: false, invoice: null });
  const [payingInvoiceId, setPayingInvoiceId] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    let mounted = true;
    Promise.all([residentApi.getMyHousehold(), residentApi.getMyNotifications()])
      .then(([hhRes, notifRes]) => {
        if (mounted) {
          setData(hhRes.data);
          setNotifications(notifRes.data || []);
        }
      })
      .catch((err) => {
        if (mounted) {
          setErrorMsg(getApiErrorMessage(err, 'Không thể tải thông tin hộ gia đình'));
        }
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!data.assigned) return;
    if (activeTab === 'utilities') {
      residentApi
        .getMyUtilities()
        .then((res) => setUtilities(res.data))
        .catch((err) => setErrorMsg(getApiErrorMessage(err, 'Không thể tải chỉ số điện nước')));
    } else if (activeTab === 'invoices') {
      Promise.all([residentApi.getMyInvoices(), residentApi.getMyTransactions()])
        .then(([invRes, txnRes]) => {
          setInvoices(invRes.data || []);
          setTransactions(txnRes.data || []);
        })
        .catch((err) => setErrorMsg(getApiErrorMessage(err, 'Không thể tải danh sách hóa đơn')));
    } else if (activeTab === 'parking') {
      Promise.all([residentApi.getMyVehicles(), residentApi.getMyParkingContracts()])
        .then(([vRes, cRes]) => {
          setVehicles(vRes.data || []);
          setParkingContracts(cRes.data || []);
        })
        .catch((err) => setErrorMsg(getApiErrorMessage(err, 'Không thể tải thông tin phương tiện & lốt đỗ xe')));
    } else if (activeTab === 'notifications') {
      residentApi
        .getMyNotifications()
        .then((res) => setNotifications(res.data || []))
        .catch((err) => setErrorMsg(getApiErrorMessage(err, 'Không thể tải danh sách thông báo')));
    }
  }, [activeTab, data.assigned]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleToggleNotificationRead = async (notif) => {
    setErrorMsg('');
    try {
      const res = await residentApi.updateMyNotificationReadStatus(notif.id, !notif.isRead);
      setNotifications((prev) => prev.map((item) => (item.id === notif.id ? res.data : item)));
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể cập nhật trạng thái thông báo'));
    }
  };

  const handlePayVnPay = async (invoiceId) => {
    setErrorMsg('');
    setPayingInvoiceId(invoiceId);
    try {
      const res = await residentApi.createVnPayUrl(invoiceId);
      if (res.data?.paymentUrl) {
        window.location.href = res.data.paymentUrl;
      }
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể khởi tạo thanh toán VNPAY'));
      setPayingInvoiceId(null);
    }
  };

  const reloadParkingData = async () => {
    try {
      const [vRes, cRes] = await Promise.all([
        residentApi.getMyVehicles(),
        residentApi.getMyParkingContracts(),
      ]);
      setVehicles(vRes.data || []);
      setParkingContracts(cRes.data || []);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể tải lại thông tin phương tiện'));
    }
  };

  const openCreateVehicle = () => {
    setVehicleForm({ licensePlate: '', vehicleType: 'MOTORBIKE', brandModel: '', color: '' });
    setVehicleModalError('');
    setVehicleModal({ open: true, editing: null });
  };

  const openEditVehicle = (v) => {
    setVehicleForm({
      licensePlate: v.licensePlate,
      vehicleType: v.vehicleType,
      brandModel: v.brandModel || '',
      color: v.color || '',
    });
    setVehicleModalError('');
    setVehicleModal({ open: true, editing: v });
  };

  const handleSaveVehicle = async (e) => {
    e.preventDefault();
    setVehicleModalError('');
    setSuccessMsg('');
    try {
      const payload = {
        licensePlate: vehicleForm.licensePlate.trim(),
        vehicleType: vehicleForm.vehicleType,
        brandModel: vehicleForm.brandModel.trim(),
        color: vehicleForm.color.trim(),
      };
      if (vehicleModal.editing) {
        await residentApi.updateMyVehicle(vehicleModal.editing.id, payload);
        setSuccessMsg(`Đã cập nhật phương tiện ${payload.licensePlate}`);
      } else {
        await residentApi.createMyVehicle(payload);
        setSuccessMsg(`Đã đăng ký phương tiện ${payload.licensePlate}`);
      }
      setVehicleModal({ open: false, editing: null });
      await reloadParkingData();
    } catch (err) {
      setVehicleModalError(getApiErrorMessage(err, 'Không thể lưu thông tin phương tiện'));
    }
  };

  const handleDeleteVehicle = async (v) => {
    if (!window.confirm(`Xác nhận hủy đăng ký phương tiện biển số "${v.licensePlate}"?`)) return;
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await residentApi.deleteMyVehicle(v.id);
      setSuccessMsg(`Đã hủy phương tiện ${v.licensePlate}`);
      await reloadParkingData();
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể hủy phương tiện'));
    }
  };

  const handleViewInvoiceDetail = async (id) => {
    try {
      const res = await residentApi.getMyInvoiceDetail(id);
      setDetailModal({ open: true, invoice: res.data });
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể tải chi tiết hóa đơn'));
    }
  };

  return (
    <div className="space-y-5 bg-white text-black">
      <div>
        <h1 className="text-lg font-bold">Cổng Thông Tin Cư Dân</h1>
        <p className="text-slate-600">Xem thông tin hộ gia đình, chỉ số điện/nước, hóa đơn VNPAY và thông báo từ BQL</p>
      </div>

      {errorMsg && <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded">{errorMsg}</div>}
      {successMsg && <div className="p-3 bg-green-50 border border-green-300 text-green-800 rounded">{successMsg}</div>}

      {!data.assigned ? (
        <div className="p-6 border border-slate-200 rounded-lg bg-slate-50 text-slate-700">
          Tài khoản của bạn hiện chưa được gắn với hộ gia đình nào. Vui lòng liên hệ Ban quản lý để được hỗ trợ cấp quyền truy cập và gán hộ.
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
            <button
              onClick={() => setActiveTab('household')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded font-medium ${activeTab === 'household' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
            >
              <Users className="w-4 h-4" /> Hộ gia đình & Nhân khẩu
            </button>
            <button
              onClick={() => setActiveTab('utilities')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded font-medium ${activeTab === 'utilities' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
            >
              <Zap className="w-4 h-4" /> Điện / Nước / Internet
            </button>
            <button
              onClick={() => setActiveTab('invoices')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded font-medium ${activeTab === 'invoices' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
            >
              <Receipt className="w-4 h-4" /> Hóa đơn & Thanh toán
            </button>
            <button
              onClick={() => setActiveTab('parking')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded font-medium ${activeTab === 'parking' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
            >
              <Car className="w-4 h-4" /> Phương tiện & Lốt đỗ xe
            </button>
            <button
              onClick={() => setActiveTab('notifications')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded font-medium ${activeTab === 'notifications' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
            >
              <Bell className="w-4 h-4" /> Thông báo
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 text-xs rounded-full bg-red-600 text-white font-bold">
                  {unreadCount}
                </span>
              )}
            </button>
          </div>

          {activeTab === 'household' && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 border border-slate-200 rounded-lg p-4 bg-slate-50">
                <div>
                  <div className="text-xs text-slate-500 flex items-center gap-1">
                    <Building2 className="w-3.5 h-3.5" /> Mã căn hộ
                  </div>
                  <div className="font-bold text-blue-700 mt-1">{data.household.apartmentCode}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Tầng / Diện tích</div>
                  <div className="font-semibold mt-1">
                    Tầng {data.household.floor} • {Number(data.household.area).toFixed(1)} m²
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Chủ hộ</div>
                  <div className="font-semibold mt-1">{data.household.headName}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-500">Số điện thoại liên hệ</div>
                  <div className="font-semibold mt-1">{data.household.phone}</div>
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg overflow-x-auto">
                <div className="px-4 py-3 bg-slate-100 border-b border-slate-200 font-bold flex items-center gap-2">
                  <Users className="w-4 h-4" /> Danh sách nhân khẩu trong hộ ({data.residents.length})
                </div>
                <table className="w-full border-collapse">
                  <thead className="bg-slate-50 border-b border-slate-200">
                    <tr>
                      <th className="py-2 px-3 text-cell">Họ và tên</th>
                      <th className="py-2 px-3 text-cell">Ngày sinh</th>
                      <th className="py-2 px-3 text-cell">Giới tính</th>
                      <th className="py-2 px-3 text-cell">CCCD / CMND</th>
                      <th className="py-2 px-3 text-cell">Quan hệ</th>
                      <th className="py-2 px-3 text-cell">Cư trú</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {data.residents.map((r) => (
                      <tr key={r.id}>
                        <td className="py-2 px-3 text-cell font-medium">{r.fullName}</td>
                        <td className="py-2 px-3 text-cell">{r.dob}</td>
                        <td className="py-2 px-3 text-cell">{r.gender}</td>
                        <td className="py-2 px-3 text-cell font-mono">{r.cccdNumber || 'Chưa cấp'}</td>
                        <td className="py-2 px-3 text-cell">{r.relationshipWithOwner}</td>
                        <td className="py-2 px-3 text-cell">
                          {r.residenceStatus === 'TAM_TRU' ? 'Tạm trú' : 'Thường trú'}
                        </td>
                      </tr>
                    ))}
                    {data.residents.length === 0 && (
                      <tr>
                        <td colSpan={6} className="py-6 text-center text-slate-500">
                          Chưa có nhân khẩu được khai báo trong hộ
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {activeTab === 'utilities' && (
            <div className="border border-slate-200 rounded-lg overflow-x-auto">
              <table className="w-full border-collapse">
                <thead className="bg-slate-100 border-b border-slate-200">
                  <tr>
                    <th className="py-2.5 px-3 text-cell">Kỳ thu</th>
                    <th className="py-2.5 px-3 text-cell">Dịch vụ</th>
                    <th className="py-2.5 px-3 num-cell">Chỉ số đầu</th>
                    <th className="py-2.5 px-3 num-cell">Chỉ số cuối</th>
                    <th className="py-2.5 px-3 num-cell">Tiêu thụ</th>
                    <th className="py-2.5 px-3 num-cell">Đơn giá</th>
                    <th className="py-2.5 px-3 num-cell">Thành tiền (VNĐ)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {utilities.map((u) => (
                    <tr key={u.id}>
                      <td className="py-2.5 px-3 text-cell font-mono">{u.billingPeriod}</td>
                      <td className="py-2.5 px-3 text-cell font-medium">
                        {SERVICE_NAMES[u.serviceType] || u.serviceType}
                      </td>
                      <td className="py-2.5 px-3 num-cell">{formatNumber(u.oldIndex)}</td>
                      <td className="py-2.5 px-3 num-cell">{formatNumber(u.newIndex)}</td>
                      <td className="py-2.5 px-3 num-cell">{formatNumber(u.usageAmount)}</td>
                      <td className="py-2.5 px-3 num-cell">{formatVnd(u.unitPrice)}</td>
                      <td className="py-2.5 px-3 num-cell font-bold">{formatVnd(u.totalAmount)}</td>
                    </tr>
                  ))}
                  {utilities.length === 0 && (
                    <tr>
                      <td colSpan={7} className="py-8 text-center text-slate-500">
                        Chưa có dữ liệu điện / nước / internet cho hộ của bạn
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'invoices' && (
            <div className="space-y-5">
              <div className="border border-slate-200 rounded-lg overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead className="bg-slate-100 border-b border-slate-200">
                    <tr>
                      <th className="py-2.5 px-2.5 text-cell">Mã hóa đơn</th>
                      <th className="py-2.5 px-2.5 text-cell">Kỳ thu</th>
                      <th className="py-2.5 px-2.5 text-cell">Hạn đóng</th>
                      <th className="py-2.5 px-2.5 num-cell">Phí dịch vụ</th>
                      <th className="py-2.5 px-2.5 num-cell">Điện/Nước</th>
                      <th className="py-2.5 px-2.5 num-cell">Gửi xe</th>
                      <th className="py-2.5 px-2.5 num-cell">Tổng tiền</th>
                      <th className="py-2.5 px-2.5 text-cell">Trạng thái</th>
                      <th className="py-2.5 px-2.5 text-center">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {invoices.map((inv) => (
                      <tr key={inv.id}>
                        <td className="py-2.5 px-2.5 text-cell font-mono whitespace-nowrap">{inv.invoiceCode}</td>
                        <td className="py-2.5 px-2.5 text-cell whitespace-nowrap">{inv.billingPeriod}</td>
                        <td className="py-2.5 px-2.5 text-cell whitespace-nowrap">{inv.dueDate}</td>
                        <td className="py-2.5 px-2.5 num-cell whitespace-nowrap">{formatVnd(inv.serviceFeeTotal)}</td>
                        <td className="py-2.5 px-2.5 num-cell whitespace-nowrap">{formatVnd(inv.utilityFeeTotal)}</td>
                        <td className="py-2.5 px-2.5 num-cell whitespace-nowrap">{formatVnd(inv.parkingFeeTotal || 0)}</td>
                        <td className="py-2.5 px-2.5 num-cell font-bold whitespace-nowrap">{formatVnd(inv.totalAmount)}</td>
                        <td className="py-2.5 px-2.5 text-cell whitespace-nowrap">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium whitespace-nowrap ${inv.status === 'PAID' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                              }`}
                          >
                            {inv.status === 'PAID' ? 'Đã thanh toán' : 'Chưa thanh toán'}
                          </span>
                        </td>
                        <td className="py-2.5 px-2.5 text-center whitespace-nowrap">
                          <div className="inline-flex items-center justify-center gap-2">
                            <button
                              onClick={() => handleViewInvoiceDetail(inv.id)}
                              className="inline-flex items-center gap-1 px-2.5 py-1 border border-slate-300 rounded text-xs hover:bg-slate-100 whitespace-nowrap"
                            >
                              <Eye className="w-3.5 h-3.5" /> Xem
                            </button>
                            {inv.status === 'UNPAID' && (
                              <button
                                disabled={payingInvoiceId === inv.id}
                                onClick={() => handlePayVnPay(inv.id)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-medium disabled:opacity-50 whitespace-nowrap"
                              >
                                <CreditCard className="w-3.5 h-3.5" />
                                {payingInvoiceId === inv.id ? 'Đang chuyển...' : 'Thanh toán VNPAY'}
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {invoices.length === 0 && (
                      <tr>
                        <td colSpan={9} className="py-8 text-center text-slate-500">
                          Chưa có hóa đơn nào cho hộ của bạn
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>

              {transactions.length > 0 && (
                <div className="border border-slate-200 rounded-lg overflow-x-auto">
                  <div className="px-4 py-3 bg-slate-100 border-b border-slate-200 font-bold">
                    Lịch sử giao dịch VNPAY của hộ ({transactions.length})
                  </div>
                  <table className="w-full border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="py-2 px-3 text-cell">Mã giao dịch</th>
                        <th className="py-2 px-3 text-cell">Mã hóa đơn</th>
                        <th className="py-2 px-3 num-cell">Số tiền (VNĐ)</th>
                        <th className="py-2 px-3 text-cell">Trạng thái</th>
                        <th className="py-2 px-3 text-cell">Thời gian</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {transactions.map((t) => {
                        const txnStatus = TRANSACTION_STATUS_LABELS[t.status] || {
                          text: t.status,
                          cls: 'bg-slate-100 text-slate-700',
                        };
                        return (
                          <tr key={t.id}>
                            <td className="py-2 px-3 text-cell font-mono text-xs">{t.txnRef}</td>
                            <td className="py-2 px-3 text-cell font-mono">{t.invoiceCode}</td>
                            <td className="py-2 px-3 num-cell font-bold">{formatVnd(t.amount)}</td>
                            <td className="py-2 px-3 text-cell">
                              <span className={`px-2 py-0.5 rounded text-xs font-medium ${txnStatus.cls}`}>
                                {txnStatus.text}
                              </span>
                            </td>
                            <td className="py-2 px-3 text-cell">{formatDateTime(t.createdAt)}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'parking' && (
            <div className="space-y-5">
              {/* Danh sách phương tiện của hộ */}
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-4 py-3 bg-slate-100 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                  <div className="font-bold flex items-center gap-2">
                    <Car className="w-4 h-4 text-blue-600" /> Phương tiện đã đăng ký của hộ ({vehicles.length})
                  </div>
                  <button
                    onClick={openCreateVehicle}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded text-xs font-medium"
                  >
                    <Plus className="w-3.5 h-3.5" /> Đăng ký phương tiện
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3 text-cell">Biển số xe</th>
                        <th className="py-2.5 px-3 text-cell">Loại xe</th>
                        <th className="py-2.5 px-3 text-cell">Hãng / Dòng xe</th>
                        <th className="py-2.5 px-3 text-cell">Màu sắc</th>
                        <th className="py-2.5 px-3 text-cell">Trạng thái</th>
                        <th className="py-2.5 px-3 text-center">Thao tác</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {vehicles.map((v) => (
                        <tr key={v.id} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 text-cell font-mono font-bold text-blue-700">{v.licensePlate}</td>
                          <td className="py-2.5 px-3 text-cell">{VEHICLE_TYPE_LABELS[v.vehicleType] || v.vehicleType}</td>
                          <td className="py-2.5 px-3 text-cell">{v.brandModel || '—'}</td>
                          <td className="py-2.5 px-3 text-cell">{v.color || '—'}</td>
                          <td className="py-2.5 px-3 text-cell">
                            <span
                              className={`px-2 py-0.5 rounded text-xs font-medium ${
                                v.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {v.status === 'ACTIVE' ? 'Đang sử dụng' : 'Đã hủy'}
                            </span>
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="flex items-center justify-center gap-2">
                              <button
                                onClick={() => openEditVehicle(v)}
                                className="p-1.5 border border-slate-300 rounded hover:bg-slate-100"
                                title="Sửa phương tiện"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteVehicle(v)}
                                className="p-1.5 border border-red-200 text-red-600 rounded hover:bg-red-50"
                                title="Hủy phương tiện"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                      {vehicles.length === 0 && (
                        <tr>
                          <td colSpan={6} className="py-6 text-center text-slate-500">
                            Hộ của bạn chưa đăng ký phương tiện nào
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Danh sách hợp đồng thuê lốt đỗ xe */}
              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-4 py-3 bg-slate-100 border-b border-slate-200 font-bold">
                  Hợp đồng thuê Lốt đỗ xe ({parkingContracts.length})
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead className="bg-slate-50 border-b border-slate-200">
                      <tr>
                        <th className="py-2.5 px-3 text-cell">Mã lốt đỗ</th>
                        <th className="py-2.5 px-3 text-cell">Khu vực</th>
                        <th className="py-2.5 px-3 text-cell">Biển số xe</th>
                        <th className="py-2.5 px-3 text-cell">Loại xe</th>
                        <th className="py-2.5 px-3 num-cell">Phí tháng (VNĐ)</th>
                        <th className="py-2.5 px-3 text-cell">Ngày bắt đầu</th>
                        <th className="py-2.5 px-3 text-cell">Ngày kết thúc</th>
                        <th className="py-2.5 px-3 text-cell">Trạng thái</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {parkingContracts.map((pc) => (
                        <tr key={pc.id} className="hover:bg-slate-50">
                          <td className="py-2.5 px-3 text-cell font-mono font-bold text-blue-700">{pc.slotCode}</td>
                          <td className="py-2.5 px-3 text-cell">{pc.zone}</td>
                          <td className="py-2.5 px-3 text-cell font-mono">{pc.licensePlate}</td>
                          <td className="py-2.5 px-3 text-cell">
                            {VEHICLE_TYPE_LABELS[pc.vehicleType] || pc.vehicleType}
                          </td>
                          <td className="py-2.5 px-3 num-cell font-bold">{formatVnd(pc.monthlyFee)}</td>
                          <td className="py-2.5 px-3 text-cell">{pc.startDate}</td>
                          <td className="py-2.5 px-3 text-cell">{pc.endDate || '—'}</td>
                          <td className="py-2.5 px-3 text-cell">
                            <span
                              className={`px-2 py-0.5 rounded text-xs font-medium ${
                                pc.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-700'
                              }`}
                            >
                              {pc.status === 'ACTIVE' ? 'Đang thuê' : 'Đã thanh lý'}
                            </span>
                          </td>
                        </tr>
                      ))}
                      {parkingContracts.length === 0 && (
                        <tr>
                          <td colSpan={8} className="py-6 text-center text-slate-500">
                            Hộ của bạn chưa có hợp đồng thuê lốt đỗ xe nào
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-3">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className={`p-4 border rounded-lg flex flex-wrap items-start justify-between gap-3 ${
                    n.isRead ? 'border-slate-200 bg-white' : 'border-blue-300 bg-blue-50/50'
                  }`}
                >
                  <div className="space-y-1 flex-1 min-w-[240px]">
                    <div className="flex items-center gap-2">
                      {!n.isRead && <span className="w-2 h-2 rounded-full bg-blue-600 inline-block" />}
                      <span className="font-bold">{n.title}</span>
                    </div>
                    <p className="text-slate-700 whitespace-pre-line">{n.content}</p>
                    <div className="text-xs text-slate-500">
                      Gửi bởi {n.createdByName || 'Ban quản lý'} • {formatDateTime(n.createdAt)}
                    </div>
                  </div>
                  <button
                    onClick={() => handleToggleNotificationRead(n)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 border border-slate-300 rounded text-xs hover:bg-slate-100"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    {n.isRead ? 'Đánh dấu chưa đọc' : 'Đánh dấu đã đọc'}
                  </button>
                </div>
              ))}
              {notifications.length === 0 && (
                <div className="p-8 border border-slate-200 rounded-lg text-center text-slate-500">
                  Hiện chưa có thông báo nào từ Ban quản lý
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {detailModal.open && detailModal.invoice && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-300 w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h2 className="text-base font-bold">Chi tiết hóa đơn {detailModal.invoice.invoiceCode}</h2>
                <p className="text-slate-600">Kỳ thu {detailModal.invoice.billingPeriod}</p>
              </div>
              <button
                onClick={() => setDetailModal({ open: false, invoice: null })}
                className="px-3 py-1 border border-slate-300 rounded"
              >
                Đóng
              </button>
            </div>
            <table className="w-full border-collapse border border-slate-200">
              <thead className="bg-slate-100 border-b border-slate-200">
                <tr>
                  <th className="py-2 px-3 text-cell">Khoản mục</th>
                  <th className="py-2 px-3 num-cell">Số lượng</th>
                  <th className="py-2 px-3 text-cell">Đơn vị</th>
                  <th className="py-2 px-3 num-cell">Đơn giá</th>
                  <th className="py-2 px-3 num-cell">Thành tiền</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {(detailModal.invoice.items || []).map((item) => (
                  <tr key={item.id}>
                    <td className="py-2 px-3 text-cell">{item.itemName}</td>
                    <td className="py-2 px-3 num-cell">{formatNumber(item.quantity)}</td>
                    <td className="py-2 px-3 text-cell">{item.unit}</td>
                    <td className="py-2 px-3 num-cell">{formatVnd(item.unitPrice)}</td>
                    <td className="py-2 px-3 num-cell font-medium">{formatVnd(item.amount)}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-50 border-t border-slate-300">
                <tr>
                  <td colSpan={4} className="py-2.5 px-3 text-right font-bold">
                    Tổng cộng:
                  </td>
                  <td className="py-2.5 px-3 num-cell font-bold text-blue-700">
                    {formatVnd(detailModal.invoice.totalAmount)}
                  </td>
                </tr>
              </tfoot>
            </table>
            {detailModal.invoice.status === 'PAID' && (
              <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded text-green-800">
                Đã thanh toán ({PAYMENT_METHOD_LABELS[detailModal.invoice.paymentMethod] || detailModal.invoice.paymentMethod || '—'}) lúc {formatDateTime(detailModal.invoice.paidAt)}
              </div>
            )}
          </div>
        </div>
      )}

      {vehicleModal.open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg border border-slate-300 w-full max-w-md p-6">
            <h2 className="text-base font-bold mb-4">
              {vehicleModal.editing ? 'Cập nhật thông tin phương tiện' : 'Đăng ký phương tiện mới'}
            </h2>
            {vehicleModalError && (
              <div className="mb-3 p-2.5 bg-red-50 border border-red-300 text-red-800 rounded">
                {vehicleModalError}
              </div>
            )}
            <form onSubmit={handleSaveVehicle} className="space-y-3">
              <div>
                <label htmlFor="resident-vehicle-plate" className="block font-medium mb-1">Biển số xe (duy nhất)</label>
                <input
                  id="resident-vehicle-plate"
                  name="licensePlate"
                  type="text"
                  required
                  maxLength={20}
                  value={vehicleForm.licensePlate}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, licensePlate: e.target.value })}
                  placeholder="VD: 30A-12345"
                  className="w-full px-3 py-2 border border-slate-300 rounded uppercase"
                />
              </div>
              <div>
                <label htmlFor="resident-vehicle-type" className="block font-medium mb-1">Loại phương tiện</label>
                <select
                  id="resident-vehicle-type"
                  name="vehicleType"
                  value={vehicleForm.vehicleType}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, vehicleType: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
                >
                  <option value="MOTORBIKE">Xe máy</option>
                  <option value="CAR">Ô tô</option>
                  <option value="BICYCLE">Xe đạp</option>
                </select>
              </div>
              <div>
                <label htmlFor="resident-vehicle-brand" className="block font-medium mb-1">Hãng / Dòng xe</label>
                <input
                  id="resident-vehicle-brand"
                  name="brandModel"
                  type="text"
                  maxLength={100}
                  value={vehicleForm.brandModel}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, brandModel: e.target.value })}
                  placeholder="VD: Honda Vision / Toyota Vios"
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div>
                <label htmlFor="resident-vehicle-color" className="block font-medium mb-1">Màu sắc</label>
                <input
                  id="resident-vehicle-color"
                  name="color"
                  type="text"
                  maxLength={40}
                  value={vehicleForm.color}
                  onChange={(e) => setVehicleForm({ ...vehicleForm, color: e.target.value })}
                  placeholder="VD: Đen / Trắng"
                  className="w-full px-3 py-2 border border-slate-300 rounded"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setVehicleModal({ open: false, editing: null })}
                  className="px-4 py-2 border border-slate-300 rounded"
                >
                  Hủy
                </button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded font-medium">
                  Lưu phương tiện
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}