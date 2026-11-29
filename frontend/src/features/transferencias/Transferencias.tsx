import { ArrowLeftRight, Building2, Info } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { BookName } from "@/components/shared/BookName";
import { EmptyTable } from "@/components/shared/EmptyTable";
import { FormField } from "@/components/shared/FormField";
import { LibrarySelect } from "@/components/shared/LibrarySelect";
import { PageHeader } from "@/components/shared/PageHeader";
import { Panel, SectionTitle } from "@/components/shared/Panel";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { Table } from "@/components/ui/Table";
import { books, libraries } from "@/mocks/library";
import { useLibraryStore } from "@/stores/library-store";

export function Transferencias() {
  const copies = useLibraryStore((state) => state.copies);
  const transfers = useLibraryStore((state) => state.transfers);
  const transfer = useLibraryStore((state) => state.transfer);
  const [from, setFrom] = useState("Central");
  const [to, setTo] = useState("Campus Norte");
  const [book, setBook] = useState("O Cortiço");
  const [code, setCode] = useState("");
  const [search, setSearch] = useState("Dom Casmurro");
  const selected = books.find((item) => item.title === book)!;
  const available = copies.filter(
    (copy) => copy.book === selected.id && copy.library === from && copy.free,
  );
  const current =
    available.find((copy) => copy.id === code)?.id || available[0]?.id || "";
  const lookup = books.find((item) => item.title === search)!;
  return (
    <>
      <PageHeader
        title="Transferência"
        description="Movimente exemplares entre bibliotecas e acompanhe o histórico."
        breadcrumb="Circulação / Transferência"
      />
      <Panel className="p-4 mb-5">
        <h2 className="font-semibold">Nova transferência</h2>
        <p className="sub mt-1 mb-4">
          Selecione a rota e o exemplar que será movimentado.
        </p>
        <div className="grid sm:grid-cols-2 gap-4">
          <FormField label="Biblioteca de Origem">
            <LibrarySelect value={from} onChange={setFrom} includeAll={false} />
          </FormField>
          <FormField label="Biblioteca de Destino">
            <LibrarySelect value={to} onChange={setTo} includeAll={false} />
          </FormField>
          <FormField label="Livro">
            <Select
              value={book}
              onChange={setBook}
              options={books.map((item) => item.title)}
            />
            <span className="sub">
              {available.length} exemplares disponíveis na biblioteca de origem
            </span>
          </FormField>
          <FormField label="Exemplar Específico">
            <Select
              value={current}
              onChange={setCode}
              options={
                available.length
                  ? available.map((copy) => copy.id)
                  : ["Nenhum disponível"]
              }
            />
          </FormField>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 mt-4">
          <div className="flex gap-2 bg-slate-100 p-3 rounded text-primary text-xs">
            <Info size={15} />
            Ao confirmar, a biblioteca vinculada ao exemplar será atualizada
            para {to}.
          </div>
          <Button
            disabled={!current || from === to}
            onClick={() => {
              transfer(current, to);
              toast.success("Transferência concluída");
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
          <Table
            headers={[
              "Livro",
              "Tombo",
              "Origem → Destino",
              "Data/Hora",
              "Status",
            ]}
          >
            {transfers.length ? (
              transfers.map((item) => (
                <tr key={item.id}>
                  <td>
                    <BookName id={item.book} />
                  </td>
                  <td>{item.code}</td>
                  <td>
                    {item.from} → {item.to}
                  </td>
                  <td>{new Date(item.date).toLocaleString("pt-BR")}</td>
                  <td>
                    <Badge tone="green">Concluída</Badge>
                  </td>
                </tr>
              ))
            ) : (
              <EmptyTable />
            )}
          </Table>
        </Panel>
        <Panel>
          <SectionTitle
            title="Consultar exemplares por biblioteca"
            description="Pesquise um livro por título"
          />
          <div className="px-4 pb-4">
            <Select
              value={search}
              onChange={setSearch}
              options={books.map((item) => item.title)}
            />
          </div>
          <div className="px-4 pb-3 flex justify-between">
            <b className="text-xs">Disponibilidade por biblioteca</b>
            <Badge>
              {
                copies.filter((copy) => copy.book === lookup.id && copy.free)
                  .length
              }{" "}
              disponíveis
            </Badge>
          </div>
          <Table headers={["Biblioteca", "Exemplares disponíveis"]}>
            {libraries.map((library) => {
              const count = copies.filter(
                (copy) =>
                  copy.book === lookup.id &&
                  copy.library === library &&
                  copy.free,
              ).length;
              return (
                <tr key={library}>
                  <td>
                    <Building2 size={14} className="inline mr-2" />
                    {library}
                  </td>
                  <td>
                    <Badge tone={count ? "green" : "gray"}>
                      {count} exemplares
                    </Badge>
                  </td>
                </tr>
              );
            })}
          </Table>
          <div className="p-4 sub">3 bibliotecas consultadas</div>
        </Panel>
      </div>
    </>
  );
}
