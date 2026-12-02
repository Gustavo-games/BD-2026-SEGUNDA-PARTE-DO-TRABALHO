from typing import Any
from psycopg2.extras import DictCursor
from psycopg2.pool import ThreadedConnectionPool


connection_pool = ThreadedConnectionPool(
    minconn=1,
    maxconn=10,
    dbname="Biblioteca",
    user="postgres",
    password="pedro123",
    host="localhost",
    port=5432,
)


def close_connection_pool() -> None:
    connection_pool.closeall()


class DatabaseManager:
    "Classe de Gerenciamento do database"

    def execute_statement(self, statement: str, params: dict[str, Any]) -> bool:
        "Usado para Inserções, Deleções, Alter Tables"
        conn = connection_pool.getconn()

        try:
            with conn.cursor() as cursor:
                cursor.execute(statement, params)
            conn.commit()
            return True
        except Exception as e:
            print("ERRO SQL:", e)
            conn.rollback()
            raise
        finally:
            connection_pool.putconn(conn, close=bool(conn.closed))

    def execute_select_all(self, query: str, params: dict[str, Any] | None = None) -> list[dict[str, Any]]:
        "Usado para SELECTS no geral"
        conn = connection_pool.getconn()

        try:
            with conn.cursor(cursor_factory=DictCursor) as cursor:
                cursor.execute(query, params)
                resultados = [dict(item) for item in cursor.fetchall()]
            conn.commit()
            return resultados
        except Exception as e:
            print("ERRO SQL:", e)
            conn.rollback()
            raise
        finally:
            connection_pool.putconn(conn, close=bool(conn.closed))

    def execute_select_one(self, query: str, params: dict[str, Any] | None = None) -> dict | None:
        "Usado para SELECT com apenas uma linha de resposta"
        conn = connection_pool.getconn()

        try:
            with conn.cursor(cursor_factory=DictCursor) as cursor:
                cursor.execute(query, params)
                query_result = cursor.fetchone()
            conn.commit()

            if not query_result:
                return None

            return dict(query_result)
        except Exception as e:
            print("ERRO SQL:", e)
            conn.rollback()
            raise
        finally:
            connection_pool.putconn(conn, close=bool(conn.closed))
