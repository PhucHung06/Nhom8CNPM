// FILE: client/src/pages/ComplaintsPage.jsx
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquareWarning,
  Search,
  Plus,
  Eye,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Filter,
  ChevronLeft,
  ChevronRight,
  Image as ImageIcon,
} from 'lucide-react';
import { useComplaints } from './complaints/useComplaints';
import ComplaintCreateModal from './complaints/ComplaintCreateModal';
import ComplaintDetailModal from './complaints/ComplaintDetailModal';

const CATEGORY_LABELS = {
  TECHNICAL: 'Kỹ thuật / Điện nước',
  SECURITY: 'An ninh / Thẻ từ',
  HYGIENE: 'Vệ sinh / Môi trường',
  OTHER: 'Phản ánh khác',
};

const PAGE_SIZE = 10;

// ... Giữ nguyên toàn bộ phần thân component bên dưới, chỉ đổi tên hàm export thành:
export default function ComplaintsPage({ currentUser }) {
  // (Nội dung bên trong giống hệt ComplaintManagementPage trước đó)
  const effectiveUser = currentUser || JSON.parse(localStorage.getItem('user') || '{}');
  const isAdmin = effectiveUser?.role === 'ADMIN' || effectiveUser?.role === 'ROLE_ADMIN';

  const {
    complaints,
    filters,
    setFilters,
    loading,
    error,
    toast,
    fetchComplaints,
    createComplaint,
    resolveComplaint,
  } = useComplaints(effectiveUser);

  const [createOpen, setCreateOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [page, setPage] = useState(1);

  const totalPages = Math.max(1, Math.ceil(complaints.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = complaints.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="space-y-5 bg-white text-black">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-bold flex items-center gap-2">
            <MessageSquareWarning className="w-5 h-5 text-blue-600" />
            {isAdmin ? 'Quản lý Khiếu nại & Phản ánh Cư dân' : 'Khiếu nại & Phản ánh của Hộ'}
          </h1>
          <p className="text-slate-600">Tiếp nhận, theo dõi tiến độ và phản hồi xử lý sự cố tòa nhà</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={fetchComplaints}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-slate-300 rounded hover:bg-slate-100"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} /> Làm mới
          </button>
          {!isAdmin && (
            <button
              onClick={() => setCreateOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium"
            >
              <Plus className="w-4 h-4" /> Gửi khiếu nại
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" /> {error}
        </div>
      )}
      {toast.text && (
        <div className="p-3 bg-green-50 border border-green-300 text-green-800 rounded flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" /> {toast.text}
        </div>
      )}

      <div className="flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            id="complaints-search"
            name="keyword"
            type="text"
            aria-label="Tìm kiếm khiếu nại"
            value={filters.keyword}
            onChange={(e) => {
              setPage(1);
              setFilters((prev) => ({ ...prev, keyword: e.target.value }));
            }}
            placeholder="Tìm theo mã phiếu, tiêu đề, căn hộ..."
            className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded"
          />
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-slate-500" />
          <select
            id="complaints-status-filter"
            name="status"
            aria-label="Lọc theo trạng thái khiếu nại"
            value={filters.status}
            onChange={(e) => {
              setPage(1);
              setFilters((prev) => ({ ...prev, status: e.target.value }));
            }}
            className="px-3 py-2 border border-slate-300 rounded bg-white"
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="PENDING">Chờ xử lý</option>
            <option value="RESOLVED">Đã giải quyết</option>
          </select>
          <select
            id="complaints-category-filter"
            name="category"
            aria-label="Lọc theo danh mục khiếu nại"
            value={filters.category}
            onChange={(e) => {
              setPage(1);
              setFilters((prev) => ({ ...prev, category: e.target.value }));
            }}
            className="px-3 py-2 border border-slate-300 rounded bg-white"
          >
            <option value="ALL">Tất cả danh mục</option>
            <option value="TECHNICAL">Kỹ thuật / Điện nước</option>
            <option value="SECURITY">An ninh / Thẻ từ</option>
            <option value="HYGIENE">Vệ sinh / Môi trường</option>
            <option value="OTHER">Khác</option>
          </select>
        </div>
      </div>

      <div className="border border-slate-200 rounded-lg overflow-x-auto">
        <table className="w-full border-collapse">
          <thead className="bg-slate-100 border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-3 text-cell">Mã Ticket</th>
              <th className="py-2.5 px-3 text-cell">Căn hộ</th>
              <th className="py-2.5 px-3 text-cell">Danh mục</th>
              <th className="py-2.5 px-3 text-cell">Tiêu đề</th>
              <th className="py-2.5 px-3 text-center">Ảnh</th>
              <th className="py-2.5 px-3 text-cell">Trạng thái</th>
              <th className="py-2.5 px-3 text-center">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            <AnimatePresence>
              {paginated.map((item) => (
                <motion.tr
                  key={item.id}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="hover:bg-slate-50"
                >
                  <td className="py-2.5 px-3 text-cell font-mono font-bold text-blue-700">{item.ticketCode}</td>
                  <td className="py-2.5 px-3 text-cell">{item.apartmentCode}</td>
                  <td className="py-2.5 px-3 text-cell">{CATEGORY_LABELS[item.category] || item.category}</td>
                  <td className="py-2.5 px-3 text-cell font-medium">{item.title}</td>
                  <td className="py-2.5 px-3 text-center">
                    {item.imageUrl ? <ImageIcon className="w-4 h-4 text-blue-600 inline" /> : '—'}
                  </td>
                  <td className="py-2.5 px-3 text-cell">
                    {item.status === 'PENDING' ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-amber-100 text-amber-800">
                        <Clock className="w-3 h-3" /> Chờ xử lý
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-green-100 text-green-800">
                        <CheckCircle2 className="w-3 h-3" /> Đã giải quyết
                      </span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <button
                      onClick={() => setSelectedTicket(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 border border-slate-300 rounded text-xs hover:bg-slate-100"
                    >
                      <Eye className="w-3.5 h-3.5" /> {isAdmin && item.status === 'PENDING' ? 'Xử lý' : 'Xem'}
                    </button>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
            {paginated.length === 0 && (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-500">
                  Không có phiếu khiếu nại nào phù hợp
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-end gap-2 text-sm">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage(Math.max(1, safePage - 1))}
            aria-label="Trang trước"
            className="p-1.5 border border-slate-300 rounded disabled:opacity-40 hover:bg-slate-100"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span>
            Trang {safePage} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage(Math.min(totalPages, safePage + 1))}
            aria-label="Trang sau"
            className="p-1.5 border border-slate-300 rounded disabled:opacity-40 hover:bg-slate-100"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      <ComplaintCreateModal
        key={createOpen ? 'open' : 'closed'}
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        onSubmit={createComplaint}
        currentUser={effectiveUser}
      />

      <ComplaintDetailModal
        key={selectedTicket?.id ?? 'closed'}
        ticket={selectedTicket}
        onClose={() => setSelectedTicket(null)}
        onResolve={resolveComplaint}
        canResolve={isAdmin}
      />
    </div>
  );
}