// pages/Dashboard.js
import { app } from '../js/cloud.js';

export default {
    template: `
        <el-container class="layout-container">
            <el-aside width="200px" class="aside">
                <div class="logo">仓库管理</div>
                <el-menu
                    default-active="1"
                    class="el-menu-vertical"
                    background-color="#304156"
                    text-color="#bfcbd9"
                    active-text-color="#409EFF">
                    <el-menu-item index="1">
                        <el-icon><User /></el-icon>
                        <span>账号管理</span>
                    </el-menu-item>
                </el-menu>
            </el-aside>
            <el-container>
                <el-header class="header">
                    <div class="header-right">
                        <span>{{ currentUser.username }}</span>
                        <el-button type="text" @click="handleLogout">退出</el-button>
                    </div>
                </el-header>
                <el-main>
                    <el-card class="box-card">
                        <template #header>
                            <div class="card-header">
                                <span>账号列表</span>
                                <el-button type="primary" @click="showAddDialog">新增账号</el-button>
                            </div>
                        </template>
                        
                        <el-table :data="userList" style="width: 100%" v-loading="loading">
                            <el-table-column prop="username" label="用户名" width="150"></el-table-column>
                            <el-table-column prop="account_code" label="Account Code" width="150"></el-table-column>
                            <el-table-column prop="role" label="角色" width="100">
                                <template #default="scope">
                                    <el-tag :type="scope.row.role === 'admin' ? 'danger' : 'success'">{{ scope.row.role }}</el-tag>
                                </template>
                            </el-table-column>
                            <el-table-column prop="permissions" label="权限">
                                <template #default="scope">
                                    <el-tag v-for="p in scope.row.permissions" :key="p" size="small" style="margin-right: 5px">{{ p }}</el-tag>
                                </template>
                            </el-table-column>
                            <el-table-column prop="status" label="状态" width="100">
                                <template #default="scope">
                                    <el-tag :type="scope.row.status === 'active' ? 'success' : 'info'">{{ scope.row.status === 'active' ? '正常' : '禁用' }}</el-tag>
                                </template>
                            </el-table-column>
                            <el-table-column label="操作" width="200">
                                <template #default="scope">
                                    <el-button size="small" @click="handleEdit(scope.row)" v-if="scope.row.username !== currentUser.username">编辑</el-button>
                                    <el-button 
                                        size="small" 
                                        :type="scope.row.status === 'active' ? 'danger' : 'success'"
                                        @click="handleToggleStatus(scope.row)"
                                        v-if="scope.row.username !== currentUser.username"
                                    >
                                        {{ scope.row.status === 'active' ? '禁用' : '启用' }}
                                    </el-button>
                                </template>
                            </el-table-column>
                        </el-table>
                    </el-card>
                </el-main>
            </el-container>
        </el-container>

        <!-- 新增/编辑对话框 -->
        <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑账号' : '新增账号'" width="500px">
            <el-form :model="form" label-width="100px">
                <el-form-item label="用户名" v-if="!isEdit">
                    <el-input v-model="form.username"></el-input>
                </el-form-item>
                <el-form-item label="密码">
                    <el-input v-model="form.password" placeholder="不修改请留空" type="password" show-password></el-input>
                </el-form-item>
                <el-form-item label="Account Code" v-if="!isEdit">
                    <el-input v-model="form.account_code" placeholder="数据隔离标识 (如: corp_c)"></el-input>
                </el-form-item>
                <el-form-item label="权限">
                    <el-checkbox-group v-model="form.permissions">
                        <el-checkbox label="upload_and_query">录入+查询</el-checkbox>
                        <el-checkbox label="query_only">仅查询</el-checkbox>
                    </el-checkbox-group>
                </el-form-item>
            </el-form>
            <template #footer>
                <span class="dialog-footer">
                    <el-button @click="dialogVisible = false">取消</el-button>
                    <el-button type="primary" @click="handleSubmit">确定</el-button>
                </span>
            </template>
        </el-dialog>
    `,
    data() {
        return {
            currentUser: JSON.parse(localStorage.getItem('admin_user') || '{}'),
            userList: [],
            loading: false,
            dialogVisible: false,
            isEdit: false,
            form: {
                username: '',
                password: '',
                account_code: '',
                permissions: []
            }
        }
    },
    methods: {
        handleLogout() {
            localStorage.removeItem('admin_user');
            this.$router.push('/login');
        },
        async fetchUserList() {
            this.loading = true;
            try {
                const res = await app.callFunction({
                    name: 'admin_get_user_list',
                    data: {
                        operator_username: this.currentUser.username
                    }
                });
                if (res.result.success) {
                    this.userList = res.result.data;
                } else {
                    ElementPlus.ElMessage.error(res.result.error);
                }
            } catch (err) {
                console.error(err);
                ElementPlus.ElMessage.error('获取列表失败');
            } finally {
                this.loading = false;
            }
        },
        showAddDialog() {
            this.isEdit = false;
            this.form = {
                username: '',
                password: '',
                account_code: '',
                permissions: ['query_only']
            };
            this.dialogVisible = true;
        },
        handleEdit(row) {
            this.isEdit = true;
            this.form = {
                username: row.username, // Read-only in UI logic for ID
                password: '',
                account_code: row.account_code,
                permissions: row.permissions || []
            };
            this.dialogVisible = true;
        },
        async handleSubmit() {
            if (!this.isEdit && (!this.form.username || !this.form.password || !this.form.account_code)) {
                ElementPlus.ElMessage.warning('请完善信息');
                return;
            }
            
            const action = this.isEdit ? 'admin_edit_user' : 'admin_add_user';
            const payload = {
                operator_username: this.currentUser.username
            };
            
            if (this.isEdit) {
                payload.target_username = this.form.username;
                payload.updates = {
                    permissions: this.form.permissions
                };
                if (this.form.password) payload.updates.password = this.form.password;
            } else {
                payload.newUser = {
                    username: this.form.username,
                    password: this.form.password,
                    account_code: this.form.account_code,
                    role: 'normal',
                    permissions: this.form.permissions
                };
            }

            try {
                const res = await app.callFunction({
                    name: action,
                    data: payload
                });
                if (res.result.success) {
                    ElementPlus.ElMessage.success('操作成功');
                    this.dialogVisible = false;
                    this.fetchUserList();
                } else {
                    ElementPlus.ElMessage.error(res.result.error);
                }
            } catch (err) {
                console.error(err);
                ElementPlus.ElMessage.error('操作失败');
            }
        },
        async handleToggleStatus(row) {
            const newStatus = row.status === 'active' ? 'disabled' : 'active';
            try {
                await ElementPlus.ElMessageBox.confirm(
                    `确定要${newStatus === 'active' ? '启用' : '禁用'}账号 ${row.username} 吗？`,
                    '提示',
                    { type: 'warning' }
                );
                
                const res = await app.callFunction({
                    name: 'admin_edit_user',
                    data: {
                        operator_username: this.currentUser.username,
                        target_username: row.username,
                        updates: { status: newStatus }
                    }
                });
                
                if (res.result.success) {
                    ElementPlus.ElMessage.success('状态已更新');
                    this.fetchUserList();
                } else {
                    ElementPlus.ElMessage.error(res.result.error);
                }
            } catch (err) {
                // Cancelled
            }
        }
    },
    mounted() {
        if (!this.currentUser.username) {
            this.$router.push('/login');
            return;
        }
        this.fetchUserList();
    }
};

const style = document.createElement('style');
style.innerHTML = `
.layout-container {
    height: 100vh;
}
.aside {
    background-color: #304156;
    color: #fff;
}
.logo {
    height: 60px;
    line-height: 60px;
    text-align: center;
    font-size: 20px;
    font-weight: bold;
    background-color: #2b3649;
}
.header {
    background-color: #fff;
    border-bottom: 1px solid #dcdfe6;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    padding: 0 20px;
}
.header-right {
    display: flex;
    align-items: center;
    gap: 15px;
}
.card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
}
`;
document.head.appendChild(style);
