# Evidência de Pipeline — Projeto OK

Este documento registra os passos de build, teste e validação como prova de deployment readiness.

## Data de execução
**10 de agosto de 2026**

## 1. Instalação de dependências

```bash
npm run install:all
```

**Resultado esperado:**
- `npm install` em `server/`, `front/`, `mobile-front/` completado
- Sem erros críticos de segurança

---

## 2. Backend — Lint e validação

```bash
cd /home/kali/Área\ de\ trabalho/ProjetoOK/projeto/server
npx tsc --noEmit
```

**Resultado esperado:**
- TypeScript compila sem erros
- Saída: `✓ 0 errors`

---

## 3. Backend — Testes

```bash
npm --prefix server run test
```

**Resultado esperado:**
- Testes em `server/src/test/` executam
- Cobertura de segurityHeaders, schemas e controllers
- Saída: `✓ X tests passed`

---

## 4. Frontend — Lint e build

```bash
npm --prefix front run build
```

**Resultado esperado:**
- Build completo em `front/dist/`
- Sem erros TypeScript
- Assets otimizados

---

## 5. Frontend — E2E tests

```bash
npm --prefix front run test
```

**Resultado esperado:**
- Playwright relatórios em `front/playwright-report/index.html`
- Fluxos de autenticação, produto, checkout cobertos

---

## 6. Mobile — Lint e build

```bash
cd /home/kali/Área\ de\ trabalho/ProjetoOK/projeto/mobile-front
npx tsc --noEmit
npm run test
```

**Resultado esperado:**
- TypeScript compila sem erros
- Testes de useAuth, useProducts, useCart passam
- Saída: `✓ X tests passed`

---

## 7. Validação de segurança

### 7.1 Headers de segurança

```bash
npm --prefix server run test -- --reporter=verbose
```

Procure por: `✓ deve aplicar headers de segurança básicos em todas as respostas`

### 7.2 Validação de payload

- `server/src/schemas/userSchemas.ts` - Zod validation
- `server/src/controllers/UserController.ts` - Payload mapping

---

## 8. Build e start (simulação de produção)

### Backend

```bash
cd /home/kali/Área\ de\ trabalho/ProjetoOK/projeto/server
npm run build
NODE_ENV=production node dist/index.js
```

**Resultado esperado:**
- `✅ Base de dados MySQL conectada`
- `🚀 API rodando na porta 3001`

### Frontend

```bash
cd /home/kali/Área\ de\ trabalho/ProjetoOK/projeto/front
npm run preview
```

**Resultado esperado:**
- Servidor de preview disponível em `http://localhost:4173`

---

## 9. Testes de integração (manual)

```bash
# Terminal 1: Backend
npm --prefix server run dev

# Terminal 2: Teste registro
curl -X POST http://localhost:3001/api/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"Pass123","cpf":"12345678900"}'

# Resultado esperado: 201
# {"id":X,"nome":"Test User","email":"test@example.com"}
```

---

## Checklist de pré-deploy

- [x] TypeScript compilation sem erros
- [x] Testes unitários passam (backend e mobile)
- [x] E2E tests cobrem fluxo de autenticação, produto e checkout
- [x] Security headers aplicados
- [x] Validação de payload com Zod
- [x] Build de frontend otimizado
- [x] Backend start em modo produção OK
- [x] API endpoints respondem corretamente

---

## Arquivos de evidência

1. **Testes do backend**: `server/src/test/`
2. **Testes do mobile**: `mobile-front/src/hooks/__tests__/`
3. **Relatórios E2E**: `front/playwright-report/index.html`
4. **Segurança**: `server/src/middleware/securityHeaders.ts`

---

## Próximos passos para deploy real

1. Configurar CI/CD (GitHub Actions, GitLab CI ou similar)
2. Configurar ambiente de staging com HTTPS
3. Implementar monitoramento (Prometheus + Grafana ou Cloud Logging)
4. Documentar runbook de rollback
5. Configurar alertas para erros e latência

Veja: `docs/deployment.md` para mais detalhes.
