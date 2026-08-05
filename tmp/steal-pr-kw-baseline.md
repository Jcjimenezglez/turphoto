# Steal-PR keyword baseline (pre/post deploy)

Snapshot source: `tmp/gsc-queries-90d.csv`

## Current matching queries

| Query | Clicks | Impressions | CTR | Position |
|-------|--------|-------------|-----|----------|
| car image enhancer | 0 | 138 | 0% | 49.99 |
| car image background remover | 0 | 118 | 0% | 52.35 |
| car background remover | 0 | 31 | 0% | 41.32 |
| ai photo editor no restrictions | 0 | 6 | 0% | 9.17 |
| ebay ai photo editor | 0 | 1 | 0% | 12 |
| auto image enhancer | 0 | 1 | 0% | 84 |
| photo background remover | 0 | 1 | 0% | 210 |

## Targets to watch (+28 days)

| Query | Owner URL | Success signal |
|-------|-----------|----------------|
| ai photo editor | `/tools` | Impressions appear / rise |
| background remover | `/tools/background-remover` | Pos improves vs car-qualified long-tails |
| photo enhancer | `/tools/photo-enhancer` | Pos < 35 then < 20 |
| change background color | `/tools/change-background-color` | Impressions > 0 on naked term |

Re-export GSC queries after deploy + 28 days; append a Post column here.
