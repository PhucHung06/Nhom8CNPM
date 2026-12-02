// FILE: client/src/components/ComplaintCreateModal.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  MessageSquarePlus,
  Building2,
  User,
  FileText,
  ImagePlus,
  Trash2,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';

const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB

export default function ComplaintCreateModal({
  isOpen,
  onClose,
  onSubmit,
  currentUser,
}) {
  const [formData, setFormData] = useState({
    apartmentCode: '',
    residentName: '',
    category: 'TECHNICAL',
    title: '',
    description: '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setFormData({
        apartmentCode: currentUser?.apartmentCode || 'A1-1205',
        residentName: currentUser?.fullName || 'Nguyễn Văn An',
        category: 'TECHNICAL',
        title: '',
        description: '',
      });
      setImageFile(null);
      setImagePreview('');
      setErrors({});
      setSubmitError('');
    }
  }, [isOpen, currentUser]);

  // Thu hồi URL tạm để tránh rò rỉ bộ nhớ trình duyệt
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        image: 'Chỉ hỗ trợ ảnh định dạng JPG, PNG hoặc WEBP.',
      }));
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setErrors((prev) => ({
        ...prev,
        image: 'Dung lượng ảnh không được vượt quá 5MB.',
      }));
      return;
    }

    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }

    setErrors((prev) => {
      const next = { ...prev };
      delete next.image;
      return next;
    });
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(null);
    setImagePreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const validateForm = () => {
    const newErrors = {};
    const codeRegex = /^[A-Za-z0-9\-_]{1,20}$/;

    if (!formData.apartmentCode.trim()) {
      newErrors.apartmentCode = 'Mã căn hộ không được để trống';
    } else if (!codeRegex.test(formData.apartmentCode.trim())) {
      newErrors.apartmentCode = 'Mã căn hộ viết liền không dấu (VD: A1-1205)';
    }

    if (!formData.residentName.trim()) {
      newErrors.residentName = 'Vui lòng nhập họ tên người phản ánh';
    }

    if (!formData.title.trim()) {
      newErrors.title = 'Tiêu đề khiếu nại không được để trống';
    } else if (formData.title.trim().length > 150) {
      newErrors.title = 'Tiêu đề không vượt quá 150 ký tự';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Vui lòng mô tả chi tiết sự cố hoặc phản ánh';
    } else if (formData.description.trim().length < 10) {
      newErrors.description = 'Nội dung mô tả cần tối thiểu 10 ký tự';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const payload = new FormData();
      payload.append('apartmentCode', formData.apartmentCode.trim().toUpperCase());
      payload.append('residentName', formData.residentName.trim());
      payload.append('category', formData.category);
      payload.append('title', formData.title.trim());
      payload.append('description', formData.description.trim());
      if (imageFile) {
        payload.append('image', imageFile);
      }

      await onSubmit(payload);
      onClose();
    } catch (error) {
      setSubmitError(
        error.response?.data?.message ||
          'Có lỗi xảy ra khi gửi khiếu nại. Vui lòng thử lại.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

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
          <div className="sticky top-0 z-10 px-6 py-4 bg-slate-900/95 backdrop-blur border-b border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-blue-600/20 border border-blue-500/40 text-blue-400">
                <MessageSquarePlus className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">
                  Gửi Khiếu nại & Phản ánh Cư dân (US-013)
                </h2>
                <p className="text-xs text-slate-400">
                  Ticket sẽ được khởi tạo ở trạng thái Chờ xử lý (PENDING)
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-700/60 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
            {submitError && (
              <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-700 text-rose-200 text-xs font-medium">
                {submitError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Mã căn hộ */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Mã căn hộ <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    placeholder="VD: A1-1205"
                    value={formData.apartmentCode}
                    onChange={(e) =>
                      setFormData({ ...formData, apartmentCode: e.target.value })
                    }
                    className={`w-full pl-10 pr-3.5 py-2.5 bg-slate-900 border rounded-xl text-sm uppercase focus:outline-none ${
                      errors.apartmentCode
                        ? 'border-rose-500'
                        : 'border-slate-700 focus:border-blue-500'
                    }`}
                  />
                </div>
                {errors.apartmentCode && (
                  <p className="text-xs text-rose-400 mt-1">
                    {errors.apartmentCode}
                  </p>
                )}
              </div>

              {/* Người gửi */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Người phản ánh <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    placeholder="VD: Nguyễn Văn An"
                    value={formData.residentName}
                    onChange={(e) =>
                      setFormData({ ...formData, residentName: e.target.value })
                    }
                    className={`w-full pl-10 pr-3.5 py-2.5 bg-slate-900 border rounded-xl text-sm focus:outline-none ${
                      errors.residentName
                        ? 'border-rose-500'
                        : 'border-slate-700 focus:border-blue-500'
                    }`}
                  />
                </div>
                {errors.residentName && (
                  <p className="text-xs text-rose-400 mt-1">
                    {errors.residentName}
                  </p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Danh mục */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Danh mục sự cố
                </label>
                <select
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-slate-900 border border-slate-700 rounded-xl text-sm focus:outline-none focus:border-blue-500"
                >
                  <option value="TECHNICAL">Kỹ thuật / Điện nước</option>
                  <option value="SECURITY">An ninh / Thẻ từ</option>
                  <option value="HYGIENE">Vệ sinh / Môi trường</option>
                  <option value="OTHER">Phản ánh khác</option>
                </select>
              </div>

              {/* Tiêu đề */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                  Tiêu đề khiếu nại <span className="text-rose-400">*</span>
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    placeholder="Tóm tắt ngắn gọn vấn đề gặp phải..."
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    className={`w-full pl-10 pr-3.5 py-2.5 bg-slate-900 border rounded-xl text-sm focus:outline-none ${
                      errors.title
                        ? 'border-rose-500'
                        : 'border-slate-700 focus:border-blue-500'
                    }`}
                  />
                </div>
                {errors.title && (
                  <p className="text-xs text-rose-400 mt-1">{errors.title}</p>
                )}
              </div>
            </div>

            {/* Nội dung chi tiết */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Mô tả chi tiết <span className="text-rose-400">*</span>
              </label>
              <textarea
                rows={3}
                placeholder="Mô tả rõ vị trí, thời gian xảy ra sự cố để Ban quản lý hỗ trợ nhanh nhất..."
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className={`w-full px-3.5 py-2.5 bg-slate-900 border rounded-xl text-sm focus:outline-none ${
                  errors.description
                    ? 'border-rose-500'
                    : 'border-slate-700 focus:border-blue-500'
                }`}
              />
              {errors.description && (
                <p className="text-xs text-rose-400 mt-1">
                  {errors.description}
                </p>
              )}
            </div>

            {/* Đính kèm ảnh minh chứng */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-1.5">
                Ảnh minh chứng (Tối đa 5MB — JPG, PNG, WEBP)
              </label>

              {!imagePreview ? (
                <label className="flex flex-col items-center justify-center p-5 rounded-xl bg-slate-900/80 border-2 border-dashed border-slate-700 hover:border-blue-500 transition cursor-pointer">
                  <ImagePlus className="w-7 h-7 text-slate-400 mb-1.5" />
                  <span className="text-xs font-medium text-slate-300">
                    Nhấn để chọn ảnh hiện trường từ thiết bị
                  </span>
                  <span className="text-[11px] text-slate-500 mt-0.5">
                    Giúp Ban quản lý xác minh và điều phối kỹ thuật viên nhanh hơn
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="relative rounded-xl overflow-hidden border border-slate-700 bg-slate-900 p-2">
                  <img
                    src={imagePreview}
                    alt="Xem trước ảnh minh chứng"
                    className="w-full max-h-52 object-contain rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute top-4 right-4 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-semibold shadow-lg cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Xóa ảnh
                  </button>
                </div>
              )}

              {errors.image && (
                <p className="text-xs text-rose-400 mt-1">{errors.image}</p>
              )}
            </div>

            {/* Footer */}
            <div className="pt-3 border-t border-slate-700 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-600 text-slate-300 hover:bg-slate-700/60 text-sm font-medium transition cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white text-sm font-semibold shadow-lg transition flex items-center gap-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Đang gửi...
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" /> Gửi khiếu nại
                  </>
                )}
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}