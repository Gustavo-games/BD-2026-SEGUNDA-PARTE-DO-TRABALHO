from servicos.database.conector import DatabaseManager


class UsuarioDatabase:
    def __init__(self, db_provider: DatabaseManager | None = None) -> None:
        self.db = db_provider if db_provider is not None else DatabaseManager()

    def get_countAtrasos(self, cpf): # Número de livros em atraso
        query = """
            SELECT COUNT(*) AS livros_em_atraso
            FROM Emprestimo 
            WHERE tipo = 'usuario'
            AND cpf = %(cpf)s
            AND data_fim IS NULL
            AND expec_fim < CURRENT_DATE;
            """

        params = {
            "cpf" : cpf
        }

        return self.db.execute_select_all(query, params);

    def get_maiorAtraso(self, cpf): # Dias de atraso do livro mais atrasado
        query = """
            SELECT CURRENT_DATE - MIN(expec_fim) AS maior_atraso_dias
            FROM Emprestimo
            WHERE tipo = 'usuario'
            AND cpf = %(cpf)s
            AND data_fim IS NULL
            AND expec_fim < CURRENT_DATE
            """

        params = {
            "cpf" : cpf
        }

        return self.db.execute_select_all(query, params)
    
    def get_atrasos(self, cpf, bibNo): # livro, biblioteca, data prevista e dias de atraso (pessoa + biblioteca), ordenado por maior atraso
        query = """
            SELECT l.titulo  AS livro,
                b.nome  AS biblioteca,
                m.expec_fim  AS data_prevista,
                (CURRENT_DATE - m.expec_fim)   AS dias_atraso
            FROM Emprestimo m JOIN Exemplar   e ON e.ID  = m.id_ex
            JOIN Livro  l ON l.ISBN   = e.ISBN
            JOIN Biblioteca b ON b.Bib_No = e.bib_No
            WHERE m.tipo = 'usuario'
                AND m.cpf = %(cpf)s
                AND (%(bibNo)s IS NULL OR e.bib_No = %(bibNo)s)
                AND m.data_fim IS NULL
                AND m.expec_fim < CURRENT_DATE
            ORDER BY dias_atraso DESC;
        """

        params = {
            "cpf": cpf,
            "bibNo": bibNo
        }
        
        return self.db.execute_select_all(query, params)

