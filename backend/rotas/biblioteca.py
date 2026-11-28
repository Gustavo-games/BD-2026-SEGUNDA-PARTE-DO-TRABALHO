from flask import Blueprint, jsonify, request

from servicos.biblioteca import BibliotecaDatabase


biblioteca_blueprint = Blueprint("biblioteca", __name__)


@biblioteca_blueprint.route("/biblioteca", methods=["GET"])
def get_biblioteca():
    # rg = request.args.get("rg", "")
    # editora = request.args.get("editora", "")
    # livro = request.args.get("livro", "")
    # return jsonify(LivrosDatabase().get_livros(rg, editora, livro)), 200
    pass