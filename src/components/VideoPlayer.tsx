 "use client";
import { useEffect, useRef, useState } from "react";
import Hls from "hls.js";

export default function VideoPlayer({ src }: { src?: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [message, setMessage] = useState("Menunggu sumber playback…");
  useEffect(() => {
    const el = video.current;
    if (!el || !src) return;
    if (el.canPlayType("application/vnd.apple.mpegurl")) {
      el.src = src; setMessage("Stream siap diputar."); return;
    }
    if (Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true });
      hls.loadSource(src); hls.attachMedia(el);
      hls.on(Hls.Events.MANIFEST_PARSED, () => setMessage("Stream siap diputar."));
      hls.on(Hls.Events.ERROR, (_event, data) => { if (data.fatal) setMessage("Stream gagal dimuat. Coba muat ulang."); });
      return () => hls.destroy();
    }
    setMessage("Browser ini tidak mendukung HLS.");
  }, [src]);
  return <div className="video-wrap">
    {src ? <video ref={video} controls playsInline /> : <div className="video-empty"><span className="pulse" />{message}</div>}
    {src && <small className="player-note">{message}</small>}
  </div>;
}