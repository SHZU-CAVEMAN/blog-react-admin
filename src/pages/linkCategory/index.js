import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Form, Input, Popconfirm, Space, Tag, message } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import {
  createFriendlinkCategory,
  deleteFriendlinkCategory,
  getFriendlinkCategoryList,
  updateFriendlinkCategory,
} from '@/api/friendlinkCategory';
import FormModal from '@/components/FormModal';
import TablePage from '@/components/TablePage';

const LinkCategory = () => {
    const normalizeStatus = (value) => (String(value || '').toLowerCase() === 'disabled' ? 'disabled' : 'enabled');

  const [form] = Form.useForm();
  const [keyword, setKeyword] = useState('');
  const [dataSource, setDataSource] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [listLoading, setListLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  const fetchCategoryList = useCallback(async () => {
    try {
      setListLoading(true);
      const res = await getFriendlinkCategoryList();
      const list = Array.isArray(res?.data) ? res.data : [];
      setDataSource(
        list.map((item) => ({
          ...item,
          id: Number(item.id),
          sort_order: Number(item.sort_order ?? 100),
          status: normalizeStatus(item.status),
        }))
      );
    } catch (error) {
      message.error(error?.message || error?.msg || '获取友链分类失败');
      setDataSource([]);
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategoryList();
  }, [fetchCategoryList]);

  const filteredData = useMemo(() => {
    const nextKeyword = keyword.trim().toLowerCase();
    return dataSource.filter((item) => {
      if (!nextKeyword) {
        return true;
      }
      return [item.name, item.slug, item.sort_order, item.status]
        .some((field) => String(field || '').toLowerCase().includes(nextKeyword));
    });
  }, [dataSource, keyword]);

  // 新增 / 编辑友链分类
  const handleSubmit = async (values) => {
    try {
      setSubmitting(true);
      const payload = {
        name: values.name,
        slug: values.slug,
        sortOrder: Number(values.sortOrder ?? 100),
        status: normalizeStatus(values.status),
      };

      if (editingId) {
        await updateFriendlinkCategory(editingId, payload);
        message.success('友链分类已更新');
      } else {
        await createFriendlinkCategory(payload);
        message.success('友链分类已新增');
      }

      closeModal();
      await fetchCategoryList();
    } catch (error) {
      message.error(error?.message || error?.msg || '提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    form.resetFields();
    form.setFieldsValue({ status: 'enabled', sortOrder: 100 });
    setModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingId(record.id);
    form.resetFields();
    form.setFieldsValue({
      name: record.name,
      slug: record.slug,
      sortOrder: Number(record.sort_order ?? 100),
      status: normalizeStatus(record.status),
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    form.resetFields();
  };

  const handleDelete = async (record) => {
    try {
      await deleteFriendlinkCategory(record.id);
      message.success('友链分类已删除');
      await fetchCategoryList();
    } catch (error) {
      message.error(error?.message || error?.msg || '删除失败');
    }
  };

  const columns = [
    { title: '分类名称', dataIndex: 'name', key: 'name', width: 180 },
    { title: 'slug', dataIndex: 'slug', key: 'slug' },
    { title: '排序', dataIndex: 'sort_order', key: 'sort_order', width: 120 },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (value) => (
        <Tag color={normalizeStatus(value) === 'enabled' ? 'green' : 'default'}>
          {normalizeStatus(value)}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 160,
      render: (_, record) => (
        <Space>
          <Button type="link" onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm
            title="确定删除这条分类吗？"
            okText="确定"
            cancelText="取消"
            onConfirm={() => handleDelete(record)}
          >
            <Button type="link" danger>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const modalFields = [
    {
      name: 'name',
      label: '分类名称',
      placeholder: '请输入分类名称',
      rules: [{ required: true, message: '请输入分类名称' }],
    },
    {
      name: 'slug',
      label: 'slug',
      placeholder: '例如：dev-tools',
      rules: [{ required: true, message: '请输入 slug' }],
    },
    {
      name: 'sortOrder',
      label: '排序',
      type: 'number',
      min: 0,
      rules: [{ required: true, message: '请输入排序值' }],
    },
    {
      name: 'status',
      label: '状态',
      type: 'select',
      options: [
        { label: 'enabled', value: 'enabled' },
        { label: 'disabled', value: 'disabled' },
      ],
      rules: [{ required: true, message: '请选择状态' }],
    },
  ];

  return (
    <>
      <TablePage
        tableId="linkCategory"
        search={(
          <Input
            allowClear
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="搜索分类名称 / slug / 状态"
            prefix={<SearchOutlined />}
            style={{ width: 260 }}
          />
        )}
        toolbar={(
          <Space>
            <Button onClick={fetchCategoryList} loading={listLoading}>刷新</Button>
            <Button type="primary" onClick={openCreateModal}>新增分类</Button>
          </Space>
        )}
        columns={columns}
        dataSource={filteredData}
        loading={listLoading}
      />

      <FormModal
        title={editingId ? '编辑友链分类' : '新增友链分类'}
        open={modalOpen}
        form={form}
        fields={modalFields}
        onCancel={closeModal}
        onFinish={handleSubmit}
        confirmLoading={submitting}
      />
    </>
  );
};

export default LinkCategory;