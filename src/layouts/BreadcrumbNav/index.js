import { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Breadcrumb } from 'antd';
import { CloseOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons';
import './index.less';

// 路由路径到面包屑显示文本的映射表
const routeLabelMap = {
    '/home': '首页',
    '/guide': '引导页',
    '/permission': '用户管理',
    '/forbidden': '无权限',
    '/article/create': '文章编辑',
    '/article/list': '文章列表',
    '/article/category': '文章分类',
    '/message': '消息推送',
    '/comment': '评论管理',
    '/friendLink': '友链管理',
    '/friendLink/category': '友链分类管理',
    '/picture': '图片管理',
    '/file': '文件管理',
    '/setting': '基础设置',
};

// 根据路由路径获取对应的显示文本，如果没有映射则返回路径本身
const getRouteLabel = (pathname) => routeLabelMap[pathname] || pathname;

function BreadcrumbNav() {
    // 获取当前路由位置和导航函数
    const location = useLocation();
    const navigate = useNavigate();
    const { pathname, search } = location;
    // 维护已访问过的路由列表（包含 pathname + search），用于显示面包屑导航历史
    const [crumbPaths, setCrumbPaths] = useState([]);
    const scrollRef = useRef(null);
    const [overflow, setOverflow] = useState(false);
    const [canLeft, setCanLeft] = useState(false);
    const [canRight, setCanRight] = useState(false);

    // 检测标签是否超出一行，并更新左右箭头状态
    const updateArrows = useCallback(() => {
        const el = scrollRef.current;
        if (!el) {
            return;
        }
        setOverflow(el.scrollWidth > el.clientWidth + 1);
        setCanLeft(el.scrollLeft > 1);
        setCanRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 1);
    }, []);

    useEffect(() => {
        updateArrows();
        const el = scrollRef.current;
        if (!el) {
            return undefined;
        }
        const observer = new ResizeObserver(updateArrows);
        observer.observe(el);
        return () => observer.disconnect();
    }, [updateArrows, crumbPaths.length]);

    const scrollBy = (direction) => {
        scrollRef.current?.scrollBy({ left: direction * 200, behavior: 'smooth' });
    };

    // 点击面包屑切换页面。
    const handleNavigate = useCallback((item) => {
        navigate({ pathname: item.pathname, search: item.search || '' });
    }, [navigate]);

    // 监听路由变化，自动将新访问的路由加入面包屑列表
    useEffect(() => {
        setCrumbPaths((prev) => {
            const index = prev.findIndex((item) => item.pathname === pathname);
            // 如果该路由已存在，则同步更新它的 search（例如 /article/create?id=...）
            if (index >= 0) {
                const next = [...prev];
                next[index] = { pathname, search };
                return next;
            }
            // 否则将新路由追加到列表末尾
            return [...prev, { pathname, search }];
        });
    }, [pathname, search]);

    // 处理关闭面包屑项的逻辑，使用 useCallback 避免每次渲染时重新创建函数，导致 useMemo 依赖变化
    const handleClose = useCallback((path, event) => {
        event.stopPropagation();
        setCrumbPaths((prev) => {
            // 从列表中移除指定的路由路径
            const next = prev.filter((item) => item.pathname !== path);
            // 如果列表为空，则添加首页作为兜底
            if (next.length === 0) {
                next.push({ pathname: '/home', search: '' });
            }

            // 如果关闭的是当前正在查看的页面，则自动导航到剩余面包屑的最后一项
            if (pathname === path) {
                const target = next[next.length - 1];
                navigate({ pathname: target.pathname, search: target.search || '' });
            }
            return next;
        });
    }, [pathname, navigate]);

    // 根据路由列表生成面包屑菜单项，包含文本和关闭按钮
    const items = useMemo(() => {
        return crumbPaths.map((item) => ({
            key: item.pathname,
            title: (
                // 为当前路由的面包屑项添加 active 类，用于高亮显示（黑色+加粗）
                <span
                    className={`crumb-item ${item.pathname === pathname ? 'active' : ''}`}
                    onClick={() => handleNavigate(item)}
                >
                    <span className="crumb-label">{getRouteLabel(item.pathname)}</span>
                    {/* 首页不显示关闭按钮，其他页面显示 */}
                    {item.pathname !== '/home' ? (
                        <CloseOutlined
                            className="crumb-close"
                            onClick={(event) => handleClose(item.pathname, event)}
                        />
                    ) : null}
                </span>
            ),
        }));
    }, [crumbPaths, pathname, handleNavigate, handleClose]);

    // 渲染 Ant Design Breadcrumb 组件，展示面包屑导航
    return (
        <div className="breadcrumb-bar">
            {overflow && (
                <button
                    type="button"
                    className="breadcrumb-arrow breadcrumb-arrow-left"
                    disabled={!canLeft}
                    onClick={() => scrollBy(-1)}
                >
                    <LeftOutlined />
                </button>
            )}
            <div className="breadcrumb-scroll" ref={scrollRef} onScroll={updateArrows}>
                <Breadcrumb className="body-breadcrumb" separator="" items={items} />
            </div>
            {overflow && (
                <button
                    type="button"
                    className="breadcrumb-arrow breadcrumb-arrow-right"
                    disabled={!canRight}
                    onClick={() => scrollBy(1)}
                >
                    <RightOutlined />
                </button>
            )}
        </div>
    );
}

export default BreadcrumbNav;
