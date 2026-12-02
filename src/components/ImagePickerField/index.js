import { useEffect, useMemo, useState } from 'react';
import { Button, Empty, Input, Modal, Space, Spin, message } from 'antd';
import { PictureOutlined } from '@ant-design/icons';
import { getAllPictureFiles } from '@/api/fileUpload';
import './index.less';

// 图片统一通过 files 表读取
const buildPreviewUrl = (fileId) => (fileId ? `/api/files/${fileId}` : '');

/**
 * 图片选择字段：只能从「已上传的图片」中选择，不提供上传入口。
 * 作为 Form.Item 的子元素使用，自动接收 value / onChange（值为 files.id）。
 */
const ImagePickerField = ({ value, onChange, title = '选择图片', tip }) => {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [fileList, setFileList] = useState([]);

  useEffect(() => {
    if (!open) {
      return undefined;
    }
    let cancelled = false;
    const loadFiles = async () => {
      try {
        setLoading(true);
        const files = await getAllPictureFiles();
        if (!cancelled) {
          setFileList(files);
        }
      } catch (error) {
        if (!cancelled) {
          message.error(error?.message || '获取图片列表失败');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };
    loadFiles();
    return () => {
      cancelled = true;
    };
  }, [open]);

  const filteredFiles = useMemo(() => {
    const nextKeyword = keyword.trim().toLowerCase();
    if (!nextKeyword) {
      return fileList;
    }
    // 同时支持「文件名」和「图片 ID」检索，允许输入 #163 这种写法
    const idKeyword = nextKeyword.replace(/^#/, '');
    return fileList.filter((item) => {
      const nameMatched = String(item.name || '').toLowerCase().includes(nextKeyword);
      const idMatched = idKeyword && String(item.id ?? '').includes(idKeyword);
      return nameMatched || idMatched;
    });
  }, [fileList, keyword]);

  const selectedId = Number(value) || null;
  const previewUrl = buildPreviewUrl(selectedId);

  const handleSelect = (item) => {
    onChange?.(item.id);
    setOpen(false);
  };

  return (
    <div className="image-picker-field">
      <div
        className="image-picker-preview"
        onClick={() => setOpen(true)}
        role="button"
        tabIndex={0}
      >
        {previewUrl ? (
          <img src={previewUrl} alt="当前图片" />
        ) : (
          <PictureOutlined className="image-picker-placeholder" />
        )}
        <span className="image-picker-mask">{previewUrl ? '更换' : '选择'}</span>
      </div>

      <Space size={4} direction="vertical">
        <Space size={8}>
          <Button size="small" onClick={() => setOpen(true)}>
            {previewUrl ? '更换图片' : '选择图片'}
          </Button>
          {previewUrl ? (
            <Button size="small" type="text" danger onClick={() => onChange?.(null)}>
              清除
            </Button>
          ) : null}
        </Space>
        {tip ? <span className="image-picker-tip">{tip}</span> : null}
      </Space>

      <Modal
        title={title}
        open={open}
        footer={null}
        width={760}
        centered
        onCancel={() => setOpen(false)}
        styles={{ body: { display: 'flex', flexDirection: 'column', maxHeight: '70vh' } }}
      >
        <Input
          allowClear
          placeholder="按文件名或图片 ID 搜索"
          value={keyword}
          onChange={(event) => setKeyword(event.target.value)}
          style={{ marginBottom: 12, flex: '0 0 auto' }}
        />

        <div className="image-picker-body">
          {loading ? (
            <div className="image-picker-loading"><Spin /></div>
          ) : filteredFiles.length ? (
            <div className="image-picker-grid">
              {filteredFiles.map((item) => (
                <button
                  type="button"
                  key={item.id}
                  className={`image-picker-item ${Number(item.id) === selectedId ? 'is-selected' : ''}`}
                  onClick={() => handleSelect(item)}
                >
                  <img
                    src={item.url || buildPreviewUrl(item.id)}
                    alt={item.name}
                    loading="lazy"
                  />
                  <span className="image-picker-name" title={`${item.name}（ID: ${item.id}）`}>
                    #{item.id} · {item.name}
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <Empty description="暂无可用图片，请先到「文件管理」上传" />
          )}
        </div>
      </Modal>
    </div>
  );
};

export default ImagePickerField;
