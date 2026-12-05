import { useCallback, useEffect, useState } from 'react';
import { Button, Card, Form, Input, message, Switch } from 'antd';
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
        showIntroAvatar: data?.intro_show_avatar,
        showIntroText: data?.intro_show_text,
        introText: data?.intro_text,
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
        intro_show_avatar: values.showIntroAvatar,
        intro_show_text: values.showIntroText,
        intro_text: values.introText,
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
          <section className="setting-section">
            <h3 className="setting-section-title">站点信息</h3>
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
          </section>

          <section className="setting-section">
            <h3 className="setting-section-title">站点图片</h3>
            <div className="setting-image-group">
              <Form.Item label="站点头像" name="avatarFileId">
                <ImagePickerField title="选择站点头像" />
              </Form.Item>

              <Form.Item label="网站图标（favicon）" name="faviconFileId">
                <ImagePickerField title="选择网站图标" />
              </Form.Item>

              <Form.Item label="后台登录页背景" name="adminLoginBgFileId">
                <ImagePickerField title="选择登录页背景" />
              </Form.Item>
            </div>
          </section>

          <section className="setting-section">
            <h3 className="setting-section-title">首页博主介绍</h3>
            <div className="setting-switch-group">
              <Form.Item
                label="显示博主头像"
                name="showIntroAvatar"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>

              <Form.Item
                label="显示右侧文字"
                name="showIntroText"
                valuePropName="checked"
              >
                <Switch />
              </Form.Item>
            </div>

            <Form.Item label="右侧文字正文" name="introText">
              <Input.TextArea rows={3} maxLength={500} showCount placeholder="请输入引言正文" />
            </Form.Item>
          </section>
        </Form>
      </Card>
    </div>
  );
};

export default Setting;
