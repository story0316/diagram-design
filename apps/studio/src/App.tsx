import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  applyPatches,
  bindCsvToBarChart,
  bindCsvToGantt,
  bindCsvToWaterfall,
  buildConsultingPackDeck,
  CONSULTING_PACK_PRESETS,
  createTemplateSlide,
  DeckIRSchema,
  DIAGRAM_KINDS,
  DOMAIN_ICONS,
  EXECUTIVE_BOARD_DECK,
  extractThemeFromPotxBytes,
  generateDeckFromBrief,
  MASTER_45_SAMPLE_DECK,
  parseOoxmlThemeXml,
  planSmartPatch,
  resolveTheme,
  SlideSpecSchema,
  THEME_LIST,
  type DeckIR,
  type DiagramKind,
  type SlideMaster,
  type SlideSpec,
  type ThemeId,
} from "@diagram-design/ir";
import { renderSlideSvg, snap4 } from "@diagram-design/layout";
import {
  autoFixDeck,
  contrastRatio,
  extractBrandKitFromCss,
  extractBrandKitFromTokensJson,
  validateDeck,
  type BrandExtractResult,
} from "@diagram-design/qa";
import { exportDeckHtml } from "@diagram-design/exporter/html";
import { exportSlideSvg } from "@diagram-design/exporter/svg";
import { exportDeckToFigmaHandoff } from "@diagram-design/exporter/figma";
import {
  clearDeckStorage,
  downloadBlob,
  exportPrintPdf,
  exportSvgToPng2x,
  loadDeckFromStorage,
  saveDeckToStorage,
} from "./export-utils";
import {
  createNewDeckEntry,
  decodeDeckFromShareHash,
  deleteSavedDeck,
  duplicateSavedDeck,
  encodeDeckToShareHash,
  getActiveDeckId,
  listSavedDecks,
  renameSavedDeck,
  setActiveDeckId,
  upsertSavedDeck,
  type SavedDeckEntry,
} from "./deck-library";
import { SlideDataEditor } from "./SlideDataEditor";
import { HomeView } from "./HomeView";
import { GalleryView } from "./GalleryView";
import { LivingArchView } from "./LivingArchView";
import { LIVING_ARCH_RESULT } from "./portal-data";

const SAMPLE_CSS_BRAND = `:root {
  --color-canvas: #f1f4f8;
  --color-paper: #ffffff;
  --color-surface: #f7f9fc;
  --color-navy: #0a2540;
  --color-ink: #1e293b;
  --color-muted: #4b5c73;
  --color-border: #d4dce6;
  --brand-primary: #0f62fe;
}`;

const SAMPLE_POTX_XML = `<a:theme xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" name="Hyundai DX Corporate">
  <a:themeElements>
    <a:clrScheme name="Hyundai DX">
      <a:dk1><a:srgbClr val="111827"/></a:dk1>
      <a:lt1><a:srgbClr val="FFFFFF"/></a:lt1>
      <a:dk2><a:srgbClr val="002C5F"/></a:dk2>
      <a:lt2><a:srgbClr val="F4F6F9"/></a:lt2>
      <a:accent1><a:srgbClr val="0057B8"/></a:accent1>
      <a:accent2><a:srgbClr val="C8322B"/></a:accent2>
      <a:accent3><a:srgbClr val="1E7A46"/></a:accent3>
    </a:clrScheme>
    <a:fontScheme name="KR Corporate">
      <a:majorFont><a:latin typeface="Calibri"/><a:ea typeface="Malgun Gothic"/></a:majorFont>
      <a:minorFont><a:latin typeface="Calibri"/><a:ea typeface="Malgun Gothic"/></a:minorFont>
    </a:fontScheme>
  </a:themeElements>
</a:theme>`;

const SAMPLE_FIGMA_JSON = JSON.stringify(
  {
    colors: {
      background: { paper: { value: "#ffffff", type: "color" } },
      brand: {
        navy: { value: "#14213d", type: "color" },
        accent: { value: "#b45309", type: "color" },
      },
      text: {
        primary: { value: "#1b2430", type: "color" },
        muted: { value: "#596579", type: "color" },
      },
    },
  },
  null,
  2,
);

const SAMPLE_BAR_CSV = `label,value,sublabel,focal
설비 예지보전 AI,112,생산본부 · 비가동 -28%,true
영업 RFP 자동화,94,영업본부 · 전환율 +21%,true
고객센터 AI 코파일럿,41,CS혁신팀 · 응대 -48%,false
재무 결산 자동화,32,재무/DX · 월 450시간,false
글로벌 SCM 최적화,26,SCM팀 · 재고 -15%,false`;

const SAMPLE_WATERFALL_CSV = `label,sublabel,value,kind
2026 기준,(OPM 8.4%),1200,base
업무 자동화,운영비 절감,110,positive
영업·CS AI,전환율 상승,130,positive
예지보전·SCM,수율·재고,80,positive
플랫폼 비용,상각·운영비,-40,negative
2028 목표,(OPM 10.6%),1480,total`;

const SAMPLE_GANTT_CSV = `group,name,start,duration,tone,milestone
기반 플랫폼,레이크하우스 1차 구축,0,2.0,navy,false
Q1 파일럿,고객센터·RFP AI 오픈,0.4,1.6,accent,false
게이트,Stage-Gate 1 임원 심의,2.0,0.3,accent,true
현장 확산,국내 공장 예지보전 확산,2.0,2.5,positive,false
전사 내재화,해외 법인·AI CoE 확산,3.2,2.8,muted,false`;

const SAMPLE_STORYLINE_BRIEF = `차세대 AI 제조·영업 DX 마스터플랜
- 회사명: ACME KOREA DX
- 영업이익 1200억 -> 1650억 성장 재무 브리지 달성
- 자체 개발 vs 하이브리드 플랫폼 솔루션 비교 분석
- 데이터 유출 및 현업 채택 지연 리스크 대응 전략
- 24개월 4단계 마일스톤 타임라인과 핵심 KPI 대시보드`;

interface DragState {
  nodeId: string;
  startClientX: number;
  startClientY: number;
  origDx: number;
  origDy: number;
  scaleX: number;
  scaleY: number;
}

type InspectorTab = "props" | "story" | "data" | "brand";
type PortalView = "home" | "gallery" | "studio" | "living-arch";

const KIND_LABELS: Record<string, string> = Object.fromEntries(
  DIAGRAM_KINDS.map((k) => [k.kind, k.label]),
);

function parseHashView(): PortalView {
  if (typeof window === "undefined") return "home";
  const raw = window.location.hash.replace(/^#\/?/, "").toLowerCase();
  if (raw.startsWith("share=")) return "studio";
  if (raw === "gallery" || raw === "studio" || raw === "living-arch" || raw === "home") {
    return raw;
  }
  return "home";
}

function getInitialDeckState(): { deck: DeckIR; deckId: string; entries: SavedDeckEntry[] } {
  const saved = listSavedDecks();
  const activeId = getActiveDeckId();
  if (saved.length > 0) {
    const found = saved.find((e) => e.id === activeId) ?? saved[0];
    return { deck: found.deck, deckId: found.id, entries: saved };
  }
  const legacy = loadDeckFromStorage();
  const initialDeck =
    legacy ?? (JSON.parse(JSON.stringify(MASTER_45_SAMPLE_DECK)) as DeckIR);
  const { entry, list } = createNewDeckEntry(initialDeck.title || "기본 보고서", initialDeck);
  return { deck: entry.deck, deckId: entry.id, entries: list };
}

export function App(): React.ReactElement {
  const initial = useMemo(() => getInitialDeckState(), []);
  const [view, setView] = useState<PortalView>(parseHashView);
  const [deck, setDeckState] = useState<DeckIR>(initial.deck);
  const [activeDeckId, setActiveDeckIdState] = useState<string>(initial.deckId);
  const [savedDecks, setSavedDecks] = useState<SavedDeckEntry[]>(initial.entries);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [renamingDeckId, setRenamingDeckId] = useState<string | null>(null);
  const [renameDraft, setRenameDraft] = useState("");

  const [past, setPast] = useState<DeckIR[]>([]);
  const [future, setFuture] = useState<DeckIR[]>([]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [slideSearch, setSlideSearch] = useState("");
  const [qaExpanded, setQaExpanded] = useState(false);
  const [takeawaysOpen, setTakeawaysOpen] = useState(false);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>("props");
  const [zoomMode, setZoomMode] = useState<"fit" | "custom">("fit");
  const [zoomPct, setZoomPct] = useState(100);
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [dragSlideIdx, setDragSlideIdx] = useState<number | null>(null);
  const [showIrCode, setShowIrCode] = useState(false);
  const [showBrandCode, setShowBrandCode] = useState(false);
  const [potxDragOver, setPotxDragOver] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [presenting, setPresenting] = useState(false);
  const [showPresentNotes, setShowPresentNotes] = useState(false);
  const [cmdFocused, setCmdFocused] = useState(false);
  const [nativeCharts, setNativeCharts] = useState(true);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [exportStatus, setExportStatus] = useState<string>("");
  const [homeScrolled, setHomeScrolled] = useState(false);
  const [newSlideKind, setNewSlideKind] = useState<DiagramKind>("swot-matrix");

  const navigateTo = useCallback((nextView: PortalView) => {
    setView(nextView);
    setHomeScrolled(false);
    setExportMenuOpen(false);
    setLibraryOpen(false);
    setPresenting(false);
    if (typeof window !== "undefined") {
      const targetHash = `#${nextView}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, "", targetHash);
      }
    }
  }, []);

  // Decode serverless compressed share URL (#share=gz....) on initial load or hash change
  useEffect(() => {
    const checkShareHash = async () => {
      if (typeof window === "undefined") return;
      if (!window.location.hash.startsWith("#share=")) return;
      const decoded = await decodeDeckFromShareHash(window.location.hash);
      if (decoded) {
        const { entry, list } = createNewDeckEntry(`${decoded.title} (공유됨)`, decoded);
        setSavedDecks(list);
        setActiveDeckIdState(entry.id);
        setDeckState(entry.deck);
        setActiveIdx(0);
        setView("studio");
        setExportStatus(`공유된 보고서(${entry.deck.slides.length}장)를 불러왔습니다`);
        window.history.replaceState(null, "", "#studio");
      }
    };
    void checkShareHash();
    const onHashChange = () => {
      if (window.location.hash.startsWith("#share=")) {
        void checkShareHash();
      } else {
        setView(parseHashView());
      }
    };
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  // Inline double-click title editing
  const [editingTitle, setEditingTitle] = useState(false);
  const [inlineTitleDraft, setInlineTitleDraft] = useState("");

  // Smart Patch floating command bar
  const [cmdText, setCmdText] = useState("");
  const [cmdFeedback, setCmdFeedback] = useState<string | null>(null);
  const cmdInputRef = useRef<HTMLInputElement | null>(null);
  const exportPopoverRef = useRef<HTMLDivElement | null>(null);

  // Storyline Generator + 5 Consulting Pack Presets
  const [selectedPackId, setSelectedPackId] = useState<string>(CONSULTING_PACK_PRESETS[0].id);
  const [storyBrief, setStoryBrief] = useState(SAMPLE_STORYLINE_BRIEF);
  const [storySlideCount, setStorySlideCount] = useState<3 | 5 | 8>(5);
  const [storyPreview, setStoryPreview] = useState<{
    deck: DeckIR;
    rationale: string[];
  } | null>(null);
  const [storyLog, setStoryLog] = useState<string[]>([]);

  // IR JSON editor (tucked under progressive disclosure)
  const activeSlide = deck.slides[activeIdx] ?? deck.slides[0];
  const [irText, setIrText] = useState(() => JSON.stringify(activeSlide, null, 2));
  const [irError, setIrError] = useState<string | null>(null);

  // CSV Data Binding editor
  const [csvText, setCsvText] = useState(SAMPLE_BAR_CSV);
  const [csvStatus, setCsvStatus] = useState<string | null>(null);
  const [showCsvPanel, setShowCsvPanel] = useState(false);

  // Brand Kit / POTX extractor
  const [brandFormat, setBrandFormat] = useState<"css" | "json" | "potx">("css");
  const [brandInput, setBrandInput] = useState(SAMPLE_CSS_BRAND);
  const [brandResult, setBrandResult] = useState<BrandExtractResult | null>(null);
  const [brandError, setBrandError] = useState<string | null>(null);

  // Auto-Fix feedback
  const [autoFixNotice, setAutoFixNotice] = useState<string | null>(null);

  // Pointer drag state for live 4px SVG node drag
  const dragRef = useRef<DragState | null>(null);
  const svgContainerRef = useRef<HTMLDivElement | null>(null);

  const commitDeck = useCallback(
    (updater: DeckIR | ((prev: DeckIR) => DeckIR), recordHistory = true) => {
      setDeckState((prev) => {
        const next = typeof updater === "function" ? updater(prev) : updater;
        if (next === prev) return prev;
        if (recordHistory) {
          setPast((p) => [...p.slice(-29), prev]);
          setFuture([]);
        }
        return next;
      });
    },
    [],
  );

  const undo = useCallback(() => {
    setPast((p) => {
      if (p.length === 0) return p;
      const previous = p[p.length - 1];
      setDeckState((cur) => {
        setFuture((f) => [cur, ...f.slice(0, 29)]);
        return previous;
      });
      return p.slice(0, -1);
    });
  }, []);

  const redo = useCallback(() => {
    setFuture((f) => {
      if (f.length === 0) return f;
      const next = f[0];
      setDeckState((cur) => {
        setPast((p) => [...p.slice(-29), cur]);
        return next;
      });
      return f.slice(1);
    });
  }, []);

  // Sync active deck to both legacy single-deck key and Multi-Deck Library
  useEffect(() => {
    saveDeckToStorage(deck);
    const curEntry = savedDecks.find((e) => e.id === activeDeckId);
    const nextList = upsertSavedDeck(activeDeckId, curEntry?.name || deck.title, deck);
    setSavedDecks(nextList);
  }, [deck, activeDeckId]);

  // #01 Auto-dismiss status toast after 3.5s
  useEffect(() => {
    if (!exportStatus) return;
    const timer = window.setTimeout(() => setExportStatus(""), 3500);
    return () => window.clearTimeout(timer);
  }, [exportStatus]);

  // Auto-dismiss command bar toast after 3.5s
  useEffect(() => {
    if (!cmdFeedback) return;
    const timer = window.setTimeout(() => setCmdFeedback(null), 3500);
    return () => window.clearTimeout(timer);
  }, [cmdFeedback]);

  // Close export popover on outside click
  useEffect(() => {
    if (!exportMenuOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        exportPopoverRef.current &&
        !exportPopoverRef.current.contains(e.target as Node)
      ) {
        setExportMenuOpen(false);
      }
    };
    window.addEventListener("mousedown", onPointerDown);
    return () => window.removeEventListener("mousedown", onPointerDown);
  }, [exportMenuOpen]);

  // Global keyboard shortcuts (active in Studio view)
  useEffect(() => {
    if (view !== "studio") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (presenting) {
        if (e.key === "Escape") {
          e.preventDefault();
          setPresenting(false);
        } else if (e.key === "ArrowRight" || e.key === " " || e.key === "PageDown") {
          e.preventDefault();
          setActiveIdx((idx) => Math.min(deck.slides.length - 1, idx + 1));
        } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
          e.preventDefault();
          setActiveIdx((idx) => Math.max(0, idx - 1));
        } else if (e.key.toLowerCase() === "n") {
          e.preventDefault();
          setShowPresentNotes((v) => !v);
        }
        return;
      }

      const tag = (e.target as HTMLElement | null)?.tagName;
      const isInput = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        cmdInputRef.current?.focus();
        cmdInputRef.current?.select();
      } else if ((e.metaKey || e.ctrlKey) && e.key === "\\") {
        e.preventDefault();
        setFocusMode((v) => !v);
      } else if (e.key === "Escape" && exportMenuOpen) {
        setExportMenuOpen(false);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !isInput) {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y" && !isInput) {
        e.preventDefault();
        redo();
      } else if (e.altKey && e.key === "ArrowRight") {
        e.preventDefault();
        setActiveIdx((idx) => Math.min(deck.slides.length - 1, idx + 1));
      } else if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault();
        setActiveIdx((idx) => Math.max(0, idx - 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [view, presenting, exportMenuOpen, undo, redo, deck.slides.length]);

  // #01 Reset transient slide state & stale toast on slide switch
  useEffect(() => {
    setIrText(JSON.stringify(activeSlide, null, 2));
    setIrError(null);
    setSelectedNodeId(null);
    setEditingTitle(false);
    setExportStatus("");
    if (activeSlide.kind === "bar-chart") setCsvText(SAMPLE_BAR_CSV);
    else if (activeSlide.kind === "roadmap-waterfall") setCsvText(SAMPLE_WATERFALL_CSV);
    else if (activeSlide.kind === "gantt") setCsvText(SAMPLE_GANTT_CSV);
    setCsvStatus(null);
  }, [activeSlide.id, activeSlide.kind]);

  // P0 #07 Auto-scroll active thumbnail into view inside Studio storyboard rail
  useEffect(() => {
    if (view !== "studio") return;
    const raf = window.requestAnimationFrame(() => {
      const container = document.querySelector('[data-testid="storyboard-list"]') as HTMLElement | null;
      const el = container?.querySelector(`[data-slide-idx="${activeIdx}"]`) as HTMLElement | null;
      if (container && el) {
        if (container.scrollHeight > container.clientHeight) {
          const targetTop = el.offsetTop - container.offsetTop - (container.clientHeight - el.offsetHeight) / 2;
          container.scrollTop = Math.max(0, targetTop);
        } else if (container.scrollWidth > container.clientWidth) {
          const targetLeft = el.offsetLeft - container.offsetLeft - (container.clientWidth - el.offsetWidth) / 2;
          container.scrollLeft = Math.max(0, targetLeft);
        }
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [view, activeIdx, slideSearch]);

  // Keep activeIdx in bounds if deck shrunk
  useEffect(() => {
    if (activeIdx >= deck.slides.length) {
      setActiveIdx(Math.max(0, deck.slides.length - 1));
    }
  }, [activeIdx, deck.slides.length]);

  const tokens = useMemo(
    () => resolveTheme(deck.theme, deck.customTokens),
    [deck.theme, deck.customTokens],
  );
  const rendered = useMemo(
    () => renderSlideSvg(activeSlide, tokens),
    [activeSlide, tokens],
  );
  const slideThumbs = useMemo(
    () => deck.slides.map((s) => renderSlideSvg(s, tokens).svg),
    [deck.slides, tokens],
  );
  const qa = useMemo(() => validateDeck(deck), [deck]);

  const activeKindLabel = KIND_LABELS[activeSlide.kind] ?? activeSlide.kind;
  const activeDeckName =
    savedDecks.find((e) => e.id === activeDeckId)?.name ?? deck.title ?? "내 보고서";

  const filteredSlides = useMemo(() => {
    const q = slideSearch.trim().toLowerCase();
    return deck.slides
      .map((s, idx) => ({ slide: s, idx }))
      .filter(({ slide }) => {
        if (!q) return true;
        const label = (KIND_LABELS[slide.kind] ?? slide.kind).toLowerCase();
        const title = (slide.chrome?.actionTitle ?? "").toLowerCase();
        return label.includes(q) || title.includes(q) || slide.kind.includes(q);
      });
  }, [deck.slides, slideSearch]);

  const selectedPack =
    CONSULTING_PACK_PRESETS.find((p) => p.id === selectedPackId) ??
    CONSULTING_PACK_PRESETS[0];

  const selectedNodeInfo = useMemo(() => {
    if (!selectedNodeId) return null;
    if (activeSlide.kind === "architecture") {
      const node = activeSlide.data.nodes.find((n) => n.id === selectedNodeId);
      if (!node) return null;
      return {
        slideKind: "architecture" as const,
        id: node.id,
        title: node.name,
        sublabel: node.sublabel ?? "",
        nodeKind: node.kind,
      };
    }
    if (activeSlide.kind === "flowchart") {
      const node = activeSlide.data.nodes.find((n) => n.id === selectedNodeId);
      if (!node) return null;
      return {
        slideKind: "flowchart" as const,
        id: node.id,
        title: node.label,
        sublabel: node.sublabel ?? "",
        shape: node.shape,
        focal: Boolean(node.focal),
      };
    }
    if (activeSlide.kind === "swimlane") {
      const step = activeSlide.data.steps.find((s) => s.id === selectedNodeId);
      if (!step) return null;
      return {
        slideKind: "swimlane" as const,
        id: step.id,
        title: step.title,
        sublabel: step.sublabel ?? "",
        focal: Boolean(step.focal),
      };
    }
    return null;
  }, [activeSlide, selectedNodeId]);

  // Multi-Deck Library actions
  function handleSelectSavedDeck(id: string): void {
    const target = savedDecks.find((e) => e.id === id);
    if (!target) return;
    setActiveDeckId(id);
    setActiveDeckIdState(id);
    setDeckState(target.deck);
    setPast([]);
    setFuture([]);
    setActiveIdx(0);
    setLibraryOpen(false);
    navigateTo("studio");
    setExportStatus(`'${target.name}' 보고서를 열었습니다`);
  }

  function handleCreateNewDeck(): void {
    const base = JSON.parse(JSON.stringify(EXECUTIVE_BOARD_DECK)) as DeckIR;
    const nextNum = savedDecks.length + 1;
    const { entry, list } = createNewDeckEntry(`새 임원 보고서 ${nextNum}`, base);
    setSavedDecks(list);
    setActiveDeckIdState(entry.id);
    setDeckState(entry.deck);
    setPast([]);
    setFuture([]);
    setActiveIdx(0);
    setLibraryOpen(false);
    setExportStatus(`새 보고서 '${entry.name}' 생성 완료`);
  }

  function handleDuplicateSavedDeck(id: string): void {
    const { entry, list } = duplicateSavedDeck(id);
    setSavedDecks(list);
    if (entry) {
      setActiveDeckIdState(entry.id);
      setDeckState(entry.deck);
      setActiveIdx(0);
      setExportStatus(`'${entry.name}' 복제 완료`);
    }
  }

  function handleDeleteSavedDeck(id: string): void {
    if (savedDecks.length <= 1) return;
    const nextList = deleteSavedDeck(id);
    setSavedDecks(nextList);
    if (id === activeDeckId && nextList[0]) {
      setActiveDeckId(nextList[0].id);
      setActiveDeckIdState(nextList[0].id);
      setDeckState(nextList[0].deck);
      setActiveIdx(0);
    }
    setExportStatus("보고서를 보관함에서 삭제했습니다");
  }

  function handleCommitRename(id: string): void {
    if (renameDraft.trim()) {
      const nextList = renameSavedDeck(id, renameDraft.trim());
      setSavedDecks(nextList);
      if (id === activeDeckId) {
        setDeckState((prev) => ({ ...prev, title: renameDraft.trim() }));
      }
    }
    setRenamingDeckId(null);
  }

  // Serverless Compressed URL Share (#share=gz....)
  async function handleCopyShareLink(): Promise<void> {
    try {
      const hash = await encodeDeckToShareHash(deck);
      const base =
        typeof window !== "undefined"
          ? `${window.location.origin}${window.location.pathname}`
          : "";
      const fullUrl = `${base}${hash}`;
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(fullUrl);
      }
      setExportStatus(`공유 링크 복사 완료 (${Math.round(hash.length / 1024)}KB 압축 URL)`);
    } catch (err) {
      setExportStatus(`공유 링크 오류: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  function updateSelectedNode(patch: {
    title?: string;
    sublabel?: string;
    nodeKind?: "focal" | "backend" | "store" | "external" | "input" | "optional" | "security";
    shape?: "start" | "process" | "decision" | "end";
    focal?: boolean;
  }): void {
    if (!selectedNodeId) return;
    if (activeSlide.kind === "architecture") {
      const nextNodes = activeSlide.data.nodes.map((n) =>
        n.id === selectedNodeId
          ? {
              ...n,
              ...(patch.title !== undefined ? { name: patch.title || n.name } : {}),
              ...(patch.sublabel !== undefined ? { sublabel: patch.sublabel || undefined } : {}),
              ...(patch.nodeKind !== undefined ? { kind: patch.nodeKind } : {}),
            }
          : n,
      );
      const nextSlide: SlideSpec = {
        ...activeSlide,
        data: { ...activeSlide.data, nodes: nextNodes },
      };
      commitDeck((prev) =>
        applyPatches(prev, [{ op: "replace-slide", slideId: activeSlide.id, slide: nextSlide }]),
      );
    } else if (activeSlide.kind === "flowchart") {
      const nextNodes = activeSlide.data.nodes.map((n) =>
        n.id === selectedNodeId
          ? {
              ...n,
              ...(patch.title !== undefined ? { label: patch.title || n.label } : {}),
              ...(patch.sublabel !== undefined ? { sublabel: patch.sublabel || undefined } : {}),
              ...(patch.shape !== undefined ? { shape: patch.shape } : {}),
              ...(patch.focal !== undefined ? { focal: patch.focal } : {}),
            }
          : n,
      );
      const nextSlide: SlideSpec = {
        ...activeSlide,
        data: { ...activeSlide.data, nodes: nextNodes },
      };
      commitDeck((prev) =>
        applyPatches(prev, [{ op: "replace-slide", slideId: activeSlide.id, slide: nextSlide }]),
      );
    } else if (activeSlide.kind === "swimlane") {
      const nextSteps = activeSlide.data.steps.map((s) =>
        s.id === selectedNodeId
          ? {
              ...s,
              ...(patch.title !== undefined ? { title: patch.title || s.title } : {}),
              ...(patch.sublabel !== undefined ? { sublabel: patch.sublabel || undefined } : {}),
              ...(patch.focal !== undefined ? { focal: patch.focal } : {}),
            }
          : s,
      );
      const nextSlide: SlideSpec = {
        ...activeSlide,
        data: { ...activeSlide.data, steps: nextSteps },
      };
      commitDeck((prev) =>
        applyPatches(prev, [{ op: "replace-slide", slideId: activeSlide.id, slide: nextSlide }]),
      );
    }
  }

  function updateBrandColor(
    key: "navy" | "accent" | "positive" | "alert",
    hex: string,
  ): void {
    commitDeck((prev) =>
      applyPatches(prev, [{ op: "set-custom-tokens", tokens: { [key]: hex } }]),
    );
  }

  function resetCustomBrandColors(): void {
    commitDeck((prev) => {
      const { customTokens: _removed, ...rest } = prev;
      return rest as DeckIR;
    });
    setExportStatus("브랜드 팔레트를 기본값으로 복원했습니다");
  }

  function updateChromeField(patch: Partial<NonNullable<SlideSpec["chrome"]>>): void {
    commitDeck((prev) =>
      applyPatches(prev, [
        { op: "update-chrome", slideId: activeSlide.id, chrome: patch },
      ]),
    );
  }

  function updateTakeaway(idx: number, field: "lead" | "text", value: string): void {
    const current = [...(activeSlide.chrome?.takeaways ?? [])];
    if (!current[idx]) return;
    current[idx] = { ...current[idx], [field]: value };
    updateChromeField({ takeaways: current });
  }

  function addTakeaway(): void {
    const current = [...(activeSlide.chrome?.takeaways ?? [])];
    if (current.length >= 3) return;
    current.push({ lead: "핵심 시사점:", text: "실행 방안 및 기대 효과를 입력하세요." });
    updateChromeField({ takeaways: current });
  }

  function removeTakeaway(idx: number): void {
    const current = (activeSlide.chrome?.takeaways ?? []).filter((_, i) => i !== idx);
    updateChromeField({ takeaways: current });
  }

  function updateMasterField(patch: Partial<SlideMaster>): void {
    commitDeck((prev) =>
      applyPatches(prev, [{ op: "set-master", master: patch }]),
    );
  }

  function nudgeNode(nodeId: string, dxDelta: number, dyDelta: number): void {
    const cur = activeSlide.layoutOverrides?.[nodeId] ?? { dx: 0, dy: 0 };
    commitDeck((prev) =>
      applyPatches(prev, [
        {
          op: "set-layout-override",
          slideId: activeSlide.id,
          elementId: nodeId,
          override: {
            dx: snap4((cur.dx ?? 0) + dxDelta),
            dy: snap4((cur.dy ?? 0) + dyDelta),
          },
        },
      ]),
    );
  }

  function handleSvgPointerDown(e: React.PointerEvent<HTMLDivElement>): void {
    const target = e.target as Element | null;
    const nodeGroup = target?.closest("[data-node-id]");
    if (!nodeGroup) return;
    const nodeId = nodeGroup.getAttribute("data-node-id");
    if (!nodeId) return;
    setSelectedNodeId(nodeId);
    setInspectorTab("props");

    const svgEl = svgContainerRef.current?.querySelector("svg");
    if (!svgEl) return;
    const rect = svgEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const cur = activeSlide.layoutOverrides?.[nodeId] ?? { dx: 0, dy: 0 };
    dragRef.current = {
      nodeId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origDx: cur.dx ?? 0,
      origDy: cur.dy ?? 0,
      scaleX: 1200 / rect.width,
      scaleY: 440 / rect.height,
    };
    setPast((p) => [...p.slice(-29), deck]);
    setFuture([]);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  }

  function handleSvgPointerMove(e: React.PointerEvent<HTMLDivElement>): void {
    const drag = dragRef.current;
    if (!drag) return;
    const nextDx = snap4(drag.origDx + (e.clientX - drag.startClientX) * drag.scaleX);
    const nextDy = snap4(drag.origDy + (e.clientY - drag.startClientY) * drag.scaleY);
    commitDeck(
      (prev) =>
        applyPatches(prev, [
          {
            op: "set-layout-override",
            slideId: activeSlide.id,
            elementId: drag.nodeId,
            override: { dx: nextDx, dy: nextDy },
          },
        ]),
      false,
    );
  }

  function handleSvgPointerUp(e: React.PointerEvent<HTMLDivElement>): void {
    if (dragRef.current) {
      dragRef.current = null;
      e.currentTarget.releasePointerCapture?.(e.pointerId);
    }
  }

  function runSmartPatch(overrideCmd?: string): void {
    const instruction = (overrideCmd ?? cmdText).trim();
    if (!instruction) return;
    try {
      const plan = planSmartPatch(deck, activeSlide.id, instruction);
      const updated = applyPatches(deck, plan.ops);
      commitDeck(updated);
      if (updated.slides.length > deck.slides.length) {
        setActiveIdx(updated.slides.length - 1);
      }
      setCmdFeedback(`적용 완료: ${plan.summary}`);
      setCmdText("");
      setCmdFocused(false);
    } catch (err) {
      setCmdFeedback(`오류: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  function applyConsultingPack(presetId: string): void {
    const packDeck = buildConsultingPackDeck(presetId, {
      theme: deck.theme,
      companyName: deck.master?.companyName,
    });
    commitDeck(packDeck);
    setActiveIdx(0);
    setStoryPreview(null);
    setStoryLog([`컨설팅 팩 '${packDeck.title}' (${packDeck.slides.length}장) 생성 완료`]);
    setExportStatus(`${packDeck.slides.length}장 컨설팅 팩 적용 완료`);
  }

  function previewStorylineBrief(): void {
    try {
      const res = generateDeckFromBrief(storyBrief, {
        theme: deck.theme,
        companyName: deck.master?.companyName,
        confidentiality: deck.master?.confidentiality,
        maxSlides: storySlideCount,
      });
      setStoryPreview({ deck: res.deck, rationale: res.rationale });
      setStoryLog(res.rationale);
    } catch (err) {
      setStoryLog([`오류: ${err instanceof Error ? err.message : String(err)}`]);
    }
  }

  function applyStorylinePreview(): void {
    if (storyPreview) {
      commitDeck(storyPreview.deck);
      setActiveIdx(0);
      setExportStatus(`AI 스토리라인 ${storyPreview.deck.slides.length}장 생성 완료`);
      setStoryPreview(null);
      return;
    }
    const res = generateDeckFromBrief(storyBrief, {
      theme: deck.theme,
      companyName: deck.master?.companyName,
      confidentiality: deck.master?.confidentiality,
      maxSlides: storySlideCount,
    });
    commitDeck(res.deck);
    setActiveIdx(0);
    setStoryLog(res.rationale);
    setExportStatus(`AI 스토리라인 ${res.deck.slides.length}장 생성 완료`);
  }

  function runQaAutoFix(): void {
    const res = autoFixDeck(deck);
    if (res.appliedFixes.length === 0) {
      setAutoFixNotice("자동 수정할 항목이 없습니다 (이미 최적 상태)");
      return;
    }
    commitDeck(res.deck);
    setAutoFixNotice(
      `자동 교정 완료 (${res.beforeQa.score} → ${res.afterQa.score}점): ${res.appliedFixes.join(" · ")}`,
    );
  }

  function applyCsvBinding(): void {
    try {
      let nextSlide: SlideSpec = activeSlide;
      if (activeSlide.kind === "bar-chart") {
        nextSlide = { ...activeSlide, data: bindCsvToBarChart(csvText, activeSlide.data) };
      } else if (activeSlide.kind === "roadmap-waterfall") {
        nextSlide = { ...activeSlide, data: bindCsvToWaterfall(csvText, activeSlide.data) };
      } else if (activeSlide.kind === "gantt") {
        nextSlide = { ...activeSlide, data: bindCsvToGantt(csvText, activeSlide.data) };
      } else {
        throw new Error("CSV 바인딩은 막대차트, 워터폴, 간트 슬라이드에서 지원됩니다.");
      }
      commitDeck((prev) =>
        applyPatches(prev, [
          { op: "replace-slide", slideId: activeSlide.id, slide: nextSlide },
        ]),
      );
      setCsvStatus("CSV 데이터 적용 완료 (자동 검산 포함)");
    } catch (err) {
      setCsvStatus(`오류: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  function applyIrJson(): void {
    try {
      const parsed = SlideSpecSchema.parse(JSON.parse(irText));
      commitDeck((prev) =>
        applyPatches(prev, [
          { op: "replace-slide", slideId: activeSlide.id, slide: parsed },
        ]),
      );
      setIrError(null);
      setExportStatus("IR 코드 패치 적용 완료");
    } catch (err) {
      setIrError(err instanceof Error ? err.message : String(err));
    }
  }

  function runBrandExtract(): void {
    try {
      if (brandFormat === "potx") {
        const potx = parseOoxmlThemeXml(brandInput);
        setBrandResult({
          tokens: potx.tokens,
          mappings: Object.entries(potx.tokens)
            .filter(([, v]) => typeof v === "string")
            .map(([role, val]) => ({
              sourceKey: `potx:${potx.themeName}.${role}`,
              role: role as BrandExtractResult["mappings"][number]["role"],
              rawValue: String(val),
              finalValue: String(val),
              adjusted: false,
            })),
          findings: [],
        });
        setBrandError(null);
        return;
      }
      const res =
        brandFormat === "css"
          ? extractBrandKitFromCss(brandInput)
          : extractBrandKitFromTokensJson(brandInput);
      setBrandResult(res);
      setBrandError(null);
    } catch (err) {
      setBrandError(err instanceof Error ? err.message : String(err));
      setBrandResult(null);
    }
  }

  async function processPotxFile(file: File): Promise<void> {
    try {
      const buf = new Uint8Array(await file.arrayBuffer());
      const potx = await extractThemeFromPotxBytes(buf);
      commitDeck((prev) =>
        applyPatches(prev, [
          { op: "set-custom-tokens", tokens: potx.tokens },
          { op: "set-master", master: potx.master },
        ]),
      );
      setBrandResult({
        tokens: potx.tokens,
        mappings: Object.entries(potx.tokens)
          .filter(([, v]) => typeof v === "string")
          .map(([role, val]) => ({
            sourceKey: `${file.name}:${role}`,
            role: role as BrandExtractResult["mappings"][number]["role"],
            rawValue: String(val),
            finalValue: String(val),
            adjusted: false,
          })),
        findings: [],
      });
      setBrandError(null);
      setExportStatus(`POTX 테마 적용 완료 (${file.name} · ${potx.themeName})`);
    } catch (err) {
      setBrandError(`POTX 분석 오류: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  async function handlePotxFileUpload(e: React.ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = e.target.files?.[0];
    if (!file) return;
    await processPotxFile(file);
    e.target.value = "";
  }

  async function handleIrDeckUpload(e: React.ChangeEvent<HTMLInputElement>): Promise<void> {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const parsed = DeckIRSchema.parse(JSON.parse(await file.text()));
      commitDeck(parsed);
      setActiveIdx(0);
      setExportStatus(`IR 덱 로드 완료 (${file.name} · ${parsed.slides.length}장)`);
    } catch (err) {
      setExportStatus(`IR 파일 오류: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      e.target.value = "";
    }
  }

  function applyBrandTokens(): void {
    if (!brandResult) return;
    commitDeck((prev) =>
      applyPatches(prev, [
        { op: "set-custom-tokens", tokens: brandResult.tokens },
      ]),
    );
    setExportStatus("추출된 브랜드 토큰을 전체 덱에 적용했습니다");
  }

  function toggleBrandLock(): void {
    const nextEnabled = !deck.brandLock?.enabled;
    commitDeck((prev) =>
      applyPatches(prev, [
        {
          op: "set-brand-lock",
          brandLock: {
            enabled: nextEnabled,
            lockTheme: prev.theme,
            orgName: prev.master?.companyName ?? "ACME KOREA DX",
          },
        },
      ]),
    );
  }

  function addSlideByKind(): void {
    const template = createTemplateSlide(
      newSlideKind,
      `slide-${newSlideKind}-${Date.now().toString(36)}`,
    );
    if (template.chrome) {
      template.chrome.pageNumber = String(deck.slides.length + 1).padStart(2, "0");
    }
    commitDeck((prev) => applyPatches(prev, [{ op: "add-slide", slide: template }]));
    setActiveIdx(deck.slides.length);
  }

  function duplicateSlide(idx: number): void {
    const orig = deck.slides[idx];
    if (!orig) return;
    const copy = JSON.parse(JSON.stringify(orig)) as SlideSpec;
    copy.id = `${orig.id}-copy-${Date.now().toString(36)}`;
    commitDeck((prev) => applyPatches(prev, [{ op: "add-slide", slide: copy, index: idx + 1 }]));
    setActiveIdx(idx + 1);
  }

  function reorderSlideByDrag(fromIdx: number, toIdx: number): void {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return;
    if (fromIdx >= deck.slides.length || toIdx >= deck.slides.length) return;
    const order = deck.slides.map((s) => s.id);
    const [moved] = order.splice(fromIdx, 1);
    order.splice(toIdx, 0, moved);
    commitDeck((prev) => applyPatches(prev, [{ op: "reorder-slides", order }]));
    setActiveIdx(toIdx);
  }

  function removeSlide(idx: number): void {
    if (deck.slides.length <= 1) return;
    const targetId = deck.slides[idx].id;
    commitDeck((prev) => applyPatches(prev, [{ op: "remove-slide", slideId: targetId }]));
    setActiveIdx(Math.max(0, idx - 1));
  }

  function resetToMaster45(): void {
    clearDeckStorage();
    commitDeck(JSON.parse(JSON.stringify(MASTER_45_SAMPLE_DECK)) as DeckIR);
    setActiveIdx(0);
    setExportStatus("45종 마스터 덱으로 초기화 완료");
  }

  // Lazy-load pptxgenjs chunk ONLY when user clicks PPTX download
  async function handleExportPptx(): Promise<void> {
    setExportStatus("PPTX 생성 중...");
    try {
      const { exportDeckToPptxBytes } = await import("@diagram-design/exporter/pptx");
      const bytes = await exportDeckToPptxBytes(deck, { nativeCharts });
      downloadBlob(
        bytes as unknown as BlobPart,
        "application/vnd.openxmlformats-officedocument.presentationml.presentation",
        "diagram-design-deck.pptx",
      );
      setExportStatus(
        `PPTX 저장 완료 (${Math.round(bytes.byteLength / 1024)}KB · ${deck.slides.length}장)`,
      );
    } catch (err) {
      setExportStatus(`PPTX 오류: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  function handleExportSvg(): void {
    const svg = exportSlideSvg(activeSlide, tokens, { figmaGrouped: true });
    downloadBlob(svg, "image/svg+xml;charset=utf-8", `${activeSlide.id}.svg`);
    setExportStatus("SVG 저장 완료");
  }

  async function handleExportPng2x(): Promise<void> {
    try {
      const svg = exportSlideSvg(activeSlide, tokens, { figmaGrouped: true });
      await exportSvgToPng2x(svg, tokens.paper, `${activeSlide.id}@2x.png`);
      setExportStatus(`2× PNG 저장 완료 (${activeSlide.id}@2x.png)`);
    } catch (err) {
      setExportStatus(`PNG 오류: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  function handleExportHtml(): void {
    const html = exportDeckHtml(deck);
    downloadBlob(html, "text/html;charset=utf-8", "diagram-design-deck.html");
    setExportStatus("HTML 덱 저장 완료");
  }

  function handleExportPdf(): void {
    const html = exportDeckHtml(deck);
    const opened = exportPrintPdf(html);
    setExportStatus(opened ? "PDF 인쇄 창 열림" : "인쇄용 HTML 다운로드 완료");
  }

  function handleExportFigma(): void {
    const payload = JSON.stringify(exportDeckToFigmaHandoff(deck), null, 2);
    downloadBlob(payload, "application/json;charset=utf-8", "diagram-design-deck.figma.json");
    setExportStatus(`Figma JSON 저장 완료 (${deck.slides.length}프레임)`);
  }

  function handleExportIrJson(): void {
    downloadBlob(JSON.stringify(deck, null, 2), "application/json;charset=utf-8", "diagram-design-deck.ir.json");
    setExportStatus("IR JSON 저장 완료");
  }

  function handleOpenStudio(openStorylineTab = false): void {
    if (openStorylineTab) {
      setInspectorTab("story");
    }
    navigateTo("studio");
  }

  function handleLoadPresetDeck(presetDeck: DeckIR, startIdx = 0): void {
    const cloned = JSON.parse(JSON.stringify(presetDeck)) as DeckIR;
    commitDeck({
      ...cloned,
      theme: deck.theme,
      ...(deck.customTokens ? { customTokens: deck.customTokens } : {}),
    });
    setActiveIdx(Math.max(0, Math.min(startIdx, cloned.slides.length - 1)));
    setInspectorTab("props");
    navigateTo("studio");
    setExportStatus(`${cloned.slides.length}장 프리셋을 불러왔습니다`);
  }

  function handleEditKindInStudio(kind: DiagramKind): void {
    const existingIdx = deck.slides.findIndex((s) => s.kind === kind);
    if (existingIdx >= 0) {
      setActiveIdx(existingIdx);
      setInspectorTab("props");
      navigateTo("studio");
      return;
    }
    handleAppendKindToDeck(kind);
  }

  function handleAppendKindToDeck(kind: DiagramKind): void {
    const base = createTemplateSlide(kind);
    const slide: SlideSpec = {
      ...base,
      id: `${kind}-${Date.now().toString(36).slice(-4)}`,
    };
    const nextIdx = deck.slides.length;
    commitDeck((prev) => applyPatches(prev, [{ op: "add-slide", slide }]));
    setActiveIdx(nextIdx);
    setInspectorTab("props");
    navigateTo("studio");
    setExportStatus(`'${KIND_LABELS[kind] ?? kind}' 슬라이드 추가 완료`);
  }

  function handleRunHomeCommand(rawCmd: string): void {
    const instruction = rawCmd.trim();
    if (!instruction) return;
    try {
      const plan = planSmartPatch(deck, activeSlide.id, instruction);
      const updated = applyPatches(deck, plan.ops);
      commitDeck(updated);
      if (updated.slides.length > deck.slides.length) {
        setActiveIdx(updated.slides.length - 1);
      }
      navigateTo("studio");
      setCmdFeedback(`적용 완료: ${plan.summary}`);
      setExportStatus(`⌘K 실행: ${plan.summary}`);
    } catch (err) {
      navigateTo("studio");
      setCmdFeedback(`오류: ${err instanceof Error ? err.message : String(err)}`);
    }
  }

  function handleFocusCmdInStudio(): void {
    navigateTo("studio");
    window.setTimeout(() => {
      cmdInputRef.current?.focus();
    }, 60);
  }

  function handleExportLivingArchSvg(): void {
    const svg = exportSlideSvg(LIVING_ARCH_RESULT.slide, tokens, { figmaGrouped: true });
    downloadBlob(svg, "image/svg+xml;charset=utf-8", "living-architecture.svg");
    setExportStatus("아키텍처 SVG 저장 완료");
  }

  function handleExportLivingArchFigma(): void {
    const payload = JSON.stringify(
      exportDeckToFigmaHandoff({
        ...LIVING_ARCH_RESULT.deck,
        theme: deck.theme,
        ...(deck.customTokens ? { customTokens: deck.customTokens } : {}),
      }),
      null,
      2,
    );
    downloadBlob(payload, "application/json;charset=utf-8", "living-architecture.figma.json");
    setExportStatus("아키텍처 Figma JSON 저장 완료");
  }

  function handleCopyDomainIcon(id: string, paths: string): void {
    const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="24" height="24" color="${tokens.navy}">${paths}</svg>`;
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(svgMarkup);
    }
    setExportStatus(`아이콘 '${id}' SVG 복사 완료`);
  }

  const titleText = activeSlide.chrome?.actionTitle ?? activeSlide.id;
  const hl = activeSlide.chrome?.highlightPhrase;
  const titleParts =
    hl && titleText.includes(hl)
      ? [
          titleText.slice(0, titleText.indexOf(hl)),
          hl,
          titleText.slice(titleText.indexOf(hl) + hl.length),
        ]
      : [titleText];

  const isCsvSupported =
    activeSlide.kind === "bar-chart" ||
    activeSlide.kind === "roadmap-waterfall" ||
    activeSlide.kind === "gantt";

  const isNudgeSupported =
    activeSlide.kind === "architecture" ||
    activeSlide.kind === "flowchart" ||
    activeSlide.kind === "swimlane";

  const footerRight = [
    deck.master?.companyName ?? "",
    deck.master?.footerRightPrefix ?? "",
    activeSlide.chrome?.pageNumber ?? String(activeIdx + 1).padStart(2, "0"),
  ]
    .filter(Boolean)
    .join(" · ");

  const isConfidential =
    Boolean(deck.master?.confidentiality) && deck.master?.confidentiality !== "NONE";

  return (
    <div className="studio-shell">
      <header className="topbar">
        <div className="topbar-left">
          <button
            type="button"
            className="brand"
            data-testid="brand-home-btn"
            onClick={() => navigateTo("home")}
          >
            <svg className="brand-mark" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <rect width="24" height="24" rx="6" fill={tokens.navy} />
              <rect x="5" y="6" width="5.5" height="12" rx="1.5" fill={tokens.accent} />
              <rect x="12.5" y="6" width="6.5" height="5" rx="1.5" fill="#ffffff" />
              <rect x="12.5" y="13" width="6.5" height="5" rx="1.5" fill="#4ade80" />
            </svg>
            <span className="brand-name">Diagram Design</span>
          </button>

          <nav className="portal-nav" aria-label="주요 메뉴">
            <button
              type="button"
              className={`portal-nav-btn ${view === "home" ? "active" : ""}`}
              data-testid="nav-home"
              onClick={() => navigateTo("home")}
            >
              홈
            </button>
            <button
              type="button"
              className={`portal-nav-btn ${view === "gallery" ? "active" : ""}`}
              data-testid="nav-gallery"
              onClick={() => navigateTo("gallery")}
            >
              갤러리
            </button>
            <button
              type="button"
              className={`portal-nav-btn ${view === "studio" ? "active" : ""}`}
              data-testid="nav-studio"
              onClick={() => navigateTo("studio")}
            >
              스튜디오
            </button>
            <button
              type="button"
              className={`portal-nav-btn ${view === "living-arch" ? "active" : ""}`}
              data-testid="nav-living-arch"
              onClick={() => navigateTo("living-arch")}
            >
              아키텍처
            </button>
          </nav>

          {deck.brandLock?.enabled && (
            <span
              className="lock-status-pill"
              data-testid="brand-lock-badge"
              title="브랜드 잠금 활성화됨 (브랜드 탭에서 해제)"
            >
              🔒 잠금
            </span>
          )}
        </div>

        <div className="toolbar">
          {view === "studio" && (
            <>
              <div className="tool-segment" role="group" aria-label="실행 취소">
                <button
                  type="button"
                  className="icon-tool-btn"
                  data-testid="btn-undo"
                  disabled={past.length === 0}
                  title="되돌리기 (⌘Z)"
                  onClick={undo}
                >
                  ↩
                </button>
                <button
                  type="button"
                  className="icon-tool-btn"
                  data-testid="btn-redo"
                  disabled={future.length === 0}
                  title="다시 실행 (⇧⌘Z)"
                  onClick={redo}
                >
                  ↪
                </button>
              </div>

              <div className="tool-segment zoom-control" role="group" aria-label="화면 배율">
                <button
                  type="button"
                  className="icon-tool-btn"
                  data-testid="btn-zoom-out"
                  title="축소"
                  onClick={() => {
                    setZoomMode("custom");
                    setZoomPct((z) => Math.max(50, z - 15));
                  }}
                >
                  −
                </button>
                <button
                  type="button"
                  className="zoom-readout-btn"
                  data-testid="btn-zoom-fit"
                  title="화면 맞춤 전환"
                  onClick={() => {
                    if (zoomMode === "fit") {
                      setZoomMode("custom");
                      setZoomPct(100);
                    } else {
                      setZoomMode("fit");
                    }
                  }}
                >
                  {zoomMode === "fit" ? "맞춤" : `${zoomPct}%`}
                </button>
                <button
                  type="button"
                  className="icon-tool-btn"
                  data-testid="btn-zoom-in"
                  title="확대"
                  onClick={() => {
                    setZoomMode("custom");
                    setZoomPct((z) => Math.min(150, z + 15));
                  }}
                >
                  +
                </button>
              </div>
            </>
          )}

          <div className="theme-chip-wrap" title="기업 CI 테마 선택">
            <span
              className="theme-chip-dot"
              style={{ background: tokens.accent }}
              aria-hidden="true"
            />
            <select
              className="select-top select-top-chip"
              data-testid="select-global-theme"
              aria-label="기업 CI 테마 선택"
              value={deck.theme}
              onChange={(e) => {
                const nextTheme = e.target.value as ThemeId;
                commitDeck((prev) =>
                  applyPatches(prev, [{ op: "set-theme", theme: nextTheme }]),
                );
              }}
            >
              {THEME_LIST.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          {view === "studio" ? (
            <>
              <button
                type="button"
                className={`ghost-tool-btn icon-compact-btn ${focusMode ? "active-focus" : ""}`}
                data-testid="btn-focus-mode"
                title="좌·우 패널 접기 / 집중 모드 (⌘\)"
                onClick={() => setFocusMode((v) => !v)}
              >
                {focusMode ? "⊞" : "◫"}
              </button>

              <button
                type="button"
                className="ghost-tool-btn"
                data-testid="btn-share-link"
                title="서버 없이 압축된 URL 공유 링크 복사"
                onClick={() => void handleCopyShareLink()}
              >
                공유
              </button>

              <button
                type="button"
                className="ghost-tool-btn present-btn"
                data-testid="btn-present"
                title="전체화면 프레젠테이션 재생"
                onClick={() => {
                  setExportMenuOpen(false);
                  setPresenting(true);
                }}
              >
                ▶ 발표
              </button>

              <div className="export-popover-wrap" ref={exportPopoverRef}>
                <button
                  type="button"
                  className="btn-export-trigger"
                  data-testid="btn-export-menu"
                  aria-expanded={exportMenuOpen}
                  aria-haspopup="menu"
                  onClick={() => setExportMenuOpen((v) => !v)}
                >
                  내보내기 ▾
                </button>

                {exportMenuOpen && (
                  <div className="export-popover" role="menu" data-testid="export-popover">
                    <div className="popover-section-label">문서 · 디자인 출력</div>

                    <button
                      type="button"
                      className="popover-item primary"
                      data-testid="btn-export-pptx"
                      onClick={() => {
                        setExportMenuOpen(false);
                        void handleExportPptx();
                      }}
                    >
                      <div>
                        <strong>PowerPoint (.pptx)</strong>
                        <span>편집 가능 도형 · 발표자 노트</span>
                      </div>
                      <span className="popover-badge">전체 {deck.slides.length}장</span>
                    </button>

                    <label className="popover-toggle-row" title="PowerPoint 내부 Excel 데이터 편집이 가능한 네이티브 차트">
                      <span>Excel 연동 차트</span>
                      <input
                        type="checkbox"
                        data-testid="chk-native-charts"
                        checked={nativeCharts}
                        onChange={(e) => setNativeCharts(e.target.checked)}
                      />
                    </label>

                    <div className="popover-divider" />

                    <button
                      type="button"
                      className="popover-item"
                      data-testid="btn-export-png"
                      onClick={() => {
                        setExportMenuOpen(false);
                        void handleExportPng2x();
                      }}
                    >
                      <div>
                        <strong>고해상도 PNG (2×)</strong>
                        <span>보고서·웹 삽입용 이미지</span>
                      </div>
                      <span className="popover-scope">현재 1장</span>
                    </button>

                    <button
                      type="button"
                      className="popover-item"
                      data-testid="btn-export-svg"
                      onClick={() => {
                        setExportMenuOpen(false);
                        handleExportSvg();
                      }}
                    >
                      <div>
                        <strong>벡터 SVG</strong>
                        <span>Figma·Illustrator 편집용</span>
                      </div>
                      <span className="popover-scope">현재 1장</span>
                    </button>

                    <button
                      type="button"
                      className="popover-item"
                      data-testid="btn-export-html"
                      onClick={() => {
                        setExportMenuOpen(false);
                        handleExportHtml();
                      }}
                    >
                      <div>
                        <strong>웹 공유 (HTML)</strong>
                        <span>설치 없이 브라우저 발표</span>
                      </div>
                      <span className="popover-scope">전체 {deck.slides.length}장</span>
                    </button>

                    <button
                      type="button"
                      className="popover-item"
                      data-testid="btn-export-pdf"
                      onClick={() => {
                        setExportMenuOpen(false);
                        handleExportPdf();
                      }}
                    >
                      <div>
                        <strong>인쇄용 PDF</strong>
                        <span>16:9 슬라이드 인쇄 레이아웃</span>
                      </div>
                      <span className="popover-scope">전체 {deck.slides.length}장</span>
                    </button>

                    <button
                      type="button"
                      className="popover-item"
                      data-testid="btn-export-figma"
                      onClick={() => {
                        setExportMenuOpen(false);
                        handleExportFigma();
                      }}
                    >
                      <div>
                        <strong>Figma 내보내기</strong>
                        <span>디자인 토큰 + 16:9 프레임</span>
                      </div>
                      <span className="popover-scope">전체 {deck.slides.length}장</span>
                    </button>

                    <div className="popover-divider" />
                    <div className="popover-section-label">데이터 백업 · 초기화</div>

                    <div className="popover-dev-row">
                      <button
                        type="button"
                        className="popover-mini-btn"
                        onClick={() => {
                          setExportMenuOpen(false);
                          handleExportIrJson();
                        }}
                      >
                        JSON 저장
                      </button>
                      <label className="popover-mini-btn" style={{ cursor: "pointer" }}>
                        JSON 열기
                        <input
                          type="file"
                          accept=".json"
                          style={{ display: "none" }}
                          onChange={(e) => {
                            setExportMenuOpen(false);
                            void handleIrDeckUpload(e);
                          }}
                        />
                      </label>
                      <button
                        type="button"
                        className="popover-mini-btn"
                        onClick={() => {
                          setExportMenuOpen(false);
                          resetToMaster45();
                        }}
                      >
                        초기화
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </>
          ) : view === "home" ? (
            <button
              type="button"
              className={`topbar-scroll-cta ${homeScrolled ? "visible" : ""}`}
              data-testid="topbar-open-studio"
              tabIndex={homeScrolled ? 0 : -1}
              aria-hidden={!homeScrolled}
              onClick={() => handleOpenStudio(false)}
            >
              스튜디오 시작
            </button>
          ) : (
            <button
              type="button"
              className="ghost-tool-btn"
              data-testid="topbar-open-studio"
              onClick={() => handleOpenStudio(false)}
            >
              스튜디오 ({deck.slides.length})
            </button>
          )}
        </div>
      </header>

      {view === "home" && (
        <div
          className="portal-scroll home-scroll-canvas"
          onScroll={(e) => setHomeScrolled(e.currentTarget.scrollTop > 220)}
        >
          <HomeView
            tokens={tokens}
            activeDeckSlideCount={deck.slides.length}
            activeQaScore={qa.score}
            savedDecks={savedDecks}
            onOpenStudio={handleOpenStudio}
            onOpenGallery={() => navigateTo("gallery")}
            onOpenLivingArch={() => navigateTo("living-arch")}
            onLoadPresetDeck={handleLoadPresetDeck}
            onSelectSavedDeck={handleSelectSavedDeck}
            onEditKindInStudio={handleEditKindInStudio}
            onRunHomeCommand={handleRunHomeCommand}
            onFocusCmdInStudio={handleFocusCmdInStudio}
          />
        </div>
      )}

      {view === "gallery" && (
        <div className="portal-scroll">
          <GalleryView
            tokens={tokens}
            onEditKindInStudio={handleEditKindInStudio}
            onAppendKindToDeck={handleAppendKindToDeck}
          />
        </div>
      )}

      {view === "living-arch" && (
        <div className="portal-scroll">
          <LivingArchView
            tokens={tokens}
            onLoadLivingArchInStudio={(archDeck) => handleLoadPresetDeck(archDeck, 0)}
            onExportLivingArchSvg={handleExportLivingArchSvg}
            onExportLivingArchFigma={handleExportLivingArchFigma}
            onEditKindInStudio={handleEditKindInStudio}
            onNotify={setExportStatus}
          />
        </div>
      )}

      {view === "studio" && (
        <div className={`workspace ${focusMode ? "focus-mode" : ""}`}>
          {/* Left Rail: Multi-Deck Library + Searchable Storyboard + 1-Line Collapsible QA */}
          <aside className="left-rail">
            {/* Multi-Deck Library Bar */}
            <div className="deck-library-bar">
              <button
                type="button"
                className="deck-switcher-btn"
                data-testid="btn-deck-library"
                onClick={() => setLibraryOpen((v) => !v)}
              >
                <span className="deck-switcher-label">{activeDeckName}</span>
                <span className="deck-switcher-meta">{savedDecks.length} ▾</span>
              </button>
              <button
                type="button"
                className="deck-new-btn"
                data-testid="btn-new-deck"
                title="새 보고서 만들기"
                onClick={handleCreateNewDeck}
              >
                +
              </button>
            </div>

            {libraryOpen && (
              <div className="deck-library-drawer" data-testid="deck-library-drawer">
                <div className="deck-library-head">
                  <span>내 보고서 보관함</span>
                  <button
                    type="button"
                    className="mini-link-btn"
                    onClick={handleCreateNewDeck}
                  >
                    + 새 보고서
                  </button>
                </div>
                <div className="deck-library-list">
                  {savedDecks.map((entry) => (
                    <div
                      key={entry.id}
                      className={`deck-library-item ${entry.id === activeDeckId ? "active" : ""}`}
                    >
                      {renamingDeckId === entry.id ? (
                        <input
                          autoFocus
                          className="deck-rename-input"
                          value={renameDraft}
                          onChange={(e) => setRenameDraft(e.target.value)}
                          onBlur={() => handleCommitRename(entry.id)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleCommitRename(entry.id);
                            if (e.key === "Escape") setRenamingDeckId(null);
                          }}
                        />
                      ) : (
                        <button
                          type="button"
                          className="deck-library-select"
                          onClick={() => handleSelectSavedDeck(entry.id)}
                        >
                          <strong>{entry.name}</strong>
                          <span>{entry.slideCount}장</span>
                        </button>
                      )}
                      <div className="deck-library-actions">
                        <button
                          type="button"
                          title="이름 변경"
                          onClick={() => {
                            setRenamingDeckId(entry.id);
                            setRenameDraft(entry.name);
                          }}
                        >
                          ✎
                        </button>
                        <button
                          type="button"
                          title="복제"
                          onClick={() => handleDuplicateSavedDeck(entry.id)}
                        >
                          ⧉
                        </button>
                        {savedDecks.length > 1 && (
                          <button
                            type="button"
                            title="삭제"
                            onClick={() => handleDeleteSavedDeck(entry.id)}
                          >
                            ×
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="rail-section rail-slides-section">
              <div className="rail-title">
                <span>슬라이드 ({deck.slides.length})</span>
                <span className="rail-hint">드래그 순서</span>
              </div>

              <input
                type="search"
                className="rail-search-input"
                data-testid="storyboard-search"
                value={slideSearch}
                onChange={(e) => setSlideSearch(e.target.value)}
                placeholder="슬라이드 검색..."
              />

              <div className="add-slide-row">
                <select
                  aria-label="추가할 도식 선택"
                  value={newSlideKind}
                  onChange={(e) => setNewSlideKind(e.target.value as DiagramKind)}
                  className="add-slide-select"
                >
                  {DIAGRAM_KINDS.map((k) => (
                    <option key={k.kind} value={k.kind}>
                      {k.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="add-slide-btn"
                  data-testid="btn-add-slide"
                  onClick={addSlideByKind}
                >
                  + 추가
                </button>
              </div>

              <div className="slide-list" data-testid="storyboard-list">
                {filteredSlides.length === 0 ? (
                  <div className="storyboard-empty" data-testid="storyboard-empty">
                    <span>검색 결과가 없습니다</span>
                    <button
                      type="button"
                      className="storyboard-empty-reset"
                      data-testid="btn-storyboard-reset"
                      onClick={() => setSlideSearch("")}
                    >
                      검색 초기화
                    </button>
                  </div>
                ) : (
                  filteredSlides.map(({ slide: s, idx: i }) => (
                    <div
                      key={s.id}
                      role="button"
                      tabIndex={0}
                      draggable
                      data-slide-idx={i}
                      className={`slide-item ${i === activeIdx ? "active" : ""} ${dragSlideIdx === i ? "dragging" : ""}`}
                      onClick={() => setActiveIdx(i)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") setActiveIdx(i);
                      }}
                      onDragStart={() => setDragSlideIdx(i)}
                      onDragOver={(e) => {
                        e.preventDefault();
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (dragSlideIdx !== null && dragSlideIdx !== i) {
                          reorderSlideByDrag(dragSlideIdx, i);
                        }
                        setDragSlideIdx(null);
                      }}
                      onDragEnd={() => setDragSlideIdx(null)}
                    >
                      <div className="slide-thumb-frame" style={{ background: tokens.paper }}>
                        <span className="slide-num-pill">{String(i + 1).padStart(2, "0")}</span>
                        <div
                          className="slide-thumb-svg"
                          dangerouslySetInnerHTML={{ __html: slideThumbs[i] ?? "" }}
                        />
                        <span className="slide-hover-actions">
                          <button
                            type="button"
                            className="thumb-action-btn"
                            aria-label="슬라이드 복제"
                            title="복제"
                            onClick={(e) => {
                              e.stopPropagation();
                              duplicateSlide(i);
                            }}
                          >
                            ⧉
                          </button>
                          <button
                            type="button"
                            className="thumb-action-btn danger"
                            aria-label="슬라이드 삭제"
                            title="삭제"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeSlide(i);
                            }}
                          >
                            ×
                          </button>
                        </span>
                      </div>
                      <div className="slide-thumb-caption">
                        {KIND_LABELS[s.kind] ?? s.kind}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* #14 Collapsible 1-Line QA Footer */}
            <div className="rail-section rail-qa-footer rail-qa-compact">
              <button
                type="button"
                className="qa-collapse-trigger"
                data-testid="btn-qa-toggle"
                onClick={() => setQaExpanded((v) => !v)}
              >
                <span className="qa-trigger-left">
                  <span>품질 검수</span>
                  <span
                    data-testid="qa-score"
                    className={`qa-badge ${qa.errorCount > 0 || qa.warningCount > 0 ? "warn" : ""}`}
                  >
                    {qa.score} / 100
                  </span>
                </span>
                <span className="qa-trigger-right">
                  {qa.findings.length === 0 ? "통과" : `주의 ${qa.findings.length}`}{" "}
                  {qaExpanded || qa.findings.length > 0 ? "▾" : "▸"}
                </span>
              </button>

              {(qaExpanded || qa.findings.length > 0) && (
                <div className="qa-expanded-body">
                  <div className="qa-summary-row">
                    <span>
                      오류 {qa.errorCount} · 경고 {qa.warningCount}
                    </span>
                    {qa.findings.length > 0 && (
                      <button
                        type="button"
                        data-testid="btn-qa-autofix"
                        className="qa-autofix-btn"
                        onClick={runQaAutoFix}
                      >
                        자동 교정
                      </button>
                    )}
                  </div>
                  {autoFixNotice && (
                    <div className="qa-item" data-testid="qa-autofix-notice" style={{ marginTop: "6px" }}>
                      {autoFixNotice}
                    </div>
                  )}
                  {qa.findings.length === 0 ? (
                    <div className="qa-ok-line">명암비 · 4px 그리드 · 수치·RACI 검산 통과</div>
                  ) : (
                    <div className="qa-list">
                      {qa.findings.slice(0, 4).map((f) => (
                        <div key={f.id} className={`qa-item ${f.severity}`}>
                          <strong>[{f.category}]</strong> {f.message}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </aside>

          {/* Center Serene 16:9 Canvas Stage + Floating Bottom ⌘K Command Bar */}
          <main className="stage-wrap">
            <div className="stage-scroll">
              <div className="stage-bar">
                <span className="stage-breadcrumb">
                  <strong>{String(activeIdx + 1).padStart(2, "0")}</strong> / {deck.slides.length} ·{" "}
                  {activeKindLabel}
                </span>
                <span className="stage-status" data-testid="stage-status">
                  {exportStatus || (isNudgeSupported ? "노드 드래그 이동 가능" : "")}
                </span>
              </div>

              <div className="stage-canvas-frame">
                <article
                  className={`slide-canvas ${zoomMode === "fit" ? "fit" : "custom-zoom"}`}
                  style={{
                    background: tokens.paper,
                    borderTop: `4px solid ${tokens.navy}`,
                    color: tokens.ink,
                    fontFamily: tokens.fontSans,
                    ...(zoomMode === "custom"
                      ? { width: `${Math.round((1120 * zoomPct) / 100)}px` }
                      : {}),
                  }}
                >
                  <header className="canvas-header" style={{ borderBottomColor: tokens.border }}>
                    <div className="canvas-meta">
                      <span className="canvas-kicker" style={{ color: tokens.accent }}>
                        {activeSlide.chrome?.kicker}
                      </span>
                      <span style={{ display: "inline-flex", gap: "6px", alignItems: "center" }}>
                        {isConfidential && (
                          <span
                            className="canvas-badge"
                            data-testid="master-conf-badge"
                            style={{
                              color: tokens.alert,
                              background: tokens.alertTint,
                              border: `1px solid ${tokens.alert}`,
                            }}
                          >
                            {deck.master?.confidentiality}
                          </span>
                        )}
                        {activeSlide.chrome?.badge && (
                          <span
                            className="canvas-badge"
                            style={{
                              color: tokens.navy,
                              background: tokens.surface,
                              border: `1px solid ${tokens.border}`,
                            }}
                          >
                            {activeSlide.chrome.badge}
                          </span>
                        )}
                      </span>
                    </div>

                    {editingTitle ? (
                      <input
                        autoFocus
                        data-testid="inline-title-input"
                        value={inlineTitleDraft}
                        onChange={(e) => setInlineTitleDraft(e.target.value)}
                        onBlur={() => {
                          if (inlineTitleDraft.trim()) {
                            updateChromeField({ actionTitle: inlineTitleDraft.trim() });
                          }
                          setEditingTitle(false);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            if (inlineTitleDraft.trim()) {
                              updateChromeField({ actionTitle: inlineTitleDraft.trim() });
                            }
                            setEditingTitle(false);
                          } else if (e.key === "Escape") {
                            setEditingTitle(false);
                          }
                        }}
                        style={{
                          width: "100%",
                          fontSize: "20px",
                          fontWeight: 700,
                          color: tokens.navy,
                          border: `1.5px solid ${tokens.accent}`,
                          borderRadius: "6px",
                          padding: "2px 8px",
                          background: tokens.accentTint,
                        }}
                      />
                    ) : (
                      <h1
                        className="canvas-title"
                        data-testid="canvas-action-title"
                        title="더블클릭하여 핵심 메시지 편집"
                        style={{ color: tokens.navy, cursor: "text" }}
                        onDoubleClick={() => {
                          setInlineTitleDraft(titleText);
                          setEditingTitle(true);
                        }}
                      >
                        {titleParts.length === 3 ? (
                          <>
                            {titleParts[0]}
                            <span style={{ color: tokens.accent }}>{titleParts[1]}</span>
                            {titleParts[2]}
                          </>
                        ) : (
                          titleParts[0]
                        )}
                      </h1>
                    )}
                  </header>

                  <div
                    ref={svgContainerRef}
                    className="canvas-svg"
                    style={{ touchAction: isNudgeSupported ? "none" : "auto" }}
                    onPointerDown={isNudgeSupported ? handleSvgPointerDown : undefined}
                    onPointerMove={isNudgeSupported ? handleSvgPointerMove : undefined}
                    onPointerUp={isNudgeSupported ? handleSvgPointerUp : undefined}
                    dangerouslySetInnerHTML={{ __html: rendered.svg }}
                  />

                  {activeSlide.chrome?.takeaways && activeSlide.chrome.takeaways.length > 0 && (
                    <aside
                      className="canvas-takeaways"
                      data-testid="canvas-takeaways"
                      style={{
                        background: tokens.surface,
                        borderColor: tokens.border,
                        borderLeftColor: tokens.navy,
                      }}
                    >
                      {activeSlide.chrome.takeaways.map((tk, i) => (
                        <div key={i} className="takeaway">
                          <strong style={{ color: tokens.navy }}>{tk.lead}</strong> {tk.text}
                        </div>
                      ))}
                    </aside>
                  )}

                  <footer className="canvas-footer" style={{ borderTopColor: tokens.border, color: tokens.muted }}>
                    <span>
                      {activeSlide.chrome?.source ? `출처: ${activeSlide.chrome.source}` : ""}
                      {activeSlide.chrome?.note ? ` · ${activeSlide.chrome.note}` : ""}
                    </span>
                    <span style={{ fontWeight: 700, color: tokens.navy }}>{footerRight}</span>
                  </footer>
                </article>
              </div>
            </div>

            {/* Floating Bottom Frosted ⌘K Command Dock */}
            <div className="floating-cmd-dock">
              {cmdFeedback && (
                <div className="floating-cmd-toast" data-testid="smart-patch-feedback">
                  {cmdFeedback}
                </div>
              )}
              {cmdFocused && (
                <div className="cmd-suggestions" data-testid="cmd-suggestions">
                  {[
                    { label: "표지 추가", cmd: "표지 추가" },
                    { label: "임원 요약 추가", cmd: "임원 요약 추가" },
                    { label: "SWOT 추가", cmd: "SWOT 추가" },
                    { label: "VRIO 추가", cmd: "VRIO 추가" },
                    { label: "삼성 블루 테마", cmd: "테마를 삼성 블루로 변경" },
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      className="cmd-chip"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        runSmartPatch(item.cmd);
                      }}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              )}
              <div className="floating-cmd-bar">
                <kbd className="cmd-kbd">⌘K</kbd>
                <input
                  ref={cmdInputRef}
                  data-testid="smart-patch-input"
                  className="floating-cmd-input"
                  value={cmdText}
                  onFocus={() => setCmdFocused(true)}
                  onBlur={() => setCmdFocused(false)}
                  onChange={(e) => setCmdText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") runSmartPatch();
                    if (e.key === "Escape") {
                      setCmdFocused(false);
                      cmdInputRef.current?.blur();
                    }
                  }}
                  placeholder="자연어 편집 (예: 표지 추가 / 삼성 블루 / 피시본 추가)"
                />
                <button
                  type="button"
                  data-testid="btn-smart-patch"
                  className="floating-cmd-run"
                  onClick={() => runSmartPatch()}
                >
                  실행
                </button>
              </div>
            </div>
          </main>

          {/* Right Contextual 4-Tab Inspector */}
          <aside className="right-rail">
            <div className="tabs">
              <button
                type="button"
                data-testid="tab-props"
                className={`tab ${inspectorTab === "props" ? "active" : ""}`}
                onClick={() => setInspectorTab("props")}
              >
                디자인
              </button>
              <button
                type="button"
                data-testid="tab-story"
                className={`tab ${inspectorTab === "story" ? "active" : ""}`}
                onClick={() => setInspectorTab("story")}
              >
                AI 기획
              </button>
              <button
                type="button"
                data-testid="tab-data"
                className={`tab ${inspectorTab === "data" ? "active" : ""}`}
                onClick={() => setInspectorTab("data")}
              >
                데이터
              </button>
              <button
                type="button"
                data-testid="tab-brand"
                className={`tab ${inspectorTab === "brand" ? "active" : ""}`}
                onClick={() => setInspectorTab("brand")}
              >
                브랜드
              </button>
            </div>

            {inspectorTab === "props" && (
              <div className="inspector-body">
                {/* Direct Node Editor for architecture/flowchart/swimlane */}
                {isNudgeSupported && selectedNodeId && selectedNodeInfo && (
                  <div className="context-card" data-testid="contextual-node-card">
                    <div className="context-card-head">
                      <span>선택된 요소 편집</span>
                      <button
                        type="button"
                        className="context-close-btn"
                        title="선택 해제"
                        onClick={() => setSelectedNodeId(null)}
                      >
                        ×
                      </button>
                    </div>

                    <div className="field">
                      <label htmlFor="node-title-input">요소 제목</label>
                      <input
                        id="node-title-input"
                        data-testid="input-node-title"
                        value={selectedNodeInfo.title}
                        onChange={(e) => updateSelectedNode({ title: e.target.value })}
                      />
                    </div>

                    <div className="field">
                      <label htmlFor="node-sub-input">보조 설명</label>
                      <input
                        id="node-sub-input"
                        data-testid="input-node-sublabel"
                        value={selectedNodeInfo.sublabel}
                        placeholder="예: 핵심 서비스 · SLA 99.9%"
                        onChange={(e) => updateSelectedNode({ sublabel: e.target.value })}
                      />
                    </div>

                    {selectedNodeInfo.slideKind === "architecture" && (
                      <div className="field">
                        <label htmlFor="node-kind-select">역할 구분</label>
                        <select
                          id="node-kind-select"
                          data-testid="select-node-kind"
                          value={selectedNodeInfo.nodeKind}
                          onChange={(e) =>
                            updateSelectedNode({
                              nodeKind: e.target.value as
                                | "focal"
                                | "backend"
                                | "store"
                                | "external"
                                | "input"
                                | "optional"
                                | "security",
                            })
                          }
                        >
                          <option value="focal">핵심 강조 (Focal)</option>
                          <option value="backend">서비스 / API</option>
                          <option value="store">저장소 / DB</option>
                          <option value="security">보안 / 통제</option>
                          <option value="input">입력 / 채널</option>
                          <option value="external">외부 연동</option>
                          <option value="optional">보조 모듈</option>
                        </select>
                      </div>
                    )}

                    {selectedNodeInfo.slideKind === "flowchart" && (
                      <div className="field">
                        <label htmlFor="node-shape-select">도형 유형</label>
                        <select
                          id="node-shape-select"
                          value={selectedNodeInfo.shape}
                          onChange={(e) =>
                            updateSelectedNode({
                              shape: e.target.value as "start" | "process" | "decision" | "end",
                            })
                          }
                        >
                          <option value="start">시작</option>
                          <option value="process">처리 단계</option>
                          <option value="decision">분기 조건</option>
                          <option value="end">완료</option>
                        </select>
                      </div>
                    )}

                    {(selectedNodeInfo.slideKind === "flowchart" ||
                      selectedNodeInfo.slideKind === "swimlane") && (
                      <label className="context-checkbox-row">
                        <input
                          type="checkbox"
                          checked={selectedNodeInfo.focal}
                          onChange={(e) => updateSelectedNode({ focal: e.target.checked })}
                        />
                        <span>핵심 단계 강조</span>
                      </label>
                    )}

                    <div className="context-nudge-grid">
                      <button type="button" className="mini-pill-btn" onClick={() => nudgeNode(selectedNodeId, -8, 0)}>
                        ← 8px
                      </button>
                      <button type="button" className="mini-pill-btn" onClick={() => nudgeNode(selectedNodeId, 8, 0)}>
                        8px →
                      </button>
                      <button type="button" className="mini-pill-btn" onClick={() => nudgeNode(selectedNodeId, 0, -8)}>
                        ↑ 8px
                      </button>
                      <button type="button" className="mini-pill-btn" onClick={() => nudgeNode(selectedNodeId, 0, 8)}>
                        ↓ 8px
                      </button>
                      <button
                        type="button"
                        className="mini-pill-btn"
                        style={{ gridColumn: "span 2" }}
                        onClick={() =>
                          commitDeck((prev) =>
                            applyPatches(prev, [
                              {
                                op: "set-layout-override",
                                slideId: activeSlide.id,
                                elementId: selectedNodeId,
                                override: { dx: 0, dy: 0 },
                              },
                            ]),
                          )
                        }
                      >
                        위치 초기화
                      </button>
                    </div>
                  </div>
                )}

                {/* Quick Jump to Universal No-Code Data Editor */}
                <button
                  type="button"
                  className="context-shortcut-btn"
                  data-testid="btn-jump-data-editor"
                  onClick={() => setInspectorTab("data")}
                >
                  <span>{activeKindLabel} 항목·수치 편집</span>
                  <strong>데이터 탭 →</strong>
                </button>

                {/* Quick Confidential Toggle + Kicker */}
                <div className="field">
                  <div className="color-wells-head">
                    <label htmlFor="kicker-input">머리글</label>
                    <button
                      type="button"
                      className={`conf-quick-pill ${isConfidential ? "on" : ""}`}
                      data-testid="btn-quick-confidential"
                      onClick={() =>
                        updateMasterField({
                          confidentiality: isConfidential ? "NONE" : "대외비",
                        })
                      }
                    >
                      {isConfidential ? "대외비 ON" : "대외비 OFF"}
                    </button>
                  </div>
                  <input
                    id="kicker-input"
                    value={activeSlide.chrome?.kicker ?? ""}
                    onChange={(e) => updateChromeField({ kicker: e.target.value })}
                  />
                </div>
                <div className="field">
                  <label htmlFor="title-input">핵심 메시지</label>
                  <textarea
                    id="title-input"
                    style={{ minHeight: "64px" }}
                    value={activeSlide.chrome?.actionTitle ?? ""}
                    onChange={(e) => updateChromeField({ actionTitle: e.target.value })}
                  />
                </div>
                <div className="token-grid">
                  <div className="field">
                    <label htmlFor="hl-input">강조 구문</label>
                    <input
                      id="hl-input"
                      value={activeSlide.chrome?.highlightPhrase ?? ""}
                      onChange={(e) => updateChromeField({ highlightPhrase: e.target.value })}
                    />
                  </div>
                  <div className="field">
                    <label htmlFor="source-input">출처</label>
                    <input
                      id="source-input"
                      value={activeSlide.chrome?.source ?? ""}
                      onChange={(e) => updateChromeField({ source: e.target.value })}
                    />
                  </div>
                </div>

                {/* #18 Collapsible Takeaways Accordion (keeps Brand Palette above the 900px fold) */}
                <div className="field">
                  <button
                    type="button"
                    className="takeaway-accordion-trigger"
                    data-testid="btn-toggle-takeaways"
                    aria-expanded={takeawaysOpen}
                    onClick={() => setTakeawaysOpen((v) => !v)}
                  >
                    <span>하단 핵심 요약 ({activeSlide.chrome?.takeaways?.length ?? 0}/3)</span>
                    <span className="takeaway-accordion-meta">
                      {takeawaysOpen ? "접기 ▾" : "편집 ▸"}
                    </span>
                  </button>
                  {takeawaysOpen && (
                    <div className="takeaway-editor-list" data-testid="takeaway-editor" style={{ marginTop: "6px" }}>
                      {(activeSlide.chrome?.takeaways ?? []).map((tk, idx) => (
                        <div key={idx} className="takeaway-editor-card">
                          <div className="takeaway-editor-top">
                            <input
                              type="text"
                              data-testid={`input-takeaway-lead-${idx}`}
                              value={tk.lead}
                              placeholder="키워드:"
                              onChange={(e) => updateTakeaway(idx, "lead", e.target.value)}
                            />
                            <button
                              type="button"
                              className="sde-mini-del"
                              title="요약 삭제"
                              onClick={() => removeTakeaway(idx)}
                            >
                              ×
                            </button>
                          </div>
                          <input
                            type="text"
                            data-testid={`input-takeaway-text-${idx}`}
                            value={tk.text}
                            placeholder="요약 설명"
                            onChange={(e) => updateTakeaway(idx, "text", e.target.value)}
                          />
                        </div>
                      ))}
                      {(activeSlide.chrome?.takeaways?.length ?? 0) < 3 && (
                        <button
                          type="button"
                          className="color-reset-link"
                          data-testid="btn-add-takeaway"
                          onClick={addTakeaway}
                        >
                          + 요약 추가
                        </button>
                      )}
                    </div>
                  )}
                </div>

                {/* #23 Speaker Notes Editor (synced to PPTX addNotes + Presentation Mode) */}
                <div className="field">
                  <label htmlFor="speaker-notes-input" title="PPTX 및 발표 모드와 자동 연동">
                    발표자 노트
                  </label>
                  <textarea
                    id="speaker-notes-input"
                    data-testid="input-speaker-notes"
                    style={{ minHeight: "58px" }}
                    placeholder="발표 스크립트 입력..."
                    value={activeSlide.chrome?.speakerNotes ?? ""}
                    onChange={(e) => updateChromeField({ speakerNotes: e.target.value })}
                  />
                </div>

                {/* Interactive Korean Brand Color Wells */}
                <div className="field">
                  <div className="color-wells-head">
                    <label>브랜드 팔레트</label>
                    {deck.customTokens && Object.keys(deck.customTokens).length > 0 && (
                      <button
                        type="button"
                        className="color-reset-link"
                        onClick={resetCustomBrandColors}
                      >
                        기본값 복원
                      </button>
                    )}
                  </div>
                  <div className="token-grid">
                    {(
                      [
                        { key: "navy", label: "주색상" },
                        { key: "accent", label: "강조색" },
                        { key: "positive", label: "긍정" },
                        { key: "alert", label: "경고" },
                      ] as const
                    ).map(({ key, label }) => {
                      const ratio = contrastRatio(tokens[key], tokens.paper);
                      const lowContrast = ratio < 4.5;
                      return (
                        <label
                          key={key}
                          className={`color-well ${lowContrast ? "warn" : ""}`}
                          title={`${label} 색상 변경 (명암비 ${ratio.toFixed(1)}:1)`}
                        >
                          <span className="color-well-swatch" style={{ background: tokens[key] }}>
                            <input
                              type="color"
                              className="color-well-input"
                              data-testid={`color-well-${key}`}
                              value={tokens[key]}
                              onChange={(e) => updateBrandColor(key, e.target.value)}
                            />
                          </span>
                          <span className="color-well-meta">
                            <strong>{label}</strong>
                            <span>
                              {lowContrast ? `명암 ${ratio.toFixed(1)}:1` : tokens[key].toUpperCase()}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                {/* Progressive Disclosure: Developer IR JSON Editor */}
                <div className="dev-disclosure">
                  <button
                    type="button"
                    className="dev-disclosure-toggle"
                    data-testid="btn-toggle-ir-editor"
                    onClick={() => setShowIrCode((v) => !v)}
                  >
                    <span>코드 편집</span>
                    <span>{showIrCode ? "접기 ▴" : "열기 ▾"}</span>
                  </button>
                  {showIrCode && (
                    <div className="dev-disclosure-body">
                      <textarea
                        id="ir-json-editor"
                        className="code"
                        value={irText}
                        onChange={(e) => setIrText(e.target.value)}
                      />
                      {irError && <div className="error-box">{irError}</div>}
                      <button type="button" className="btn btn-light active" onClick={applyIrJson}>
                        코드 패치 적용
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* P0 #08 Compact 2-Col Consulting Packs + SCQA Preview + Slide Count */}
            {inspectorTab === "story" && (
              <div className="inspector-body">
                <div className="field">
                  <label>보고서 팩</label>
                  <div className="pack-pill-grid" data-testid="consulting-pack-list">
                    {CONSULTING_PACK_PRESETS.map((pack) => (
                      <button
                        key={pack.id}
                        type="button"
                        data-testid={`pack-preset-${pack.id}`}
                        className={`pack-pill-card ${selectedPack.id === pack.id ? "active" : ""}`}
                        onClick={() => {
                          setSelectedPackId(pack.id);
                          setStoryBrief(pack.brief);
                        }}
                      >
                        <div className="pack-pill-top">
                          <strong>{pack.label}</strong>
                          <span>{pack.kinds.length}장</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* SCQA Executive Structure Preview */}
                <div className="scqa-preview-box" data-testid="scqa-preview-box">
                  <div className="scqa-pack-summary">{selectedPack.summary}</div>
                  <div className="scqa-row"><strong>S</strong><span>{selectedPack.scqa.s}</span></div>
                  <div className="scqa-row"><strong>C</strong><span>{selectedPack.scqa.c}</span></div>
                  <div className="scqa-row"><strong>Q</strong><span>{selectedPack.scqa.q}</span></div>
                  <div className="scqa-row accent"><strong>A</strong><span>{selectedPack.scqa.a}</span></div>
                  <button
                    type="button"
                    data-testid="btn-apply-pack"
                    className="portal-btn portal-btn-primary"
                    style={{ width: "100%", justifyContent: "center", marginTop: "4px", padding: "8px 10px" }}
                    onClick={() => applyConsultingPack(selectedPack.id)}
                  >
                    {selectedPack.kinds.length}장 보고서 생성
                  </button>
                </div>

                <hr style={{ border: 0, borderTop: "1px solid var(--ui-border)", margin: "4px 0" }} />

                <div className="field">
                  <div className="color-wells-head">
                    <label htmlFor="storyline-brief">직접 기획 메모 입력</label>
                    <div className="slide-count-picker" role="group" aria-label="슬라이드 수 선택">
                      {([3, 5, 8] as const).map((cnt) => (
                        <button
                          key={cnt}
                          type="button"
                          data-testid={`story-count-${cnt}`}
                          className={`count-chip ${storySlideCount === cnt ? "active" : ""}`}
                          onClick={() => setStorySlideCount(cnt)}
                        >
                          {cnt}장
                        </button>
                      ))}
                    </div>
                  </div>
                  <textarea
                    id="storyline-brief"
                    data-testid="storyline-input"
                    style={{ minHeight: "78px" }}
                    value={storyBrief}
                    onChange={(e) => {
                      setStoryBrief(e.target.value);
                      setStoryPreview(null);
                    }}
                  />
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px" }}>
                  <button
                    type="button"
                    data-testid="btn-preview-storyline"
                    className="portal-btn portal-btn-secondary"
                    style={{ justifyContent: "center", padding: "8px 10px" }}
                    onClick={previewStorylineBrief}
                  >
                    구성 미리보기
                  </button>
                  <button
                    type="button"
                    data-testid="btn-generate-storyline"
                    className="portal-btn portal-btn-primary"
                    style={{ justifyContent: "center", padding: "8px 10px" }}
                    onClick={applyStorylinePreview}
                  >
                    {storySlideCount}장 자동 생성
                  </button>
                </div>

                {storyPreview && (
                  <div className="story-preview-card" data-testid="storyline-preview-card">
                    <div className="story-preview-title">
                      생성 예정 슬라이드 ({storyPreview.deck.slides.length}장)
                    </div>
                    {storyPreview.deck.slides.map((s, idx) => (
                      <div key={s.id} className="story-preview-row">
                        <span className="story-preview-num">0{idx + 1}</span>
                        <span>{KIND_LABELS[s.kind] ?? s.kind}</span>
                      </div>
                    ))}
                  </div>
                )}

                {storyLog.length > 0 && (
                  <div className="qa-list" data-testid="storyline-log">
                    {storyLog.map((line, i) => (
                      <div key={i} className="qa-item">
                        {line}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* #04 Universal No-Code Slide Data Editor for ALL 43 Kinds (+ CSV binder) */}
            {inspectorTab === "data" && (
              <div className="inspector-body">
                <SlideDataEditor
                  slide={activeSlide}
                  kindLabel={activeKindLabel}
                  onChange={(nextSlide) =>
                    commitDeck((prev) =>
                      applyPatches(prev, [
                        { op: "replace-slide", slideId: activeSlide.id, slide: nextSlide },
                      ]),
                    )
                  }
                />

                {isCsvSupported && (
                  <div className="dev-disclosure">
                    <button
                      type="button"
                      className="dev-disclosure-toggle"
                      data-testid="btn-toggle-csv"
                      onClick={() => setShowCsvPanel((v) => !v)}
                    >
                      <span>CSV / Excel 붙여넣기 ({activeKindLabel})</span>
                      <span>{showCsvPanel ? "접기 ▴" : "열기 ▾"}</span>
                    </button>
                    {showCsvPanel && (
                      <div className="dev-disclosure-body">
                        <textarea
                          id="csv-editor"
                          className="code"
                          style={{ minHeight: "130px" }}
                          value={csvText}
                          onChange={(e) => setCsvText(e.target.value)}
                        />
                        <button
                          type="button"
                          data-testid="btn-apply-csv"
                          className="portal-btn portal-btn-primary"
                          onClick={applyCsvBinding}
                        >
                          CSV 즉시 반영
                        </button>
                        {csvStatus && (
                          <div className="qa-item" data-testid="csv-status">
                            {csvStatus}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* #08, #16, #17, #27 Upgraded 브랜드 Tab: Slide Master + Brand Lock + Dropzone + Clickable 32 Icons */}
            {inspectorTab === "brand" && (
              <div className="inspector-body">
                {/* #16 Slide Master moved cleanly into Brand tab */}
                <div className="brand-master-box">
                  <div className="color-wells-head" style={{ marginBottom: "8px" }}>
                    <label style={{ fontSize: "12px", fontWeight: 700, color: "var(--ui-navy)" }}>
                      기업 슬라이드 마스터
                    </label>
                    <button
                      type="button"
                      className={`conf-quick-pill ${deck.brandLock?.enabled ? "lock-on" : ""}`}
                      data-testid="btn-toggle-brand-lock"
                      onClick={toggleBrandLock}
                    >
                      {deck.brandLock?.enabled ? "🔒 브랜드 잠금 ON" : "브랜드 잠금 OFF"}
                    </button>
                  </div>
                  <div className="field" style={{ marginBottom: "8px" }}>
                    <label htmlFor="master-company">회사명</label>
                    <input
                      id="master-company"
                      value={deck.master?.companyName ?? ""}
                      onChange={(e) => updateMasterField({ companyName: e.target.value })}
                    />
                  </div>
                  <div className="token-grid">
                    <div className="field">
                      <label htmlFor="master-conf">기밀 등급</label>
                      <select
                        id="master-conf"
                        value={deck.master?.confidentiality ?? "NONE"}
                        onChange={(e) =>
                          updateMasterField({
                            confidentiality: e.target.value as SlideMaster["confidentiality"],
                          })
                        }
                      >
                        <option value="NONE">표시 안 함</option>
                        <option value="대외비">대외비</option>
                        <option value="사내한">사내한</option>
                        <option value="CONFIDENTIAL">CONFIDENTIAL</option>
                        <option value="INTERNAL">INTERNAL</option>
                      </select>
                    </div>
                    <div className="field">
                      <label htmlFor="master-font">PPTX 폰트</label>
                      <select
                        id="master-font"
                        value={deck.master?.pptxFontFace ?? "Malgun Gothic"}
                        onChange={(e) =>
                          updateMasterField({
                            pptxFontFace: e.target.value as SlideMaster["pptxFontFace"],
                          })
                        }
                      >
                        <option value="Malgun Gothic">맑은 고딕</option>
                        <option value="Pretendard">Pretendard</option>
                        <option value="NanumGothic">나눔고딕</option>
                        <option value="Calibri">Calibri</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* #08 Apple-style Drag-and-Drop .potx / .pptx Dropzone */}
                <label
                  htmlFor="potx-file-input"
                  className={`potx-dropzone ${potxDragOver ? "drag-over" : ""}`}
                  data-testid="potx-dropzone"
                  onDragOver={(e) => {
                    e.preventDefault();
                    setPotxDragOver(true);
                  }}
                  onDragLeave={() => setPotxDragOver(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setPotxDragOver(false);
                    const f = e.dataTransfer.files?.[0];
                    if (f) void processPotxFile(f);
                  }}
                >
                  <span className="potx-drop-icon">⬆</span>
                  <strong>기업 템플릿(.potx · .pptx) 업로드</strong>
                  <span>파일을 끌어놓거나 클릭해 CI 색상·폰트 자동 추출</span>
                  <input
                    id="potx-file-input"
                    data-testid="input-potx-file"
                    type="file"
                    accept=".potx,.pptx"
                    style={{ display: "none" }}
                    onChange={handlePotxFileUpload}
                  />
                </label>

                {brandError && <div className="error-box">{brandError}</div>}

                {/* #17 Advanced Code Extractor tucked under progressive disclosure */}
                <div className="dev-disclosure">
                  <button
                    type="button"
                    className="dev-disclosure-toggle"
                    data-testid="btn-toggle-brand-code"
                    onClick={() => setShowBrandCode((v) => !v)}
                  >
                    <span>코드로 추출</span>
                    <span>{showBrandCode ? "접기 ▴" : "열기 ▾"}</span>
                  </button>

                  {showBrandCode && (
                    <div className="dev-disclosure-body">
                      <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className={`btn btn-light ${brandFormat === "css" ? "active" : ""}`}
                          onClick={() => {
                            setBrandFormat("css");
                            setBrandInput(SAMPLE_CSS_BRAND);
                            setBrandResult(null);
                          }}
                        >
                          CSS
                        </button>
                        <button
                          type="button"
                          className={`btn btn-light ${brandFormat === "json" ? "active" : ""}`}
                          onClick={() => {
                            setBrandFormat("json");
                            setBrandInput(SAMPLE_FIGMA_JSON);
                            setBrandResult(null);
                          }}
                        >
                          Figma JSON
                        </button>
                        <button
                          type="button"
                          data-testid="btn-format-potx"
                          className={`btn btn-light ${brandFormat === "potx" ? "active" : ""}`}
                          onClick={() => {
                            setBrandFormat("potx");
                            setBrandInput(SAMPLE_POTX_XML);
                            setBrandResult(null);
                          }}
                        >
                          POTX XML
                        </button>
                      </div>
                      <textarea
                        id="brand-input"
                        className="code"
                        style={{ minHeight: "110px" }}
                        value={brandInput}
                        onChange={(e) => setBrandInput(e.target.value)}
                      />
                      <button
                        type="button"
                        className="btn btn-light active"
                        data-testid="btn-extract-brand"
                        onClick={runBrandExtract}
                      >
                        토큰 추출 · 명암 보정
                      </button>
                      {brandResult && (
                        <>
                          <div className="mapping-list">
                            {brandResult.mappings.map((m, i) => (
                              <div key={i} className="mapping-row">
                                <span>{m.role}</span>
                                <span>
                                  {m.finalValue} {m.adjusted ? "(보정)" : ""}
                                </span>
                              </div>
                            ))}
                          </div>
                          <button
                            type="button"
                            className="btn btn-primary"
                            data-testid="btn-apply-brand"
                            onClick={applyBrandTokens}
                          >
                            전체 덱에 적용
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>

                {/* #27 Interactive Click-to-Copy 32 Domain Icons */}
                <div className="field">
                  <label>도메인 아이콘 {DOMAIN_ICONS.length}종 (클릭 시 SVG 복사)</label>
                  <div className="brand-icon-grid" data-testid="icon-pack-grid">
                    {DOMAIN_ICONS.map((ic) => (
                      <button
                        key={ic.id}
                        type="button"
                        className="brand-icon-tile"
                        title={`${ic.label} (${ic.id}) — 클릭하여 SVG 복사`}
                        onClick={() => handleCopyDomainIcon(ic.id, ic.paths)}
                      >
                        <svg
                          viewBox="0 0 24 24"
                          width="18"
                          height="18"
                          style={{ color: tokens.navy }}
                          dangerouslySetInnerHTML={{ __html: ic.paths }}
                        />
                        <span>{ic.label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Fullscreen Theater Presentation Overlay with Speaker Notes Drawer */}
      {presenting && (
        <div
          className="present-overlay"
          data-testid="present-overlay"
          role="dialog"
          aria-modal="true"
          aria-label="전체화면 프레젠테이션"
        >
          <div className="present-stage">
            <article
              className="slide-canvas present-slide"
              style={{
                background: tokens.paper,
                borderTop: `4px solid ${tokens.navy}`,
                color: tokens.ink,
                fontFamily: tokens.fontSans,
              }}
            >
              <header className="canvas-header" style={{ borderBottomColor: tokens.border }}>
                <div className="canvas-meta">
                  <span className="canvas-kicker" style={{ color: tokens.accent }}>
                    {activeSlide.chrome?.kicker}
                  </span>
                  <span style={{ display: "inline-flex", gap: "6px", alignItems: "center" }}>
                    {isConfidential && (
                      <span
                        className="canvas-badge"
                        style={{
                          color: tokens.alert,
                          background: tokens.alertTint,
                          border: `1px solid ${tokens.alert}`,
                        }}
                      >
                        {deck.master?.confidentiality}
                      </span>
                    )}
                    {activeSlide.chrome?.badge && (
                      <span
                        className="canvas-badge"
                        style={{
                          color: tokens.navy,
                          background: tokens.surface,
                          border: `1px solid ${tokens.border}`,
                        }}
                      >
                        {activeSlide.chrome.badge}
                      </span>
                    )}
                  </span>
                </div>
                <h1 className="canvas-title" style={{ color: tokens.navy }}>
                  {titleParts.length === 3 ? (
                    <>
                      {titleParts[0]}
                      <span style={{ color: tokens.accent }}>{titleParts[1]}</span>
                      {titleParts[2]}
                    </>
                  ) : (
                    titleParts[0]
                  )}
                </h1>
              </header>

              <div className="canvas-svg" dangerouslySetInnerHTML={{ __html: rendered.svg }} />

              {activeSlide.chrome?.takeaways && activeSlide.chrome.takeaways.length > 0 && (
                <aside
                  className="canvas-takeaways"
                  style={{
                    background: tokens.surface,
                    borderColor: tokens.border,
                    borderLeftColor: tokens.navy,
                  }}
                >
                  {activeSlide.chrome.takeaways.map((tk, i) => (
                    <div key={i} className="takeaway">
                      <strong style={{ color: tokens.navy }}>{tk.lead}</strong> {tk.text}
                    </div>
                  ))}
                </aside>
              )}

              <footer className="canvas-footer" style={{ borderTopColor: tokens.border, color: tokens.muted }}>
                <span>
                  {activeSlide.chrome?.source ? `출처: ${activeSlide.chrome.source}` : ""}
                  {activeSlide.chrome?.note ? ` · ${activeSlide.chrome.note}` : ""}
                </span>
                <span style={{ fontWeight: 700, color: tokens.navy }}>{footerRight}</span>
              </footer>
            </article>

            {showPresentNotes && (
              <div className="present-notes-drawer" data-testid="present-notes-drawer">
                <span className="present-notes-label">발표자 노트 (N)</span>
                <p>
                  {activeSlide.chrome?.speakerNotes?.trim() ||
                    "이 슬라이드에 작성된 발표자 노트가 없습니다. 스튜디오 디자인 탭에서 추가할 수 있습니다."}
                </p>
              </div>
            )}
          </div>

          <div className="present-hud">
            <button
              type="button"
              className="present-hud-btn"
              data-testid="btn-present-prev"
              disabled={activeIdx === 0}
              onClick={() => setActiveIdx((i) => Math.max(0, i - 1))}
            >
              ← 이전
            </button>
            <span className="present-hud-counter" data-testid="present-counter">
              <strong>{String(activeIdx + 1).padStart(2, "0")}</strong> / {deck.slides.length} ·{" "}
              {activeKindLabel}
            </span>
            <button
              type="button"
              className="present-hud-btn"
              data-testid="btn-present-next"
              disabled={activeIdx >= deck.slides.length - 1}
              onClick={() => setActiveIdx((i) => Math.min(deck.slides.length - 1, i + 1))}
            >
              다음 →
            </button>
            <span className="present-hud-sep" />
            <button
              type="button"
              className={`present-hud-btn ${showPresentNotes ? "active" : ""}`}
              data-testid="btn-present-notes"
              onClick={() => setShowPresentNotes((v) => !v)}
            >
              노트 (N)
            </button>
            <button
              type="button"
              className="present-hud-exit"
              data-testid="btn-exit-present"
              onClick={() => setPresenting(false)}
            >
              종료 (ESC)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
