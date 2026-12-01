from datetime import date, datetime

from servicos.database.conector import DatabaseManager


class GiroDatabase:
    def __init__(self, db_provider: DatabaseManager | None = None) -> None:
        self.db = db_provider if db_provider is not None else DatabaseManager()

    def get_consultaEemprestimo(self, biblioteca, livro, data_ini, data_fim): # TABELA CONSULTA+EMPRESTIMO
        hoje = date.today()

        if isinstance(data_fim, str) and data_fim:
            data_fim_dt = datetime.strptime(data_fim, "%Y-%m-%d").date()
        else:
            data_fim_dt = data_fim

        # Filtro de data dos emprestimos (entra no LEFT JOIN de Emprestimo)
        if data_ini and data_fim_dt and data_fim_dt >= hoje:
            filtro_emprestimo = "AND EM.data_ini BETWEEN %(data_inicio)s AND %(data_fim)s"
        elif data_ini and data_fim_dt and data_fim_dt < hoje:
            filtro_emprestimo = "AND EM.data_ini >= %(data_inicio)s AND EM.data_fim <= %(data_fim)s"
        else:
            filtro_emprestimo = ""

        # Filtro de data das consultas (entra no LEFT JOIN de Busca)
        if data_ini and data_fim_dt:
            filtro_busca = "AND DATE(B.data_hora) BETWEEN %(data_inicio)s AND %(data_fim)s"
        else:
            filtro_busca = ""

        query = f"""
            WITH Emprestimos AS (
                SELECT L.ISBN, L.titulo, BIB.Bib_No, BIB.nome,
                    COUNT(EM.cod_emp) AS emprestimos,
                    COUNT(DISTINCT E.ID) AS exemplares

                FROM Livro L JOIN Exemplar E ON E.ISBN = L.ISBN
                JOIN Biblioteca BIB ON E.bib_No = BIB.Bib_No
                LEFT JOIN Emprestimo EM ON EM.id_ex = E.ID
                    AND EM.tipo = 'usuario' -- necessario
                    {filtro_emprestimo}

                WHERE (%(bib)s IS NULL OR BIB.nome = %(bib)s) -- filtro de biblioteca
                AND (%(livro)s IS NULL OR L.titulo ILIKE %(livro)s) -- filtro de livro

                GROUP BY L.ISBN, L.titulo, BIB.Bib_No, BIB.nome
            ),

            Consultas AS (
                SELECT L.ISBN, L.titulo, BIB.Bib_No, BIB.nome,
                    COUNT(B.cpf) / COUNT(DISTINCT E.ID) AS consultas,
                    COUNT(DISTINCT E.ID) AS exemplares

                FROM Livro L JOIN Exemplar E ON E.ISBN = L.ISBN
                JOIN Biblioteca BIB ON E.bib_No = BIB.Bib_No
                LEFT JOIN Busca B ON B.ISBN = L.ISBN
                    AND B.bib_No = BIB.Bib_No
                    {filtro_busca}

                WHERE (%(bib)s IS NULL OR BIB.nome = %(bib)s) -- filtro de biblioteca
                AND (%(livro)s IS NULL OR L.titulo ILIKE %(livro)s) -- filtro de livro

                GROUP BY L.ISBN, L.titulo, BIB.Bib_No, BIB.nome
            )

            SELECT EM.titulo AS Livro, EM.nome AS Biblioteca,
                EM.emprestimos,
                C.consultas,
                EM.exemplares,
                (EM.emprestimos + C.consultas) AS total,
                (EM.emprestimos + C.consultas) * 1.0 / EM.exemplares AS giro

            FROM Emprestimos EM JOIN Consultas C ON EM.ISBN = C.ISBN
                AND EM.Bib_No = C.Bib_No

            ORDER BY giro DESC;
        """

        params = {
            "bib": biblioteca or None,
            "livro": f"%{livro}%" if livro else None,
            "data_inicio": data_ini or None,
            "data_fim": data_fim_dt,
        }

        return self.db.execute_select_all(query, params)

    def get_totalConsultas(self): # Retorna o total de consultas na tabela "busca"
        query = """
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

    def get_tabelaEmprestimo(self, nomeBiblioteca, livro, data_ini, data_fim):
        hoje = date.today()

        # Converte data_fim para date caso venha como string "YYYY-MM-DD"
        if isinstance(data_fim, str) and data_fim:
            data_fim_dt = datetime.strptime(data_fim, "%Y-%m-%d").date()
        else:
            data_fim_dt = data_fim

        # Condição de data dentro do LEFT JOIN de Emprestimo
        if data_ini and data_fim_dt and data_fim_dt >= hoje:
            filtro_data = "AND EM.data_ini BETWEEN %(data_ini)s AND %(data_fim)s"
        elif data_ini and data_fim_dt and data_fim_dt < hoje:
            filtro_data = "AND EM.data_ini >= %(data_ini)s AND EM.data_fim <= %(data_fim)s"
        else:
            filtro_data = ""

        query = f"""
            SELECT L.titulo AS Livro, BIB.nome AS Biblioteca,
                COUNT(EM.cod_emp) AS emprestimos,
                COUNT(DISTINCT E.ID) AS exemplares,
                COUNT(EM.cod_emp) * 1.0 / COUNT(DISTINCT E.ID) AS giro

            FROM Livro L JOIN Exemplar E ON E.ISBN = L.ISBN
            JOIN Biblioteca BIB ON E.bib_No = BIB.Bib_No
            LEFT JOIN Emprestimo EM ON EM.id_ex = E.ID
                AND EM.tipo = 'usuario' -- necessario
                {filtro_data}

            WHERE (%(biblioteca)s IS NULL OR BIB.nome ILIKE %(biblioteca)s) -- filtro de biblioteca
            AND (%(livro)s IS NULL OR L.titulo ILIKE %(livro)s) -- filtro de livro

            GROUP BY L.ISBN, L.titulo, BIB.Bib_No, BIB.nome
            ORDER BY giro DESC, L.titulo;
        """

        params = {
            "biblioteca": f"%{nomeBiblioteca}%" if nomeBiblioteca else None,
            "livro": f"%{livro}%" if livro else None,
            "data_ini": data_ini or None,
            "data_fim": data_fim_dt,
        }

        return self.db.execute_select_all(query, params)

    def get_tabelaConsulta(self, nomeBiblioteca, livro, data_ini, data_fim):
        # Filtro de data das consultas (entra no LEFT JOIN de Busca)
        if data_ini and data_fim:
            filtro_busca = "AND DATE(B.data_hora) BETWEEN %(data_inicio)s AND %(data_fim)s"
        else:
            filtro_busca = ""

        query = f"""
            SELECT L.titulo AS Livro, BIB.nome AS Biblioteca,
                COUNT(B.cpf) / COUNT(DISTINCT E.ID) AS consultas,
                COUNT(DISTINCT E.ID) AS exemplares,
                (COUNT(B.cpf) / COUNT(DISTINCT E.ID)) * 1.0 / COUNT(DISTINCT E.ID) AS media_consultas

            FROM Livro L JOIN Exemplar E ON E.ISBN = L.ISBN
            JOIN Biblioteca BIB ON E.bib_No = BIB.Bib_No
            LEFT JOIN Busca B ON B.ISBN = L.ISBN
                AND B.bib_No = BIB.Bib_No
                {filtro_busca}

            WHERE (%(bib)s IS NULL OR BIB.nome = ANY(%(bib)s)) -- filtro de biblioteca
            AND (%(livro)s IS NULL OR L.titulo LIKE %(livro)s) -- filtro de livro

            GROUP BY L.ISBN, L.titulo, BIB.Bib_No, BIB.nome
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
