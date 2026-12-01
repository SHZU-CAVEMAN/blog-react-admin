import { useMemo, useState } from 'react';

const STORAGE_PREFIX = 'blog:table-columns:';
const DEFAULT_COLUMN_WIDTH = 160;

const getColumnKey = (column, index) => column.key || column.dataIndex || `column_${index}`;

const normalizeColumn = (column, index) => ({
  ...column,
  key: getColumnKey(column, index),
  width: Number(column.width) || DEFAULT_COLUMN_WIDTH,
  hidden: Boolean(column.hidden),
});

const readPreferences = (storageKey) => {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
};

const restoreColumns = (baseColumns, savedColumns) => {
  const baseByKey = new Map(baseColumns.map((column) => [column.key, column]));
  const restored = [];

  savedColumns.forEach((saved) => {
    const base = baseByKey.get(saved.key);
    if (!base) {
      return;
    }
    restored.push(normalizeColumn({
      ...base,
      width: saved.width,
      fixed: saved.fixed,
      hidden: saved.hidden,
    }));
    baseByKey.delete(saved.key);
  });

  baseByKey.forEach((column) => restored.push(normalizeColumn(column)));
  return restored;
};

export function useTableColumns(tableId, baseColumns) {
  const storageKey = `${STORAGE_PREFIX}${tableId}`;
  const normalizedBaseColumns = useMemo(
    () => baseColumns.map(normalizeColumn),
    [baseColumns]
  );
  const [columnSettings, setColumnSettings] = useState(
    () => restoreColumns(normalizedBaseColumns, readPreferences(storageKey))
  );

  const tableColumns = useMemo(
    () => columnSettings.filter((column) => !column.hidden),
    [columnSettings]
  );

  const scrollX = useMemo(
    () => tableColumns.reduce((total, column) => total + (Number(column.width) || DEFAULT_COLUMN_WIDTH), 0),
    [tableColumns]
  );

  const applyColumns = (columns) => {
    const next = columns.map(normalizeColumn);
    setColumnSettings(next);
    localStorage.setItem(
      storageKey,
      JSON.stringify(next.map(({ key, width, fixed, hidden }) => ({
        key,
        width,
        ...(fixed ? { fixed } : {}),
        ...(hidden ? { hidden } : {}),
      })))
    );
  };

  const resetColumns = () => {
    localStorage.removeItem(storageKey);
    setColumnSettings(normalizedBaseColumns.map(normalizeColumn));
  };

  return {
    columnSettings,
    tableColumns,
    scrollX,
    applyColumns,
    resetColumns,
  };
}
