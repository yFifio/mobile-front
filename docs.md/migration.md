# Migração do Produto Legado para Formato Mobile — Projeto OK

Data: 2026-08-10
Autor: (documento gerado automaticamente — revise e ajuste)

## 1. Resumo executivo
A plataforma atual foi desenvolvida com foco principal em acesso web/desktop. O tráfego mobile representa uma parcela significativa dos acessos, porém apresenta conversão inferior e problemas de experiência (latência no checkout, uploads pesados, UI não otimizada). Este documento descreve a contextualização do problema, a visão mobile, a estratégia de migração (do legado para um formato mobile-first), roadmap, riscos, critérios de aceite e métricas de sucesso.

## 2. Contexto e problema
- Arquitetura atual: monólito Node/Express (`server/`), frontend React (`front/`) e app mobile híbrido em `mobile-front/` (Expo/React Native). Banco principal: MySQL (configuração padrão). Testes E2E e infra: Playwright e scripts locais.
- Sintomas do problema:
  - Experiência móvel degradada; taxa de conversão mobile ~40% menor que desktop.
  - Deploys e lançamentos de features lentos devido ao acoplamento entre frontend e backend.
  - Custos de manutenção aumentados por duplicidade de lógica e integrações ad-hoc.
- Impacto no negócio: perda de vendas, suporte elevado e dificuldade em lançar promoções e melhorias para usuários mobile.

## 3. Público-alvo e objetivos
- Público: compradores recorrentes e novos usuários móveis (Android/iOS), administradores internos que gerenciam catálogo e pedidos.
- Objetivos de negócio (6 meses):
  - Aumentar a conversão mobile em 20%.
  - Reduzir latência das APIs críticas p95 para < 300ms.
  - Reduzir lead time para entrega de features mobile em 30%.

## 4. Visão mobile
- Abordagem: mobile-first. Implementar app React Native (Expo) como canal primário mobile, reaproveitando APIs REST/GraphQL do backend.
- Reuso: `server/` expõe API versionada; validações e regras de negócio permanecem no backend. Assets e uploads servidos via CDN/`/uploads` com presigned URLs.
- Offline: suporte básico (cache de catálogo, carrinho) para melhorar UX em conexões instáveis.

## 5. Descrição do produto legado (resumo técnico)
- Serviços: `server/` (Express, Sequelize), `front/` (Vite + React), `mobile-front/` (Expo).
- Integrações críticas: pagamento (MercadoPago), armazenamento de arquivos (`uploads/`), email/notifications.
- Testes: Playwright E2E (frontend), Vitest no backend.
- Observações: arquivos de configuração relevantes: `front/playwright.config.ts`, `server/src/config/database.ts`, `server/src/middleware/securityHeaders.ts`.

## 6. Gap analysis (legado → mobile)
- API gaps: endpoints que retornam HTML ou datas incompatíveis; falta de versionamento; algumas validações dependem de comportamento do frontend.
- Performance: endpoints que fazem queries N+1; uploads síncronos sem presigned URLs.
- Segurança: necessidade de proteger endpoints de pagamento e ajustar armazenamento seguro de tokens no app mobile.
- UX: telas desktop não previstas para toque, campos grandes demais, fluxos longos no checkout.

## 7. Estratégia de migração
- Padrão recomendado: Strangler Pattern — implementar a nova experiência mobile como um serviço/app que consome as APIs existentes e, gradualmente, migrar funcionalidades off do frontend legado.
- Passos técnicos:
  1. API Hardening: versionar APIs e garantir contratos estáveis; adicionar rate-limiting, testes de contrato e monitoramento.
  2. Expor endpoints otimizados para mobile (paginação, compactação, filtros).
  3. Implementar presigned URLs para uploads e CDN para assets.
  4. Criar módulo de autenticação mobile: JWT + refresh tokens; armazenamento seguro (SecureStore / Keychain / Keystore) no app.
  5. Implementar MVP mobile (ver roadmap).
  6. Migrate backend concerns (se necessário) para microsserviços após estabilização.

## 8. Roadmap e milestones (plano sugerido)
- Fase 0 — Preparação (2 semanas)
  - Inventário de APIs e integrações (documentar todos os endpoints usados por frontend/mobile).
  - Testes automatizados básicos (cobertura crítica).
  - Provisionar environments de staging/mobile.
- Fase 1 — MVP Mobile (6–8 semanas)
  - Funcionalidades: login, catálogo, pesquisa, carrinho, checkout mock (pagamento simulado), histórico de pedidos.
  - Entregáveis: APK/IPA internal, testes E2E mobile, monitoramento inicial.
- Fase 2 — Integração de pagamentos e admin (4–6 semanas)
  - Integração com MercadoPago/PSP, notificações, permissões de admin no app.
- Fase 3 — Otimização e rollout (4 semanas)
  - Performance (p95), segurança (auditoria), release público gradual (feature flags), A/B testing.

## 9. Rollback e critérios de parada
- Rollback: manter frontend web como fallback; uso de feature flags na API e app; reverter deploy mobile via store/CI e desativar endpoints mobile-specific.
- Critérios de parada (não avançar): regressões críticas em checkout, aumento de erros >5% p/ baseline, problemas de segurança críticos.

## 10. Riscos e mitigações
- Risco: exposição de segredos no app. Mitigação: não embutir chaves sensíveis, usar backend para operações críticas e armazenamento seguro.
- Risco: falha na integração de pagamento. Mitigação: ambiente sandbox, testes contratados, rollback process.
- Risco: carga extra no backend. Mitigação: rate-limiting, escalonamento automático, testes de carga antes do release.

## 11. Requisitos não funcionais prioritários (trecho)
- Segurança: HTTPS obrigatório em produção; senhas com bcrypt; headers de segurança (ver `server/src/middleware/securityHeaders.ts`);
- Performance: p95 < 300ms para endpoints críticos;
- Testes: cobertura mínima 70% nas camadas críticas; E2E cobrindo auth/checkout/admin;
- Observabilidade: logs estruturados, traces e métricas (latência, errors, throughput).

## 12. Critérios de aceitação e KPIs
- Conversão mobile (+20% em 6 meses);
- Latência API p95 < 300ms;
- Crash-free users > 99.5%;
- Tempo de checkout médio reduzido em 30%.

## 13. Mapeamento para requisitos existentes
Relacione cada entregável do roadmap com os IDs do arquivo `docs/requirements.md` (ex.: `RF-01`, `RF-05`, `RNF-02`).

## 14. Comandos úteis para equipe (desenvolvimento e testes locais)
```bash
# Rodar api local (dev)
cd server
npm run dev

# Rodar frontend dev
cd front
npm run dev

# Executar testes E2E (Playwright)
cd front
npx playwright test

# Rodar testes backend (vitest)
cd server
./node_modules/.bin/vitest run
```

## 15. Anexos e diagramas
- Arquitetura atual: monólito `server/` + `front/` (Vite) + `mobile-front/` (Expo)
- Arquitetura proposta: manter `server/` como API-first, app mobile (React Native) consumindo APIs, CDN para assets, autenticação via JWT/refresh.
- (Inclua diagramas em SVG/PlantUML na pasta `docs/diagrams/`)

## 16. Próximos passos imediatos
1. Revisar este documento com stakeholders (produto, infra, segurança) e aprovar roadmap.
2. Gerar ticket backlog para Fase 0 (inventário de APIs, testes, staging).
3. Criar protótipo rápido do fluxo de checkout mobile e testar com 5–10 usuários.

---

Arquivo criado: `docs/migration.md`

Revise, ajuste valores de métricas e cronogramas conforme contexto de negócio. Se quiser, eu gero automaticamente issues/PRs com os itens do roadmap e um diagrama PlantUML inicial.
