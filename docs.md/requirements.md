# Requisitos do Sistema — Projeto OK

Este documento reúne os Requisitos Funcionais (RF) e Não Funcionais (RNF) do sistema, critérios de aceite e mapeamento para testes. Atualize este arquivo sempre que um requisito for alterado.

## Visão Geral
- Produto: Loja e-commerce (web + mobile + backend)
- Objetivo: Permitir cadastro, navegação de produtos, carrinho, checkout e administração de catálogo e pedidos.

## Convenções
- IDs: RF-XX para requisitos funcionais, RNF-XX para não funcionais.
- Prioridade: Alta / Média / Baixa
- Critério de aceitação: passo objetivo para validar o requisito

## Requisitos Funcionais (RF)

- RF-01: Cadastro de usuário
  - Prioridade: Alta
  - Descrição: Usuário pode criar conta usando e-mail e senha.
  - Critério de aceitação: API retorna 201; usuário consegue efetuar login em seguida.
  - Testes relacionados: e2e/auth.spec.ts (cadastro/login)

- RF-02: Autenticação e sessão
  - Prioridade: Alta
  - Descrição: Login via e-mail/senha com token JWT; tokens expiram em 8 horas.
  - Critério de aceitação: endpoint /login retorna token; rotas que exigem auth retornam 401 sem token.
  - Testes relacionados: e2e/auth.spec.ts

- RF-03: CRUD de categorias (Admin)
  - Prioridade: Média
  - Descrição: Admin pode criar, listar, atualizar e remover categorias.
  - Critério de aceitação: endpoints /api/categories suportam GET/POST/PUT/DELETE com validação e 403 para não-admin.
  - Testes relacionados: e2e/categories.spec.ts

- RF-04: CRUD de produtos (Admin)
  - Prioridade: Alta
  - Descrição: Admin pode criar produtos com imagem, descrição, preço e vincular categoria; listar e editar.
  - Critério de aceitação: produto criado aparece no catálogo público; imagens servidas por /uploads.
  - Testes relacionados: e2e/products.spec.ts

- RF-05: Carrinho e Checkout
  - Prioridade: Alta
  - Descrição: Usuário autenticado pode adicionar itens ao carrinho, revisar e finalizar compra.
  - Critério de aceitação: ordem criada no backend com status inicial; fluxo de pagamento (mock ou integração) processa pagamento.
  - Testes relacionados: e2e/orders.spec.ts, e2e/checkout.spec.ts (se existir)

- RF-06: Histórico de pedidos
  - Prioridade: Média
  - Descrição: Usuário consegue ver lista de pedidos e detalhes de cada pedido.
  - Critério de aceite: /api/orders retorna pedidos apenas do usuário autenticado.
  - Testes relacionados: e2e/orders.spec.ts

- RF-07: Downloads e entregáveis (MyDownloads)
  - Prioridade: Baixa
  - Descrição: Usuários com produtos digitais podem acessar downloads autenticados.
  - Critério de aceite: link de download válido por token temporário.

## Requisitos Não Funcionais (RNF)

- RNF-01: Segurança (essencial)
  - Prioridade: Alta
  - Descrição: Comunicações devem usar HTTPS em produção; senhas armazenadas com bcrypt; proteção contra XSS/CSRF nas rotas sensíveis.
  - Critério de aceite: testes de varredura básicos (OWASP ZAP) sem falhas críticas; headers de segurança aplicados.
  - Referência de implementação: projeto/server/src/middleware/securityHeaders.ts

- RNF-02: Performance
  - Prioridade: Média
  - Descrição: APIs críticas devem responder em < 500ms sob carga nominal.
  - Critério de aceite: testes de performance (k6 / autocannon) com métricas registradas em CI.

- RNF-03: Disponibilidade
  - Prioridade: Média
  - Descrição: Disponibilidade alvo de 99.5% uptime em produção.
  - Critério de aceite: monitoramento e alertas configurados (Prometheus/Grafana ou serviço cloud).

- RNF-04: Escalabilidade
  - Prioridade: Média
  - Descrição: Aplicação deve suportar scaling horizontal no backend e distribuição de ativos estáticos via CDN.

- RNF-05: Observabilidade
  - Prioridade: Média
  - Descrição: Logs estruturados, correlação de requests (requestId) e métricas básicas (latência, erros)

- RNF-06: Testes e Qualidade
  - Prioridade: Alta
  - Descrição: Cobertura mínima de testes unitários de 70% nas camadas críticas; E2E para fluxos de compra/autenticação.
  - Critério de aceite: pipeline CI com etapas de lint, test e build

- RNF-07: Compatibilidade
  - Prioridade: Baixa
  - Descrição: Frontend responsivo suportando os navegadores mais usados (Chrome, Firefox, Safari mobile) nos últimos 2 anos.

## Critérios de Aceitação e Rastreamento
- Cada RF deve ter ao menos um teste E2E ou unitário mapeado.
- Use o ID do requisito como referência em commits, PRs e issues (ex.: `RF-04: Corrigir upload de imagem`).
- Para novos requisitos, adicione entrada neste arquivo com prioridade e critérios claros.

## Como usar este documento
- Local: [docs/requirements.md](docs/requirements.md)
- Ao implementar uma feature: referencie o `RF-`/`RNF-` correspondente na descrição do PR.
- Quando um requisito for alterado: atualize o campo "Critério de aceitação" e marque os testes necessários.

## Checklist rápido para PRs relacionados a requisitos
- [ ] Referenciou o ID do requisito no título/descrip. do PR
- [ ] Adicionou/atualizou testes automáticos relevantes
- [ ] Atualizou este documento se o requisito mudou
- [ ] Validou build e lint localmente

---

Document created on: 2026-08-10
Author: GitHub Copilot (assisted)
