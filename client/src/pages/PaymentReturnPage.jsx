import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, CreditCard, XCircle } from 'lucide-react';
import { paymentApi } from '../api/paymentApi';
import { getApiErrorMessage } from '../api/axiosClient';
import { formatVnd } from '../utils/formatters';

const MOCK_BANKS = ['NCB', 'Vietcombank', 'BIDV', 'Techcombank', 'MBBank'];

export default function PaymentReturnPage() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const isMock = params.get('mock') === 'true';
  const mockTxnRef = params.get('vnp_TxnRef') || '';
  const mockInvoiceCode = params.get('invoiceCode') || '';
  const mockAmount = params.get('amount') || '0';

  const [loading, setLoading] = useState(!isMock);
  const [submitting, setSubmitting] = useState(false);
  const [bankCode, setBankCode] = useState('NCB');
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isMock) return;
    paymentApi
      .verifyVnPayReturn(location.search)
      .then((res) => setResult(res.data))
      .catch((err) => setErrorMsg(getApiErrorMessage(err, 'Không thể xác thực kết quả thanh toán')))
      .finally(() => setLoading(false));
  }, [isMock, location.search]);

  const handleMockAction = async (success) => {
    setSubmitting(true);
    setErrorMsg('');
    try {
      const res = await paymentApi.confirmMockVnPay({
        txnRef: mockTxnRef,
        success,
        bankCode,
      });
      setResult(res.data);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể xử lý thanh toán giả lập'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-lg max-w-lg w-full p-6 space-y-4">
        <h1 className="text-lg font-bold text-center">
          {isMock && !result ? 'Cổng thanh toán VNPAY (Giả lập)' : 'Kết quả Thanh toán VNPAY'}
        </h1>

        {loading && <p className="text-center text-slate-600">Đang xác thực chữ ký giao dịch...</p>}

        {errorMsg && <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded">{errorMsg}</div>}

        {isMock && !result && (
          <div className="space-y-4">
            <div className="border border-slate-200 rounded p-4 text-sm space-y-2 bg-slate-50">
              <div className="flex justify-between">
                <span className="text-slate-600">Mã hóa đơn:</span>
                <span className="font-mono font-medium">{mockInvoiceCode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">Mã giao dịch:</span>
                <span className="font-mono font-medium">{mockTxnRef}</span>
              </div>
              <div className="flex justify-between items-center pt-1 border-t border-slate-200">
                <span className="text-slate-600">Số tiền thanh toán:</span>
                <span className="text-lg font-bold text-blue-700">{formatVnd(mockAmount)}</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Chọn ngân hàng (giả lập)</label>
              <select
                value={bankCode}
                onChange={(e) => setBankCode(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded bg-white"
              >
                {MOCK_BANKS.map((bank) => (
                  <option key={bank} value={bank}>
                    {bank}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleMockAction(false)}
                className="flex-1 px-4 py-2 border border-slate-300 rounded font-medium hover:bg-slate-50 disabled:opacity-50"
              >
                Hủy giao dịch
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => handleMockAction(true)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium disabled:opacity-50"
              >
                <CreditCard className="w-4 h-4" />
                {submitting ? 'Đang xử lý...' : 'Xác nhận thanh toán'}
              </button>
            </div>
          </div>
        )}

        {!loading && result && (
          <div className="space-y-4">
            <div className="flex flex-col items-center text-center gap-2">
              {result.success ? (
                <CheckCircle2 className="w-12 h-12 text-green-600" />
              ) : (
                <XCircle className="w-12 h-12 text-red-600" />
              )}
              <p className={`font-bold ${result.success ? 'text-green-700' : 'text-red-700'}`}>
                {result.message}
              </p>
            </div>

            <div className="border border-slate-200 rounded p-3 text-sm space-y-1.5 bg-slate-50">
              <div className="flex justify-between">
                <span className="text-slate-600">Mã giao dịch:</span>
                <span className="font-mono font-medium">{result.txnRef || '—'}</span>
              </div>
              {result.invoiceCode && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Mã hóa đơn:</span>
                  <span className="font-mono font-medium">{result.invoiceCode}</span>
                </div>
              )}
              {result.amount != null && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Số tiền:</span>
                  <span className="font-bold text-blue-700">{formatVnd(result.amount)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-600">Mã phản hồi VNPAY:</span>
                <span className="font-mono">{result.responseCode}</span>
              </div>
            </div>
          </div>
        )}

        {(!isMock || result) && (
          <div className="pt-2 flex justify-center">
            <Link to="/resident/home" className="px-5 py-2 bg-blue-600 text-white rounded font-medium">
              Quay lại Cổng Cư Dân
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
