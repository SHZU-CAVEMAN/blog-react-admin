import service from './request';

// 获取文件目录树
export const getFileDirectoryTree = async () => {
  const res = await service.get('/file-upload/dirs');
  return res?.data || { name: 'uploadFiles', path: '', children: [] };
};
// 创建分类
export const createFileDirectory = ({ parentPath = '', name = '' }) => {
  return service.post('/file-upload/dirs', { parentPath, name });
};
// 批量移动图片
export const moveFileDirectories = ({ fromPaths = [], toPath = '' } = {}) => {
  return service.post('/file-upload/dirs/move', {
    fromPaths,
    toPath,
  });
};
// 删除分类
export const deleteFileDirectory = ({ dirPath = '', recursive = false }) => {
  return service.delete('/file-upload/dirs', {
    params: {
      dirPath,
      recursive,
    },
  });
};
// 查询分类下的数据
export const getDirectoryPictures = async (dirPath = '') => {
  // /file-upload/files-by-table 查询数据表的文件记录
  // /file-upload/files  查询纯文件目录
  const res = await service.get('/file-upload/files-by-table', {  
    params: {
      dirPath,
    },
  });
  return res?.data || { dirPath: '', files: [] };
};
// 上传数据
export const uploadFileToDirectory = (file, dirPath = '') => {
  const formData = new FormData();
  formData.append('file1', file);
  formData.append('dirPath', dirPath || '');

  return service.post('/file-upload/upload-single-file', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 30000,
  });
};
export const deleteDirectoryPicture = (id = '') => {
  return service.delete(`/file-upload/files/${id}`);
};

// 查询 files 表全部图片（分页拉全量），用于设置页按 id / 名称选图
export const getAllPictureFiles = async () => {
  const pageSize = 200;
  const all = [];
  let page = 1;
  let total = 0;

  do {
    const res = await service.get('/files', { params: { page, pageSize } });
    const data = res?.data || {};
    const list = Array.isArray(data.list) ? data.list : [];
    all.push(...list);
    total = Number(data.total || 0);
    page += 1;
    if (!list.length) {
      break;
    }
  } while (all.length < total);

  return all
    .filter((item) => String(item.mime_type || '').startsWith('image/'))
    .map((item) => ({
      id: item.id,
      name: item.original_name || item.stored_name,
      url: `/api/files/${item.id}`,
    }));
};
