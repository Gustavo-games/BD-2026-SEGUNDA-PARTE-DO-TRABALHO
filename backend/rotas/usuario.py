from flask import Blueprint, jsonify, request

from servicos.usuario import UsuarioDatabase


usuario_blueprint = Blueprint("usuario", __name__)
 

@usuario_blueprint.route("/usuario", methods=["GET"])
def get_usuario():
    # rg = request.args.get("rg", "") 
    # editora = request.args.get("editora", "")
    # livro = request.args.get("livro", "")
    # return jsonify(LivrosDatabase().get_livros(rg, editora, livro)), 200
    pass