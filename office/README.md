# Mosaic Office

Documents (Write), spreadsheets (Sheets) and presentations (Slides) at `/office/`. Plain ES modules, no build step, no dependencies.

## Turning on cloud sync
In Cloudflare: create a KV namespace, then Workers & Pages -> this project -> Settings -> Bindings -> add it as `OFFICE`, and redeploy.
Without it everything else works and files stay in the browser.

- A secret sync code is the only key. Files are encrypted in the browser; the server never sees the code or the contents. A lost code cannot be recovered.
- There are no accounts, so anyone can create a workspace on your site. Limits are 4 MB per file and 300 files per workspace; there is no limit on the number of workspaces, and writes count against your Cloudflare KV quota.
- KV can take about a minute to show a change on another device.

## Test
    node --test evolve/test/office.test.mjs

## Not built
Live co-editing, sharing by link, accounts, macros/VBA, pivot tables, tracked changes, comments, footnotes, headers and footers, merged cells, conditional formatting, per-object animations, mail and calendar.
Opening a Microsoft Office file keeps text, basic formatting, lists, tables, pictures, formulas and simple shapes; other features are dropped, so keep the original file.
