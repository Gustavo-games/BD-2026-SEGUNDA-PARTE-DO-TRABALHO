from servicos.database.conector import DatabaseManager


class FilaDatabase:
    def __init__(self, db_provider=DatabaseManager()) -> None:
        self.db = db_provider

    def post_espera(self, Biblioteca, isbn, cpf): # Insere um usuario na fila de espera
        post = f"""
            INSERT INTO Fila_Espera (bib_No, ISBN, cpf, data_hora)
            VALUES (%(bib)s, %(isbn)s, %(cpf)s, NOW())
        """

        params = {
            "bib" : Biblioteca,
            "isbn": isbn,
            "cpf": cpf
        }

        return self.db.execute_select_all(post,params)

    def get_maioresFilas(self, biblioteca, limite): #  Maiores filas de uma biblioteca (tamanho + nome do livro)


        query = """
            SELECT l.titulo  AS livro,
                COUNT(*)  AS tamanho_fila
            FROM Fila_Espera f
            JOIN Livro l ON l.ISBN = f.ISBN
            WHERE (%(bib)s IS NULL OR f.bib_No = %(bib)s -- (filtro de biblioteca)
            GROUP BY l.ISBN, l.titulo 
            ORDER BY tamanho_fila DESC, l.titulo
            LIMIT %(limite)s; -- (Escolher o limite)
        """

        params = {
            "bib" : biblioteca or None,
            "limite" : limite or None
        }


        return self.db.execute_select_all(query, params)

    def get_filaBiblioteca(self, biblioteca): # Fila atual de uma biblioteca, agrupada por livro, ordenada por data/hora ascendente (posição = ordem de chegada)

        query = """
            SELECT l.titulo AS livro,
                u.nome AS usuario,
                f.data_hora
            FROM Fila_Espera f JOIN Livro   l ON l.ISBN = f.ISBN
            JOIN Usuario u ON u.CPF  = f.cpf
            WHERE f.bib_No = %(bib)s (filtro de biblioteca)
            ORDER BY l.titulo, f.data_hora ASC;

        """

        params = {
            "bib" : biblioteca or None
        }

        return self.db.execute_select_all(query)
        