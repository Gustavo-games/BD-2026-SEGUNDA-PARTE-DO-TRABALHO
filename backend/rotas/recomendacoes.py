from flask import Blueprint, jsonify, request

from servicos.recomendacoes import RecomendacoesDatabase

recomendacoes_blueprint = Blueprint("recomendacoes", __name__)

@recomendacoes_blueprint.route("/recomendacoes/recomendacoesPorLivro", methods=["GET"])
def get_recomendacoes_por_livro():
    isbn = request.args.get("isbn", "")
    bibNo = request.args.get("bibNo", type=int)
    return jsonify(RecomendacoesDatabase().get_recomendacoesPorLivro(isbn, bibNo)), 200

@recomendacoes_blueprint.route("/recomendacoes/recomendacoesPorUsuario", methods=["GET"])
def get_recomendacoes_por_usuario():
    cpf = request.args.get("cpf", "")
    return jsonify(RecomendacoesDatabase().get_recomendacoesPorUsuario(cpf)), 200
