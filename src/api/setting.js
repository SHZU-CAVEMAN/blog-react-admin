import service from './request';

// 获取站点基础设置（公开接口）
export const getSiteSettings = async () => {
  const res = await service.get('/settings');
  return res.data;
};

// 保存站点基础设置（需登录）
export const updateSiteSettings = (data) => service.put('/settings', data);
