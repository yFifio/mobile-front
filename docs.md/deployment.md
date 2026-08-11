# Guia de Deployment: HTTPS, Segredos e Monitoramento

Este guia resume os passos essenciais para colocar o sistema em produção de forma segura e observável.

## 1. HTTPS e proxies
- Sempre servir em TLS (HTTPS). Use um proxy reverso (NGINX, Cloud Load Balancer) ou serviço gerenciado (Cloud Run, App Service).
- Configure `X-Forwarded-*` no proxy para que `forceHttps` funcione corretamente.
- Renove certificados automaticamente (LetsEncrypt) ou use cert manager do provedor.

## 2. Segredos e configuração
- Nunca commit credentials. Use secret managers: AWS Secrets Manager, Azure Key Vault, HashiCorp Vault, ou variáveis seguras do provedor.
- Variáveis mínimas necessárias:
  - `NODE_ENV=production`
  - `JWT_SECRET`
  - DB credentials (`DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`) ou `DATABASE_URL`
  - `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_S3_BUCKET`, `AWS_REGION` (se usar S3)
- Habilite rotação de segredos e acesso por função/role quando possível.

## 3. Rate limiting e WAF
- Use rate limiting na borda (Cloudflare, ALB) e no app (Redis-backed limiter).
- Considere WAF para mitigar ataques comuns.

## 4. Logging e observabilidade
- Centralize logs (Cloud Logging, ELK, Datadog) em formato JSON estruturado.
- Exponha métricas (Prometheus) e dashboards (Grafana).
- Configure alertas para: alta latência, aumento de 5xx, erros de checkout, aumento de rate-limit bloqueios.
- Integre Sentry para erros em produção (backend e mobile).

## 5. CI/CD e releases
- Pipelines devem executar lint, testes unitários, E2E em staging, lint de segurança de dependências e build.
- Use feature flags para rollout gradual.
- Tenha rollback automático ou quick rollback runbook.

## 6. Backups e DB
- Backups regulares e testes de restore.
- Migrate DB em janelas controladas; scripts idempotentes.

## 7. Testes de segurança
- Execute varredura de dependências (`npm audit`, Snyk), SAST (Semgrep), e DAST (OWASP ZAP) periodicamente.
- Testes de penetração antes do lançamento público.

## 8. Checklist de pré-deploy
- `NODE_ENV=production` configurado
- Secrets carregados no ambiente
- TLS configurado e testado
- Monitoramento e alertas configurados
- Backups e runbooks atualizados

---

Campos de ação: inclua instruções específicas do provedor de cloud escolhido. Este documento é um checklist genérico.
