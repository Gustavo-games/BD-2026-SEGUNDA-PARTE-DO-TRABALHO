from servicos.database.conector import DatabaseManager

class GiroDatabase:
    def __init__(self, db_provider=DatabaseManager()) -> None:
        self.db = db_provider

    def get_consultaEemprestimo(self, biblioteca, livro, data_ini, data_fim):
        query = """
                WITH EM AS (
                    SELECT L.ISBN, L.titulo, BIB.Bib_No, BIB.nome,
                        COUNT(EM.cod_emp) AS emprestimos,
                        COUNT(DISTINCT E.ID) AS exemplares

                    FROM Livro L LEFT JOIN Exemplar E ON E.ISBN = L.ISBN
                    LEFT JOIN Biblioteca BIB ON E.bib_No = BIB.Bib_No
                    LEFT JOIN Emprestimo EM ON EM.id_ex = E.ID
                ‘(if data_fim >= CurrentDate)
                        AND EM.data_ini BETWEEN DATE %(data_inicio)s AND DATE  %(data_fim)s ‘
                ‘if (data_fim<CurrentDate)
                    AND EM.data_ini >= DATE %(data_inicio)s
                    AND EM.data_fim <= DATE %(data_fim)s
                ‘
                    WHERE EM.tipo = ‘usuario’(necessario) 
                AND BIB.nome = %(bib)s -- filtro de biblioteca 
                AND L.titulo LIKE %(livro)s -- filtro de livro

                    GROUP BY L.ISBN, BIB.Bib_No
                ),

                Consultas AS (
                    SELECT L.ISBN, L.titulo, BIB.Bib_No, BIB.nome,
                        COUNT(B.cpf) AS consultas,
                        COUNT(DISTINCT E.ID) AS exemplares

                    FROM Livro L LEFT JOIN Exemplar E ON E.ISBN = L.ISBN
                    LEFT JOIN Biblioteca BIB ON E.bib_No = BIB.Bib_No
                    LEFT JOIN Busca B ON B.ISBN = L.ISBN
                        AND B.bib_No = BIB.Bib_No
                        AND DATE(B.data_hora) BETWEEN DATE %(data_inicio)s
                                                AND DATE %(data_fim)s

                    WHERE BIB.nome = %(bib)s -- filtro de biblioteca
                AND L.titulo LIKE %(livro)s -- filtro de livro

                    GROUP BY L.ISBN, BIB.Bib_No
                )

                SELECT EM.titulo AS Livro, EM.nome AS Biblioteca,
                    EM.emprestimos,
                    C.consultas,
                    EM.exemplares, (EM.emprestimos + C.consultas) AS total
                    (EM.emprestimos + C.consultas)::NUMERIC/ EM.exemplares AS giro

                FROM Emprestimos EM JOIN Consultas C ON EM.ISBN = C.ISBN
                    AND EM.Bib_No = C.Bib_No 

                ORDER BY giro DESC;

        """

        params = {
            "bib": biblioteca,
            "livro": f"%{livro}%" if livro else None,
            "data_inicio": data_ini,
            "data_fim": data_fim
        }

        return self.db.execute_select_all(query, params)

    def get_totalConsultas(self): # Retorna o total de consultas na tabela "busca"
        query = f"""
            SELECT COUNT(*) AS total_consultas
            FROM Busca;

        """    

        return self.db.execute_select_all(query)

    def get_totalEmprestimos(self): # Retorna o total de emprestimos de usuarios em geral
        query = """
            SELECT COUNT(*) AS total_emprestimos
            FROM Emprestimo
            WHERE tipo = 'usuario';
        """

        return self.db.execute_select_all(query, None)

     
    def get_totalExemplares(self): # Retorna o total de exemplares na tabela "Exemplar"
        query = """
            SELECT COUNT(*) AS total_exemplares
            FROM Exemplar;
        """

        return self.db.execute_select_all(query)

    def get_tabelaEmprestimo(self, nomeBiblioteca, livro, ):
        query = """
            SELECT L.titulo AS Livro, BIB.nome AS Biblioteca,
                COUNT(EM.cod_emp) AS emprestimos,
                COUNT(DISTINCT E.ID) AS exemplares, COUNT(EM.cod_emp)::NUMERIC/COUNT(DISTINCT E.ID) AS giro

            FROM Livro L LEFT JOIN Exemplar E ON E.ISBN = L.ISBN
            LEFT JOIN Biblioteca BIB ON E.bib_No = BIB.Bib_No
            LEFT JOIN Emprestimo EM ON EM.id_ex = E.ID
        ‘(if data_fim >= CurrentDate)
                AND EM.data_ini BETWEEN DATE %(data_ini)sAND DATE %(expec_)s ‘
        ‘if (data_fim<CurrentDate)
            AND EM.data_ini >= DATE %(data_ini)s
        AND EM.data_fim <= DATE '%(data_fim)s'
        ‘
            WHERE EM.tipo = ‘usuario’(necessario) 
        AND BIB.nome IN ('nome da biblioteca') -- filtro de biblioteca 
        AND L.titulo LIKE ‘%nome do livro%’ -- filtro de livro

        GROUP BY L.ISBN, BIB.Bib_No"""
        

        return self.db.execute_select_all(query) 

    def get_tabelaConsulta(self, nomeBiblioteca, livro, data_ini, data_fim):
        query = """
            SELECT 
                L.titulo AS Livro, 
                BIB.nome AS Biblioteca,
                COUNT(B.cpf) AS consultas,
                COUNT(DISTINCT E.ID) AS exemplares, 
                ROUND(COUNT(B.cpf)::NUMERIC / NULLIF(COUNT(DISTINCT E.ID), 0), 2) AS media_consultas
            FROM Livro L 
            LEFT JOIN Exemplar E 
                ON E.ISBN = L.ISBN
            LEFT JOIN Biblioteca BIB 
                ON E.bib_No = BIB.Bib_No
            LEFT JOIN Busca B 
                ON B.ISBN = L.ISBN
                AND B.bib_No = BIB.Bib_No
                AND (%(data_inicio)s IS NULL OR DATE(B.data_hora) >= %(data_inicio)s::date)
                AND (%(data_fim)s IS NULL OR DATE(B.data_hora) <= %(data_fim)s::date)
            WHERE (%(bib)s IS NULL OR BIB.nome = ANY(%(bib)s)) -- filtro de biblioteca
            AND (%(livro)s IS NULL OR L.titulo LIKE %(livro)s) -- filtro de livro
            GROUP BY L.ISBN, BIB.Bib_No
            """

        params = {
            "bib": (
                nomeBiblioteca if isinstance(nomeBiblioteca, list) 
                else [nomeBiblioteca]
            ) if nomeBiblioteca else None,

            "livro": f"%{livro}%" if livro else None,
            "data_inicio": data_ini or None,
            "data_fim": data_fim or None
        }
        print("PARAMS ENVIADOS:", params)

        return self.db.execute_select_all(query, params) 

    def get_giro(self):
        query = """
            WITH EMP AS (SELECT COUNT(*) AS total 
            FROM Emprestimo 
            WHERE tipo = 'usuario'),
                CON AS (SELECT COUNT(*) AS total 
            FROM Busca),
                EX AS (SELECT COUNT(*) AS total 
            FROM Exemplar)
            SELECT (EMP.total + CON.total)::numeric / EX.total AS giro_geral
            FROM EMP, CON, EX;
        """
        
        return self.db.execute_select_all(query)