// js/cloud.js

// 初始化云开发 SDK
const ENV_ID = 'cloudbase-2gduooi428e4331f';

let app;
let auth;

// 兼容不同的 SDK 版本全局变量
if (typeof cloudbase !== 'undefined') {
    app = cloudbase.init({
        env: ENV_ID
    });
    auth = app.auth();
} else if (typeof tcb !== 'undefined') {
    app = tcb.init({
        env: ENV_ID
    });
    auth = app.auth();
} else {
    console.error('CloudBase SDK 未正确加载');
}

export { app, auth };
