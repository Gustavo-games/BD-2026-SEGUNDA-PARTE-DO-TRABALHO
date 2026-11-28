from servicos.database.conector import DatabaseManager


class EmprestimoDatabase:
    def __init__(self, db_provider=DatabaseManager()) -> None:
        self.db = db_provider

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


    def get_usuariosComMaisAtraso(self, quantidade: int,  biblioteca, usuario):
        query = f"""
            SELECT u.nome,
            COUNT(*) AS qtd_atrasados
            FROM Emprestimo emp
            JOIN Usuario u ON u.CPF = emp.cpf
            WHERE emp.tipo = 'usuario'
            AND emp.data_fim IS NULL
            AND emp.expec_fim < CURRENT_DATE
            """
        
        if biblioteca:
            query += f"AND b.nome = {biblioteca}"

        if usuario:
            query += f"AND u.nome = {usuario}"

        query += """
            GROUP BY u.CPF, u.nome
            ORDER BY qtd_atrasados DESC, u.nome
            LIMIT {quantidade};
        """

        return self.db.execute_select_all(query);


    def get_atrasos(self):
        query = """
            SELECT count(*) FROM emprestimo
            WHERE data_fim IS NULL
            AND expec_fim < CURRENT_DATE;
            """

        return self.db.execute_select_all(query);

    def get_usuariosPendentes(self):
        query = """
            SELECT count(*) FROM emprestimo
            WHERE data_fim IS NULL
            """

        return self.db.execute_select_all(query);

    def get_bibliotecasEnvolvidas(self):
        query = """
            SELECT count(DISTINCT destino) FROM emprestimo
            WHERE data_fim IS NULL
            AND expec_fim < CURRENT_DATE;
            """

        return self.db.execute_select_all(query);
