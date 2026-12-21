import { useState, useEffect, useRef } from 'react';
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
  const [formData, setFormData] = useState(() => ({
    apartmentCode: currentUser?.apartmentCode || '',
    residentName: currentUser?.fullName || '',
    category: 'TECHNICAL',
    title: '',
    description: '',
  }));
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const fileInputRef = useRef(null);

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
      e.target.value = '';
      setErrors((prev) => ({
        ...prev,
        image: 'Chỉ hỗ trợ ảnh định dạng JPG, PNG hoặc WEBP.',
      }));
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      e.target.value = '';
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
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 8 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 8 }}
          className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white border border-slate-300 rounded-xl shadow-xl text-black"
        >
          {/* Header */}
          <div className="sticky top-0 z-10 px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-blue-100 text-blue-700">
                <MessageSquarePlus className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-black">
                  Gửi Khiếu nại &amp; Phản ánh Cư dân
                </h2>
                <p className="text-xs text-slate-600">
                  Phiếu phản ánh sẽ được chuyển tới Ban quản lý ở trạng thái Chờ xử lý
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-500 hover:text-black hover:bg-slate-200 transition cursor-pointer"
              aria-label="Đóng"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-4" noValidate>
            {submitError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-300 text-red-800 text-xs font-medium">
                {submitError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="complaint-apartment-code"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Mã căn hộ
                </label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    id="complaint-apartment-code"
                    name="apartmentCode"
                    type="text"
                    readOnly
                    value={formData.apartmentCode || 'Chưa gắn căn hộ'}
                    className="w-full pl-9 pr-3 py-2 bg-slate-100 border border-slate-300 rounded-lg text-sm text-slate-700 cursor-not-allowed"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="complaint-resident-name"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Người phản ánh
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    id="complaint-resident-name"
                    name="residentName"
                    type="text"
                    readOnly
                    value={formData.residentName || 'Cư dân'}
                    className="w-full pl-9 pr-3 py-2 bg-slate-100 border border-slate-300 rounded-lg text-sm text-slate-700 cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label
                  htmlFor="complaint-category"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Danh mục sự cố
                </label>
                <select
                  id="complaint-category"
                  name="category"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-lg text-sm text-black focus:outline-none focus:border-blue-600"
                >
                  <option value="TECHNICAL">Kỹ thuật / Điện nước</option>
                  <option value="SECURITY">An ninh / Thẻ từ</option>
                  <option value="HYGIENE">Vệ sinh / Môi trường</option>
                  <option value="OTHER">Phản ánh khác</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="complaint-title"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Tiêu đề khiếu nại <span className="text-red-600">*</span>
                </label>
                <div className="relative">
                  <FileText className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    id="complaint-title"
                    name="title"
                    type="text"
                    placeholder="Tóm tắt ngắn gọn vấn đề gặp phải..."
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    className={`w-full pl-9 pr-3 py-2 bg-white border rounded-lg text-sm text-black focus:outline-none ${
                      errors.title
                        ? 'border-red-500'
                        : 'border-slate-300 focus:border-blue-600'
                    }`}
                  />
                </div>
                {errors.title && (
                  <p className="text-xs text-red-600 mt-1">{errors.title}</p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="complaint-description"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Mô tả chi tiết <span className="text-red-600">*</span>
              </label>
              <textarea
                id="complaint-description"
                name="description"
                rows={3}
                placeholder="Mô tả rõ vị trí, thời gian xảy ra sự cố để Ban quản lý hỗ trợ nhanh nhất..."
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className={`w-full px-3 py-2 bg-white border rounded-lg text-sm text-black focus:outline-none ${
                  errors.description
                    ? 'border-red-500'
                    : 'border-slate-300 focus:border-blue-600'
                }`}
              />
              {errors.description && (
                <p className="text-xs text-red-600 mt-1">
                  {errors.description}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="complaint-image"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Ảnh minh chứng (Tối đa 5MB — JPG, PNG, WEBP)
              </label>

              {!imagePreview ? (
                <label
                  htmlFor="complaint-image"
                  className="flex flex-col items-center justify-center p-5 rounded-lg bg-slate-50 border-2 border-dashed border-slate-300 hover:border-blue-500 transition cursor-pointer"
                >
                  <ImagePlus className="w-7 h-7 text-slate-400 mb-1.5" />
                  <span className="text-xs font-medium text-slate-700">
                    Nhấn để chọn ảnh hiện trường từ thiết bị
                  </span>
                  <span className="text-[11px] text-slate-500 mt-0.5">
                    Giúp Ban quản lý xác minh và điều phối kỹ thuật viên nhanh hơn
                  </span>
                  <input
                    id="complaint-image"
                    name="image"
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              ) : (
                <div className="relative rounded-lg overflow-hidden border border-slate-300 bg-slate-50 p-2">
                  <img
                    src={imagePreview}
                    alt="Xem trước ảnh minh chứng"
                    className="w-full max-h-52 object-contain rounded"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveImage}
                    className="absolute top-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold shadow cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Xóa ảnh
                  </button>
                </div>
              )}

              {errors.image && (
                <p className="text-xs text-red-600 mt-1">{errors.image}</p>
              )}
            </div>

            <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-100 text-sm font-medium transition cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-semibold transition flex items-center gap-2 cursor-pointer"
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
