# hanbang_saas 보일러플레이트로 쇼핑몰 만들기 완전 가이드

> 이 가이드는 `hanbang_saas` 보일러플레이트를 클론해서  
> **쇼핑몰 SaaS**를 처음부터 배포까지 만드는 전 과정을 다룬다.

---

## 사전 준비

| 도구 | 확인 명령 | 설치 |
|------|-----------|------|
| Node.js 20+ | `node -v` | https://nodejs.org |
| pnpm | `pnpm -v` | `npm i -g pnpm` |
| Git | `git --version` | https://git-scm.com |
| Cloudflare 계정 | - | https://cloudflare.com |
| GitHub 계정 | - | https://github.com |

---

## 1단계: 클론 및 CLI 실행

```bash
git clone https://github.com/corisarang-del/hanbang_saas.git my-shop
cd my-shop
node cli/dist/index.js
```

CLI가 실행되면 질문에 답한다:

```
프로젝트 이름 (표시용): 한방쇼핑
슬러그 (패키지명/워커명): hanbang-shop
패키지 스코프 (@scope/): hanbang-shop
앱 도메인: hanbang-shop.com
어드민 도메인: admin.hanbang-shop.com
관리자 이메일: me@hanbang-shop.com

포함할 모듈:
  AI 카피 생성? Y       ← 상품 설명 자동 생성에 유용
  시맨틱 검색? Y        ← 상품 검색에 유용
  에이전트? n           ← 쇼핑몰엔 불필요
  KV/R2 예제? n         ← 불필요

출력 디렉토리: ./hanbang-shop
```

→ `hanbang-shop/` 폴더에 모든 파일이 세팅되고 자동으로 배포까지 진행된다.

---

## 2단계: 로컬 개발 서버 확인

CLI가 완료되면 새 폴더로 이동:

```bash
cd hanbang-shop
pnpm dev
```

| 서버 | 주소 | 역할 |
|------|------|------|
| 랜딩 페이지 | http://localhost:5173 | 고객이 보는 쇼핑몰 |
| 어드민 콘솔 | http://localhost:5174 | 운영자가 쓰는 관리 화면 |
| API 서버 | http://localhost:8787 | 백엔드 |

**어드민 로그인**: http://localhost:5174  
이메일: `admin@local.dev` / 비밀번호: `admin1234`

---

## 3단계: 브랜드 설정 (코드 없이)

어드민 → **Settings** 메뉴에서 변경:

| 항목 | 예시 값 |
|------|---------|
| Brand | 한방쇼핑 |
| Hero Label | 한국 전통 상품 쇼핑몰 |
| Hero Title | 진짜 한방 재료를 문 앞까지 |
| Hero Subtitle | 국내산 재료만 사용, 당일 배송 |
| CTA Primary | 쇼핑 시작하기 |
| CTA Secondary | 상품 보기 |

저장하면 http://localhost:5173 랜딩 페이지에 즉시 반영된다.

---

## 4단계: 랜딩 페이지 커스터마이징

### 4-1. 불필요한 섹션 제거

`apps/landing/src/App.tsx` 열기:

```tsx
// 쇼핑몰에 필요한 섹션만 남기기
export function App() {
  return (
    <main className="landing-shell">
      <nav>...</nav>
      <HeroPanel metrics={metrics} loading={loading} />
      <ProductFeatures />      {/* 새로 만들 섹션 */}
      <LeadCapturePanel />     {/* 사전 신청 폼으로 활용 */}
      <footer>...</footer>
    </main>
  )
}
```

### 4-2. 상품 특징 섹션 추가

`apps/landing/src/biz/mkt/components/ProductFeatures.tsx` 파일 생성:

```tsx
export function ProductFeatures() {
  const features = [
    { icon: '🌿', title: '100% 국내산', desc: '국내 계약 농가에서 직접 공급' },
    { icon: '🚚', title: '당일 배송', desc: '오전 11시 이전 주문 시 당일 출발' },
    { icon: '✅', title: '품질 보증', desc: '전문가 검수 후 출고, 불만족 시 100% 환불' },
    { icon: '💊', title: '전문가 상담', desc: '한의사 출신 전문가 상담 서비스 무료 제공' },
  ]

  return (
    <section style={{ padding: '80px 20px', textAlign: 'center' }}>
      <h2>왜 한방쇼핑인가요?</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '24px', marginTop: '40px' }}>
        {features.map((f) => (
          <div key={f.title} style={{ padding: '32px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)' }}>
            <div style={{ fontSize: '40px', marginBottom: '16px' }}>{f.icon}</div>
            <h3>{f.title}</h3>
            <p style={{ opacity: 0.7 }}>{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
```

`App.tsx`에 import:
```tsx
import { ProductFeatures } from './biz/mkt/components/ProductFeatures'
```

### 4-3. 테마 변경

30개 프리셋 중 선택 (`_templates/themes/` 참고):

```bash
# 예: earth-organic 테마 (친환경 그린 느낌)
# _templates/themes/earth-organic.css 파일을 열어서
# :root 변수를 apps/landing/src/styles.css에 복사
```

쇼핑몰 추천 테마:
- `earth-organic` — 친환경, 자연 상품
- `green-eco` — ESG, 유기농
- `soft-pastel` — 건강식품, 미용
- `corporate-blue` — 기업형 B2B

---

## 5단계: 상품 관련 DB 모듈 추가

보일러플레이트에 상품 테이블이 없으니 새로 추가한다.

### 5-1. DB 마이그레이션 생성

`worker/migrations/0011_products.sql` 파일 생성:

```sql
CREATE TABLE IF NOT EXISTS products (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT,
  price INTEGER NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  category TEXT,
  image_url TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
```

적용:
```bash
pnpm --filter @hanbang-shop/worker db:migrate:local
```

### 5-2. 공유 타입 추가

`packages/com/src/contracts.ts` 하단에 추가:

```typescript
export type Product = {
  id: number
  name: string
  description: string | null
  price: number
  stock: number
  category: string | null
  imageUrl: string | null
  status: string
  createdAt: string
}

export type ProductInput = {
  name: string
  description?: string
  price: number
  stock: number
  category?: string
}
```

### 5-3. Worker 모듈 추가

`_templates/biz-module/` 복사:
```bash
cp _templates/biz-module/worker/routes.ts     worker/src/biz/prd/routes.ts
cp _templates/biz-module/worker/repository.ts worker/src/biz/prd/repository.ts
```

`worker/src/biz/prd/repository.ts` 내용:

```typescript
import type { D1DatabaseLike } from '../../com/bindings'
import type { Product, ProductInput } from '@hanbang-shop/com'

export async function getProducts(db: D1DatabaseLike): Promise<Product[]> {
  const { results } = await db
    .prepare("SELECT * FROM products WHERE status = 'active' ORDER BY created_at DESC")
    .all<Product>()
  return results
}

export async function createProduct(db: D1DatabaseLike, input: ProductInput): Promise<void> {
  await db
    .prepare('INSERT INTO products (name, description, price, stock, category) VALUES (?, ?, ?, ?, ?)')
    .bind(input.name, input.description ?? null, input.price, input.stock, input.category ?? null)
    .run()
}
```

`worker/src/biz/prd/routes.ts` 내용:

```typescript
import { Hono } from 'hono'
import { zValidator } from '@hono/zod-validator'
import { z } from 'zod'
import type { AppBindings } from '../../com/bindings'
import { getProducts, createProduct } from './repository'

const productSchema = z.object({
  name: z.string().min(1),
  price: z.number().int().positive(),
  stock: z.number().int().min(0),
  description: z.string().optional(),
  category: z.string().optional(),
})

export const productRoutes = new Hono<{ Bindings: AppBindings }>()

// 공개 API: 상품 목록
productRoutes.get('/', async (c) => {
  const products = await getProducts(c.env.DB)
  return c.json(products)
})

// 어드민 API: 상품 등록
productRoutes.post('/', zValidator('json', productSchema), async (c) => {
  const input = c.req.valid('json')
  await createProduct(c.env.DB, input)
  return c.json({ ok: true }, 201)
})
```

### 5-4. index.ts에 라우트 등록

`worker/src/index.ts`에 추가:

```typescript
import { productRoutes } from './biz/prd/routes'

// 공개 상품 목록
app.route('/api/public/products', productRoutes)

// 어드민 상품 관리 (editor 이상)
app.use('/api/admin/products/*', requireRole('editor'))
app.route('/api/admin/products', productRoutes)
```

---

## 6단계: 랜딩에서 상품 데이터 불러오기

`apps/landing/src/biz/mkt/hooks/useProducts.ts`:

```typescript
import { useEffect, useState } from 'react'
import type { Product } from '@hanbang-shop/com'
import { apiFetch } from '../../../com/api/client'

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    apiFetch<Product[]>('/api/public/products')
      .then(setProducts)
      .finally(() => setLoading(false))
  }, [])

  return { products, loading }
}
```

`apps/landing/src/biz/mkt/components/ProductList.tsx`:

```tsx
import { useProducts } from '../hooks/useProducts'

export function ProductList() {
  const { products, loading } = useProducts()

  if (loading) return <p>상품 로딩 중...</p>

  return (
    <section style={{ padding: '60px 20px' }}>
      <h2>추천 상품</h2>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '20px', marginTop: '32px' }}>
        {products.map((p) => (
          <div key={p.id} style={{ border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', padding: '20px' }}>
            <h3>{p.name}</h3>
            <p style={{ opacity: 0.7 }}>{p.description}</p>
            <strong>{p.price.toLocaleString()}원</strong>
          </div>
        ))}
      </div>
    </section>
  )
}
```

---

## 7단계: 어드민에서 상품 관리 UI 추가

`apps/admin/src/biz/prd/hooks/useProducts.ts`:

```typescript
import { useState, useEffect } from 'react'
import type { Product } from '@hanbang-shop/com'
import { apiFetch } from '../../../com/api/client'

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([])

  async function load() {
    const data = await apiFetch<Product[]>('/api/admin/products')
    setProducts(data)
  }

  async function addProduct(input: Omit<Product, 'id' | 'createdAt' | 'status' | 'imageUrl'>) {
    await apiFetch('/api/admin/products', {
      method: 'POST',
      body: JSON.stringify(input),
    })
    await load()
  }

  useEffect(() => { load() }, [])

  return { products, addProduct }
}
```

---

## 8단계: 배포

```bash
# 프론트엔드 빌드
pnpm build

# 원격 DB 마이그레이션 (새 테이블 반영)
pnpm --filter @hanbang-shop/worker db:migrate:remote

# 배포
cd worker
npx wrangler deploy --env=""
```

---

## 전체 흐름 요약

```
git clone hanbang_saas
    ↓
node cli/dist/index.js  (프로젝트명, 도메인, Cloudflare 자동 세팅)
    ↓
pnpm dev                (로컬 3개 서버 실행)
    ↓
어드민 Settings         (브랜드명, 문구 설정 — 코드 없음)
    ↓
App.tsx 섹션 구성       (필요한 섹션만 남기기)
    ↓
컴포넌트 수정           (ProductFeatures, ProductList 등)
    ↓
테마 변경               (_templates/themes/ CSS 적용)
    ↓
DB 모듈 추가            (migrations/ + biz/prd/ + contracts.ts)
    ↓
pnpm build + wrangler deploy
    ↓
운영 완료
```

---

## 자주 쓰는 명령어

```bash
pnpm dev                    # 개발 서버 실행
pnpm dev:remote             # Cloudflare AI/Vectorize 포함 개발
pnpm build                  # 프로덕션 빌드
pnpm check                  # TypeScript 타입체크
pnpm test                   # 테스트 실행
pnpm deploy:staging         # 스테이징 배포
pnpm deploy:prod            # 프로덕션 배포

# DB
pnpm --filter @hanbang-shop/worker db:migrate:local    # 로컬 마이그레이션
pnpm --filter @hanbang-shop/worker db:migrate:remote   # 원격 마이그레이션
```

---

## 모듈 추가 시 체크리스트

새 기능(예: 주문, 리뷰, 쿠폰)을 추가할 때마다:

- [ ] `worker/migrations/00XX_기능명.sql` 작성
- [ ] `packages/com/src/contracts.ts`에 공유 타입 추가
- [ ] `worker/src/biz/모듈3글자/routes.ts` 생성
- [ ] `worker/src/biz/모듈3글자/repository.ts` 생성
- [ ] `worker/src/index.ts`에 `.route()` 등록 + `requireRole()` 설정
- [ ] `apps/admin/src/biz/모듈3글자/hooks/use*.ts` 생성
- [ ] `apps/admin/src/biz/모듈3글자/components/*.tsx` 생성
- [ ] `worker/test/app.test.ts`에 테스트 추가
- [ ] `pnpm check && pnpm test` 통과 확인

---

## 트러블슈팅

| 증상 | 원인 | 해결 |
|------|------|------|
| `worker/public` 없다는 에러 | Vite 빌드 전 wrangler 실행 | `mkdir -p worker/public/landing worker/public/admin` |
| 어드민 404 | 랜딩(5173)에서 Admin 링크 클릭 | `url.ts`에서 localhost:5174로 리다이렉트 처리 |
| `__Host-` 쿠키 에러 | HTTP 환경에서 Secure 쿠키 불가 | `service.ts` HTTPS 여부에 따라 쿠키명 분기 |
| GitHub 로그인 404 | OAuth Client ID가 `replace-me` | 비밀번호 로그인 사용 또는 실제 GitHub OAuth App 등록 |
| Workers 배포 불가 | Cloudflare 이메일 미인증 | Cloudflare 대시보드에서 이메일 인증 완료 |
| D1 테이블 없다는 에러 | wrangler.jsonc D1 ID 변경 후 마이그레이션 미실행 | `db:migrate:local` 재실행 |

---

## Codex로 개발하기

> OpenAI Codex(GPT-4o 기반 에이전트)를 사용할 때의 워크플로우다.  
> Claude Code와 동일한 프로젝트를 쓰지만, 진입점 문서와 일부 도구 사용법이 다르다.

### Codex와 Claude Code의 차이

| 항목 | Claude Code | Codex |
|------|-------------|-------|
| 진입점 문서 | `CLAUDE.md` | `AGENTS.md` |
| 터미널 실행 | 직접 bash | `shell` 도구 |
| 파일 읽기 | `Read` 도구 | `read_file` 도구 |
| 파일 쓰기 | `Write`/`Edit` 도구 | `write_file` 도구 |
| 병렬 처리 | 멀티 에이전트 | 단일 컨텍스트 |
| 웹 검색 | `WebSearch` 도구 | 미지원 (직접 fetch) |

### Codex용 초기 설정 프롬프트

Codex에게 프로젝트를 넘길 때 아래 프롬프트로 시작한다:

```
AGENTS.md 파일을 읽고 이 프로젝트 구조를 파악해줘.
그 다음 [작업 내용]을 진행해줘.
```

`AGENTS.md`는 `CLAUDE.md`와 동일한 내용이다. Codex는 이 파일을 자동으로 읽어 컨텍스트를 세팅한다.

### Codex 쇼핑몰 개발 예시 프롬프트

#### 상품 모듈 추가

```
AGENTS.md 읽고 프로젝트 파악한 후,
상품(products) 모듈을 추가해줘.

요구사항:
- worker/migrations/0011_products.sql 생성 (id, name, description, price, stock, category, status, created_at)
- packages/com/src/contracts.ts에 Product, ProductInput 타입 추가
- worker/src/biz/prd/routes.ts, repository.ts 생성
- worker/src/index.ts에 /api/public/products, /api/admin/products 등록
- worker/test/app.test.ts에 테스트 추가
- pnpm check && pnpm test 통과 확인
```

#### 어드민 UI 추가

```
AGENTS.md 읽고,
apps/admin/src/biz/prd/ 아래에 상품 관리 화면을 추가해줘.

- hooks/useProducts.ts: 목록 조회, 상품 등록 기능
- components/ProductPanel.tsx: 테이블 + 등록 폼
- apps/admin/src/App.tsx 사이드바에 "상품 관리" 메뉴 추가
```

#### 배포 자동화

```
AGENTS.md 읽고,
pnpm build → db:migrate:remote → wrangler deploy 순으로 프로덕션 배포 진행해줘.
배포 전 pnpm check && pnpm test 통과 확인 필수.
```

### Codex 작업 시 주의사항

1. **AGENTS.md 항상 먼저 읽기**: 프로젝트 규칙, 모듈 패턴, 아키텍처가 전부 여기 있다
2. **3글자 모듈 약어 준수**: `prd`(상품), `ord`(주문), `rev`(리뷰) 형태로 명명
3. **테스트 필수**: 새 라우트 추가 시 `worker/test/app.test.ts`에 테스트 추가
4. **타입 공유**: 프론트-백엔드 공유 타입은 반드시 `packages/com/src/contracts.ts`에만 정의
5. **prepared statement**: DB 쿼리에 문자열 직접 결합 금지, `?` 바인딩 사용
6. **품질 게이트**: `pnpm check`(타입체크) + `pnpm test` 통과 후 완료 처리

### Codex로 전체 기능 추가하는 패턴

```
[기능명] 기능을 추가해줘.

체크리스트:
1. worker/migrations/00XX_기능명.sql 작성
2. packages/com/src/contracts.ts 타입 추가
3. worker/src/biz/XXX/routes.ts 생성
4. worker/src/biz/XXX/repository.ts 생성
5. worker/src/index.ts 라우트 등록
6. apps/admin/src/biz/XXX/hooks/use*.ts 생성
7. apps/admin/src/biz/XXX/components/*.tsx 생성
8. worker/test/app.test.ts 테스트 추가
9. pnpm --filter @hanbang-shop/worker db:migrate:local 실행
10. pnpm check && pnpm test 통과 확인
```

이 체크리스트를 프롬프트에 그대로 붙여넣으면 Codex가 순서대로 전부 처리한다.
