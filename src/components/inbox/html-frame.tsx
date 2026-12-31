"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useAutoLoadImages } from "./image-preference";

const REMOTE_IMAGE =
  /<img[^>]+src\s*=\s*["']?\s*(?:https?:)?\/\/|background\s*=\s*["']?https?:|url\(\s*["']?https?:/i;

function buildDocument(html: string, remoteImages: boolean) {
  const images = remoteImages ? "data: https: http:" : "data:";
  return `<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src ${images}"><meta name="referrer" content="no-referrer"><base target="_blank"><style>body{margin:0;font:15px/1.6 system-ui,sans-serif;color:#17211c;overflow-wrap:anywhere}img{max-width:100%}</style>${html}`;
}

/** Shows a mail's HTML at full height, so the reader pane does the scrolling. */
export function HtmlFrame({ html }: { html: string }) {
  const autoLoad = useAutoLoadImages();
  const [allowed, setAllowed] = useState(false);
  const remoteImages = autoLoad || allowed;
  const frame = useRef<HTMLIFrameElement>(null);

  function fitHeight() {
    const element = frame.current;
    const page = element?.contentDocument?.documentElement;
    if (!element || !page) return;
    element.style.height = "0";
    element.style.height = `${page.scrollHeight}px`;
  }

  function handleLoad() {
    fitHeight();
    frame.current?.contentDocument?.addEventListener("load", fitHeight, true);
  }

  useEffect(() => {
    window.addEventListener("resize", fitHeight);
    return () => window.removeEventListener("resize", fitHeight);
  }, []);

  return (
    <div className="flex flex-col gap-3">
      {!remoteImages && REMOTE_IMAGE.test(html) && (
        <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg bg-panel px-4 py-1 text-sm">
          <span>
            Đã chặn ảnh từ bên ngoài, vì người gửi có thể dùng để biết bạn đã
            mở thư.
          </span>
          <Button variant="text" onClick={() => setAllowed(true)}>
            Hiện ảnh
          </Button>
        </div>
      )}
      {/* Scripts and forms stay blocked. Same-origin access is only for
          measuring the height and must never be combined with allow-scripts. */}
      <iframe
        ref={frame}
        title="Nội dung thư"
        sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"
        srcDoc={buildDocument(html, remoteImages)}
        onLoad={handleLoad}
        className="w-full"
      />
    </div>
  );
}
