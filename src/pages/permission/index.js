import { useEffect, useMemo, useState } from 'react';
import { Button, Form, Input, Space, Tag, message } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { createUser, getUserList, updateUser } from '@/api/user';
import FormModal from '@/components/FormModal';
import TablePage from '@/components/TablePage';
import './index.less';

const ROLE_OPTIONS = [
  { value: 'admin', label: 'admin' },
  { value: 'user', label: 'user' },
];

const Permission = () => {
  const [form] = Form.useForm();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('create');
  const [editingId, setEditingId] = useState(null);
  const [keyword, setKeyword] = useState('');

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await getUserList();
      const list = Array.isArray(res?.data) ? res.data : (Array.isArray(res) ? res : []);
      const normalized = list.map((item, index) => ({
        id: item.id ?? item.userId ?? index,
        account: item.account || '',
        email: item.email || '',
        role: item.role === 'admin' ? 'admin' : 'user',
        telephone: item.telephone || '',
      }));
      setUsers(normalized);
    } catch (_) {
      message.error('获取用户列表失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const openCreateModal = () => {
    setModalMode('create');
    setEditingId(null);
    form.resetFields();
    form.setFieldsValue({ role: 'user' });
    setModalOpen(true);
  };

  const openEditModal = (record) => {
    setModalMode('edit');
    setEditingId(record.id);
    form.resetFields();
    form.setFieldsValue({
      account: record.account,
      telephone: record.telephone,
      email: record.email,
      role: record.role,
    });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingId(null);
    form.resetFields();
  };

  // 新增 / 编辑用户
  const handleSubmit = async (values) => {
    const { account, password, email, role, telephone } = values;
    if (!account || !email || !role || (modalMode === 'create' && !password)) {
      message.warning('请完整填写用户信息');
      return;
    }

    try {
      setSubmitting(true);
      if (modalMode === 'create') {
        await createUser({ account, password, email, role, telephone });
        message.success('新增用户成功');
      } else {
        await updateUser({ id: editingId, account, email, role, telephone });
        message.success('用户信息已更新');
      }
      closeModal();
      fetchUsers();
    } catch (_) {
      message.error(modalMode === 'create' ? '新增用户失败' : '更新用户失败');
    } finally {
      setSubmitting(false);
    }
  };

  const userColumns = [
    { title: '账号', dataIndex: 'account', key: 'account' },
    { title: '电话', dataIndex: 'telephone', key: 'telephone' },
    { title: '邮箱', dataIndex: 'email', key: 'email' },
    {
      title: '角色',
      dataIndex: 'role',
      key: 'role',
      width: 120,
      render: (role) => <Tag color={role === 'admin' ? 'gold' : 'blue'}>{role}</Tag>,
    },
    {
      title: '操作',
      key: 'action',
      width: 120,
      render: (_, record) => (
        <Button type="link" size="small" onClick={() => openEditModal(record)}>
          编辑
        </Button>
      ),
    },
  ];

  const modalFields = [
    {
      name: 'account',
      label: '账号',
      placeholder: '请输入账号',
      rules: [{ required: true, message: '请输入账号' }],
    },
    ...(modalMode === 'create'
      ? [{
        name: 'password',
        label: '密码',
        type: 'password',
        placeholder: '请输入密码',
        rules: [{ required: true, message: '请输入密码' }],
      }]
      : []),
    { name: 'telephone', label: '电话', placeholder: '请输入电话' },
    {
      name: 'email',
      label: '邮箱',
      placeholder: '请输入邮箱',
      rules: [
        { required: true, message: '请输入邮箱' },
        { type: 'email', message: '邮箱格式不正确' },
      ],
    },
    {
      name: 'role',
      label: '角色',
      type: 'select',
      options: ROLE_OPTIONS,
      rules: [{ required: true, message: '请选择角色' }],
    },
  ];

  const filteredUsers = useMemo(() => {
    const text = keyword.trim().toLowerCase();
    if (!text) {
      return users;
    }
    return users.filter((user) => [user.account, user.email, user.telephone]
      .some((field) => String(field || '').toLowerCase().includes(text)));
  }, [users, keyword]);

  return (
    <>
      <TablePage
        tableId="permission"
        search={(
          <Input
            allowClear
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="搜索账号 / 邮箱 / 电话"
            prefix={<SearchOutlined />}
            style={{ width: 260 }}
          />
        )}
        toolbar={(
          <Space>
            <Button onClick={fetchUsers} loading={loading}>刷新</Button>
            <Button type="primary" onClick={openCreateModal}>新增用户</Button>
          </Space>
        )}
        columns={userColumns}
        dataSource={filteredUsers}
        loading={loading}
      />

      <FormModal
        title={modalMode === 'create' ? '新增用户' : '编辑用户'}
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

export default Permission;