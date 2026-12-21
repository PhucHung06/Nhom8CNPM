import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Building2,
  User,
  Clock,
  Send,
  RefreshCw,
  ShieldCheck,
  Image as ImageIcon,
} from 'lucide-react';
import { formatDateTime } from '../../utils/formatters';

const CATEGORY_LABELS = {
  TECHNICAL: 'Kỹ thuật / Điện nước',
  SECURITY: 'An ninh / Thẻ từ',
  HYGIENE: 'Vệ sinh / Môi trường',
  OTHER: 'Phản ánh khác',
};

const BACKEND_ORIGIN = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api')
  .replace(/\/+$/, '')
  .replace(/\/api$/, '');

function resolveImageUrl(url) {
  if (!url) return '';
  if (/^(https?:|blob:|data:)/i.test(url)) return url;
  return `${BACKEND_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
}

export default function ComplaintDetailModal({
  ticket,
  onClose,
  onResolve,
  canResolve,
}) {
  const [adminResponse, setAdminResponse] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageLoadFailed, setImageLoadFailed] = useState(false);

  if (!ticket) return null;

  const isPending = ticket.status === 'PENDING';
  const resolvedImageSrc = resolveImageUrl(ticket.imageUrl);

  const handleResolveSubmit = async (e) => {
    e.preventDefault();
    if (!adminResponse.trim()) {
      setError('Vui lòng nhập nội dung phản hồi xử lý trước khi chốt phiếu.');
      return;
    }
    if (adminResponse.trim().length < 5) {
      setError('Nội dung phản hồi cần tối thiểu 5 ký tự.');
      return;
    }

    setError('');
    setIsSubmitting(true);
    try {
      await onResolve(ticket.id, ticket.ticketCode, { adminResponse });
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          'Không thể cập nhật phản hồi. Vui lòng thử lại.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-slate-300 rounded-xl shadow-xl text-black"
        >
          {/* Header */}
          <div className="sticky top-0 z-10 px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
                  {ticket.ticketCode}
                </span>
                {isPending ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                    Chờ xử lý
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Đã giải quyết
                  </span>
                )}
              </div>
              <h3 className="text-base font-bold text-black mt-1.5">
                {ticket.title}
              </h3>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:text-black hover:bg-slate-200 transition cursor-pointer shrink-0"
              aria-label="Đóng"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 space-y-5">
            {/* Thông tin metadata */}
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="flex items-center gap-2 text-slate-700">
                <Building2 className="w-4 h-4 text-blue-600 shrink-0" />
                <span>
                  Căn hộ: <strong className="text-black">{ticket.apartmentCode}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <User className="w-4 h-4 text-slate-500 shrink-0" />
                <span>
                  Cư dân: <strong className="text-black">{ticket.residentName}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-700">
                <Clock className="w-4 h-4 text-slate-500 shrink-0" />
                <span>{formatDateTime(ticket.createdAt)}</span>
              </div>
            </div>

            {/* Nội dung khiếu nại */}
            <div>
              <p className="text-xs font-semibold text-slate-600 mb-1.5">
                Danh mục: <span className="text-black">{CATEGORY_LABELS[ticket.category] || 'Khác'}</span>
              </p>
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-sm text-black leading-relaxed whitespace-pre-line">
                {ticket.description}
              </div>
            </div>

            {/* Ảnh minh chứng */}
            {resolvedImageSrc ? (
              <div>
                <p className="text-xs font-semibold text-slate-600 mb-2 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5" /> Ảnh minh chứng đính kèm
                </p>
                {!imageLoadFailed ? (
                  <div className="rounded-lg overflow-hidden border border-slate-200 bg-slate-50 p-2">
                    <a
                      href={resolvedImageSrc}
                      target="_blank"
                      rel="noreferrer"
                      title="Nhấn để mở ảnh kích thước gốc"
                    >
                      <img
                        src={resolvedImageSrc}
                        alt="Ảnh minh chứng khiếu nại"
                        onError={() => setImageLoadFailed(true)}
                        className="w-full max-h-72 object-contain rounded hover:opacity-95 transition"
                      />
                    </a>
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-xs">
                    Không thể tải ảnh minh chứng (tệp ảnh cũ không còn tồn tại trên máy chủ).
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs italic text-slate-500">
                Không có ảnh minh chứng đính kèm cho phiếu này.
              </p>
            )}

            {/* Phản hồi từ Ban quản lý */}
            {!isPending && ticket.adminResponse && (
              <div className="p-4 rounded-lg bg-green-50 border border-green-200 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-green-800 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" /> Phản hồi từ Ban quản lý BlueMoon
                  </span>
                  {ticket.resolvedAt && (
                    <span className="text-green-700 font-normal">
                      Hoàn thành lúc: {formatDateTime(ticket.resolvedAt)}
                    </span>
                  )}
                </div>
                <p className="text-sm text-green-950 leading-relaxed whitespace-pre-line">
                  {ticket.adminResponse}
                </p>
              </div>
            )}

            {/* Form xử lý dành cho Ban quản lý khi phiếu đang chờ xử lý */}
            {isPending && canResolve && (
              <form
                onSubmit={handleResolveSubmit}
                className="pt-4 border-t border-slate-200 space-y-3"
                noValidate
              >
                <label
                  htmlFor="complaint-admin-response"
                  className="block text-xs font-semibold text-blue-800"
                >
                  Phản hồi xử lý &amp; Chốt hoàn thành (Ban quản lý) <span className="text-red-600">*</span>
                </label>
                <textarea
                  id="complaint-admin-response"
                  name="adminResponse"
                  rows={3}
                  placeholder="Nhập kết quả kiểm tra, phương án khắc phục đã thực hiện để thông báo tới cư dân..."
                  value={adminResponse}
                  onChange={(e) => setAdminResponse(e.target.value)}
                  className={`w-full px-3 py-2 bg-white border rounded-lg text-sm text-black focus:outline-none ${
                    error
                      ? 'border-red-500'
                      : 'border-slate-300 focus:border-blue-600'
                  }`}
                />
                {error && <p className="text-xs text-red-600">{error}</p>}

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 text-sm font-medium cursor-pointer"
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-sm font-semibold transition cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" /> Đang cập nhật...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" /> Gửi phản hồi &amp; Hoàn thành
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Nút đóng nếu chỉ xem */}
            {(!isPending || !canResolve) && (
              <div className="pt-3 border-t border-slate-200 flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 text-sm font-medium cursor-pointer"
                >
                  Đóng
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
