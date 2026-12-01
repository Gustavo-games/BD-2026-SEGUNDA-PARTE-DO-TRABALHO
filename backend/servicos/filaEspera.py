from servicos.database.conector import DatabaseManager


class FilaDatabase:
    def __init__(self, db_provider: DatabaseManager | None = None) -> None:
        self.db = db_provider if db_provider is not None else DatabaseManager()

    def post_espera(self, bibNo, isbn, cpf): # Insere um usuario na fila de espera
        post = """
            INSERT INTO Fila_Espera (bib_No, ISBN, cpf, data_hora)
            VALUES (%(bibNo)s, %(isbn)s, %(cpf)s, NOW())
        """

        params = {
            "bibNo" : bibNo,
            "isbn": isbn,
            "cpf": cpf
        }

        return self.db.execute_statement(post,params)

    def get_maioresFilas(self, bibNo, limite): #  Maiores filas de uma biblioteca (tamanho + nome do livro)


        query = """
            SELECT l.titulo  AS livro,
                COUNT(*)  AS tamanho_fila
            FROM Fila_Espera f
            JOIN Livro l ON l.ISBN = f.ISBN
            WHERE (%(bibNo)s IS NULL OR f.bib_No = %(bibNo)s) -- (filtro de biblioteca)
            GROUP BY l.ISBN, l.titulo 
            ORDER BY tamanho_fila DESC, l.titulo
            LIMIT %(limite)s; -- (Escolher o limite)
        """

        params = {
            "bibNo" : bibNo or None,
            "limite" : limite or None
        }


        return self.db.execute_select_all(query, params)

    def get_filaBiblioteca(self, bibNo): # Fila atual de uma biblioteca, agrupada por livro, ordenada por data/hora ascendente (posição = ordem de chegada)

        query = """
            SELECT l.titulo AS livro,
                u.nome AS usuario,
                f.data_hora
            FROM Fila_Espera f JOIN Livro   l ON l.ISBN = f.ISBN
            JOIN Usuario u ON u.CPF  = f.cpf
            WHERE f.bib_No = %(bibNo)s -- (filtro de biblioteca)
            ORDER BY l.titulo, f.data_hora ASC;

        """

        params = {
            "bibNo" : bibNo or None
        }

        return self.db.execute_select_all(query, params)
        