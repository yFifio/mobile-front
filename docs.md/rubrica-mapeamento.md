# Mapeamento da Rubrica — Projeto OK

Este documento relaciona itens esperados pela rubrica ao estado atual do projeto e à evidência disponível.

## 1. Arquitetura e separação de responsabilidades
- Evidência:
  - `mobile-front/ARCHITECTURE.md`
  - `mobile-front/src/services/api.ts`
  - `mobile-front/src/hooks/useAuth.tsx`
  - `mobile-front/src/screens`
- Descrição:
  - A aplicação mobile separa UI, navegação, serviços de API, hooks de estado e utilitários.
  - O backend e o frontend também têm documentação e estrutura de módulos próprios.

## 2. Desenvolvimento mobile e experiência de usuário
- Evidência:
  - `mobile-front/App.tsx`
  - `mobile-front/package.json`
  - `mobile-front/src/navigation`
  - `mobile-front/src/screens`
- Descrição:
  - Aplicativo Expo com navegação, telas específicas e integração com backend.
  - O projeto mobile fornece fluxo de login, produto, carrinho, checkout e perfil.

## 3. Autenticação, token e segurança do login
- Evidência:
  - `mobile-front/src/hooks/useAuth.tsx`
  - `mobile-front/src/lib/api.ts`
  - `server/src/controllers/UserController.ts`
  - `server/src/middleware/securityHeaders.ts`
  - `server/src/test/securityHeaders.test.ts`
- Descrição:
  - Autenticação com JWT no backend, armazenamento de token no app mobile e proteção de rotas.
  - Validação de payload usando Zod para evitar campos inválidos.

## 4. Testes e qualidade de software
- Evidência:
  - `mobile-front/src/hooks/__tests__/useAuth.test.tsx`
  - `mobile-front/src/lib/__tests__/api.token.test.ts`
  - `mobile-front/src/hooks/__tests__/useProducts.test.ts`
  - `server/src/test`
  - `front/playwright-report/index.html`
- Descrição:
  - Testes unitários e de integração para hooks, API e comportamento do app.
  - Relatórios E2E disponíveis para demonstrar cobertura de fluxo.

## 5. Segurança e validação de produto
- Evidência:
  - `docs/requirements.md`
  - `docs/deployment.md`
  - `server/src/middleware/securityHeaders.ts`
  - `server/src/index.ts`
- Descrição:
  - Documentação de requisitos não funcionais e checklist de pré-deploy.
  - Implementação de headers de segurança e validação de rotas.

## 6. Deployment e observabilidade
- Evidência:
  - `docs/deployment.md`
  - `docs/requirements.md`
  - `README.md` (seção de deployment adicionada)
- Descrição:
  - Guia de deployment que descreve HTTPS, segredos, monitoramento, CI/CD e rollback.
  - Pode ser usado para comprovar o processo de deploy mesmo se o ambiente de produção ainda não estiver disponível.

## 7. Documentação e entregáveis
- Evidência:
  - `README.md`
  - `SETUP_MOBILE.md`
  - `mobile-front/ARCHITECTURE.md`
  - `docs/requirements.md`
  - `docs/deployment.md`
- Descrição:
  - O projeto possui documentação de uso, instalação, arquitetura e requisitos.
  - Isso facilita a apresentação do trabalho e a validação contra a rubrica.
