// pages/Login.js
import { app, auth } from '../js/cloud.js';

export default {
    template: `
        <div class="login-container">
            <el-card class="login-card">
                <template #header>
                    <div class="login-header">
                        <h2>仓库管理后台</h2>
                    </div>
                </template>
                <el-form :model="form" label-width="0px">
                    <el-form-item>
                        <el-input v-model="form.username" placeholder="管理员账号" prefix-icon="User"></el-input>
                    </el-form-item>
                    <el-form-item>
                        <el-input v-model="form.password" type="password" placeholder="密码" prefix-icon="Lock" show-password></el-input>
                    </el-form-item>
                    <el-form-item>
                        <el-button type="primary" class="login-btn" @click="handleLogin" :loading="loading">登录</el-button>
                    </el-form-item>
                </el-form>
            </el-card>
        </div>
    `,
    data() {
        return {
            form: {
                username: '',
                password: ''
            },
            loading: false
        }
    },
    methods: {
        async handleLogin() {
            if (!this.form.username || !this.form.password) {
                ElementPlus.ElMessage.warning('请输入账号和密码');
                return;
            }

            this.loading = true;
            try {
                // 1. 尝试匿名登录，获取调用云函数的权限
                const loginState = await auth.getLoginState();
                if (!loginState) {
                    await auth.signInAnonymously();
                }

                // 2. 调用云函数 user_login 验证账号密码
                const res = await app.callFunction({
                    name: 'user_login',
                    data: {
                        username: this.form.username,
                        password: this.form.password
                    }
                });

                if (res.result && res.result.success) {
                    const userInfo = res.result.data;
                    if (userInfo.role !== 'admin') {
                        ElementPlus.ElMessage.error('非管理员账号禁止登录后台');
                        this.loading = false;
                        return;
                    }
                    
                    // 保存状态
                    localStorage.setItem('admin_user', JSON.stringify(userInfo));
                    ElementPlus.ElMessage.success('登录成功');
                    this.$router.push('/dashboard');
                } else {
                    ElementPlus.ElMessage.error(res.result.error || '登录失败');
                }
            } catch (err) {
                console.error(err);
                ElementPlus.ElMessage.error('登录异常: ' + err.message);
            } finally {
                this.loading = false;
            }
        }
    },
    mounted() {
        // 检查是否已登录
        const user = localStorage.getItem('admin_user');
        if (user) {
            this.$router.push('/dashboard');
        }
    }
};

// CSS injected via JS or style tag in HTML
const style = document.createElement('style');
style.innerHTML = `
.login-container {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
    background-color: #2d3a4b;
}
.login-card {
    width: 400px;
}
.login-header {
    text-align: center;
}
.login-btn {
    width: 100%;
}
`;
document.head.appendChild(style);
