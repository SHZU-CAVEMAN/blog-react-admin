import { createBrowserRouter} from "react-router-dom";
import AuthLayout from "./AuthLayout";


import Home from "@/pages/home";
import Guide from "@/pages/guide";
import Permission from "@/pages/permission";
import Forbidden from "@/pages/forbidden";

import ArticleCreate from "@/pages/article/create";
import ArticleList from "@/pages/article/list";
import ArticleCategory from "@/pages/article/category";
import Picture from "@/pages/picture";
import FilePage from "@/pages/file";
import Setting from "@/pages/setting";

import Message from "@/pages/message";
import Comment from "@/pages/comment";
import Link from "@/pages/link";
import LinkCategory from "@/pages/linkCategory";

import Login from "@/pages/login";

// 后台管理端部署在 https://cavetop.fun/login 子路径下，
// basename 让内部路由 "/" 对应浏览器地址 /login
const BASENAME = "/login";

// createBrowserRouter返回一个路由配置对象
const router = createBrowserRouter([
  {
    // 根路由
    path: "/",
    element: <AuthLayout />,
    loader:()=>{
       // loader 一般用于 进入组件前的初始化数据请求，并且要return 数据（页面组件用 useLoaderData()获取这里返回的数据）
       // loader 不是组件，不能用 hooks 。
    },
    children: [
      { path: "home", element: <Home /> },
      { path: "guide", element: <Guide /> },
      { path: "forbidden", element: <Forbidden /> },
      // 权限管理 界面
      { path: "permission", element: <Permission /> },

      { path: "article/create", element: <ArticleCreate /> },
      { path: "article/list", element: <ArticleList /> },
      { path: "article/category", element: <ArticleCategory /> },

      { path: "message", element: <Message /> },
      { path: "comment", element: <Comment /> },
      { path: "friendLink", element: <Link /> },
      { path: "friendLink/category", element: <LinkCategory /> },
      { path: "picture", element: <Picture /> },
      { path: "file", element: <FilePage /> },
      { path: "setting", element: <Setting /> },
    ]
  },
  {
    path: "login", 
    element: <Login /> ,
  }
], { basename: BASENAME });

export default router;