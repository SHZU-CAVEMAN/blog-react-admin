import { useEffect, useState, useMemo } from 'react';
import { Card, Row, Col, Calendar } from 'antd';
import { FileTextOutlined, CheckCircleOutlined, StopOutlined, EditOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import ReactECharts from 'echarts-for-react';
import { getArticleList } from '@/api/article';
import { getCategoryList } from '@/api/category';
import { useThemeMode } from '@/config/themeContext';
import './index.less';

const RING_COLORS = ['#1677ff', '#52c41a', '#8c8c8c', '#faad14', '#13c2c2', '#eb2f96', '#722ed1', '#fa8c16'];

// 规范化状态值，兼容接口返回的状态值不规范的情况
const normalizeStatus = (status) => {
  const s = String(status || '').toLowerCase();
  if (s === 'disabled' || s === 'diabled' || s === 'disbled') return 'disabled';
  if (s === 'active' || s === 'actice') return 'active';
  if (s === 'draft') return 'draft';
  return 'unknown';
};


const Home = () => {
  const { isDark } = useThemeMode();
  const chartText = isDark ? '#e9eaec' : '#595959';
  const chartSplit = isDark ? '#3a4149' : '#e5e7eb';
  const [articles, setArticles] = useState([]);
  const [categoryMap, setCategoryMap] = useState({});

  useEffect(() => {
    const init = async () => {
      try {
        const [articleRes, categoryRes] = await Promise.all([
          getArticleList(),
          getCategoryList(),
        ]); // 并行请求，全部要成功，否则进入 catch 块
        const articleItems = Array.isArray(articleRes?.data) ? articleRes.data : [];
        setArticles(articleItems.map(item => ({
          ...item,
          status: item.status || '',
          categoryName: item.categoryName || item.category_name || '',
          publishTime: item.publishTime || item.publish_time || '',
        })));
        const categoryItems = Array.isArray(categoryRes?.data) ? categoryRes.data : [];
        const map = {};
        categoryItems.forEach(item => { map[String(item.id)] = item.name; });
        setCategoryMap(map);
      } catch (error) {
        // 加载失败时图表显示空数据，不阻断页面
      }
    };
    init();
  }, []);

  // 状态各数量的统计
  const stats = useMemo(() => {
    const result = { total: articles.length, active: 0, disabled: 0, draft: 0 };
    articles.forEach(item => {
      const s = normalizeStatus(item.status);
      if (s === 'active' || s === 'disabled' || s === 'draft') result[s]++;
    });
    return result;
  }, [articles]);

  // 环形图：各分类文章数
  const ringEntries = useMemo(() => {
    const countMap = {};
    articles.forEach(item => {
      const name = item.categoryName
        || categoryMap[String(item.categoryId || item.category_id || '')]
        || '未分类';
      countMap[name] = (countMap[name] || 0) + 1;
    });
    return Object.entries(countMap)
      .sort((a, b) => b[1] - a[1])
      .map(([name, value]) => ({ name, value }));
  }, [articles, categoryMap]);

  const ringOption = useMemo(() => ({
    tooltip: { trigger: 'item', formatter: '{b}: {c} 篇 ({d}%)' },
    series: [{
      type: 'pie',
      radius: ['42%', '68%'],
      center: ['50%', '46%'],
      avoidLabelOverlap: true,
      itemStyle: { borderRadius: 6, borderWidth: 2, borderColor: 'transparent' },
      label: { show: false },
      data: ringEntries.map((item, index) => ({
        ...item,
        itemStyle: { color: RING_COLORS[index % RING_COLORS.length] },
      })),
    }],
  }), [ringEntries]);

  // 3 折线图：近12个月发布趋势
  const lineOption = useMemo(() => {
    const now = new Date();
    const months = [];
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push(`${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}`);
    }
    const countMap = {};
    months.forEach(m => { countMap[m] = 0; });
    articles.forEach(item => {
      if (!item.publishTime) return;
      const parts = String(item.publishTime).replace(/-/g, '/').split('/');
      if (parts.length < 2) return;
      const key = `${parts[0]}/${parts[1].padStart(2, '0')}`;
      if (key in countMap) countMap[key]++;
    });
    return {
      tooltip: { trigger: 'axis' },
      grid: { left: 8, right: 16, top: 20, bottom: 0, containLabel: true },
      xAxis: {
        type: 'category',
        data: months.map(m => m.slice(5)),
        boundaryGap: false,
        axisLabel: { color: chartText },
        axisLine: { lineStyle: { color: chartSplit } },
      },
      yAxis: {
        type: 'value',
        minInterval: 1,
        axisLabel: { color: chartText },
        splitLine: { lineStyle: { color: chartSplit } },
      },
      series: [{
        type: 'line',
        data: months.map(m => countMap[m]),
        smooth: true,
        areaStyle: { opacity: 0.15 },
        itemStyle: { color: '#1677ff' },
        symbol: 'circle',
        symbolSize: 6,
      }],
    };
  }, [articles, chartText, chartSplit]);

  // 统计每天发布的文章数量，用于日历标记
  const articleDateCount = useMemo(() => {
    const countMap = {};
    articles.forEach(item => {
      const date = dayjs(item.publishTime);
      if (!item.publishTime || !date.isValid()) {
        return;
      }
      const key = date.format('YYYY-MM-DD');
      countMap[key] = (countMap[key] || 0) + 1;
    });
    return countMap;
  }, [articles]);

  const renderCalendarCell = (date, info) => {
    if (info.type !== 'date') {
      return null;
    }
    const count = articleDateCount[date.format('YYYY-MM-DD')] || 0;
    if (!count) {
      return null;
    }
    return (
      <span
        className="home-calendar-mark"
        title={`当天发布 ${count} 篇文章`}
      />
    );
  };

  const statCards = [
    { title: '全部文章', value: stats.total, icon: <FileTextOutlined />, tone: 'blue' },
    { title: '已发布', value: stats.active, icon: <CheckCircleOutlined />, tone: 'green' },
    { title: '已禁用', value: stats.disabled, icon: <StopOutlined />, tone: 'red' },
    { title: '草稿', value: stats.draft, icon: <EditOutlined />, tone: 'gold' },
  ];

  return (
    <div className="home-page">
      {/* 顶部统计卡片 */}
      <Row gutter={[16, 16]} className="home-stat-row">
        {statCards.map((item) => (
          <Col xs={12} sm={6} key={item.tone}>
            <Card className={`home-stat-card home-stat-card-${item.tone}`}>
              <div className="home-stat-inner">
                <div className="home-stat-icon">{item.icon}</div>
                <div className="home-stat-content">
                  <div className="home-stat-label">{item.title}</div>
                  <div className="home-stat-value">{item.value}</div>
                </div>
              </div>
            </Card>
          </Col>
        ))}
      </Row>

      {/* 图表与日历 */}
      <Row gutter={[16, 16]} className="home-chart-row">
        <Col xs={24} sm={12} md={7}>
          <Card title="各分类文章数" size="small">
            <ReactECharts option={ringOption} style={{ height: 200 }} />
            <div className="home-ring-legend">
              {ringEntries.map((item, index) => (
                <span className="home-ring-legend-item" key={item.name}>
                  <i
                    className="home-ring-legend-dot"
                    style={{ background: RING_COLORS[index % RING_COLORS.length] }}
                  />
                  <span className="home-ring-legend-name">{item.name}</span>
                  <span className="home-ring-legend-count">{item.value}</span>
                </span>
              ))}
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} md={10}>
          <Card title="近12个月发布趋势" size="small">
            <ReactECharts option={lineOption} style={{ height: 250 }} />
          </Card>
        </Col>
        <Col xs={24} md={7}>
          <Card title="文章发布日历" size="small" className="home-calendar-card">
            <Calendar fullscreen={false} cellRender={renderCalendarCell} />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Home;