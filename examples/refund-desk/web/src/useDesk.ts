import { useCallback, useEffect, useRef, useState } from "react";
import type { Act, Backend, DeskState } from "./desk.ts";

export function useDesk(backend: Backend) {
  const [desk, setDesk] = useState<DeskState>();
  const [lost, setLost] = useState(false);
  const [note, setNote] = useState("");
  const lastPress = useRef(0);

  const refresh = useCallback(async () => {
    try { setDesk(await backend.read()); setLost(false); } catch { setLost(true); }
  }, [backend]);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const again = async () => { await refresh(); timer = setTimeout(again, 700); };
    let on = true;
    void refresh().then(() => { if (on) timer = setTimeout(again, 700); });
    return () => { on = false; clearTimeout(timer); };
  }, [refresh]);

  /** Do something, then show how things stand. Returns whether it counted. */
  async function press(act: () => Promise<boolean | void>, tooLate = ""): Promise<boolean> {
    try {
      const counted = (await act()) !== false;
      setNote(counted ? "" : tooLate);
      await refresh();
      return counted;
    } catch { setLost(true); return false; }
  }

  /** A second answer inside half a second is ignored, so it can't land on the next request. */
  async function decide(order: string, act: Act, reason?: string) {
    if (Date.now() - lastPress.current < 500) return false;
    lastPress.current = Date.now();
    return press(() => backend.decide(order, act, reason), "Someone else answered that one first.");
  }

  function setLimit(limit: number) {
    setDesk((d) => d && { ...d, limit });
    void press(() => backend.setLimit(limit));
  }

  return {
    desk, lost, note, decide, setLimit,
    start: () => press(backend.start), pause: () => press(backend.pause), startOver: () => press(backend.startOver),
    stop: (order: string) => press(() => backend.stop(order), "That one has already left."),
  };
}
