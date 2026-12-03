# APKit site

Site oficial do APKit: https://apkit.danielpro.dev

Repositório estático (HTML/CSS/JS). Cada merge em `main` é publicado automaticamente para `/var/www/apkit` no VPS (não alterar outros sites).

## Download do Windows ZIP

O instalador **não está neste repositório**. Não fazer commit de `.zip`, `.exe` nem outros ficheiros grandes. O ZIP vive no servidor, **fora** da árvore de deploy, para não ser apagado quando o site é actualizado:

- Pasta persistente no VPS: `/var/www/apkit-downloads/` (à parte de `/var/www/apkit`)
- URL estável: https://apkit.danielpro.dev/downloads/APKit-windows-x64.zip
- URL versionado (v0.2.6): https://apkit.danielpro.dev/downloads/APKit-windows-x64-v0.2.6.zip
- O nginx (`location ^~ /downloads/`) aponta para essa pasta, com listagem de directório desligada (`autoindex off`)

O botão de download no site lê `downloads.json` (raiz do repo). O botão só fica activo quando `status` é `"available"`, `url` começa por `https://` e `sha256` tem 64 caracteres hexadecimais.

Versão actual: **v0.2.6** · 33.5 MB · SHA-256 `3c3d07839fc70a56fd3dc614f61f4d97e0d4aadab67ad7d76690d8234e81686e`.

### Como publicar uma versão nova

1. Copiar `APKit-windows-x64-vX.Y.Z.zip` para `/var/www/apkit-downloads/` (permissões `644`, legível pelo nginx).
2. Actualizar o atalho estável `APKit-windows-x64.zip` para apontar para o ZIP novo.
3. Actualizar `downloads.json` neste repositório (`status`, `version`, `url`, `sha256`, `size`) e fazer merge para `main`.
4. Verificar de forma anónima: `curl -sI` (HTTP 200, `Content-Length` e `Content-Type: application/zip`) e o SHA-256 da descarga.

Não repor `downloads.json` para `"pending"` enquanto o ficheiro existir no servidor.

## Publicação do site

Abrir um PR para `main`. Os ramos `codex/...` são fundidos automaticamente pelo workflow `auto-merge-codex`. Depois do merge, o site actualiza em cerca de 1–3 minutos.
