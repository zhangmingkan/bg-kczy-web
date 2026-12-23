<template>
  <div class="login">
    <!-- 背景装饰 -->
    <div class="login-bg" aria-hidden="true">
      <span class="bg-grid"></span>
      <span class="bg-glow bg-glow-a"></span>
      <span class="bg-glow bg-glow-b"></span>
      <span class="bg-beam"></span>
    </div>

    <div class="login-shell">
      <!-- 品牌区 -->
      <section class="brand">
        <div class="brand-mark">
          <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <defs>
              <linearGradient id="brandGold" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="64" y2="64">
                <stop offset="0%" stop-color="#f5e3bd" />
                <stop offset="100%" stop-color="#c39a55" />
              </linearGradient>
            </defs>
            <path class="mark-hex" d="M32 3.5 58.5 18.8v26.4L32 60.5 5.5 45.2V18.8z" />
            <path class="mark-hex-inner" d="M32 11.5 51 22.5v19L32 52.5 13 41.5v-19z" />
            <text
              x="32"
              y="40"
              text-anchor="middle"
              font-size="18"
              font-weight="600"
              letter-spacing="0.5"
              font-family="Helvetica Neue, Arial, sans-serif"
              fill="url(#brandGold)"
            >BG</text>
          </svg>
        </div>

        <p class="brand-eyebrow">BAOGANG · RESOURCE SUPPLY MANAGEMENT</p>
        <h1 class="brand-title">包钢资源供给管理系统</h1>
        <p class="brand-desc">以资源为纽带，贯通储量、矿权、价格与生产数据，构建稳定、透明、高效的资源供给体系。</p>

        <ul class="brand-points">
          <li><span class="dot"></span>资源储量与矿权信息统一归集</li>
          <li><span class="dot"></span>价格与生产运行数据联动分析</li>
          <li><span class="dot"></span>分级授权，数据全程安全可控</li>
        </ul>

        <div class="brand-tags">
          <span>资源储量</span>
          <span>矿权管理</span>
          <span>价格信息</span>
          <span>生产运行</span>
        </div>
      </section>

      <!-- 登录区 -->
      <section class="panel">
        <div class="panel-card">
          <header class="panel-head">
            <h2>欢迎登录</h2>
            <p>请使用系统分配的账号登录管理平台</p>
          </header>

          <el-form ref="loginRef" :model="loginForm" :rules="loginRules" class="login-form">
            <el-form-item prop="username">
              <el-input
                v-model="loginForm.username"
                type="text"
                size="large"
                auto-complete="off"
                placeholder="请输入账号"
              >
                <template #prefix><svg-icon icon-class="user" class="el-input__icon input-icon" /></template>
              </el-input>
            </el-form-item>
            <el-form-item prop="password">
              <el-input
                v-model="loginForm.password"
                type="password"
                size="large"
                auto-complete="off"
                placeholder="请输入密码"
                show-password
                @keyup.enter="handleLogin"
              >
                <template #prefix><svg-icon icon-class="password" class="el-input__icon input-icon" /></template>
              </el-input>
            </el-form-item>
            <el-form-item prop="code" v-if="captchaEnabled">
              <div class="captcha-row">
                <el-input
                  v-model="loginForm.code"
                  size="large"
                  auto-complete="off"
                  placeholder="请输入验证码"
                  @keyup.enter="handleLogin"
                >
                  <template #prefix><svg-icon icon-class="validCode" class="el-input__icon input-icon" /></template>
                </el-input>
                <div class="login-code">
                  <img :src="codeUrl" @click="getCode" class="login-code-img" alt="验证码" title="点击刷新" />
                </div>
              </div>
            </el-form-item>

            <div class="form-extra">
              <el-checkbox v-model="loginForm.rememberMe">记住密码</el-checkbox>
            </div>

            <el-form-item class="submit-item">
              <el-button
                :loading="loading"
                size="large"
                type="primary"
                class="login-button"
                @click.prevent="handleLogin"
              >
                <span v-if="!loading">登 录</span>
                <span v-else>登 录 中...</span>
              </el-button>
              <router-link v-if="register" class="link-type register-link" :to="'/register'">立即注册</router-link>
            </el-form-item>
          </el-form>
        </div>
      </section>
    </div>

    <!--  底部  -->
    <div class="el-login-footer">
      <span>Copyright © 2024 包钢集团 · 包钢资源供给管理系统</span>
    </div>
  </div>
</template>

<script setup>
import { getCodeImg } from "@/api/login";
import Cookies from "js-cookie";
import { encrypt, decrypt } from "@/utils/jsencrypt";
import useUserStore from '@/store/modules/user'

const userStore = useUserStore()
const route = useRoute();
const router = useRouter();
const { proxy } = getCurrentInstance();

const loginForm = ref({
  username: "admin",
  password: "admin123",
  rememberMe: false,
  code: "",
  uuid: ""
});

const loginRules = {
  username: [{ required: true, trigger: "blur", message: "请输入您的账号" }],
  password: [{ required: true, trigger: "blur", message: "请输入您的密码" }],
  code: [{ required: true, trigger: "change", message: "请输入验证码" }]
};

const codeUrl = ref("");
const loading = ref(false);
// 验证码开关
const captchaEnabled = ref(true);
// 注册开关
const register = ref(false);
const redirect = ref(undefined);

watch(route, (newRoute) => {
    redirect.value = newRoute.query && newRoute.query.redirect;
}, { immediate: true });

function handleLogin() {
  proxy.$refs.loginRef.validate(valid => {
    if (valid) {
      loading.value = true;
      // 勾选了需要记住密码设置在 cookie 中设置记住用户名和密码
      if (loginForm.value.rememberMe) {
        Cookies.set("username", loginForm.value.username, { expires: 30 });
        Cookies.set("password", encrypt(loginForm.value.password), { expires: 30 });
        Cookies.set("rememberMe", loginForm.value.rememberMe, { expires: 30 });
      } else {
        // 否则移除
        Cookies.remove("username");
        Cookies.remove("password");
        Cookies.remove("rememberMe");
      }
      // 调用action的登录方法
      userStore.login(loginForm.value).then(() => {
        const query = route.query;
        const otherQueryParams = Object.keys(query).reduce((acc, cur) => {
          if (cur !== "redirect") {
            acc[cur] = query[cur];
          }
          return acc;
        }, {});
        router.push({ path: redirect.value || "/", query: otherQueryParams });
      }).catch(() => {
        loading.value = false;
        // 重新获取验证码
        if (captchaEnabled.value) {
          getCode();
        }
      });
    }
  });
}

function getCode() {
  getCodeImg().then(res => {
    captchaEnabled.value = res.captchaEnabled === undefined ? true : res.captchaEnabled;
    if (captchaEnabled.value) {
      codeUrl.value = "data:image/gif;base64," + res.img;
      loginForm.value.uuid = res.uuid;
    }
  });
}

function getCookie() {
  const username = Cookies.get("username");
  const password = Cookies.get("password");
  const rememberMe = Cookies.get("rememberMe");
  loginForm.value = {
    username: username === undefined ? loginForm.value.username : username,
    password: password === undefined ? loginForm.value.password : decrypt(password),
    rememberMe: rememberMe === undefined ? false : Boolean(rememberMe)
  };
}

getCode();
getCookie();
</script>

<style lang='scss' scoped>
$gold: #d7b479;
$gold-soft: rgba(215, 180, 121, 0.55);
$ink: #050b16;

.login {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 56px 32px 72px;
  overflow: hidden;
  background: $ink;
  color: #fff;
}

/* ---------- 背景 ---------- */
.login-bg {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background:
    radial-gradient(1000px 640px at 14% 16%, rgba(40, 104, 214, 0.34), transparent 62%),
    radial-gradient(760px 560px at 84% 82%, rgba(24, 168, 176, 0.2), transparent 64%),
    linear-gradient(135deg, #061020 0%, #0a1e37 48%, #050d19 100%);
}

.bg-grid {
  position: absolute;
  inset: -2px;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
  background-size: 72px 72px;
  -webkit-mask-image: radial-gradient(circle at 34% 46%, #000 0%, transparent 72%);
  mask-image: radial-gradient(circle at 34% 46%, #000 0%, transparent 72%);
}

.bg-glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.55;
  animation: float 16s ease-in-out infinite;
}

.bg-glow-a {
  width: 460px;
  height: 460px;
  top: -140px;
  left: -120px;
  background: rgba(58, 132, 255, 0.5);
}

.bg-glow-b {
  width: 420px;
  height: 420px;
  right: -140px;
  bottom: -160px;
  background: rgba(14, 170, 180, 0.35);
  animation-delay: -6s;
}

.bg-beam {
  position: absolute;
  top: -30%;
  left: 46%;
  width: 1px;
  height: 160%;
  background: linear-gradient(180deg, transparent, rgba(215, 180, 121, 0.35), transparent);
  transform: rotate(18deg);
  opacity: 0.7;
}

@keyframes float {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(18px, 26px, 0); }
}

/* ---------- 布局 ---------- */
.login-shell {
  position: relative;
  z-index: 2;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 428px;
  align-items: center;
  gap: 88px;
  width: 100%;
  max-width: 1180px;
}

/* ---------- 品牌区 ---------- */
.brand {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}

.brand-mark {
  width: 62px;
  height: 62px;
  margin-bottom: 30px;

  svg {
    width: 100%;
    height: 100%;
    filter: drop-shadow(0 6px 18px rgba(215, 180, 121, 0.28));
  }

  .mark-hex {
    fill: none;
    stroke: url(#brandGold);
    stroke-width: 1.6;
  }

  .mark-hex-inner {
    fill: none;
    stroke: url(#brandGold);
    stroke-width: 1;
    opacity: 0.45;
  }
}

.brand-eyebrow {
  margin: 0 0 18px;
  font-size: 12px;
  font-weight: 500;
  letter-spacing: 0.26em;
  color: $gold-soft;
}

.brand-title {
  margin: 0;
  font-size: 44px;
  font-weight: 700;
  line-height: 1.24;
  letter-spacing: 4px;
  background: linear-gradient(180deg, #ffffff 0%, #c6d9f2 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.brand-desc {
  max-width: 480px;
  margin: 22px 0 0;
  font-size: 14px;
  line-height: 2;
  letter-spacing: 0.4px;
  color: rgba(255, 255, 255, 0.58);
}

.brand-points {
  margin: 34px 0 0;
  padding: 0;
  list-style: none;

  li {
    display: flex;
    align-items: center;
    margin-bottom: 14px;
    font-size: 14px;
    letter-spacing: 0.5px;
    color: rgba(255, 255, 255, 0.78);
  }

  .dot {
    width: 5px;
    height: 5px;
    margin-right: 12px;
    border-radius: 50%;
    background: $gold;
    box-shadow: 0 0 0 4px rgba(215, 180, 121, 0.12);
  }
}

.brand-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 38px;

  span {
    padding: 6px 14px;
    font-size: 12px;
    letter-spacing: 1px;
    color: rgba(215, 180, 121, 0.9);
    border: 1px solid rgba(215, 180, 121, 0.24);
    border-radius: 999px;
    background: rgba(215, 180, 121, 0.06);
  }
}

/* ---------- 登录卡片 ---------- */
.panel {
  width: 100%;
}

.panel-card {
  padding: 40px 38px 32px;
  border-radius: 20px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  background: rgba(255, 255, 255, 0.055);
  box-shadow:
    0 30px 80px rgba(0, 0, 0, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(18px) saturate(140%);
  -webkit-backdrop-filter: blur(18px) saturate(140%);
}

.panel-head {
  margin-bottom: 28px;

  h2 {
    margin: 0;
    font-size: 24px;
    font-weight: 600;
    letter-spacing: 2px;
    color: #fff;
  }

  p {
    margin: 10px 0 0;
    font-size: 13px;
    letter-spacing: 0.4px;
    color: rgba(255, 255, 255, 0.5);
  }
}

.login-form {
  .input-icon {
    width: 15px;
    height: 15px;
    margin-right: 2px;
    color: rgba(215, 180, 121, 0.85);
  }

  :deep(.el-form-item) {
    margin-bottom: 22px;
  }

  :deep(.el-input__wrapper) {
    padding: 0 15px;
    border-radius: 10px;
    background: rgba(6, 16, 32, 0.55);
    box-shadow: 0 0 0 1px rgba(255, 255, 255, 0.13) inset;
    transition: box-shadow 0.25s ease, background 0.25s ease;
  }

  :deep(.el-input__wrapper:hover) {
    box-shadow: 0 0 0 1px rgba(215, 180, 121, 0.4) inset;
  }

  :deep(.el-input__wrapper.is-focus) {
    background: rgba(6, 16, 32, 0.72);
    box-shadow:
      0 0 0 1px rgba(215, 180, 121, 0.85) inset,
      0 0 0 4px rgba(215, 180, 121, 0.12);
  }

  :deep(.el-input__inner) {
    height: 46px;
    font-size: 14px;
    letter-spacing: 0.5px;
    color: #eef4ff;
  }

  :deep(.el-input__inner::placeholder) {
    color: rgba(255, 255, 255, 0.36);
  }

  :deep(.el-form-item__error) {
    padding-top: 3px;
    font-size: 12px;
    color: #ff9d9d;
  }

  :deep(.el-checkbox__label) {
    font-size: 13px;
    color: rgba(255, 255, 255, 0.6);
  }

  :deep(.el-checkbox__inner) {
    background: rgba(255, 255, 255, 0.06);
    border-color: rgba(255, 255, 255, 0.28);
  }

  :deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
    background: $gold;
    border-color: $gold;
  }

  :deep(.el-checkbox__input.is-checked + .el-checkbox__label) {
    color: rgba(255, 255, 255, 0.85);
  }
}

.form-extra {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: -4px 0 24px;
}

.captcha-row {
  display: flex;
  align-items: flex-start;
  width: 100%;
  gap: 12px;

  .el-input {
    flex: 1;
  }
}

.login-code {
  height: 46px;
  flex-shrink: 0;

  img {
    display: block;
    height: 46px;
    width: 116px;
    cursor: pointer;
    border-radius: 10px;
    background: #fff;
    object-fit: contain;
    transition: box-shadow 0.25s ease;
  }

  img:hover {
    box-shadow: 0 0 0 1px rgba(215, 180, 121, 0.85);
  }
}

.submit-item {
  margin-bottom: 6px !important;

  :deep(.el-form-item__content) {
    display: block;
  }
}

.login-button {
  width: 100%;
  height: 48px;
  border: none;
  border-radius: 10px;
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 6px;
  background: linear-gradient(96deg, #2f6bff 0%, #1e8fff 100%);
  box-shadow: 0 14px 30px rgba(35, 118, 255, 0.32);
  transition: transform 0.2s ease, box-shadow 0.25s ease, filter 0.25s ease;

  &:hover {
    filter: brightness(1.08);
    transform: translateY(-1px);
    box-shadow: 0 18px 36px rgba(35, 118, 255, 0.42);
  }

  &:active {
    transform: translateY(0);
  }
}

.register-link {
  display: block;
  margin-top: 16px;
  font-size: 13px;
  text-align: center;
  color: rgba(215, 180, 121, 0.9);

  &:hover {
    color: $gold;
  }
}

/* ---------- 底部 ---------- */
.el-login-footer {
  position: absolute;
  bottom: 26px;
  left: 0;
  z-index: 2;
  width: 100%;
  text-align: center;
  font-size: 12px;
  letter-spacing: 1px;
  color: rgba(255, 255, 255, 0.34);
}

/* ---------- 响应式 ---------- */
@media (max-width: 1024px) {
  .login {
    align-items: flex-start;
    overflow-y: auto;
  }

  .login-shell {
    grid-template-columns: minmax(0, 1fr);
    gap: 34px;
    max-width: 448px;
    padding-top: 20px;
  }

  .brand {
    align-items: center;
    text-align: center;
  }

  .brand-mark {
    width: 52px;
    height: 52px;
    margin-bottom: 20px;
  }

  .brand-title {
    font-size: 27px;
    letter-spacing: 2px;
  }

  .brand-desc,
  .brand-points,
  .brand-tags {
    display: none;
  }

  .brand-eyebrow {
    margin-bottom: 12px;
    font-size: 10px;
    letter-spacing: 0.18em;
  }

  .panel-card {
    padding: 32px 24px 26px;
  }
}
</style>
