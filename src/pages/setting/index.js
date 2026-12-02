import { useCallback, useEffect, useState } from 'react';
import { Button, Card, Form, Input, message } from 'antd';
import { getSiteSettings, updateSiteSettings } from '@/api/setting';
import ImagePickerField from '@/components/ImagePickerField';
import './index.less';

const Setting = () => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadSettings = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getSiteSettings();
      form.setFieldsValue({
        siteName: data?.site_name || '',
        avatarFileId: data?.site_avatar_file_id ?? null,
        faviconFileId: data?.site_favicon_file_id ?? null,
        adminLoginBgFileId: data?.admin_login_bg_file_id ?? null,
      });
    } catch (error) {
      message.error(error?.message || error?.msg || '获取基础设置失败');
    } finally {
      setLoading(false);
    }
  }, [form]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSubmit = async (values) => {
    try {
      setSaving(true);
      await updateSiteSettings({
        site_name: values.siteName,
        site_avatar_file_id: values.avatarFileId ?? null,
        site_favicon_file_id: values.faviconFileId ?? null,
        admin_login_bg_file_id: values.adminLoginBgFileId ?? null,
      });
      message.success('基础设置已保存');
      await loadSettings();
    } catch (error) {
      message.error(error?.message || error?.msg || '保存基础设置失败');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="setting-page">
      <div className="setting-toolbar">
        <Button type="primary" loading={saving} onClick={() => form.submit()}>
          保存设置
        </Button>
      </div>

      <Card
        className="setting-card"
        loading={loading}
        styles={{ body: { flex: 1, minHeight: 0, overflowY: 'auto' } }}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} className="setting-form">
          <Form.Item
            label="网站名称"
            name="siteName"
            rules={[
              { required: true, message: '请输入网站名称' },
              { max: 50, message: '最多 50 个字符' },
            ]}
          >
            <Input allowClear placeholder="例如：李奥的空间" />
          </Form.Item>

          <div className="setting-image-group">
            <Form.Item label="站点头像" name="avatarFileId" extra="用于 Vue 站点左侧博主头像">
              <ImagePickerField title="选择站点头像" tip="建议使用正方形图片" />
            </Form.Item>

            <Form.Item label="网站图标（favicon）" name="faviconFileId" extra="浏览器标签页图标">
              <ImagePickerField title="选择网站图标" tip="建议使用 128×128 的 PNG" />
            </Form.Item>

            <Form.Item label="后台登录页背景" name="adminLoginBgFileId" extra="仅 React 后台登录页使用">
              <ImagePickerField title="选择登录页背景" tip="建议使用横向大图" />
            </Form.Item>
          </div>
        </Form>
      </Card>
    </div>
  );
};

export default Setting;
