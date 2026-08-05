# GSC reindex queue — steal PhotoRoom keywords (2026-08)

After deploy to `main`, request indexing in Google Search Console for these **canonical destinations** (not legacy 301 sources).

## Priority hubs

1. https://shoturo.com/
2. https://shoturo.com/tools

## Tool destinations (17)

3. https://shoturo.com/tools/background-remover
4. https://shoturo.com/tools/change-background-color
5. https://shoturo.com/tools/photo-enhancer
6. https://shoturo.com/tools/white-background
7. https://shoturo.com/tools/black-background
8. https://shoturo.com/tools/customize-background
9. https://shoturo.com/tools/add-background
10. https://shoturo.com/tools/edit-with-ai
11. https://shoturo.com/tools/instant-shadows
12. https://shoturo.com/tools/image-resizer
13. https://shoturo.com/tools/bulk-resize-images
14. https://shoturo.com/tools/batch-mode
15. https://shoturo.com/tools/blur-background
16. https://shoturo.com/tools/image-brightener
17. https://shoturo.com/tools/car-photo-beautifier
18. https://shoturo.com/tools/transparent-background
19. https://shoturo.com/tools/virtual-car-photo-studio

## Categories

20. https://shoturo.com/tools/category/background-editing
21. https://shoturo.com/tools/category/photo-enhancement
22. https://shoturo.com/tools/category/batch-editing
23. https://shoturo.com/tools/category/resize-export

## Legacy redirect check (do not request indexing on sources)

- https://shoturo.com/tools/car-photo-background-removal → 301 → `/tools/background-remover`
- https://shoturo.com/tools/background-changer → 301 → `/tools/change-background-color`

## Measurement (phase 4)

Re-export `tmp/gsc-queries-90d.csv` after ~28 days. Track non-brand impressions for:

| Query | Owner |
|-------|-------|
| ai photo editor | `/tools` |
| background remover | `/tools/background-remover` |
| photo enhancer / image enhancer | `/tools/photo-enhancer` |
| change background color | `/tools/change-background-color` |
