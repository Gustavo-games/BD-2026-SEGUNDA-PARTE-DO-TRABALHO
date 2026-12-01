from servicos.database.conector import DatabaseManager


class BibliotecaDatabase:
    def __init__(self, db_provider: DatabaseManager | None = None) -> None:
        self.db = db_provider if db_provider is not None else DatabaseManager()

    #   Registrar transferência (id_exemplar, origem, destino)
    #   A origem é validada contra Exemplar.bib_No; só insere se o exemplar
    #   está na origem, origem <> destino e o exemplar está disponível.
    #   (cpf fica NULL por causa do CHECK do DDL - ver observações)
    def post_registrarTransferência(self, cod_emp, id_exemplar, bibNo, destino, expec_fim):
        query = """
            INSERT INTO Emprestimo (cod_emp, id_ex, data_ini, expec_fim, tipo, destino)
            SELECT %(cod_emp)s, -- (SELECT MAX(cod_emp::int) + 1 FROM Emprestimo)::varchar, -- (não da para incrementer nesse, não é um inteiro)
                e.ID, CURRENT_DATE, %(expec_fim)s, 'biblioteca', %(destino)s
            FROM Exemplar e
            WHERE e.ID = %(id_exemplar)s
            AND e.bib_No = %(origem)s
            AND %(destino)s <> %(origem)s
            AND NOT EXISTS (SELECT 1 FROM Emprestimo m
                            WHERE m.id_ex = e.ID AND m.data_fim IS NULL)
            RETURNING cod_emp;

        """

        params = {
            "cod_emp" : cod_emp,
            "id_exemplar" : id_exemplar,
            "origem" : bibNo,
            "destino" : destino,
            "expec_fim" : expec_fim
        }

        return self.db.execute_statement(query, params);
        
    def get_transferencias(self, bibNo):
        query = """
            SELECT l.titulo   AS livro,
                e.ID       AS codigo_exemplar,
                bo.nome    AS origem,
                bd.nome    AS destino,
                m.data_ini
            FROM Emprestimo m
            JOIN Exemplar   e  ON e.ID      = m.id_ex
            JOIN Livro      l  ON l.ISBN    = e.ISBN
            JOIN Biblioteca bo ON bo.Bib_No = e.bib_No      -- origem (ver observações)
            JOIN Biblioteca bd ON bd.Bib_No = m.destino
            WHERE m.tipo = 'biblioteca'
            AND (%(bibNo)s IS NULL OR e.bib_No = %(bibNo)s OR m.destino = %(bibNo)s)
            ORDER BY m.data_ini DESC;
            """

        params = {
            "bibNo" : bibNo
        }
                
        return self.db.execute_select_all(query, params);

    def get_bibliotecas(self):
        query = """

        SELECT * FROM biblioteca

        """
        
        return self.db.execute_select_all(query);
  
    def get_livros(self):
        query = """

        SELECT * FROM livro

        """
        
        return self.db.execute_select_all(query);
  
  