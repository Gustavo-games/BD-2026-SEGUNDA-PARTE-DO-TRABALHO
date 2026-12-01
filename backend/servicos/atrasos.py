from servicos.database.conector import DatabaseManager


class AtrasosDatabase:
    def __init__(self, db_provider: DatabaseManager | None = None) -> None:
        self.db = db_provider if db_provider is not None else DatabaseManager()

    def get_maioresAtrasos(self, quantidade: int, biblioteca, usuario):
        query = f"""
            SELECT
            l.titulo AS livro,
            ex.ID AS codigo_exemplar,
            u.nome AS usuario,
            b.nome AS biblioteca,
            e.expec_fim AS data_prevista_entrega,
            CURRENT_DATE - e.expec_fim AS dias_atraso
            FROM Emprestimo e
            JOIN Exemplar   ex ON ex.ID    = e.id_ex
            JOIN Livro      l  ON l.ISBN   = ex.ISBN
            JOIN Usuario    u  ON u.CPF    = e.cpf
            JOIN Biblioteca b  ON b.Bib_No = e.destino
            WHERE e.data_fim IS NULL
            AND e.expec_fim < CURRENT_DATE
            """

        if biblioteca:
            query += f"AND b.nome = {biblioteca}"

        if usuario:
            query += f"AND u.nome = {usuario}"

        query += f"""
            ORDER BY dias_atraso DESC
            LIMIT {quantidade};
            """
        
        return self.db.execute_select_all(query)



    def get_countAtrasos(self):
        query = """
             SELECT COUNT(*) AS emprestimos_em_atraso
            FROM Emprestimo
            WHERE tipo = 'usuario'
            AND data_fim IS NULL
            AND expec_fim < CURRENT_DATE;

            """

        return self.db.execute_select_all(query);

    def get_usuariosPendentes(self):
        query = """
            SELECT COUNT(DISTINCT cpf) AS usuarios_com_pendencia
            FROM Emprestimo
            WHERE tipo = 'usuario'
            AND data_fim IS NULL
            AND expec_fim < CURRENT_DATE;
            """

        return self.db.execute_select_all(query);

    def get_atrasosPorEmprestimo(self, bibNo, limite):
        query = """
            SELECT l.titulo AS livro, e.ID AS id_exemplar, u.nome AS usuario,
                b.nome AS biblioteca, m.expec_fim AS expectativa_fim,
                CURRENT_DATE - m.expec_fim  AS dias_atraso
            FROM Emprestimo m JOIN Exemplar  e ON e.ID= m.id_ex
            JOIN Livro l  ON l.ISBN= e.ISBN
            JOIN Usuario u ON u.CPF= m.cpf
            JOIN Biblioteca b ON b.Bib_No = e.bib_No
            WHERE m.tipo = 'usuario'
            AND m.data_fim IS NULL
            AND m.expec_fim < CURRENT_DATE
            AND %(bibNo)s IS NULL OR e.bib_No = %(bibNo)s -- (filtro biblioteca)
            ORDER BY dias_atraso DESC
            LIMIT %(limite)s;
            """

        params = {
            "bibNo": bibNo,
            "limite": limite
        }

        return self.db.execute_select_all(query, params);

    def get_atrasosPorUsuario(self, limite: int,  bibNo, cpf):
        query = """
            SELECT u.nome   AS usuario,
                b.nome   AS biblioteca,
                COUNT(*) AS total_atrasos
            FROM Emprestimo m
            JOIN Exemplar   e ON e.ID     = m.id_ex
            JOIN Usuario    u ON u.CPF    = m.cpf
            JOIN Biblioteca b ON b.Bib_No = e.bib_No
            WHERE m.tipo = 'usuario'
            AND m.data_fim IS NULL
            AND m.expec_fim < CURRENT_DATE
            AND (%(bibNo)s IS NULL OR e.bib_No = %(bibNo)s)
            AND (%(cpf)s IS NULL OR m.cpf = %(cpf)s)
            GROUP BY u.CPF, b.Bib_No
            ORDER BY total_atrasos DESC
            LIMIT %(limite)s;
            """

        params = {
            "bibNo" : bibNo or None,
            "cpf" : cpf or None,
            "limite" : limite or None
        }

        return self.db.execute_select_all(query, params);

