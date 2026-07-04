import { useState, useRef, useCallback } from "react";

export default function useToast(duration = 1800) {
  const [message, setMessage] = useState("");
  const [show, setShow] = useState(false);
  const timerRef = useRef(null);

  const showToast = useCallback(
    (msg) => {
      setMessage(msg);
      setShow(true);
      clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setShow(false), duration);
    },
    [duration]
  );

  return { message, show, showToast };
}
