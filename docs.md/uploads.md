# Uploads: Presigned URLs e estratégia segura

Este documento descreve como o projeto lida com uploads, opções recomendadas para produção e fallback local.

## Opções suportadas
- Local (default): arquivos enviados via `multipart/form-data` para endpoints administrativos, salvos em `uploads/` e servidos por `/uploads`.
- S3 (recomendado em produção): presigned URLs para uploads diretos do cliente para S3; servidor apenas gera URLs e valida permissões.

## Como ativar S3 presigned uploads
Defina as seguintes variáveis de ambiente no servidor:

- `AWS_REGION` — região AWS
- `AWS_S3_BUCKET` — nome do bucket
- `AWS_ACCESS_KEY_ID` — credencial
- `AWS_SECRET_ACCESS_KEY` — credencial

O servidor possui um helper em `server/src/lib/uploads.ts` que gera URLs presigned (5 minutos de validade).

## Endpoint de exemplo
`POST /api/uploads/presigned` (admin)
Payload:
```json
{ "filename": "foto.png", "contentType": "image/png" }
```
Resposta:
```json
{ "url": "https://s3...", "key": "products/....png" }
```

Fluxo recomendado para cliente mobile:
1. App pede presigned URL ao servidor (autenticado).
2. App faz `PUT` diretamente para `url` com o `Content-Type` correto.
3. Após sucesso, app notifica o backend (ou backend usa key para registrar produto).

## Segurança
- Nunca exponha `AWS_SECRET_ACCESS_KEY` no cliente.
- Gere URLs curtas (5 min) e valide ownership/authorizations no backend antes de emitir a URL.
- Em produção, use bucket policy para restringir operações permitidas.

## Fallback local
Se S3 não estiver configurado, o endpoint `/api/uploads/products` continua aceitando `multipart/form-data` (admin only) e salva em `uploads/products/`.

***

Implementação: `server/src/lib/uploads.ts` e `POST /api/uploads/presigned` em `server/src/routes/api.routes.ts`.
