import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { CheckCircle2, XCircle } from 'lucide-react';
import { paymentApi } from '../api/paymentApi';
import { getApiErrorMessage } from '../api/axiosClient';
import { formatVnd } from '../utils/formatters';

export default function PaymentReturnPage() {
  const location = useLocation();
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    paymentApi
      .verifyVnPayReturn(location.search)
      .then((res) => setResult(res.data))
      .catch((err) => setErrorMsg(getApiErrorMessage(err, 'Không thể xác thực kết quả thanh toán')))
      .finally(() => setLoading(false));
  }, [location.search]);

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white border border-slate-200 rounded-lg max-w-lg w-full p-6 space-y-4">
        <h1 className="text-lg font-bold text-center">Kết quả Thanh toán VNPAY</h1>

        {loading && <p className="text-center text-slate-600">Đang xác thực chữ ký giao dịch...</p>}

        {errorMsg && <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded">{errorMsg}</div>}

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
                  <span className="font-bold text-blue-700">{formatVnd(result.amount)} VNĐ</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-slate-600">Mã phản hồi VNPAY:</span>
                <span className="font-mono">{result.responseCode}</span>
              </div>
            </div>
          </div>
        )}

        <div className="pt-2 flex justify-center">
          <Link to="/resident/home" className="px-5 py-2 bg-blue-600 text-white rounded font-medium">
            Quay lại Cổng Cư Dân
          </Link>
        </div>
      </div>
    </div>
  );
}