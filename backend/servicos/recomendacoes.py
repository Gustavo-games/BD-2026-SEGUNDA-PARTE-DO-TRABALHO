from servicos.database.conector import DatabaseManager


class BibliotecaDatabase:
    def __init__(self, db_provider=DatabaseManager()) -> None:
        self.db = db_provider
            
    # Recomendar 5 livros parecidos com um livro, em uma biblioteca
    # Ordem: mesma categoria > autores em comum > palavras-chave em comum
    # Só retorna livros com exemplares > 0 na biblioteca.
    def get_recomendacoesPorLivro(self, isbn, bibNo): 
        query = """
            WITH cand AS (
            SELECT l.ISBN,
                l.titulo,

                (l.categoria = (SELECT categoria FROM Livro WHERE ISBN = %(isbn)s))::int AS mesma_categoria,

                (SELECT COUNT(*)
                    FROM Autor_Livro a1
                    JOIN Autor_Livro a2 ON a2.autor = a1.autor
                    WHERE a1.ISBN = %(isbn)s AND a2.ISBN = l.ISBN) AS autores_comuns,

                (SELECT COUNT(*)
                    FROM Palavra_Chave p1
                    JOIN Palavra_Chave p2 ON p2.p_chave = p1.p_chave
                    WHERE p1.ISBN = %(isbn)s AND p2.ISBN = l.ISBN) AS palavras_comuns,

                (SELECT COUNT(*)
                    FROM Exemplar x
                    WHERE x.ISBN = l.ISBN AND x.bib_No = %(bibNo)s) AS exemplares

            FROM Livro l
            WHERE l.ISBN <> %(isbn)s
        )
        SELECT ISBN, titulo, mesma_categoria, autores_comuns, palavras_comuns, exemplares
        FROM cand
        WHERE exemplares > 0
        AND (mesma_categoria = 1 OR autores_comuns > 0 OR palavras_comuns > 0)
        ORDER BY mesma_categoria DESC, autores_comuns DESC, palavras_comuns DESC, titulo
        LIMIT 5;
        """

        params = {
            "isbn" : isbn,
            "bibNo" : bibNo
        }

        return self.db.execute_select_all(query, params);
        
    def get_recomendacoesPorUsuario(self, cpf): # : recomendar livros para um CPF
        query = """
                WITH historico AS (
                    SELECT cpf, ISBN FROM Busca
                    UNION
                    SELECT m.cpf, e.ISBN
                    FROM Emprestimo m
                    JOIN Exemplar e ON e.ID = m.id_ex
                    WHERE m.tipo = 'usuario'
                )
                SELECT l.ISBN, l.titulo
                FROM historico h
                JOIN Livro l ON l.ISBN = h.ISBN
                WHERE h.cpf = (
                        -- usuário com mais livros em comum com o CPF informado
                        SELECT cpf
                        FROM historico
                        WHERE cpf <> %(cpf)s
                        AND ISBN IN (SELECT ISBN FROM historico WHERE cpf = %(cpf)s)
                        GROUP BY cpf
                        ORDER BY COUNT(*) DESC, cpf
                        LIMIT 3
                    )
                AND h.ISBN NOT IN (SELECT ISBN FROM historico WHERE cpf = %(cpf)s)
                LIMIT 5;
                """

        params = {
            "cpf" : cpf
        }
                
        return self.db.execute_select_all(query, params);

    def get_buscas(self, data_inicio, data_fim):
        query = """
                
                """
                
        return self.db.execute_select_all(query);

    def post_emprestimo(self, id_exemplar, destino):
        post = f"""
            INSERT INTO emprestimo VALUES (codigo, {id_exemplar}, CURRENT_DATE, CURRENT_DATE + 20, NULL, "biblioteca", {destino});
        """

        return self.db.execute_select_all(post);
        