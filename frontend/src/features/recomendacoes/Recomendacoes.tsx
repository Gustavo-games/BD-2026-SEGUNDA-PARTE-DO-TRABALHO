import { useCallback, useEffect, useMemo, useState } from "react";
import { toLibrary, toRecommendation } from "@/api/adapters";
import { type ActiveCopiesDto, libraryApi } from "@/api/library-api";
import { LibrarySelect } from "@/components/shared/LibrarySelect";
import { LoadingIndicator } from "@/components/shared/LoadingIndicator";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel } from "@/components/shared/Panel";
import { useApi } from "@/hooks/use-api";
import { ALL_LIBRARIES } from "@/lib/constants";
import { LivroCard } from "./LivroCard";

const CURRENT_USER_CPF = import.meta.env.VITE_CURRENT_USER_CPF || "";

export function Recomendacoes() {
  const [library, setLibrary] = useState(ALL_LIBRARIES);
  const [availability, setAvailability] = useState<
    Record<string, ActiveCopiesDto[]>
  >({});
  const [availabilityLoaded, setAvailabilityLoaded] = useState(false);
  const loadLibraries = useCallback(
    async () => (await libraryApi.getLibraries()).map(toLibrary),
    [],
  );
  const loadRecommendations = useCallback(
    async () =>
      (
        await libraryApi.getUserRecommendations(CURRENT_USER_CPF)
      ).map(toRecommendation),
    [],
  );
  const {
    data: libraries = [],
    loading: librariesLoading,
  } = useApi(loadLibraries);
  const {
    data: recommendationsData,
    loading: recommendationsLoading,
    error,
  } = useApi(loadRecommendations);
  const recommendations = useMemo(
    () => recommendationsData ?? [],
    [recommendationsData],
  );

  useEffect(() => {
    if (!recommendationsData?.length) return;

    let active = true;
    Promise.all(
      recommendationsData.map(async (item) => [
        item.isbn,
        await libraryApi.getActiveCopies(item.title),
      ] as const),
    )
      .then((entries) => {
        if (active) setAvailability(Object.fromEntries(entries));
      })
      .catch(() => {
        if (active) setAvailability({});
      })
      .finally(() => {
        if (active) setAvailabilityLoaded(true);
      });
    return () => {
      active = false;
    };
  }, [recommendationsData]);

  const loading =
    recommendationsLoading ||
    Boolean(recommendationsData?.length && !availabilityLoaded);

  const visible = recommendations.filter((item) => {
    const rows = availability[item.isbn] ?? [];
    return rows.some(
      (row) =>
        Number(row.exemplares_ativos) > 0 &&
        (library === ALL_LIBRARIES || row.biblioteca === library),
    );
  });

  return (
    <>
      <PageHeader
        title="Recomendados para você com base no seu histórico"
        description="Novas histórias a partir dos livros que já passaram pela sua estante."
      />
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div className="flex gap-5 items-center">
          <b>{visible.length} sugestões para você</b>
          <span className="text-emerald-700 text-xs">
            Disponíveis para empréstimo
          </span>
        </div>
        <div className="w-64">
          <LibrarySelect
            libraries={libraries}
            value={library}
            onChange={setLibrary}
            loading={librariesLoading}
          />
        </div>
      </div>
      {error && (
        <Panel className="p-4 mb-4 text-red-600">
          Não foi possível carregar recomendações: {error.message}
        </Panel>
      )}
      <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
        {visible.map((recommendation) => (
          <LivroCard
            key={recommendation.isbn}
            recommendation={recommendation}
            library={library}
            availability={availability[recommendation.isbn] ?? []}
            reason="Com base no seu histórico de leituras"
          />
        ))}
      </div>
      {loading && (
        <Panel className="p-10 text-center text-muted">
          <LoadingIndicator label="Carregando recomendações..." size={20} />
        </Panel>
      )}
      {!loading && !visible.length && (
        <Panel className="p-8 text-center sub">
          Nenhuma recomendação disponível nesta biblioteca.
        </Panel>
      )}
    </>
  );
}
