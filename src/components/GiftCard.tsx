import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Gift } from "../types";

const videos = import.meta.glob<string>("../assets/videos/*", { eager: true, query: "?inline", import: "default" });

/** Открытка-сюрприз: появляется сама, а закрытую можно открыть снова кнопкой */
export function GiftCard({ gift }: { gift: Gift }) {
  const [shown, setShown] = useState(true);
  return (
    <>
      <button type="button" className="meme-button" onClick={() => setShown(true)}>
        Открытка от тайного персонажа 💌
      </button>
      {shown && <GiftDialog gift={gift} onClose={() => setShown(false)} />}
    </>
  );
}

function GiftDialog({ gift, onClose }: { gift: Gift; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [opened, setOpened] = useState(false);

  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  return (
    <dialog ref={dialog} className="gift" onCancel={onClose}>
      {opened ? (
        <>
          <div className="frame" style={{ "--ratio": gift.ratio } as CSSProperties}>
            <Video name={gift.video} once={gift.once} />
            {gift.text && <p style={{ top: `${gift.textTop ?? 84}%` }}>{gift.text}</p>}
          </div>
          <button key="done" type="button" className="go" data-main autoFocus onClick={onClose}>
            Вернуться к игре
          </button>
        </>
      ) : (
        <div className="card">
          <div className="envelope" aria-hidden="true">
            💌
          </div>
          <h2>Поздравляем!</h2>
          <p>Вы заработали поздравительную открытку от тайного персонажа</p>
          <button key="open" type="button" className="go" data-main autoFocus onClick={() => setOpened(true)}>
            Открыть
          </button>
        </div>
      )}
    </dialog>
  );
}

function Video({ name, once }: { name: string; once?: boolean }) {
  const file = videos[`../assets/videos/${name}`];
  if (file) return <video src={file} autoPlay loop={!once} playsInline />;
  // YouTube не проигрывается внутри страницы, открытой как файл с диска
  if (location.protocol === "file:")
    return (
      <a href={`https://www.youtube.com/watch?v=${name}`} target="_blank" rel="noreferrer">
        ▶ Открыть видео на YouTube
      </a>
    );
  return (
    <iframe
      title="Видео-открытка"
      src={`https://www.youtube-nocookie.com/embed/${name}?autoplay=1&playsinline=1&rel=0&loop=1&playlist=${name}`}
      allow="autoplay; encrypted-media; fullscreen"
      referrerPolicy="strict-origin-when-cross-origin"
    />
  );
}
