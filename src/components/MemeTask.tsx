import { useEffect, useRef, useState } from "react";
import type { Meme } from "../types";

const images = import.meta.glob<string>("../assets/memes/*", { eager: true, query: "?inline", import: "default" });

/** Кнопка в штрафе, которая открывает мем на весь экран */
export function MemeTask({ meme }: { meme: Meme }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="meme-button" onClick={() => setOpen(true)}>
        Задание с мемом: открыть 👀
      </button>
      {open && <MemeDialog meme={meme} onClose={() => setOpen(false)} />}
    </>
  );
}

function MemeDialog({ meme, onClose }: { meme: Meme; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const node = dialog.current!;
    node.showModal();
    return () => node.close();
  }, []);

  return (
    <dialog ref={dialog} className="meme" onCancel={onClose}>
      <img src={images[`../assets/memes/${meme.image}`]} alt="" />
      <div className="side">
        <h2>{meme.text}</h2>
        {revealed && <p className="big">{meme.answer}</p>}
        <div className="row">
          {revealed ? (
            <button key="done" type="button" className="go" data-main autoFocus onClick={onClose}>
              Готово
            </button>
          ) : (
            <>
              <button key="reveal" type="button" className="go" data-main autoFocus onClick={() => setRevealed(true)}>
                Показать правильный ответ
              </button>
              <button type="button" className="quiet" onClick={onClose}>
                Закрыть
              </button>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
