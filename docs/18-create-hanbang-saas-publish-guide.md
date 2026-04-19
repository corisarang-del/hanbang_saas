# create-hanbang-saas publish 전 최종 점검

이 문서는 `create-hanbang-saas`를 npm에 올리기 전에 확인하는 순서다.

## 1. 패키지 정보 확인

```bash
cd cli
node -p "require('./package.json').name"
node -p "require('./package.json').version"
node -p "require('./package.json').description"
```

현재 기준:

| 항목 | 값 |
|------|----|
| package name | `create-hanbang-saas` |
| version | `0.1.0` |
| bin | `create-hanbang-saas` |
| 포함 파일 | `dist`, `template`, `README.md`, `package.json` |

## 2. npm 이름 확인

```bash
npm view create-hanbang-saas version
```

404가 나오면 아직 npm registry에 같은 이름이 없다는 뜻이다. 버전이 나오면 이미 등록된 패키지이므로 owner 권한과 버전 증가가 필요하다.

## 3. 빌드와 테스트

```bash
cd ..
pnpm test
pnpm check
pnpm build
cd cli
node build.js
```

## 4. tarball 확인

```bash
npm pack --dry-run
npm pack
```

확인할 것:

- `dist/index.js`가 포함되는지
- `template/package.json`이 포함되는지
- `template/hanbanglabs/skills`가 포함되는지
- `template/hanbanglabs/profiles/claude`가 포함되는지
- `postpack` 후 `cli/template`이 지워지는지

## 5. 로컬 전역 설치 검증

```bash
npm install -g ./create-hanbang-saas-0.1.0.tgz
which create-hanbang-saas
cd /tmp
create-hanbang-saas --scaffold-only
create-hanbang-saas --scaffold-only --include-claude
```

기본 scaffold에는 `.claude/`가 없어야 한다. `--include-claude` scaffold에는 `.claude/`와 `hanbanglabs/profiles/claude`가 있어야 한다.

## 6. 다른 컴퓨터 준비

```bash
node --version
npm install -g pnpm@9.15.0
pnpm --version
git --version
npm bin -g
```

`npm global bin` 경로가 PATH에 없으면 추가한다.

```bash
export PATH="$(npm bin -g):$PATH"
```

Cloudflare 자동 세팅까지 쓰려면:

```bash
npx wrangler login
npx wrangler whoami
```

원격 서버처럼 브라우저가 자동으로 안 열리는 환경에서는:

```bash
npx wrangler login --browser false
```

## 7. publish

로그인 상태를 확인한다.

```bash
npm whoami
```

처음 공개 패키지로 올릴 때:

```bash
npm publish --access public
```

업데이트 배포 전에는 `cli/package.json`의 version을 올린다.
