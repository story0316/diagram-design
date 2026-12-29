# Diagram Design · Figma Plugin Handoff Bridge

`diagram-design.figma-handoff/1.0` JSON 포맷을 Figma Variables(Color/String 토큰)와 16:9 편집 가능 벡터 프레임으로 자동 임포트하는 플러그인 브리지입니다.

## 사용 방법
1. Studio 우측 상단 또는 CLI로 Figma Handoff JSON을 생성합니다:
   ```bash
   pnpm exec tsx packages/exporter/src/cli.ts \
     --input examples/enterprise-17-deck.ir.json \
     --out-dir ./exports/figma \
     --formats figma
   ```
2. Figma Desktop → **Plugins → Development → Import plugin from manifest...** 에서 `integrations/figma-plugin/manifest.json`을 등록합니다.
3. 생성된 `.figma.json`을 로드하면 브랜드 컬러 Variable 컬렉션과 모든 16:9 슬라이드 벡터 프레임이 자동 배치됩니다.
