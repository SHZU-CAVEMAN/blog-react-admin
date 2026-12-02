import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { message } from "antd";
import { loginUser, sendEmailCode } from "@/api/user";
import { getSiteSettings } from "@/api/setting";
import "./index.less"
import logoImg from "@/assets/logoimage.png"; 

const resolveUserRole = (res, account) => {
    const roleFromApi = res?.role || res?.userRole;
    if (roleFromApi === "admin" || roleFromApi === "user") {
        return roleFromApi;
    }
    return account === "admin" ? "admin" : "user";
};

const Login = () => {
    const navigate = useNavigate();

    // 切换登录模式：true=验证码登录 / false=账号密码登录
    const [isCodeLogin, setIsCodeLogin] = useState(true);

    // 表单状态
    const [formData, setFormData] = useState({
        email: "",
        code: "",
        username: "",
        password: "",
    });

    // 验证码倒计时
    const [countDown, setCountDown] = useState(0);
    const [sending, setSending] = useState(false);
    // 后台登录页背景图（来自「基础设置」，未配置时使用 less 里的默认图）
    const [loginBgUrl, setLoginBgUrl] = useState("");

    useEffect(() => {
        let cancelled = false;
        getSiteSettings()
            .then((data) => {
                if (!cancelled) {
                    const bgFileId = data?.admin_login_bg_file_id;
                    setLoginBgUrl(bgFileId ? `/api/files/${bgFileId}` : "");
                }
            })
            .catch(() => {
                // 读取失败时静默回退到默认背景，不影响登录
            });
        return () => {
            cancelled = true;
        };
    }, []);

    // 输入变化
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    // 发送邮箱验证码
    const handleSendCode = async () => {
        const { email } = formData;
        if (!email) {
            message.warning("请输入邮箱");
            return;
        }
        const emailReg = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailReg.test(email)) {
            message.warning("请输入正确的邮箱格式");
            return;
        }
        try {
            setSending(true);
            const res = await sendEmailCode({ email });
            // 新格式下成功提示文案来自 message
            message.success(res?.message || "验证码发送成功！");
            setCountDown(60);
        } catch (err) {
            message.error(err?.message || "发送失败");
        } finally {
            setSending(false);
        }
    };

    // 倒计时
    useEffect(() => {
        let timer = null;
        if (countDown > 0) {
            timer = setInterval(() => {
                setCountDown((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(timer);
    }, [countDown]);

    // 登录提交
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (isCodeLogin) {
            // 邮箱验证码登录
            const { email, code } = formData;
            if (!email || !code) {
                message.warning("请完整填写");
                return;
            }
            try {
                const res = await loginUser({
                    account: email,
                    password: code,
                });
                // 新格式：token、role 在 data 里
                const data = res?.data && typeof res.data === "object" ? res.data : {};
                const token = data?.token;
                if (!token) {
                    throw new Error("登录成功但未返回 token");
                }
                const userRole = resolveUserRole(data, email);
                localStorage.setItem("token", token);
                localStorage.setItem("userRole", userRole);
                message.success(res?.message || "登录成功");
                //navigate("/home");
                navigate('/article/list')
            } catch (err) {
                // 失败原因可能来自网络、后端校验或令牌处理，不固定是账号密码问题
                message.error(err?.message || "登录失败");
            }
        } else {
            // 账号密码登录
            const { username, password } = formData;
            if (!username || !password) {
                message.warning("请输入账号密码");
                return;
            }
            try {
                const res = await loginUser({
                    account: username,
                    password: password,
                });
                // 新格式：token、role 在 data 里
                const data = res?.data && typeof res.data === "object" ? res.data : {};
                const token = data?.token;
                if (!token) {
                    throw new Error("登录成功但未返回 token");
                }
                const userRole = resolveUserRole(data, username);
                localStorage.setItem("token", token);
                localStorage.setItem("userRole", userRole);
                message.success(res?.message || "登录成功");
                navigate("/home");
            } catch (err) {
                // 失败原因可能来自网络、后端校验或令牌处理，不固定是账号密码问题
                message.error(err?.message || "登录失败");
            }
        }
    };

    //  切换登录方式
    const toggleLoginMode = () => {
        setIsCodeLogin(!isCodeLogin);
        setFormData({
            email: "",
            code: "",
            username: "",
            password: "",
        });
        setCountDown(0);
    };

    return (
        <div
            className="login-page-bg"
            style={loginBgUrl ? { backgroundImage: `url("${loginBgUrl}")` } : undefined}
        >
        <div style={{
                maxWidth: "400px",
                margin: "100px auto",
                padding: "20px",
                border: "1px solid rgba(255, 255, 255, 0.65)",
                borderRadius: "8px",
                background: "rgba(255, 255, 255, 0.1)",
                backdropFilter: "blur(1px)",
                boxShadow: "0 10px 28px rgba(0, 0, 0, 0.18)",
            }}
        >
            <div style={{
                textAlign: "center",
                marginBottom: 16,
            }}>
                <img 
                    src={logoImg} 
                    alt="logo" 
                    style={{
                        width: 80,        // 你可以改大小
                        height: 80,       // 高宽等比例就行
                        borderRadius: "50%",
                        border: "1px solid #eee"
                    }}
                />
            </div>
            <h3 style={{ textAlign: "center", color: "#000" }}>后台管理系统</h3>

            <div className="toggle-login-mode"
                 onClick={toggleLoginMode}>
                {isCodeLogin ? "邮箱验证码登录" : "账号密码登录"}
            </div>

            <form onSubmit={handleSubmit} style={{ marginTop: "20px" }}>
                {isCodeLogin ? (
                    // 邮箱验证码登录
                    <div>
                        <div style={{ marginBottom: "15px" }}>
                            <input
                                type="text"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                style={{ width: "100%", padding: "8px",  boxSizing: "border-box" }}
                                placeholder="请输入邮箱"
                            />
                        </div>

                        <div style={{ display: "flex", gap: "10px", marginBottom: 15 }}>
                            <input
                                type="text"
                                name="code"
                                value={formData.code}
                                onChange={handleChange}
                                style={{ flex: 1, padding: "8px" }}
                                placeholder="请输入验证码"
                            />
                            <button
                                type="button"
                                onClick={handleSendCode}
                                disabled={sending || countDown > 0}
                                className="login-btn login-btn-main"
                                style={{
                                    padding: "8px 12px",
                                    borderRadius: 4,
                                    cursor: sending || countDown > 0 ? "not-allowed" : "pointer",
                                }}
                            >
                                {countDown > 0 ? `${countDown}秒` : "发送验证码"}
                            </button>
                        </div>
                    </div>
                ) : (
                    // 账号密码登录
                    <div>
                        <div style={{ marginBottom: "15px" }}>
                            <input
                                type="text"
                                name="username"
                                value={formData.username}
                                onChange={handleChange}
                                style={{ width: "100%", padding: "8px" ,  boxSizing: "border-box"}}
                                placeholder="请输入账号"
                            />
                        </div>
                        <div style={{  gap: "10px", marginBottom: 15}}>
                            <input
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                style={{ width: "100%", padding: "8px" ,  boxSizing: "border-box"}}
                                placeholder="请输入密码"
                            />
                        </div>
                    </div>
                )}

                {/* 登录按钮 */}
                <button
                    type="submit"
                    className="login-btn login-btn-main"
                    style={{
                        width: "100%",
                        padding: "10px",
                        borderRadius: "4px",
                        cursor: "pointer",
                    }}
                >
                    登录
                </button>
            </form>
        </div>
        </div>
    );
};

export default Login;