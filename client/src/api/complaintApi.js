// FILE: client/src/api/complaintApi.js
// Khi Backend sẵn sàng, import axiosClient của nhóm:
import axiosClient from './axiosClient';

// true  = dùng dữ liệu mock bên dưới (Backend chưa sẵn sàng / demo offline)
// false = gọi API thật qua axiosClient
const USE_MOCK = false;

/* ===================================================================
 * PHẦN MOCK (giữ nguyên code cũ)
 * =================================================================== */

let mockComplaints = [
  {
    id: 1,
    ticketCode: 'TK-202612-001',
    apartmentCode: 'A1-1205',
    residentName: 'Nguyễn Văn An',
    category: 'TECHNICAL',
    title: 'Rò rỉ nước trần nhà vệ sinh phòng ngủ master',
    description:
      'Từ tối qua trần thạch cao nhà vệ sinh bị thấm nước nhỏ giọt liên tục, nghi do đường ống kỹ thuật tầng trên rò rỉ.',
    imageUrl:
      'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=800&q=80',
    status: 'PENDING',
    adminResponse: '',
    createdAt: '2026-12-01 08:30',
    resolvedAt: null,
  },
  {
    id: 2,
    ticketCode: 'TK-202611-018',
    apartmentCode: 'B2-0802',
    residentName: 'Lê Hoàng Nam',
    category: 'SECURITY',
    title: 'Thẻ từ thang máy sảnh B2 nhận diện chập chờn',
    description:
      'Thẻ cư dân quẹt ở thang máy số 2 sảnh B2 thường phải chạm 4-5 lần mới nhận tín hiệu tầng 8.',
    imageUrl: '',
    status: 'PENDING',
    adminResponse: '',
    createdAt: '2026-11-30 19:15',
    resolvedAt: null,
  },
  {
    id: 3,
    ticketCode: 'TK-202611-014',
    apartmentCode: 'A1-1205',
    residentName: 'Nguyễn Văn An',
    category: 'HYGIENE',
    title: 'Hành lang tầng 12 chưa được thu gom rác cuối tuần',
    description:
      'Khu vực phòng rác cuối hành lang tòa A1 tầng 12 có mùi do chưa thu gom đúng khung giờ sáng Chủ nhật.',
    imageUrl:
      'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=800&q=80',
    status: 'RESOLVED',
    adminResponse:
      'Ban quản lý đã nhắc nhở đơn vị vệ sinh và xử lý thu gom sạch sẽ toàn bộ hành lang tầng 12 lúc 10h30 cùng ngày. Xin cảm ơn phản ánh của cư dân.',
    createdAt: '2026-11-29 09:10',
    resolvedAt: '2026-11-29 10:35',
  },
];

const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

const mockComplaintApi = {
  getAll: async (filters = {}, currentUser = {}) => {
    // API thật khi Backend sẵn sàng:
    // return axiosClient.get('/api/v1/complaints', { params: filters });

    await delay();
    const kw = (filters.keyword || '').trim().toLowerCase();
    const status = filters.status || 'ALL';
    const category = filters.category || 'ALL';

    const isResident = currentUser?.role === 'ROLE_RESIDENT';
    const userApt = (currentUser?.apartmentCode || 'A1-1205').toUpperCase();

    const filtered = mockComplaints.filter((item) => {
      // Cư dân chỉ xem khiếu nại thuộc căn hộ của mình (AC-040)
      if (isResident && item.apartmentCode.toUpperCase() !== userApt) {
        return false;
      }

      const matchKw =
        !kw ||
        item.ticketCode.toLowerCase().includes(kw) ||
        item.title.toLowerCase().includes(kw) ||
        item.apartmentCode.toLowerCase().includes(kw) ||
        item.residentName.toLowerCase().includes(kw);

      const matchStatus = status === 'ALL' || item.status === status;
      const matchCategory = category === 'ALL' || item.category === category;

      return matchKw && matchStatus && matchCategory;
    });

    return { data: filtered };
  },

  create: async (formData) => {
    // API thật khi Backend sẵn sàng (không set Content-Type thủ công để axios tự gắn boundary):
    // return axiosClient.post('/api/v1/complaints', formData);

    await delay(350);
    const imageFile = formData.get('image');
    const previewUrl =
      imageFile && imageFile instanceof File
        ? URL.createObjectURL(imageFile)
        : '';

    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(
      now.getHours()
    ).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const created = {
      id: Date.now(),
      ticketCode: `TK-202612-${String(mockComplaints.length + 1).padStart(3, '0')}`,
      apartmentCode: String(formData.get('apartmentCode') || 'A1-1205').toUpperCase(),
      residentName: String(formData.get('residentName') || 'Cư dân BlueMoon'),
      category: String(formData.get('category') || 'OTHER'),
      title: String(formData.get('title') || ''),
      description: String(formData.get('description') || ''),
      imageUrl: previewUrl,
      status: 'PENDING',
      adminResponse: '',
      createdAt: formattedDate,
      resolvedAt: null,
    };

    mockComplaints = [created, ...mockComplaints];
    return { data: created };
  },

  resolve: async (id, payload) => {
    // API thật khi Backend sẵn sàng:
    // return axiosClient.patch(`/api/v1/complaints/${id}/resolve`, payload);

    await delay(300);
    const now = new Date();
    const formattedDate = `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(
      now.getHours()
    ).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    let updated = null;
    mockComplaints = mockComplaints.map((item) => {
      if (item.id === id) {
        updated = {
          ...item,
          status: 'RESOLVED',
          adminResponse: payload.adminResponse.trim(),
          resolvedAt: formattedDate,
        };
        return updated;
      }
      return item;
    });

    return { data: updated };
  },
};

/* ===================================================================
 * PHẦN API THẬT (gọi Backend qua axiosClient)
 * =================================================================== */

const realComplaintApi = {
  getAll: async (filters = {}, currentUser = {}) => {
    // API thật khi Backend sẵn sàng:
    // return axiosClient.get('/api/v1/complaints', { params: filters });
    const params = {};
    if (filters.keyword?.trim()) params.keyword = filters.keyword.trim();
    if (filters.status && filters.status !== 'ALL') params.status = filters.status;
    if (filters.category && filters.category !== 'ALL') params.category = filters.category;

    const isAdmin = currentUser?.role === 'ADMIN' || currentUser?.role === 'ROLE_ADMIN';
    // Cư dân chỉ xem khiếu nại thuộc căn hộ của mình (AC-040)
    const endpoint = isAdmin ? '/complaints' : '/resident/complaints';
    return axiosClient.get(endpoint, { params });
  },

  create: async (formData) => {
    // API thật khi Backend sẵn sàng (không set Content-Type thủ công để axios tự gắn boundary):
    // return axiosClient.post('/api/v1/complaints', formData);
    return axiosClient.post('/resident/complaints', formData);
  },

  resolve: async (id, payload) => {
    // API thật khi Backend sẵn sàng:
    // return axiosClient.patch(`/api/v1/complaints/${id}/resolve`, payload);
    return axiosClient.patch(`/complaints/${id}/resolve`, payload);
  },
};

export const complaintApi = USE_MOCK ? mockComplaintApi : realComplaintApi;