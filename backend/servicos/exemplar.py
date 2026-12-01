from servicos.database.conector import DatabaseManager


class ExemplarDatabase:
    def __init__(self, db_provider: DatabaseManager | None = None) -> None:
        self.db = db_provider if db_provider is not None else DatabaseManager()


    def get_exemplares(self, titulo, bibNo): # Nº de exemplares disponíveis dado nome do livro e biblioteca
        query = """
            SELECT COUNT(*) AS disponiveis
            FROM Exemplar e
            JOIN Livro l ON l.ISBN = e.ISBN
            WHERE  (%(titulo)s IS NULL OR l.titulo ILIKE %(titulo)s)
            AND (%(bibNo)s IS NULL OR e.bib_no = %(bibNo)s)   
            AND NOT EXISTS (SELECT *
                    FROM Emprestimo m
                    WHERE m.id_ex = e.ID AND m.data_fim IS NULL)
        """

        params = {
            "bibNo" : bibNo or None,
            "titulo" : f"%{titulo}%" if titulo else None
        }

        return self.db.execute_select_all(query, params)

    def get_ativos(self, titulo): #  Exemplares ativos dado o nome do livro, agrupado por biblioteca, ordenado por maior quantidade
        query = """
            SELECT b.nome  AS biblioteca,
                COUNT(*)  AS exemplares_ativos
            FROM Exemplar e
            JOIN Livro  l ON l.ISBN  = e.ISBN
            JOIN Biblioteca b ON b.Bib_No = e.bib_No
            WHERE (%(titulo)s IS NULL OR l.titulo ILIKE %(titulo)s)
            AND NOT EXISTS (SELECT * 
                            FROM Emprestimo m
                            WHERE m.id_ex = e.ID AND m.data_fim IS NULL)
            GROUP BY b.Bib_No, b.nome
            ORDER BY exemplares_ativos DESC, b.nome;
        """

        params = {
            "titulo" : f"%{titulo}%" if titulo else None
        }

        return self.db.execute_select_all(query, params)

    
    def get_IDexemplares(self, isbn, bibNo): #  IDs dos exemplares dado um livro (ISBN) e uma biblioteca
        query = """
            SELECT ID AS id_exemplar
            FROM Exemplar E
            WHERE (%(isbn)s IS NULL OR e.ISBN = %(isbn)s)
            AND (%(bibNo)s IS NULL OR e.bib_no = %(bibNo)s)   
            ORDER BY E.ID;
        """

        params = {
            "bibNo" : bibNo or None,
            "isbn" : isbn or None
        }

        return self.db.execute_select_all(query, params)
    
