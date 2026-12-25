import { useEffect, useMemo, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { AppleLogo } from "@phosphor-icons/react/dist/csr/AppleLogo";
import { ArrowRight } from "@phosphor-icons/react/dist/csr/ArrowRight";
import { BookOpen } from "@phosphor-icons/react/dist/csr/BookOpen";
import { Briefcase } from "@phosphor-icons/react/dist/csr/Briefcase";
import { CaretDown } from "@phosphor-icons/react/dist/csr/CaretDown";
import { CheckCircle } from "@phosphor-icons/react/dist/csr/CheckCircle";
import { GitBranch } from "@phosphor-icons/react/dist/csr/GitBranch";
import { GithubLogo } from "@phosphor-icons/react/dist/csr/GithubLogo";
import { MagnifyingGlassPlus } from "@phosphor-icons/react/dist/csr/MagnifyingGlassPlus";
import { Play } from "@phosphor-icons/react/dist/csr/Play";
import { SquaresFour } from "@phosphor-icons/react/dist/csr/SquaresFour";
import { WindowsLogo } from "@phosphor-icons/react/dist/csr/WindowsLogo";
import { X } from "@phosphor-icons/react/dist/csr/X";
import "./styles.css";

type ReleaseAsset = {
  name: string;
  browser_download_url: string;
  size: number;
};

type Release = {
  tag_name: string;
  published_at: string;
  html_url: string;
  assets: ReleaseAsset[];
};

const heroTitle = "从资料，到成果。";

const workspaceScreens = [
  {
    key: "presales",
    label: "售前工作台",
    title: "从客户需求到售前方案"
  },
  {
    key: "project",
    label: "项目协作",
    title: "从项目计划到交付复盘"
  },
  {
    key: "thesis",
    label: "论文导师",
    title: "从选题开题到写作答辩"
  },
  {
    key: "topic-application",
    label: "课题申报",
    title: "从课题建档到申报书导出"
  },
  {
    key: "doc",
    label: "公文",
    title: "起草、检查与润色公文"
  },
  {
    key: "copyright",
    label: "软著",
    title: "整理源码，生成软著材料"
  },
  {
    key: "patent",
    label: "专利",
    title: "挖掘专利点，生成交底书"
  },
  {
    key: "settings",
    label: "配置",
    title: "管理模型、解析与技能配置"
  }
];

const factoryScreens = [
  { key: "chat", label: "开发对话", title: "围绕项目对话，查看执行状态与操作记录。" },
  { key: "tasks", label: "流程任务", title: "按阶段推进需求、设计、开发与测试，跟踪每一步。" },
  { key: "delivery", label: "交付档案", title: "集中查看已确认的阶段文档与代码变更。" },
  { key: "templates", label: "流程模板", title: "选择前端、后端、缺陷修复等标准流程，创建任务。" },
  { key: "resources", label: "资源与配置", title: "统一管理角色、Git 仓库、技能与 MCP、模型与开发执行器。" }
];

const workspaceVersions = [
  { key: "new", label: "启象" },
  { key: "old", label: "守矩" }
];

const usagePages = [
  {
    title: "配置使用说明",
    href: "/guide/use-config.html",
    detail: "完成文本模型、生图模型、文本解析、技能管理和版本检测配置。",
    points: ["文本模型是所有生成功能的前提", "生图未配置时可回退 Mermaid", "word-optimization 可优化 Word 导出格式"]
  },
  {
    title: "技术标书使用说明",
    href: "/guide/use-bid.html",
    detail: "覆盖招标文件上传、解析、生成目录、事实设定、正文生成、扩写编辑和 Word 导出。",
    points: ["支持只解析关键项或完整解析", "目录可自由生成或按评分项对齐", "正文生成后可审计、修复、扩写和导出"]
  }
];

function bytesToSize(bytes: number) {
  const mb = bytes / 1024 / 1024;
  return `${mb.toFixed(1)} MB`;
}

function pickAsset(release: Release, matcher: (asset: ReleaseAsset) => boolean) {
  return release.assets.find(matcher);
}

type InstallerPlatform = "win-x64" | "mac-arm64" | "mac-x64";

type BrowserPlatformData = {
  platform?: string;
  architecture?: string;
  bitness?: string;
  mobile?: boolean;
};

async function detectInstallerPlatform(): Promise<InstallerPlatform | null> {
  const ua = navigator.userAgent;
  if (/Android|iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return null;
  const clientHints = (navigator as Navigator & {
    userAgentData?: {
      getHighEntropyValues(hints: string[]): Promise<BrowserPlatformData>;
    };
  }).userAgentData;

  if (clientHints) {
    try {
      const data = await clientHints.getHighEntropyValues(["architecture", "bitness"]);
      if (data.mobile) return null;
      const architecture = data.architecture?.toLowerCase();
      if (data.platform === "macOS") {
        if (architecture === "arm" || architecture === "arm64") return "mac-arm64";
        if (architecture === "x86" || architecture === "x86_64") return "mac-x64";
        return null;
      }
      if (data.platform === "Windows") {
        if (architecture === "arm" || architecture === "arm64" || data.bitness === "32") return null;
        if ((architecture === "x86" && data.bitness === "64") || architecture === "x86_64") return "win-x64";
      } else if (data.platform) {
        return null;
      }
    } catch {
      // Fall back to explicit architecture tokens when hints are unavailable.
    }
  }

  if (/Windows/i.test(ua) && /Win64|WOW64|x64|amd64/i.test(ua) && !/ARM|aarch64/i.test(ua)) return "win-x64";
  // macOS browsers may report Intel even on Apple Silicon.
  return null;
}

function isRelease(data: unknown): data is Release {
  if (!data || typeof data !== "object") return false;
  const release = data as Release;
  return typeof release.tag_name === "string" && !!release.tag_name
    && typeof release.published_at === "string" && Number.isFinite(Date.parse(release.published_at))
    && typeof release.html_url === "string" && Array.isArray(release.assets)
    && release.assets.every((asset) => typeof asset.name === "string"
      && typeof asset.browser_download_url === "string" && typeof asset.size === "number");
}

function useRelease() {
  const [release, setRelease] = useState<Release | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "cached" | "error">("loading");

  useEffect(() => {
    const controllers: AbortController[] = [];
    let cancelled = false;
    let cached: Release | null = null;
    let fresh = false;
    const cacheKey = "yudu-release-cache-v2";
    try {
      const saved = JSON.parse(localStorage.getItem(cacheKey) || "null");
      if (isRelease(saved?.release)) {
        cached = saved.release;
        const age = Date.now() - saved.fetchedAt;
        fresh = age >= 0 && age < 15 * 60 * 1000;
      }
    } catch {
      // Downloads also work when browser storage is unavailable.
    }

    async function requestRelease(url: string, gitcode = false) {
      const controller = new AbortController();
      controllers.push(controller);
      const timeout = window.setTimeout(() => controller.abort(), 6000);
      try {
        const response = await fetch(url, {
          signal: controller.signal,
          headers: { Accept: "application/json" }
        });
        if (!response.ok) throw new Error("Release service unavailable");
        const raw = await response.json();
        const data: unknown = gitcode ? {
          tag_name: raw.tag_name,
          published_at: raw.created_at,
          html_url: "https://gitcode.com/oleime/YuduBid/releases",
          assets: Array.isArray(raw.assets) ? raw.assets
            .filter((asset: { type?: string }) => asset.type === "attach")
            .map((asset: ReleaseAsset) => ({
              name: asset.name, browser_download_url: asset.browser_download_url, size: asset.size ?? 0
            })) : []
        } : raw;
        if (!isRelease(data) || !data.assets.some((asset) => /\.(exe|dmg)$/i.test(asset.name))) throw new Error("Invalid release");
        return data;
      } finally {
        window.clearTimeout(timeout);
      }
    }

    async function loadRelease() {
      if (cached && fresh) {
        setRelease(cached);
        setStatus("ready");
        return;
      }
      // Offer known installers while checking for updates, even on a slow network.
      let fallback = cached;
      let live = false;
      if (fallback) setRelease(fallback);
      const local = requestRelease("/release.json").then((snapshot) => {
        if (cancelled || live) return;
        if (!fallback || Date.parse(snapshot.published_at) >= Date.parse(fallback.published_at)) {
          fallback = snapshot;
          setRelease(snapshot);
        }
      }).catch(() => { /* The browser cache is still usable offline. */ });
      const providers = [
        { url: "https://api.gitcode.com/api/v5/repos/oleime/YuduBid/releases/latest", gitcode: true },
        { url: "https://api.github.com/repos/liwg1995/YuduBid/releases/latest", gitcode: false }
      ];
      for (const provider of providers) {
        try {
          const data = await requestRelease(provider.url, provider.gitcode);
          if (cancelled) return;
          live = true;
          setRelease(data);
          setStatus("ready");
          try {
            localStorage.setItem(cacheKey, JSON.stringify({ release: data, fetchedAt: Date.now() }));
          } catch {
            // Storage restrictions must not prevent a download.
          }
          return;
        } catch {
          if (cancelled) return;
        }
      }
      await local;
      if (cancelled) return;
      setStatus(fallback ? "cached" : "error");
    }
    void loadRelease();
    return () => {
      cancelled = true;
      controllers.forEach((controller) => controller.abort());
    };
  }, []);

  return { release, status };
}

const bidScreens = [
  {
    key: "bid",
    label: "正文工作台",
    title: "标书目录、正文生成和交付检查在同一条链路完成",
    image: "/assets/ui-bid-writing.webp"
  },
  { key: "bid-config", label: "生成设置", title: "配置生成范围、篇幅、配图和导出样式", image: "/assets/ui-bid-config.webp" },
  { key: "knowledge", label: "知识库", title: "从历史方案提取知识条目，随时回看原文", image: "/assets/ui-knowledge.webp" },
  { key: "duplicate", label: "标书查重", title: "从元数据、目录、正文和图片四个维度比对标书", image: "/assets/ui-duplicate.webp" },
  { key: "anonymous", label: "暗标检查", title: "按预设核查页面、正文格式和身份痕迹", image: "/assets/ui-anonymous.webp" },
  { key: "rejection", label: "废标项检查", title: "并排核对招标要求与投标文件", image: "/assets/ui-rejection.webp" },
  { key: "opportunity", label: "投标机会", title: "筛选公告、研判机会并记录跟进进度", image: "/assets/ui-opportunity.webp" }
];

function TypingTitle() {
  const [visibleCount, setVisibleCount] = useState(heroTitle.length);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: number;

    function type(count: number) {
      setVisibleCount(count);
      timer = window.setTimeout(
        () => type(count === heroTitle.length ? 0 : count + 1),
        count === heroTitle.length ? 4200 : 125
      );
    }

    function syncMotion() {
      window.clearTimeout(timer);
      if (reducedMotion.matches) setVisibleCount(heroTitle.length);
      else type(0);
    }

    syncMotion();
    reducedMotion.addEventListener("change", syncMotion);
    return () => {
      window.clearTimeout(timer);
      reducedMotion.removeEventListener("change", syncMotion);
    };
  }, []);

  return (
    <h1 className="hero-title" aria-label={heroTitle}>
      {Array.from(heroTitle, (character, index) => (
        <span key={index} aria-hidden="true"
          data-pending={index >= visibleCount}
          data-caret={index === Math.max(0, visibleCount - 1)}
          data-start={visibleCount === 0 && index === 0}
          data-complete={visibleCount === heroTitle.length}>
          {character}
        </span>
      ))}
    </h1>
  );
}

function HeroBackground() {
  const video = useRef<HTMLVideoElement>(null);
  const userPaused = useRef(false);
  const [enabled, setEnabled] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setEnabled(!preference.matches);
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const media = video.current;
    if (!media) return;
    let visible = false;
    const sync = () => {
      if (!visible || document.hidden || userPaused.current) media.pause();
      else void media.play().catch(() => {});
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(media);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <>
      <div className="hero-background" aria-hidden="true">
        <video ref={video} muted loop playsInline preload="none"
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}>
          <source media="(max-width: 960px)" src="/assets/hero-background-960.mp4" type="video/mp4" />
          <source src="/assets/hero-background.mp4" type="video/mp4" />
        </video>
      </div>
      <button className="hero-video-toggle" type="button" onClick={() => {
        const media = video.current;
        if (!media) return;
        userPaused.current = !media.paused;
        if (media.paused) void media.play().catch(() => {});
        else media.pause();
      }}>
        {playing ? "暂停背景" : "播放背景"}
      </button>
    </>
  );
}

function ProductFilm() {
  const video = useRef<HTMLVideoElement>(null);
  const playButton = useRef<HTMLButtonElement>(null);
  const restoreFocus = useRef(false);
  const [started, setStarted] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (started) {
      void video.current?.play().catch(() => {
        // Native controls remain available when autoplay is restricted.
      });
      video.current?.focus();
    } else if (restoreFocus.current) {
      playButton.current?.focus();
      restoreFocus.current = false;
    }
  }, [started]);

  function closeFilm() {
    video.current?.pause();
    restoreFocus.current = true;
    setStarted(false);
    setFailed(false);
  }

  return (
    <section id="film" className="product-film" aria-labelledby="film-title">
      <header className="film-heading">
        <p className="eyebrow">产品影片</p>
        <h2 id="film-title">90 秒，<span>看见工作的更多可能。</span></h2>
        <p>从资料整理、方案写作，到软件开发与交付。</p>
      </header>
      <div className="film-frame">
        <video key={started ? "player" : "poster"} ref={video} controls={started} playsInline preload="none" tabIndex={started ? 0 : -1}
          src={started ? "/assets/product-film.mp4" : undefined}
          poster="/assets/product-film-poster.webp"
          aria-label="禹都AI解决方案助手产品宣传片"
          onError={() => setFailed(true)} />
        <button ref={playButton} type="button" className="film-cover" hidden={started}
          onClick={() => setStarted(true)} aria-label="播放禹都AI解决方案助手的90秒产品影片">
          <span className="film-play"><Play weight="fill" aria-hidden="true" /></span>
          <span className="film-cover-title">看见，从想法到成果。</span>
          <span className="film-duration">观看产品影片 · 01:30</span>
        </button>
      </div>
      <div className="film-caption">
        <span>禹都 AI 解决方案助手</span>
        {started ? <button type="button" onClick={closeFilm}>收起影片 ↑</button> : <span>九大工作空间，一段完整旅程。</span>}
      </div>
      {failed && <p role="alert" className="film-error">视频暂时无法播放。<a href="/assets/product-film.mp4">打开视频文件</a></p>}
    </section>
  );
}

function CopyrightYear() {
  const [year, setYear] = useState(() => new Date().getFullYear());
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      clearTimeout(timer);
      const now = new Date();
      setYear(now.getFullYear());
      const nextYear = new Date(now.getFullYear() + 1, 0, 1).getTime();
      timer = setTimeout(update, Math.max(1, Math.min(nextYear - now.getTime(), 86400000)));
    };
    update();
    document.addEventListener("visibilitychange", update);
    return () => { clearTimeout(timer); document.removeEventListener("visibilitychange", update); };
  }, []);
  return year;
}

function App() {
  const { release, status } = useRelease();
  const [detectedPlatform, setDetectedPlatform] = useState<InstallerPlatform | null>(null);
  useEffect(() => {
    let active = true;
    void detectInstallerPlatform().then((platform) => {
      if (active) setDetectedPlatform(platform);
    });
    return () => { active = false; };
  }, []);

  const [downloadOptionsOpen, setDownloadOptionsOpen] = useState(false);
  const downloadPicker = useRef<HTMLDivElement>(null);
  const downloadToggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!downloadOptionsOpen) return;
    const closeOutside = (event: PointerEvent) => {
      if (!downloadPicker.current?.contains(event.target as Node)) setDownloadOptionsOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDownloadOptionsOpen(false);
        downloadToggle.current?.focus();
      }
    };
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [downloadOptionsOpen]);

  const [activeScreen, setActiveScreen] = useState(bidScreens[0]);
  const [activeFactory, setActiveFactory] = useState(factoryScreens[0]);
  const lightbox = useRef<HTMLDialogElement>(null);
  const [preview, setPreview] = useState<{ image: string; label: string } | null>(null);

  function openPreview(image: string, label: string) {
    setPreview({ image, label });
    lightbox.current?.showModal();
  }

  const downloads = useMemo(() => {
    const windows = release && pickAsset(release, (asset) => asset.name.endsWith(".exe") && asset.name.toLowerCase().includes("win") && !/arm64|aarch64|ia32|win32/i.test(asset.name));
    const macArm = release && pickAsset(release, (asset) => asset.name.endsWith(".dmg") && asset.name.toLowerCase().includes("arm64"));
    const macIntel = release && pickAsset(release, (asset) => asset.name.endsWith(".dmg") && asset.name.toLowerCase().includes("x64"));
    return [
      { key: "win-x64", label: "Windows", shortLabel: "Windows", detail: "x64 exe 安装包", icon: WindowsLogo, asset: windows },
      { key: "mac-arm64", label: "macOS", shortLabel: "Mac · Apple 芯片", detail: "Apple 芯片 dmg", icon: AppleLogo, asset: macArm },
      { key: "mac-x64", label: "macOS", shortLabel: "Mac · Intel", detail: "Intel x64 dmg", icon: AppleLogo, asset: macIntel }
    ];
  }, [release]);

  const matchedDownload = downloads.find((item) => item.key === detectedPlatform);
  const downloadHref = matchedDownload?.asset?.browser_download_url ?? "#download";

  const releaseDate = release
    ? new Date(release.published_at).toLocaleDateString("zh-CN", { year: "numeric", month: "2-digit", day: "2-digit" })
    : null;

  return (
    <>
      <nav className="nav" aria-label="网站导航">
        <div className="nav-inner">
          <a className="brand" href="#top">
            <img src="/assets/brand.webp" width="24" height="24" alt="" />
            <span>禹都AI解决方案助手</span>
          </a>
          <div className="nav-links">
            <a href="#showcase"><Briefcase aria-hidden="true" />招投标</a>
            <a href="#features"><SquaresFour aria-hidden="true" />工作空间</a>
            <a href="#usage"><BookOpen aria-hidden="true" />使用指南</a>
            <a href="#source"><GitBranch aria-hidden="true" />开源</a>
          </div>
          <a className="button primary nav-download" href={downloadHref}
            title={matchedDownload?.asset ? `下载适用于当前系统的 ${matchedDownload.shortLabel} 安装包` : "选择安装版本"}>
            {matchedDownload?.asset ? `下载 ${matchedDownload.shortLabel}` : "下载"}
          </a>
        </div>
      </nav>

      <main id="top">
        <section className="hero"
          onPointerMove={(event) => {
            if (event.pointerType !== "mouse" || !matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
            const hero = event.currentTarget;
            const bounds = hero.getBoundingClientRect();
            const x = (event.clientX - bounds.left) / bounds.width - 0.5;
            const y = (event.clientY - bounds.top) / bounds.height - 0.5;
            hero.style.setProperty("--hero-x", `${-x * 56}px`);
            hero.style.setProperty("--hero-y", `${-y * 32}px`);
            hero.style.setProperty("--hero-tilt", `${x * 9}deg`);
          }}
          onPointerLeave={({ currentTarget }) => {
            currentTarget.style.removeProperty("--hero-x");
            currentTarget.style.removeProperty("--hero-y");
            currentTarget.style.removeProperty("--hero-tilt");
          }}>
          <HeroBackground />
          <div className="hero-copy">
            <div className="season-greeting-slot" />
            <p className="eyebrow">禹都 AI 解决方案助手</p>
            <TypingTitle />
            <p className="intro">从文档到软件，一个本地 AI 工作台。</p>
            <div className="actions">
              <div className="download-picker" ref={downloadPicker} onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDownloadOptionsOpen(false);
              }}>
                <div className="download-split">
                  <a className="button primary" href={downloadHref}>
                    {matchedDownload?.asset ? `下载 ${matchedDownload.shortLabel}` : "立即下载"}
                  </a>
                  <button ref={downloadToggle} type="button" className="download-toggle"
                    aria-label="下载其他版本" aria-expanded={downloadOptionsOpen}
                    aria-controls="download-options" onClick={() => setDownloadOptionsOpen(!downloadOptionsOpen)}>
                    <CaretDown size={16} aria-hidden="true" />
                  </button>
                </div>
                {downloadOptionsOpen && (
                  <div id="download-options" className="download-options">
                    <p>下载其他版本</p>
                    {downloads.map((item) => {
                      const Icon = item.icon;
                      return (
                        <a key={item.key}
                          href={item.asset?.browser_download_url ?? "#download"}
                          onClick={() => setDownloadOptionsOpen(false)}>
                          <Icon size={20} aria-hidden="true" />
                          <span><strong>{item.shortLabel}</strong><small>{item.detail}</small></span>
                          {item.key === matchedDownload?.key && <span className="download-option-match">当前系统</span>}
                        </a>
                      );
                    })}
                  </div>
                )}
              </div>
              <a className="button outline" href="#showcase">探索功能</a>
            </div>
          </div>
          <div className="hero-image-frame">
            <img className="hero-image screenshot" src="/assets/ui-workspace.webp" width="2000" height="1167" fetchPriority="high" alt="禹都工作台首页，展示含软件工厂在内的九个业务空间" />
          </div>
        </section>

        <ProductFilm />

        <section id="showcase" className="bid-section">
          <p className="eyebrow">招投标工作流</p>
          <h2>从找机会，到交标书。</h2>
          <p className="intro"><span>研判机会，生成方案。</span><span>复用已有知识，交付前逐项检查。</span></p>
          <div className="screen-controls" role="group" aria-label="选择招投标界面">
            {bidScreens.map((screen) => (
              <button key={screen.key} type="button" aria-pressed={activeScreen.key === screen.key}
                onClick={() => setActiveScreen(screen)}>
                {screen.label}
              </button>
            ))}
          </div>
          <figure className="bid-figure" key={activeScreen.key}>
            <figcaption aria-live="polite">{activeScreen.title}</figcaption>
            <button className="image-trigger" type="button" onClick={() => openPreview(activeScreen.image, activeScreen.label)}
              aria-label={`放大查看${activeScreen.label}`} aria-haspopup="dialog">
              <img className="screenshot" src={activeScreen.image} loading="lazy" width="1800" height="1047" alt={activeScreen.title} />
            </button>
          </figure>
        </section>

        <section id="features" className="workspaces">
          <header className="section-heading">
            <p className="eyebrow">业务空间</p>
            <h2>每项工作，<span>都有自己的工作台。</span></h2>
          </header>
          <div className="workspace-grid">
            <article id="factory" className="workspace factory">
              <span className="factory-edition">仅支持启象</span>
              <h3>软件工厂</h3>
              <p>从需求到开发，让交付有迹可循。</p>
              <div className="screen-controls factory-controls" role="group" aria-label="选择软件工厂界面">
                {factoryScreens.map((screen) => (
                  <button type="button" key={screen.key}
                    aria-pressed={activeFactory.key === screen.key}
                    onClick={() => setActiveFactory(screen)}>
                    {screen.label}
                  </button>
                ))}
              </div>
              <figure className="factory-figure" key={activeFactory.key}>
                <figcaption aria-live="polite">{activeFactory.title}</figcaption>
                <button type="button" className="image-trigger" aria-haspopup="dialog"
                  aria-label={`放大查看软件工厂的${activeFactory.label}界面`}
                  onClick={() => openPreview(`/assets/factory-${activeFactory.key}.webp`, `软件工厂 · ${activeFactory.label} · 启象`)}>
                  <img className="screenshot" src={`/assets/factory-${activeFactory.key}.webp`}
                    loading="lazy" width="1800" height="1055" alt={`软件工厂启象界面 · ${activeFactory.label}`} />
                </button>
              </figure>
            </article>
            {workspaceScreens.map((screen) => (
              <article className="workspace" key={screen.key}>
                <h3>{screen.label}</h3>
                <p>{screen.title}</p>
                <div className="workspace-pair">
                  {workspaceVersions.map(({ key, label }) => {
                    const image = `/assets/compare-${screen.key}-${key}.webp`;
                    return (
                      <button key={key} className="image-trigger" type="button"
                        onClick={() => openPreview(image, `${screen.label} · ${label}`)}
                        aria-label={`放大查看${screen.label}的${label}界面`} aria-haspopup="dialog">
                        <span className="workspace-version">{label}<MagnifyingGlassPlus size={15} aria-hidden="true" /></span>
                        <img className="screenshot" src={image} loading="lazy" alt={`${screen.label}${label}界面`} />
                      </button>
                    );
                  })}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="usage" className="usage">
          <h2>开始使用。</h2>
          <div className="guide-grid">
            {usagePages.map((item) => (
              <a className="guide" href={item.href} key={item.href}>
                <h3>{item.title}</h3>
                <p>{item.detail}</p>
                <ul>{item.points.map((point) => <li key={point}>{point}</li>)}</ul>
                <span className="text-link">查看指南 <ArrowRight size={14} /></span>
              </a>
            ))}
          </div>
        </section>

      <section id="download" className="download">
        <div className="download-copy">
          <h2>获取最新版</h2>
          <p>
            {release ? (
              <>
                <span>{status === "ready" ? "当前最新版本" : "最近可用版本"} <strong>{release.tag_name}</strong></span>{" "}
                <span>· 发布于 {releaseDate}</span>{" "}
                <span className="download-source">下载来源 {release.html_url.includes("gitcode.com") ? "GitCode" : "GitHub"}</span>
                {status === "loading" && "（检查更新中）"}
              </>
            ) : status === "loading" ? (
              "正在获取最新版本…"
            ) : (
              "下载信息暂时不可用，可前往 GitCode 或 GitHub 获取安装包。"
            )}
          </p>
        </div>
        <div className="download-meta">
          <nav id="source" className="repo-links" aria-label="开源仓库">
            <a className="repo-link" href="https://github.com/liwg1995/YuduBid" target="_blank" rel="noreferrer">
              <GithubLogo aria-hidden="true" /> GitHub
            </a>
            <a className="repo-link" href="https://gitcode.com/oleime/YuduBid" target="_blank" rel="noreferrer">
              <GitBranch aria-hidden="true" /> GitCode
            </a>
          </nav>
          <div className="system-match-note" role="status">
            {matchedDownload ? (
              <span className="system-match-confirmation">
                <CheckCircle weight="fill" size={18} aria-hidden="true" />
                <span>已识别 <strong>{matchedDownload.shortLabel}</strong>{!matchedDownload.asset && (status === "loading" ? " · 正在准备下载信息" : " · 可前往发布页下载")}</span>
              </span>
            ) : <><span>请选择适合你电脑的版本。</span>{" "}<span>Mac 可在「关于本机」中查看芯片类型。</span></>}
          </div>
        </div>
        <div className="download-grid">
          {downloads.map((item) => {
            const Icon = item.icon;
            const matched = item.key === matchedDownload?.key;
            return (
              <a
                className={`download-card${matched ? " matched" : ""}`}
                onPointerMove={(event) => {
                  if (!matched || event.pointerType !== "mouse" || !matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
                  const card = event.currentTarget;
                  const bounds = card.getBoundingClientRect();
                  card.style.setProperty("--glow-x", `${event.clientX - bounds.left}px`);
                  card.style.setProperty("--glow-y", `${event.clientY - bounds.top}px`);
                }}
                onPointerLeave={({ currentTarget }) => {
                  currentTarget.style.removeProperty("--glow-x");
                  currentTarget.style.removeProperty("--glow-y");
                }}
                key={`${item.label}-${item.detail}`}
                href={item.asset?.browser_download_url ?? release?.html_url ?? "https://gitcode.com/oleime/YuduBid/releases"}
                target="_blank"
                rel="noreferrer"
              >
                <Icon weight="duotone" />
                <span className="download-title">{item.label}</span>
                <span>{item.detail}</span>
                <small>{item.asset ? bytesToSize(item.asset.size) : status === "loading" ? "正在获取下载地址" : "前往 Release 页面"}</small>
                {matched ? <span className="matched-badge">已匹配当前系统</span> : <ArrowRight className="arrow" />}
              </a>
            );
          })}
        </div>
      </section>

      <footer>
        <span>Copyright © <CopyrightYear /> 禹都一只猫</span>
        <a href={release?.html_url ?? "https://gitcode.com/oleime/YuduBid/releases"} target="_blank" rel="noreferrer">{release?.html_url.includes("github.com") ? "GitHub Releases" : "GitCode Releases"}</a>
      </footer>
      </main>
      <dialog ref={lightbox} className="lightbox" aria-labelledby="preview-title"
        onClose={() => setPreview(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close();
        }}>
        <div className="lightbox-content">
          <div className="lightbox-bar">
            <h2 id="preview-title">{preview?.label}</h2>
            <button type="button" aria-label="关闭图片预览" onClick={() => lightbox.current?.close()}>
              <X aria-hidden="true" />
            </button>
          </div>
          {preview && <img src={preview.image} alt={`${preview.label}界面`} />}
        </div>
      </dialog>
    </>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
