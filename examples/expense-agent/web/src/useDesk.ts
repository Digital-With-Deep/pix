import { useCallback, useEffect, useRef, useState } from "react";
import type { Act, Backend, DeskState } from "./api.ts";

export function useDesk(backend: Backend) {
  const [desk, setDesk] = useState<DeskState>();
  const [lost, setLost] = useState(false);
  const [note, setNote] = useState("");
  const lastPress = useRef(0);

  const refresh = useCallback(async () => {
    try { setDesk(await backend.read()); setLost(false); } catch { setLost(true); }
  }, [backend]);

  useEffect(() => {
    let on = true;
    let timer: ReturnType<typeof setTimeout>;
    const again = async () => { await refresh(); if (on) timer = setTimeout(again, 700); };
    void again();
    return () => { on = false; clearTimeout(timer); };
  }, [refresh]);

  /** Do something, then show how things stand. Returns whether it counted. */
  async function press(act: () => Promise<unknown>, tooLate = ""): Promise<boolean> {
    try {
      const counted = (await act()) !== false;
      setNote(counted ? "" : tooLate);
      await refresh();
      return counted;
    } catch (error) {
      setNote(error instanceof Error && error.message ? error.message : "That didn't go through. Try it again.");
      return false;
    }
  }

  /** A second answer inside half a second is ignored, so it can't land on the next expense. */
  async function answer(id: string, act: Act, reason?: string) {
    if (Date.now() - lastPress.current < 500) return false;
    lastPress.current = Date.now();
    return press(() => backend.answer(id, act, reason), "Someone else answered that one first.");
  }

  return {
    desk, lost, note, answer, refresh,
    start: () => press(backend.start), pause: () => press(backend.pause),
    startOver: () => press(backend.startOver, "Some expenses are still being worked on."),
    stop: (id: string) => press(() => backend.stop(id), "That one has already gone out."),
    lookAgain: (id: string) => press(() => backend.lookAgain(id), "Someone else has already brought it back."),
  };
}
