import { ArrowLeftRight, Building2, Info } from "lucide-react";
import { useCallback, useState } from "react";
import { toast } from "sonner";
import { toBook, toLibrary, toTransfer } from "@/api/adapters";
import { libraryApi } from "@/api/library-api";
import { BookName } from "@/components/shared/BookName";
import { EmptyTable } from "@/components/shared/EmptyTable";
import { FormField } from "@/components/shared/FormField";
import { LibrarySelect } from "@/components/shared/LibrarySelect";
import { LoadingIndicator, LoadingTableRow } from "@/components/shared/LoadingIndicator";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel, SectionTitle } from "@/components/shared/Panel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Table } from "@/components/ui/Table";
import { useApi } from "@/hooks/use-api";

export function Transferencias() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [book, setBook] = useState("");
  const [code, setCode] = useState("");
  const [search, setSearch] = useState("");

  const loadLibraries = useCallback(
    async () => (await libraryApi.getLibraries()).map(toLibrary),
    [],
  );
  const loadBooks = useCallback(
    async () => (await libraryApi.getBooks()).map(toBook),
    [],
  );
  const {
    data: libraries = [],
    loading: librariesLoading,
    error: librariesError,
  } = useApi(loadLibraries);
  const {
    data: books = [],
    loading: booksLoading,
    error: booksError,
  } = useApi(loadBooks);

  const selectedFrom = from || libraries[0]?.name || "";
  const selectedTo = to || libraries[1]?.name || libraries[0]?.name || "";
  const selectedTitle = book || books[0]?.title || "";
  const lookupTitle = search || books[0]?.title || "";
  const fromLibrary = libraries.find((item) => item.name === selectedFrom);
  const destinationLibrary = libraries.find(
    (item) => item.name === selectedTo,
  );
  const selectedBook = books.find((item) => item.title === selectedTitle);
  const lookupBook = books.find((item) => item.title === lookupTitle);
  const loadCopyIds = useCallback(
    async () =>
      selectedBook && fromLibrary
        ? libraryApi.getCopyIds(selectedBook.isbn, fromLibrary.id)
        : [],
    [fromLibrary, selectedBook],
  );
  const loadTransfers = useCallback(
    async () =>
      (
        await libraryApi.getTransfers(fromLibrary?.id)
      ).map(toTransfer),
    [fromLibrary?.id],
  );
  const loadAvailability = useCallback(
    async () =>
      lookupBook ? libraryApi.getActiveCopies(lookupBook.title) : [],
    [lookupBook],
  );
  const {
    data: copyIds = [],
    loading: copyIdsLoading,
    error: copyIdsError,
    reload: reloadCopyIds,
  } = useApi(loadCopyIds);
  const {
    data: transfers = [],
    loading: transfersLoading,
    error: transfersError,
    reload: reloadTransfers,
  } = useApi(loadTransfers);
  const {
    data: availability = [],
    loading: availabilityLoading,
    error: availabilityError,
  } = useApi(loadAvailability);
  const current = copyIds.some((item) => item.id_exemplar === code)
    ? code
    : copyIds[0]?.id_exemplar ?? "";
  const error =
    librariesError ??
    booksError ??
    copyIdsError ??
    transfersError ??
    availabilityError;

  return (
    <>
      <PageHeader
        title="Transferência"
        description="Movimente exemplares entre bibliotecas e acompanhe o histórico."
      />
      {error && (
        <Panel className="p-4 mb-4 text-red-600">
          Não foi possível carregar os dados da transferência: {error.message}
        </Panel>
      )}
      <Panel className="p-4 mb-5">
        <h2 className="text-base font-semibold">Nova transferência</h2>
        <p className="text-sm text-muted mt-1 mb-4">
          Selecione a rota e o exemplar que será movimentado.
        </p>
        <div className="grid sm:grid-cols-2 gap-4">
          <FormField label="Biblioteca de Origem">
            <LibrarySelect
              libraries={libraries}
              value={selectedFrom}
              onChange={setFrom}
              includeAll={false}
              loading={librariesLoading}
            />
          </FormField>
          <FormField label="Biblioteca de Destino">
            <LibrarySelect
              libraries={libraries}
              value={selectedTo}
              onChange={setTo}
              includeAll={false}
              loading={librariesLoading}
            />
          </FormField>
          <FormField label="Livro">
            <Select
              value={selectedTitle}
              onChange={setBook}
              options={booksLoading ? ["Carregando..."] : books.map((item) => item.title)}
              disabled={booksLoading}
            />
            <span className="sub">
              {booksLoading || copyIdsLoading ? (
                <LoadingIndicator label="Buscando exemplares" size={14} />
              ) : (
                `${copyIds.length} exemplares encontrados na biblioteca de origem`
              )}
            </span>
          </FormField>
          <FormField label="Exemplar Específico">
            <Select
              value={current}
              onChange={setCode}
              disabled={copyIdsLoading}
              options={
                copyIdsLoading
                  ? ["Carregando..."]
                  : copyIds.length
                  ? copyIds.map((item) => item.id_exemplar)
                  : ["Nenhum disponível"]
              }
            />
          </FormField>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
          <div className="flex gap-2 bg-slate-100 p-3 rounded text-primary text-xs">
            <Info size={15} />
            A transferência será registrada no servidor para {selectedTo}.
          </div>
          <Button
            disabled={
              !current ||
              !fromLibrary ||
              !destinationLibrary ||
              selectedFrom === selectedTo
            }
            onClick={async () => {
              if (!current || !fromLibrary || !destinationLibrary) return;
              const expected = new Date();
              expected.setDate(expected.getDate() + 7);
              try {
                await libraryApi.createTransfer({
                  loanCode: `TR-${Date.now()}`,
                  copyId: current,
                  originId: fromLibrary.id,
                  destinationId: destinationLibrary.id,
                  expectedEnd: expected.toISOString().slice(0, 10),
                });
                setCode("");
                reloadCopyIds();
                reloadTransfers();
                toast.success("Transferência registrada");
              } catch {
                toast.error("Não foi possível registrar a transferência");
              }
            }}
          >
            <ArrowLeftRight size={15} />
            Confirmar Transferência
          </Button>
        </div>
      </Panel>
      <div className="grid lg:grid-cols-2 gap-4">
        <Panel>
          <SectionTitle
            title="Histórico recente de transferências"
            description="Últimas movimentações na rede"
          />
          <Table headers={["Livro", "Tombo", "Origem → Destino", "Data/Hora", "Status"]}>
            {transfersLoading ? (
              <LoadingTableRow colSpan={5} label="Carregando transferências..." />
            ) : transfers.map((item, index) => (
              <tr key={`${item.copyId}-${item.createdAt}-${index}`}>
                <td><BookName title={item.title} /></td>
                <td>{item.copyId}</td>
                <td>{item.origin} → {item.destination}</td>
                <td>{new Date(item.createdAt).toLocaleString("pt-BR")}</td>
                <td><Badge tone="green">Concluída</Badge></td>
              </tr>
            ))}
            {!transfersLoading && !transfers.length && <EmptyTable />}
          </Table>
        </Panel>
        <Panel>
          <SectionTitle
            title="Consultar exemplares por biblioteca"
            description="Pesquise um livro por título"
          />
          <div className="px-4 pb-4">
            <Select
              value={lookupTitle}
              onChange={setSearch}
              options={booksLoading ? ["Carregando..."] : books.map((item) => item.title)}
              disabled={booksLoading}
            />
          </div>
          <div className="px-4 pb-3 flex justify-between">
            <b className="text-xs">Disponibilidade por biblioteca</b>
            <Badge>
              {availabilityLoading ? (
                <LoadingIndicator label="Consultando" size={14} />
              ) : (
                `${availability.reduce(
                  (sum, item) => sum + Number(item.exemplares_ativos),
                  0,
                )} disponíveis`
              )}
            </Badge>
          </div>
          <Table headers={["Biblioteca", "Exemplares disponíveis"]}>
            {availabilityLoading ? (
              <LoadingTableRow colSpan={2} label="Consultando bibliotecas..." />
            ) : availability.map((item) => (
              <tr key={item.biblioteca}>
                <td>
                  <Building2 size={14} className="inline mr-2" />
                  {item.biblioteca}
                </td>
                <td>
                  <Badge tone={Number(item.exemplares_ativos) ? "green" : "gray"}>
                    {item.exemplares_ativos} exemplares
                  </Badge>
                </td>
              </tr>
            ))}
          </Table>
          <div className="p-4 sub">
            {availabilityLoading ? (
              <LoadingIndicator label="Consultando bibliotecas..." />
            ) : (
              `${availability.length} bibliotecas consultadas`
            )}
          </div>
        </Panel>
      </div>
    </>
  );
}
