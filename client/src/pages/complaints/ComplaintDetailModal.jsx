// FILE: client/src/components/ComplaintDetailModal.jsx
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

  if (!ticket) return null;

  const isPending = ticket.status === 'PENDING';

  const handleResolveSubmit = async (e) => {
    e.preventDefault();
    if (!adminResponse.trim()) {
      setError('Vui lòng nhập nội dung phản hồi xử lý trước khi chốt ticket.');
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
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl text-slate-100"
        >
          {/* Header */}
          <div className="sticky top-0 z-10 px-6 py-4 bg-slate-900/95 backdrop-blur border-b border-slate-700 flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-lg bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  {ticket.ticketCode}
                </span>
                {isPending ? (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/20 text-amber-300 border border-amber-500/30">
                    Chờ xử lý (PENDING)
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Đã giải quyết (RESOLVED)
                  </span>
                )}
              </div>
              <h3 className="text-base font-bold text-white mt-1.5">
                {ticket.title}
              </h3>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/60 transition cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-6 space-y-5">
            {/* Thông tin metadata */}
            <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-700 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <Building2 className="w-4 h-4 text-blue-400 shrink-0" />
                <span>
                  Căn hộ: <strong className="text-white">{ticket.apartmentCode}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <User className="w-4 h-4 text-slate-400 shrink-0" />
                <span>
                  Cư dân: <strong className="text-white">{ticket.residentName}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                <span>{ticket.createdAt}</span>
              </div>
            </div>

            {/* Nội dung khiếu nại */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                Danh mục: {CATEGORY_LABELS[ticket.category] || 'Khác'}
              </p>
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/80 text-sm text-slate-200 leading-relaxed whitespace-pre-line">
                {ticket.description}
              </div>
            </div>

            {/* Ảnh minh chứng */}
            {ticket.imageUrl ? (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5" /> Ảnh minh chứng đính kèm
                </p>
                <div className="rounded-xl overflow-hidden border border-slate-700 bg-slate-900 p-2">
                  <a
                    href={resolveImageUrl(ticket.imageUrl)}
                    target="_blank"
                    rel="noreferrer"
                    title="Nhấn để mở ảnh kích thước gốc"
                  >
                    <img
                      src={resolveImageUrl(ticket.imageUrl)}
                      alt="Ảnh minh chứng khiếu nại"
                      className="w-full max-h-72 object-contain rounded-lg hover:opacity-95 transition"
                    />
                  </a>
                </div>
              </div>
            ) : (
              <p className="text-xs italic text-slate-500">
                Không có ảnh minh chứng đính kèm cho ticket này.
              </p>
            )}

            {/* Phản hồi từ Ban quản lý */}
            {!isPending && ticket.adminResponse && (
              <div className="p-4 rounded-xl bg-emerald-950/35 border border-emerald-700/60 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-emerald-300 font-semibold">
                  <span className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4" /> Phản hồi từ Ban quản lý BlueMoon
                  </span>
                  {ticket.resolvedAt && (
                    <span className="text-emerald-400/80 font-normal">
                      Hoàn thành lúc: {ticket.resolvedAt}
                    </span>
                  )}
                </div>
                <p className="text-sm text-emerald-100 leading-relaxed whitespace-pre-line">
                  {ticket.adminResponse}
                </p>
              </div>
            )}

            {/* Form xử lý dành cho Ban quản lý khi ticket đang PENDING */}
            {isPending && canResolve && (
              <form
                onSubmit={handleResolveSubmit}
                className="pt-4 border-t border-slate-700 space-y-3"
                noValidate
              >
                <label className="block text-xs font-semibold uppercase tracking-wider text-blue-300">
                  Phản hồi xử lý & Chốt hoàn thành (Ban quản lý) <span className="text-rose-400">*</span>
                </label>
                <textarea
                  rows={3}
                  placeholder="Nhập kết quả kiểm tra, phương án khắc phục đã thực hiện để thông báo tới cư dân..."
                  value={adminResponse}
                  onChange={(e) => setAdminResponse(e.target.value)}
                  className={`w-full px-3.5 py-2.5 bg-slate-900 border rounded-xl text-sm text-white focus:outline-none ${
                    error
                      ? 'border-rose-500'
                      : 'border-slate-700 focus:border-blue-500'
                  }`}
                />
                {error && <p className="text-xs text-rose-400">{error}</p>}

                <div className="flex items-center justify-end gap-3 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-xl border border-slate-600 text-slate-300 hover:bg-slate-700/60 text-sm font-medium cursor-pointer"
                  >
                    Đóng
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-sm font-semibold shadow-lg transition cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" /> Đang cập nhật...
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" /> Gửi phản hồi & Chốt Resolved
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}

            {/* Nút đóng nếu chỉ xem */}
            {(!isPending || !canResolve) && (
              <div className="pt-3 border-t border-slate-700 flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 rounded-xl bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium cursor-pointer"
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