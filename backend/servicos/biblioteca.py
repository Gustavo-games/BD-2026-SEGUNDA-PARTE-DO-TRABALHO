from servicos.database.conector import DatabaseManager


class BibliotecaDatabase:
    def __init__(self, db_provider=DatabaseManager()) -> None:
        self.db = db_provider

    def get_totalExemplares(self):
        query = """
            
        """
        return self.db.execute_select_all(query);
        
    def get_emprestimos(self, data_inicio, data_fim):
        query = """
                
                """
                
        return self.db.execute_select_all(query);

    def get_buscas(self, data_inicio, data_fim):
        query = """
                
                """
                
        return self.db.execute_select_all(query);

    def post_emprestimo(self, id_exemplar, destino):
        post = f"""
            INSERT INTO emprestimo VALUES (codigo, {id_exemplar}, CURRENT_DATE, CURRENT_DATE + 20, NULL, "biblioteca", {destino});
        """

        return self.db.execute_select_all(post);
        