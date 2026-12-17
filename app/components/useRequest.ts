import { useEffect, useState } from "react";

export interface RequestState<T> {
  // Lo último que se ha podido cargar: sigue visible mientras llega otra respuesta
  data: T | null;
  error: unknown;
  reload: () => void;
}

// load tiene que venir de useCallback: cada función nueva vuelve a hacer la petición
export function useRequest<T>(load: () => Promise<T>): RequestState<T> {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [attempt, setAttempt] = useState(1);

  useEffect(() => {
    let isCancelled = false;
    load()
      .then((response) => {
        if (isCancelled) return;
        setData(response);
        setError(null);
      })
      .catch((reason: unknown) => {
        if (!isCancelled) setError(reason);
      });
    return () => {
      isCancelled = true;
    };
  }, [load, attempt]);

  return { data, error, reload: () => setAttempt((previous) => previous + 1) };
}
