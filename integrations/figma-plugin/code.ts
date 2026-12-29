/**
 * Diagram Design -> Figma Plugin Handoff Bridge
 *
 * Imports `diagram-design.figma-handoff/1.0` JSON produced by:
 *   - `@diagram-design/exporter` (`exportDeckToFigmaHandoff`)
 *   - Studio ("Figma JSON 다운로드")
 *   - MCP tool `export_figma_handoff`
 *   - REST API `POST /api/export/figma`
 */

interface HandoffPayload {
  schema: string;
  deckTitle: string;
  variableCollection: {
    name: string;
    mode: string;
    tokens: Array<{ name: string; type: "COLOR" | "STRING"; value: string }>;
  };
  frames: Array<{
    id: string;
    name: string;
    width: number;
    height: number;
    backgroundHex: string;
    svgStage: string;
  }>;
}

function hexToFigmaRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "");
  return {
    r: parseInt(clean.slice(0, 2), 16) / 255,
    g: parseInt(clean.slice(2, 4), 16) / 255,
    b: parseInt(clean.slice(4, 6), 16) / 255,
  };
}

// Entrypoint invoked by Figma runtime
declare const figma: any;

export async function importHandoffToFigma(payload: HandoffPayload): Promise<void> {
  if (payload.schema !== "diagram-design.figma-handoff/1.0") {
    throw new Error(`Unsupported handoff schema: ${payload.schema}`);
  }

  // 1. Sync Figma Variables collection
  if (figma?.variables?.createVariableCollection) {
    const collection = figma.variables.createVariableCollection(payload.variableCollection.name);
    const modeId = collection.modes[0].modeId;
    collection.renameMode(modeId, payload.variableCollection.mode);
    for (const tok of payload.variableCollection.tokens) {
      const v = figma.variables.createVariable(tok.name, collection, tok.type);
      v.setValueForMode(
        modeId,
        tok.type === "COLOR" ? hexToFigmaRgb(tok.value) : tok.value,
      );
    }
  }

  // 2. Create 16:9 slide frames horizontally on current page
  const gap = 80;
  payload.frames.forEach((f, idx) => {
    const frame = figma.createFrame();
    frame.name = f.name;
    frame.resize(f.width, f.height);
    frame.x = idx * (f.width + gap);
    frame.y = 0;
    frame.fills = [{ type: "SOLID", color: hexToFigmaRgb(f.backgroundHex) }];

    const svgNode = figma.createNodeFromSvg(f.svgStage);
    svgNode.name = `${f.id}-vector-stage`;
    svgNode.x = 40;
    svgNode.y = 112;
    frame.appendChild(svgNode);
    figma.currentPage.appendChild(frame);
  });

  figma.notify(`Imported ${payload.frames.length} slides from "${payload.deckTitle}"`);
}
