import { useEffect, useState } from "react";

export function useApi<T>(
  loader: () => Promise<T>,
) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState<Error>();
  const [loading, setLoading] = useState(true);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;

    Promise.resolve()
      .then(() => {
        if (active) {
          setLoading(true);
          setError(undefined);
        }
        return loader();
      })
      .then((result) => {
        if (active) {
          setData(result);
        }
      })
      .catch((reason: unknown) => {
        if (active) {
          setError(
            reason instanceof Error ? reason : new Error("Erro desconhecido"),
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [loader, version]);

  return {
    data,
    error,
    loading,
    reload: () => setVersion((current) => current + 1),
  };
}
