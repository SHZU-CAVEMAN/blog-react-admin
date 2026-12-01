import {RouterProvider} from "react-router-dom";
import { ConfigProvider, theme } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import dayjs from 'dayjs';
import 'dayjs/locale/zh-cn';
import AppRouter from "./router";
import { ThemeProvider, useThemeMode } from "./config/themeContext";

dayjs.locale('zh-cn');

const AppContent = () => {
  const { isDark } = useThemeMode();

  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: isDark ? theme.darkAlgorithm : theme.defaultAlgorithm,
        token: isDark
          ? {
              colorBgBase: '#2a2d31',
              colorTextBase: '#e9eaec',
            }
          : {},
        components: {
          Table: {
            headerBg: isDark ? '#2f3741' : '#e8e8e8',
            headerColor: isDark ? '#e9eaec' : '#1f1f1f',
            headerBorderRadius: 0,
            cellPaddingInlineSM: 16,
          },
        },
      }}
    >
      <RouterProvider router={AppRouter}/>
    </ConfigProvider>
  );
};

function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  )
}

export default App;
