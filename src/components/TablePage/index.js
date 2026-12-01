import { useMemo, useState } from 'react';
import { Pagination, Table } from 'antd';
import TableColumnSettings from '@/components/TableColumnSettings';
import { useTableColumns } from '@/utils/tableColumns';
import './index.less';

/**
 * 统一的表格页面布局：
 * - 表头区域放标题、筛选与操作按钮
 * - 表格区域自适应剩余高度并独立滚动
 * - 分页器固定在页面左下角，不随表格行数变化
 */
const TablePage = ({
  search,
  toolbar,
  extra,
  columns,
  dataSource = [],
  rowKey = 'id',
  loading = false,
  pageSize = 8,
  pageSizeOptions = ['8', '10', '20', '50'],
  tableSize = 'small',
  tableId = 'default',
  ...tableProps
}) => {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(pageSize);
  const {
    columnSettings,
    tableColumns,
    scrollX,
    applyColumns,
    resetColumns,
  } = useTableColumns(tableId, columns);

  const total = dataSource.length;
  const maxPage = Math.max(1, Math.ceil(total / size));
  const current = Math.min(page, maxPage);

  const pagedData = useMemo(() => {
    const start = (current - 1) * size;
    return dataSource.slice(start, start + size);
  }, [current, dataSource, size]);

  return (
    <div className="table-page">
      <div className="table-page-header">
        <div className="table-page-search">{search}</div>
        <div className="table-page-actions">
          {extra}
          <TableColumnSettings
            columns={columnSettings}
            onApply={applyColumns}
            onReset={resetColumns}
          />
          {toolbar}
        </div>
      </div>

      <div className="table-page-body">
        <Table
          rowKey={rowKey}
          columns={tableColumns}
          dataSource={pagedData}
          loading={loading}
          size={tableSize}
          pagination={false}
          scroll={{ x: scrollX }}
          {...tableProps}
        />
      </div>

      <div className="table-page-footer">
        <Pagination
          current={current}
          pageSize={size}
          total={total}
          showSizeChanger
          pageSizeOptions={pageSizeOptions}
          showTotal={(count) => `共 ${count} 条`}
          onChange={(nextPage, nextSize) => {
            if (nextSize !== size) {
              setSize(nextSize);
              setPage(1);
              return;
            }
            setPage(nextPage);
          }}
        />
      </div>
    </div>
  );
};

export default TablePage;
