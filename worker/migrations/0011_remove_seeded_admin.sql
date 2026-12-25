-- 예전 0006 이 심어 둔 원저작자 관리자 계정을 지운다.
-- 관리자는 이제 ADMIN_LOGIN_EMAIL 로 처음 로그인할 때 만들어진다.
DELETE FROM admin_users WHERE email = 'johunsang@gmail.com' AND github_login = 'johunsang';
