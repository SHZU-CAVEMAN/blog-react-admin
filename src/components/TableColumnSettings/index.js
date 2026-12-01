import { useState } from 'react';
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  RedoOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { Button, InputNumber, Modal, Select, Space, Switch, message } from 'antd';
import './index.less';

const cloneColumns = (columns) => columns.map((column) => ({
  ...column,
  width: Number(column.width) || 160,
  fixed: column.fixed || '',
  hidden: Boolean(column.hidden),
}));

const TableColumnSettings = ({ columns = [], onApply, onReset }) => {
  const [open, setOpen] = useState(false);
  const [draftColumns, setDraftColumns] = useState([]);

  const openSettings = () => {
    setDraftColumns(cloneColumns(columns));
    setOpen(true);
  };

  const updateColumn = (index, patch) => {
    setDraftColumns((prev) => prev.map((column, current) => (
      current === index ? { ...column, ...patch } : column
    )));
  };

  const moveColumn = (index, offset) => {
    const destination = index + offset;
    if (destination < 0 || destination >= draftColumns.length) {
      return;
    }
    const next = [...draftColumns];
    const [column] = next.splice(index, 1);
    next.splice(destination, 0, column);
    setDraftColumns(next);
  };

  const applySettings = () => {
    if (draftColumns.every((column) => column.hidden)) {
      message.error('请至少保留一个显示字段');
      return;
    }
    onApply?.(cloneColumns(draftColumns));
    setOpen(false);
  };

  const resetSettings = () => {
    onReset?.();
    setOpen(false);
  };

  return (
    <>
      <Button icon={<SettingOutlined />} onClick={openSettings}>列设置</Button>

      <Modal
        title="列设置"
        open={open}
        onCancel={() => setOpen(false)}
        footer={null}
        width={720}
        centered
        className="table-column-settings-modal"
      >
        <div className="table-column-settings">
          <div className="table-column-settings-header">
            <span>字段</span>
            <span>显示</span>
            <span>宽度</span>
            <span>固定方式</span>
            <span>排序</span>
          </div>

          {draftColumns.map((column, index) => (
            <div className="table-column-settings-row" key={column.key}>
              <span className="table-column-settings-title">{column.title}</span>
              <Switch
                checked={!column.hidden}
                onChange={(checked) => updateColumn(index, { hidden: !checked })}
              />
              <InputNumber
                value={column.width}
                min={60}
                step={10}
                onChange={(value) => updateColumn(index, { width: value })}
              />
              <Select
                value={column.fixed || ''}
                onChange={(value) => updateColumn(index, { fixed: value })}
                options={[
                  { label: '不固定', value: '' },
                  { label: '固定左侧', value: 'left' },
                  { label: '固定右侧', value: 'right' },
                ]}
                style={{ width: 120 }}
              />
              <Space size={2} className="table-column-settings-actions">
                <Button
                  type="text"
                  title="上移"
                  disabled={index === 0}
                  onClick={() => moveColumn(index, -1)}
                  icon={<ArrowUpOutlined />}
                />
                <Button
                  type="text"
                  title="下移"
                  disabled={index === draftColumns.length - 1}
                  onClick={() => moveColumn(index, 1)}
                  icon={<ArrowDownOutlined />}
                />
              </Space>
            </div>
          ))}

          <div className="table-column-settings-footer">
            <Button onClick={() => setOpen(false)}>取消</Button>
            <Button icon={<RedoOutlined />} onClick={resetSettings}>恢复默认</Button>
            <Button type="primary" onClick={applySettings}>应用</Button>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default TableColumnSettings;
