import { useEffect, useMemo, useState } from 'react';
import { Button, Form, Input, Popconfirm, Select, Space, Tag, Tooltip, message } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import {
  createFriendlink,
  deleteFriendlink,
  getFriendlinkList,
  updateFriendlink,
} from '@/api/friendlink';
import { getFriendlinkCategoryList } from '@/api/friendlinkCategory';
import FormModal from '@/components/FormModal';
import TablePage from '@/components/TablePage';

const Link = () => {
  const [form] = Form.useForm();
  const [keyword, setKeyword] = useState('');
  const [filterCategory, setFilterCategory] = useState(undefined);
  const [dataSource, setDataSource] = useState([]);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [listLoading, setListLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    fetchCategoryList();
    fetchFriendlinkList();
  }, []);//  keep-alive 让组件不卸载，从而 [] 的 effect 不会重新跑，不会再请求。

  // 请求友链分类
  // 仅首次加载时请求，后续切回复用缓存，避免重复请求
  const fetchCategoryList = async () => {
    try {
      const res = await getFriendlinkCategoryList();
      const list = Array.isArray(res?.data) ? res.data : [];
      const options = list
        .filter((item) => String(item.status || '').toLowerCase() !== 'disabled')
        .map((item) => ({
          label: item.name,
          value: Number(item.id),
        }));
      setCategoryOptions(options);
    } catch (error) {
      message.error(error?.message || error?.msg || '获取友链分类失败');
      setCategoryOptions([]);
    }
  };
  // 请求友链数据
  // 每次增删改后刷新列表，保持数据最新
  const fetchFriendlinkList = async () => {
    try {
      setListLoading(true);
      const res = await getFriendlinkList();
      const list = Array.isArray(res?.data) ? res.data : [];
      setDataSource(
        list.map((item) => ({
          ...item,
          id: Number(item.id),
          friendlink_category_id: Number(item.friendlink_category_id),
          category_name: item.category_name || '',
          status: item.status || 'enabled',
        }))
      );
    } catch (error) {
      message.error(error?.message || error?.msg || '获取友链列表失败');
      setDataSource([]);
    } finally {
      setListLoading(false);
    }
  };
  // 判断是否为生成的变体图片（如缩略图、不同尺寸等），通过文件名规则判断是否存在原图
  const filteredData = useMemo(() => {
    const nextKeyword = keyword.trim().toLowerCase();
    return dataSource.filter((item) => {
      const keywordMatched = !nextKeyword || [item.name, item.category_name, item.url, item.description]
        .some((field) => String(field || '').toLowerCase().includes(nextKeyword));
      const categoryMatched = !filterCategory || Number(item.friendlink_category_id) === Number(filterCategory);
      return keywordMatched && categoryMatched;
    });
  }, [dataSource, filterCategory, keyword]);

  // 新增 / 编辑友链
  const handleSubmit = async (values) => {
    try {
      setSubmitting(true);
      const payload = {
        name: values.name,
        friendlinkCategoryId: Number(values.friendlinkCategoryId),
        url: values.url,
        description: values.description,
        status: values.status,
      };

      if (editingId) {
        await updateFriendlink(editingId, payload);
        message.success('友链已更新');
      } else {
        await createFriendlink(payload);
        message.success('友链已新增');
      }

      closeModal();
      await fetchFriendlinkList();
    } catch (error) {
      message.error(error?.message || error?.msg || '提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    form.resetFields();
    form.setFieldsValue({ status: 'enabled' });
    setModalOpen(true);
  };

  // 编辑友链：将数据回填到弹窗表单
  const handleEdit = (record) => {
    setEditingId(record.id);
    form.resetFields();
    form.setFieldsValue({
      name: record.name,
      friendlinkCategoryId: Number(record.friendlink_category_id),
      url: record.url,
      description: record.description,
      status: record.status || 'enabled',
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    form.resetFields();
  };

  // 删除友链
  const handleDelete = async (record) => {
    try {
      await deleteFriendlink(record.id);
      message.success('友链已删除');
      await fetchFriendlinkList();
    } catch (error) {
      message.error(error?.message || error?.msg || '删除失败');
    }
  };

  const columns = [
    { title: '友链名称', dataIndex: 'name', key: 'name', width: 180 },
    { title: '分类', dataIndex: 'category_name', key: 'category_name', width: 140 },
    {
      title: '友链地址',
      dataIndex: 'url',
      key: 'url',
      width: 220,
      ellipsis: { showTitle: false },
      render: (value) => (
        <Tooltip placement="topLeft" title={value}>
          <a href={value} target="_blank" rel="noreferrer">{value}</a>
        </Tooltip>
      ),
    },
    { title: '说明', dataIndex: 'description', key: 'description' },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (value) => <Tag color={value === 'enabled' ? 'green' : 'default'}>{value}</Tag>,
    },
    {
      title: '操作',
      key: 'action',
      width: 160,
      render: (_, record) => (
        <Space>
          <Button type="link" onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm
            title="确定删除这条友链吗？"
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
      label: '友链名称',
      placeholder: '请输入友链名称',
      rules: [{ required: true, message: '请输入友链名称' }],
    },
    {
      name: 'friendlinkCategoryId',
      label: '分类',
      type: 'select',
      placeholder: '请选择分类',
      options: categoryOptions,
      rules: [{ required: true, message: '请选择分类' }],
    },
    {
      name: 'url',
      label: '友链地址',
      placeholder: 'https://example.com',
      rules: [
        { required: true, message: '请输入友链地址' },
        { type: 'url', message: '请输入正确的 URL 地址' },
      ],
    },
    {
      name: 'status',
      label: '状态',
      type: 'select',
      placeholder: '请选择状态',
      options: [
        { label: 'enabled', value: 'enabled' },
        { label: 'disabled', value: 'disabled' },
      ],
      rules: [{ required: true, message: '请选择状态' }],
    },
    {
      name: 'description',
      label: '说明',
      type: 'textarea',
      rows: 2,
      placeholder: '请输入友链说明',
      rules: [{ required: true, message: '请输入说明' }],
    },
  ];

  return (
    <>
      <TablePage
        tableId="link"
        search={(
          <Space wrap>
            <Input
              allowClear
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
              placeholder="搜索名称 / 分类 / 地址 / 说明"
              prefix={<SearchOutlined />}
              style={{ width: 260 }}
            />
            <Select
              allowClear
              value={filterCategory}
              onChange={setFilterCategory}
              placeholder="按分类查询"
              options={categoryOptions}
              style={{ width: 180 }}
            />
          </Space>
        )}
        toolbar={(
          <Space>
            <Button onClick={fetchFriendlinkList} loading={listLoading}>刷新</Button>
            <Button type="primary" onClick={openCreateModal}>新增友链</Button>
          </Space>
        )}
        columns={columns}
        dataSource={filteredData}
        loading={listLoading}
      />

      <FormModal
        title={editingId ? '编辑友链' : '新增友链'}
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

export default Link;