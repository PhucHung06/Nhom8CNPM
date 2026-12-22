import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { adminSystemApi } from '../api/adminSystemApi';
import { getApiErrorMessage } from '../api/axiosClient';
import { formatDateTime } from '../utils/formatters';

export default function SystemSettingsPage() {
  const [configs, setConfigs] = useState([]);
  const [values, setValues] = useState({});
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const loadConfigs = async () => {
    setErrorMsg('');
    try {
      const res = await adminSystemApi.getSettings();
      const list = res.data || [];
      setConfigs(list);
      const map = {};
      list.forEach((c) => {
        map[c.configKey] = c.configValue;
      });
      setValues(map);
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, 'Không thể tải cấu hình hệ thống'));
    }
  };

  useEffect(() => {
    let cancelled = false;

    const loadInitialConfigs = async () => {
      try {
        const res = await adminSystemApi.getSettings();
        if (cancelled) return;

        const list = res.data || [];
        setConfigs(list);
        const map = {};
        list.forEach((c) => {
          map[c.configKey] = c.configValue;
        });
        setValues(map);
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(getApiErrorMessage(err, 'Không thể tải cấu hình hệ thống'));
        }
      }
    };

    void loadInitialConfigs();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSave = async (c) => {
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await adminSystemApi.updateSetting(c.configKey, {
        configValue: values[c.configKey],
        description: c.description,
      });
      setSuccessMsg(`Đã lưu cấu hình ${c.configKey}`);
      await loadConfigs();
    } catch (err) {
      setErrorMsg(getApiErrorMessage(err, `Không thể lưu cấu hình ${c.configKey}`));
    }
  };

  return (
    <div className="space-y-4 bg-white text-black">
      {errorMsg && <div className="p-3 bg-red-50 border border-red-300 text-red-800 rounded-md">{errorMsg}</div>}
      {successMsg && <div className="p-3 bg-green-50 border border-green-300 text-green-800 rounded-md">{successMsg}</div>}

      <div className="border border-slate-200 rounded-lg overflow-x-auto bg-white">
        <table className="w-full border-collapse">
          <thead className="bg-slate-50 border-b border-slate-200">
            <tr>
              <th className="py-2.5 px-3 text-cell">Mã tham số</th>
              <th className="py-2.5 px-3 text-cell">Mô tả</th>
              <th className="py-2.5 px-3 text-cell">Giá trị</th>
              <th className="py-2.5 px-3 text-cell">Cập nhật</th>
              <th className="py-2.5 px-3 text-right">Lưu</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {configs.map((c) => (
              <tr key={c.configKey} className="hover:bg-slate-50">
                <td className="py-2.5 px-3 text-cell font-mono font-semibold text-blue-700 whitespace-nowrap">{c.configKey}</td>
                <td className="py-2.5 px-3 text-cell">{c.description}</td>
                <td className="py-2.5 px-3 text-cell">
                  <input
                    type="text"
                    value={values[c.configKey] ?? ''}
                    onChange={(e) => setValues((prev) => ({ ...prev, [c.configKey]: e.target.value }))}
                    className="w-full min-w-[160px] px-2.5 py-1.5 border border-slate-300 rounded-md bg-white"
                  />
                </td>
                <td className="py-2.5 px-3 text-cell text-xs text-slate-600 whitespace-nowrap">
                  {formatDateTime(c.updatedAt)} {c.updatedByName ? `(${c.updatedByName})` : ''}
                </td>
                <td className="py-2.5 px-3 text-right whitespace-nowrap">
                  <button
                    onClick={() => handleSave(c)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs font-medium whitespace-nowrap"
                  >
                    <Save className="w-3.5 h-3.5" /> Lưu
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}