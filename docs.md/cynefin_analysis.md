# Análise do Contexto do Projeto — Framework Cynefin

Data: 2026-08-10
Autor: Lucas de Fiori e Lucas Gozer Lopes

## 1. Objetivo
Aplicar o framework Cynefin para classificar o contexto deste projeto (migração do produto legado para formato mobile) e justificar a abordagem de desenvolvimento recomendada (Ágil/Scrum).

## 2. Resumo do cenário
O sistema é uma plataforma de e‑commerce composta por um backend monolítico em Node/Express (`server/`), um frontend web React (`front/`) e um repositório `mobile-front/` com base em Expo/React Native. O objetivo é evoluir a oferta para um canal mobile-first, preservando integrações críticas (pagamento, storage), melhorando UX e reduzindo tempo de entrega.

## 3. Visão geral do Framework Cynefin
- Domainas:
  - Simples/Óbvio (Clear): causa→efeito óbvios; melhores práticas.
  - Complicado: causa→efeito existem, exigem especialistas; boas práticas.
  - Complexo: relações não previsíveis; requer experimentação (probe-sense-respond).
  - Caótico: sem relação clara; agir para estabilizar.
  - Desordem: não está claro em qual domínio se encontra.

## 4. Classificação do projeto
Este projeto situa‑se entre **Complicado** e **Complexo** — ou, dito de outro modo, é um *Complicado com áreas Complexas*. Justificativas:

- Aspectos Complicados (bem identificáveis):
  - Infraestrutura técnica conhecida (Node, MySQL, React), dependências e integrações documentadas.
  - Requisitos funcionais centrais (cadastro, catálogo, carrinho, checkout) são bem definidos.
  - Possibilidade de aplicar soluções técnicas maduras (versionamento de API, presigned URLs, CDN, autenticação JWT).

- Aspectos Complexos (incertezas que exigem experimentação):
  - Comportamento do usuário mobile (mudança de fluxo de compra, impacto em conversão) — só sabemos com validação real.
  - Performance e experiência em uma diversidade de dispositivos e redes móveis.
  - Integrações externas (provedor de pagamento, notificações) que podem ter comportamentos inesperados em cargas reais e em releases mobile.
  - Riscos organizacionais (disponibilidade de equipe, necessidade de reorganização para entrega mobile).

- Risco de elementos Caóticos se mal conduzidos: migração mal planejada pode causar regressões no checkout e interrupção do serviço.

Portanto, a estratégia deve combinar gestão de tarefas especialista/planejada (boas práticas) com ciclos rápidos de experimentação e validação para as partes incertas.

## 5. Escolha da abordagem: Ágil (Scrum) — justificativa
Recomenda-se a adoção de Ágil com práticas Scrum pelo seguinte:

1. Iteração curta para validar hipóteses complexas
   - Scrum fornece Sprints curtos (1–2 semanas) que permitem execução de experiments (probes) e coleta rápida de feedback do usuário mobile.
2. Gerenciamento de incerteza por backlog e priorização
   - O Product Backlog organiza as features em termos de valor/risco (p.ex. MVP mobile, autenticação, checkout), permitindo que a equipe foque nas maiores incertezas primeiro.
3. Ciclo de feedback e integração com E2E/CI
   - Daily + Review + Retrospective geram visibilidade contínua, e Reviews proporcionam validação de UX com stakeholders e usuários de teste.
4. Permite dividir a migração com o *Strangler Pattern*
   - Entregas incrementais facilitam substituição gradual das partes do legado sem interrupção do serviço.
5. Suporta spikes técnicos
   - Em itens de alta incerteza (ex.: performance mobile, integração PSP), usar spikes para aprender antes de fixar a solução.
6. Escopo e governação para segurança e compliance
   - Sprint Planning e Definition of Done incorporam checkpoints de segurança (auditoria, revisão de segredos, testes de pagamento), reduzindo risco.

## 6. Como aplicar Scrum neste projeto (prática)
- Time recomendado:
  - Product Owner (produto/negócio), Tech Lead (backend), Mobile Lead (React Native), 2–4 desenvolvedores (backend/mobile/fullstack), QA/DevOps, UX/UI.
- Cerimônias e cadência:
  - Sprints de 2 semanas.
  - Planning (4h), Daily (15m), Review (1h), Retrospective (45–60m).
- Artefatos e regras:
  - Product Backlog priorizado por valor/risco (mapear RF e RNF); usar `RF-xx`/`RNF-xx` como referência.
  - Definition of Done inclui: código revisado, testes unitários, E2E relevantes, documentação (`docs/requirements.md`), validação em staging, checklist de segurança.
- Mecanismos de mitigação de risco:
  - Spikes de 1–3 dias para incertezas técnicas.
  - Feature flags e rollout gradual para releases mobile.
  - Ambiente de staging com dados sintéticos para testes de carga e integração com PSP em sandbox.

## 7. Como o Scrum atende aos domínios Cynefin identificados
- Em partes **Complicadas**, aplicar boas práticas e planejamento técnico (backlog, histórias, definição claros).
- Em partes **Complexas**, usar Sprints para probes: lançar MVPs e testes com usuários reais, medir KPIs (conversão, p95) e adaptar roadmap.
- Em caso de **Caos** (incidente crítico), ativar protocolo de incidente (stop-the-line), equipe de resposta rápida e um Sprint focado em recuperação.

## 8. Recomendações concretas de curto prazo
1. Iniciar Fase 0 com um Sprint 0 de 1–2 semanas para: inventário de APIs, spikes técnicos (autenticação mobile, uploads presigned), e configurar CI/CD + monitoramento.
2. Planejar o MVP mobile (recurso por recurso) com objetivos mensuráveis (ex.: login, catálogo, carrinho, checkout simulado).
3. Incluir QA automatizado e E2E desde o primeiro Sprint; executar testes em dispositivos reais/emuladores.
4. Usar feature flags para novos endpoints e telas mobile.
5. Fazer revisões de segurança (dependências, segredo, PSP) como parte do DoD.

## 9. Conclusão
O projeto deve ser tratado como um esforço técnico majoritariamente **Complicado** com áreas de **Complexidade** que exigem experimentação. Uma abordagem Ágil baseada em Scrum combina controle disciplinado onde há previsibilidade (boas práticas técnicas) com ciclos rápidos de aprendizado onde há incerteza (comportamento do usuário e performance mobile). Essa combinação reduz riscos, acelera validação de hipóteses e mantém entrega contínua de valor.

---

Se desejar, gero o arquivo em `docs/cynefin_analysis.md` (já criado) e posso também converter os passos de curto prazo em Issues/Tasks no repositório. Deseja que eu abra essas issues automaticamente?