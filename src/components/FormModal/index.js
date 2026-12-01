import { Form, Input, InputNumber, Modal, Select } from 'antd';
import './index.less';

const renderField = (field) => {
  const common = {
    placeholder: field.placeholder,
    disabled: field.disabled,
    allowClear: field.allowClear,
  };

  switch (field.type) {
    case 'password':
      return <Input.Password {...common} />;
    case 'textarea':
      return <Input.TextArea rows={field.rows || 3} {...common} />;
    case 'number':
      return <InputNumber {...common} min={field.min} max={field.max} style={{ width: '100%' }} />;
    case 'select':
      return <Select {...common} options={field.options || []} />;
    default:
      return <Input {...common} />;
  }
};

/**
 * 统一的编辑/新增弹窗表单。
 * 页面只需传入 fields 配置或自定义 children，表单提交由父组件处理。
 */
const FormModal = ({
  open,
  title,
  form,
  fields = [],
  onCancel,
  onFinish,
  confirmLoading = false,
  okText = '保存',
  cancelText = '取消',
  width = 560,
  className = '',
  children,
}) => (
  <Modal
    title={title}
    open={open}
    onCancel={onCancel}
    onOk={() => form.submit()}
    confirmLoading={confirmLoading}
    okText={okText}
    cancelText={cancelText}
    width={width}
    forceRender
    centered
    className={`form-modal ${className}`.trim()}
  >
    <Form form={form} layout="vertical" onFinish={onFinish} className="form-modal-form">
      {children
        || fields.map((field) => (
          <Form.Item
            key={field.name}
            name={field.name}
            label={field.label}
            rules={field.rules}
            valuePropName={field.valuePropName}
          >
            {field.render ? field.render() : renderField(field)}
          </Form.Item>
        ))}
    </Form>
  </Modal>
);

export default FormModal;
