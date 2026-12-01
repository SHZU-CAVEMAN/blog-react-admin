import { Button, Form, Input, Popover, Space, message } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useMemo, useState, useEffect } from 'react';
import { getCategoryList, mergeCategory, updateCategory, createCategory } from '@/api/category';
import FormModal from '@/components/FormModal';
import TablePage from '@/components/TablePage';

const ArticleCategory = () => {
  const [dataSource, setDataSource] = useState([]); 
  const [form] = Form.useForm();
  const [editingKey, setEditingKey] = useState(null);  //  当前是否在编辑
  const [selectedRowKeys, setSelectedRowKeys] = useState([]); // 多选
  const [mergeModal, setMergeModal] = useState(false);
  const [mergeForm] = Form.useForm(); // 合并浮窗的表单控制器
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [keyword, setKeyword] = useState('');
  useEffect(() => {
    fetchList();
  }, []); //空数组表示 只在第一次加载时执行一次

  const fetchList = async () => {
    const res = await getCategoryList();
    //console.log("res",res)
    const list = res.data.map(item => ({
      ...item,
      key: item.id,
    }))
    setDataSource(list); // 触发组件重新渲染
  };

  // 提交（新增 + 编辑）
  const handleSubmit = async (values) => {
    const newValues = {
      name: values.name,
      alias: values.category_otherName,
      description: values.intro,
      number: values.number,
    };

    try {
      setSubmitting(true);
      if (editingKey) {
        await updateCategory({ ...newValues, id: editingKey });
        message.success('分类已更新');
      } else {
        await createCategory(newValues);
        message.success('分类已新增');
      }
      closeModal();
      fetchList();
    } catch (error) {
      message.error(error?.message || error?.msg || (editingKey ? '更新失败，请重试' : '新增失败，请重试'));
    } finally {
      setSubmitting(false);
    }
  };

  const openCreateModal = () => {
    setEditingKey(null);
    form.resetFields();
    setModalOpen(true);
  };

  //  编辑（回填核心）
  const handleEdit = (record) => {
    setEditingKey(record.key);
    form.resetFields();
    form.setFieldsValue({ ...record });
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingKey(null);
    form.resetFields();
  };

  const rowSelection = {
    selectedRowKeys,
    onChange: setSelectedRowKeys
  };
  const showMergeModal = () => {
    if (selectedRowKeys.length < 2) {
      message.warning('至少选择 2 个分类才能合并');
      return;
    }
    setMergeModal(true);
  };

  // 执行合并
  const handleMerge = async (values) => {
    const selected = dataSource.filter(item => selectedRowKeys.includes(item.key));

    try {
      setSubmitting(true);
      await mergeCategory({
        sourceIds: selected.map(s => s.id),
        name: values.newName,
        alias: values.newcategory_otherName,
        description: values.newIntro
      });

      message.success(`分类已合并为：${values.newName}`);
      setMergeModal(false);
      mergeForm.resetFields();
      setSelectedRowKeys([]);
      fetchList();
    } catch (error) {
      message.error(error?.message || error?.msg || '合并失败，请重试');
    } finally {
      setSubmitting(false);
    }
  };
  const columns = [
    { title: '分类名', dataIndex: 'name', key: 'name' },
    { title: '别名', dataIndex: 'category_otherName', key: 'category_otherName' },
    { title: '数量', dataIndex: 'number', key: 'number', width: 100 },
    { title: '说明', dataIndex: 'intro', key: 'intro' },
    {
      title: '操作',
      key: 'action',
      width: 100,
      render: (_, record) => (
        <Button type="link" onClick={() => handleEdit(record)}>编辑</Button>
      ),
    },
  ];

  const modalFields = [
    {
      name: 'name',
      label: '分类名',
      placeholder: '请输入分类',
      rules: [{ required: true, message: '请输入分类' }],
    },
    {
      name: 'category_otherName',
      label: '别名',
      placeholder: '请输入别名',
      rules: [{ required: true, message: '请输入别名' }],
    },
    {
      name: 'number',
      label: '数量',
      placeholder: '请输入数量',
      disabled: editingKey !== null,
      rules: [{ required: true, message: '请输入数量' }],
    },
    {
      name: 'intro',
      label: '说明',
      placeholder: '请输入说明',
      rules: [{ required: true, message: '请输入说明' }],
    },
  ];

  const mergeFields = [
    {
      name: 'newName',
      label: '新分类-名称',
      placeholder: '例如：综合分类',
      rules: [{ required: true, message: '请输入新分类名' }],
    },
    {
      name: 'newcategory_otherName',
      label: '新分类-别名',
      placeholder: '例如：综合分类',
      rules: [{ required: true, message: '请输入新分类别名' }],
    },
    {
      name: 'newIntro',
      label: '新分类-说明',
      placeholder: '例如：综合分类',
      rules: [{ required: true, message: '请输入新分类说明' }],
    },
  ];

  const usageContent = (
    <div style={{ maxWidth: 340 }}>
      <p>1. 分类名称：用于文章封面图自动归类存放，上传图片时会自动创建对应文件夹。</p>
      <p>2. 数量：系统自动统计当前分类下的图片/文章数量，不可手动修改。</p>
      <p>3. 说明：用于备注分类用途，方便后期管理维护。</p>
      <p>4. 合并分类：可将多个旧分类合并为新分类，文件会自动移动，路径自动更新。</p>
    </div>
  );

  const filteredData = useMemo(() => {
    const text = keyword.trim().toLowerCase();
    if (!text) {
      return dataSource;
    }
    return dataSource.filter((item) => [item.name, item.category_otherName, item.intro, item.number]
      .some((field) => String(field || '').toLowerCase().includes(text)));
  }, [dataSource, keyword]);

  return (
    <>
      <TablePage
        tableId="articleCategory"
        search={(
          <Input
            allowClear
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="搜索分类名 / 别名 / 说明"
            prefix={<SearchOutlined />}
            style={{ width: 260 }}
          />
        )}
        toolbar={(
          <Space wrap>
            <Popover placement="bottomLeft" title="使用说明" content={usageContent}>
              <Button>使用说明</Button>
            </Popover>
            <Button onClick={fetchList}>刷新</Button>
            <Button onClick={showMergeModal} disabled={selectedRowKeys.length < 2}>
              合并分类
            </Button>
            <Button type="primary" onClick={openCreateModal}>新增分类</Button>
          </Space>
        )}
        rowSelection={rowSelection}
        columns={columns}
        dataSource={filteredData}
      />

      <FormModal
        title={editingKey ? '编辑分类' : '新增分类'}
        open={modalOpen}
        form={form}
        fields={modalFields}
        onCancel={closeModal}
        onFinish={handleSubmit}
        confirmLoading={submitting}
      />

      <FormModal
        title="合并分类"
        open={mergeModal}
        form={mergeForm}
        fields={mergeFields}
        onCancel={() => setMergeModal(false)}
        onFinish={handleMerge}
        confirmLoading={submitting}
        okText="合并"
        width={480}
      />
    </>
  );
};

export default ArticleCategory;